from datetime import date
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_admin, get_current_user
from app.database import get_db
from app.models import Admin, Amenity, Booking, Review, Room, RoomImage, User
from app.schemas import (
    AmenityOut,
    ReviewCreate,
    ReviewOut,
    RoomAvailabilityResponse,
    RoomCreate,
    RoomOut,
    RoomUpdate,
)
from app.services.booking_service import (
    calculate_pricing,
    has_overlapping_booking,
    validate_date_range,
)

router = APIRouter(tags=["Rooms & Reviews"])


@router.get("/amenities", response_model=List[AmenityOut])
def list_amenities(db: Session = Depends(get_db)):
    return db.query(Amenity).order_by(Amenity.name.asc()).all()


@router.get("/rooms", response_model=List[RoomOut])
def list_rooms(
    location: Optional[str] = Query(None),
    room_type: Optional[str] = Query(None),
    guests: Optional[int] = Query(None, ge=1),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    min_rating: Optional[float] = Query(None, ge=0, le=5),
    facilities: Optional[str] = Query(None, description="Comma-separated amenity names"),
    check_in: Optional[date] = Query(None),
    check_out: Optional[date] = Query(None),
    featured_only: Optional[bool] = Query(None),
    sort_by: Optional[str] = Query("featured", description="featured | price_asc | price_desc | rating_desc"),
    db: Session = Depends(get_db),
):
    query = db.query(Room).options(joinedload(Room.images), joinedload(Room.amenities))

    if location:
        query = query.filter(Room.location.ilike(f"%{location.strip()}%"))
    if room_type and room_type.lower() != "all":
        query = query.filter(Room.room_type.ilike(room_type.strip()))
    if guests:
        query = query.filter(Room.max_guests >= guests)
    if min_price is not None:
        query = query.filter(Room.price_per_night >= Decimal(str(min_price)))
    if max_price is not None:
        query = query.filter(Room.price_per_night <= Decimal(str(max_price)))
    if min_rating is not None:
        query = query.filter(Room.rating >= min_rating)
    if featured_only:
        query = query.filter(Room.featured.is_(True))

    if sort_by == "price_asc":
        query = query.order_by(Room.price_per_night.asc())
    elif sort_by == "price_desc":
        query = query.order_by(Room.price_per_night.desc())
    elif sort_by == "rating_desc":
        query = query.order_by(Room.rating.desc())
    else:
        query = query.order_by(Room.featured.desc(), Room.rating.desc(), Room.id.asc())

    rooms = query.all()

    if facilities:
        required = {f.strip().lower() for f in facilities.split(",") if f.strip()}
        if required:
            rooms = [
                r
                for r in rooms
                if required.issubset({a.name.lower() for a in r.amenities})
            ]

    if check_in and check_out:
        validate_date_range(check_in, check_out)
        rooms = [
            r
            for r in rooms
            if r.is_available and not has_overlapping_booking(db, r.id, check_in, check_out)
        ]

    return rooms


@router.get("/rooms/{room_id}", response_model=RoomOut)
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = (
        db.query(Room)
        .options(joinedload(Room.images), joinedload(Room.amenities))
        .filter(Room.id == room_id)
        .first()
    )
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")
    return room


@router.get("/rooms/{room_id}/availability", response_model=RoomAvailabilityResponse)
def check_room_availability(
    room_id: int,
    check_in: date = Query(...),
    check_out: date = Query(...),
    num_rooms: int = Query(1, ge=1, le=5),
    db: Session = Depends(get_db),
):
    nights = validate_date_range(check_in, check_out)
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")

    overlap = has_overlapping_booking(db, room_id, check_in, check_out)
    available = bool(room.is_available and not overlap)
    subtotal, tax_amount, total_price = calculate_pricing(room.price_per_night, nights, num_rooms)

    if not room.is_available:
        message = "This room is currently unavailable for maintenance or hold."
    elif overlap:
        message = "Selected dates overlap with an existing reservation."
    else:
        message = "Room is available for your selected dates."

    return RoomAvailabilityResponse(
        room_id=room.id,
        available=available,
        check_in_date=check_in,
        check_out_date=check_out,
        nights=nights,
        price_per_night=float(room.price_per_night),
        subtotal=float(subtotal),
        tax_amount=float(tax_amount),
        total_price=float(total_price),
        message=message,
    )


@router.get("/rooms/{room_id}/booked-dates")
def get_booked_dates(room_id: int, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")

    bookings = (
        db.query(Booking)
        .filter(
            Booking.room_id == room_id,
            Booking.status.in_(["Confirmed", "Checked-In"]),
            Booking.check_out_date >= date.today(),
        )
        .order_by(Booking.check_in_date.asc())
        .all()
    )
    return [
        {
            "check_in_date": b.check_in_date.isoformat(),
            "check_out_date": b.check_out_date.isoformat(),
            "status": b.status,
        }
        for b in bookings
    ]


@router.get("/rooms/{room_id}/reviews", response_model=List[ReviewOut])
def get_room_reviews(room_id: int, db: Session = Depends(get_db)):
    reviews = (
        db.query(Review)
        .options(joinedload(Review.user))
        .filter(Review.room_id == room_id)
        .order_by(Review.created_at.desc())
        .all()
    )
    return [
        ReviewOut(
            id=r.id,
            room_id=r.room_id,
            user_id=r.user_id,
            user_name=r.user.full_name if r.user else "Guest",
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
        )
        for r in reviews
    ]


@router.post("/rooms/{room_id}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    room_id: int,
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")

    review = Review(
        room_id=room_id,
        user_id=current_user.id,
        booking_id=payload.booking_id,
        rating=payload.rating,
        comment=payload.comment.strip(),
    )
    db.add(review)
    db.flush()

    stats = (
        db.query(func.avg(Review.rating), func.count(Review.id))
        .filter(Review.room_id == room_id)
        .first()
    )
    if stats and stats[1]:
        room.rating = round(float(stats[0]), 1)
        room.review_count = int(stats[1])

    db.commit()
    db.refresh(review)

    return ReviewOut(
        id=review.id,
        room_id=review.room_id,
        user_id=review.user_id,
        user_name=current_user.full_name,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at,
    )


@router.post("/rooms", response_model=RoomOut, status_code=status.HTTP_201_CREATED)
def create_room(
    payload: RoomCreate,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    room = Room(
        name=payload.name.strip(),
        room_type=payload.room_type.strip(),
        location=payload.location.strip(),
        price_per_night=Decimal(str(payload.price_per_night)),
        max_guests=payload.max_guests,
        bed_type=payload.bed_type.strip(),
        room_size=payload.room_size.strip(),
        description=payload.description.strip(),
        check_in_time=payload.check_in_time,
        check_out_time=payload.check_out_time,
        cancellation_policy=payload.cancellation_policy,
        is_available=payload.is_available,
        featured=payload.featured,
    )

    urls = payload.image_urls or [
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80"
    ]
    for idx, url in enumerate(urls):
        if url.strip():
            room.images.append(
                RoomImage(image_url=url.strip(), is_primary=(idx == 0), display_order=idx)
            )

    if payload.amenity_names:
        for name in payload.amenity_names:
            clean_name = name.strip()
            if not clean_name:
                continue
            amenity = db.query(Amenity).filter(Amenity.name == clean_name).first()
            if not amenity:
                amenity = Amenity(name=clean_name, icon="Sparkles", category="Custom")
                db.add(amenity)
                db.flush()
            room.amenities.append(amenity)

    db.add(room)
    db.commit()
    db.refresh(room)
    return room


@router.put("/rooms/{room_id}", response_model=RoomOut)
def update_room(
    room_id: int,
    payload: RoomUpdate,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    room = (
        db.query(Room)
        .options(joinedload(Room.images), joinedload(Room.amenities))
        .filter(Room.id == room_id)
        .first()
    )
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")

    update_data = payload.model_dump(exclude_unset=True, exclude={"image_urls", "amenity_names"})
    for key, value in update_data.items():
        if key == "price_per_night" and value is not None:
            setattr(room, key, Decimal(str(value)))
        else:
            setattr(room, key, value)

    if payload.image_urls is not None:
        room.images.clear()
        for idx, url in enumerate(payload.image_urls):
            if url.strip():
                room.images.append(
                    RoomImage(image_url=url.strip(), is_primary=(idx == 0), display_order=idx)
                )

    if payload.amenity_names is not None:
        room.amenities.clear()
        for name in payload.amenity_names:
            clean_name = name.strip()
            if not clean_name:
                continue
            amenity = db.query(Amenity).filter(Amenity.name == clean_name).first()
            if not amenity:
                amenity = Amenity(name=clean_name, icon="Sparkles", category="Custom")
                db.add(amenity)
                db.flush()
            room.amenities.append(amenity)

    db.commit()
    db.refresh(room)
    return room


@router.delete("/rooms/{room_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_room(
    room_id: int,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")
    db.delete(room)
    db.commit()
    return None
