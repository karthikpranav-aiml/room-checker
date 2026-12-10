from collections import defaultdict
from datetime import date
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_admin
from app.database import get_db
from app.models import Admin, Booking, Payment, Review, Room, User
from app.routes.bookings import serialize_booking
from app.schemas import BookingOut, BookingStatusUpdate

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard")
def get_admin_dashboard(
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    today = date.today()
    total_rooms = db.query(Room).count()
    available_rooms = db.query(Room).filter(Room.is_available.is_(True)).count()

    occupied_room_ids = (
        db.query(Booking.room_id)
        .filter(
            Booking.status.in_(["Confirmed", "Checked-In"]),
            Booking.check_in_date <= today,
            Booking.check_out_date > today,
        )
        .distinct()
        .count()
    )

    total_bookings = db.query(Booking).count()
    total_users = db.query(User).count()

    total_revenue_raw = (
        db.query(func.sum(Payment.amount))
        .filter(Payment.status == "Successful")
        .scalar()
    )
    total_revenue = float(total_revenue_raw or 0)

    # Monthly booking & revenue trends
    all_bookings = db.query(Booking).options(joinedload(Booking.room), joinedload(Booking.payments)).all()

    monthly_map = defaultdict(lambda: {"bookings": 0, "revenue": 0.0})
    room_type_map = defaultdict(lambda: {"bookings": 0, "revenue": 0.0})
    status_counts = defaultdict(int)

    for b in all_bookings:
        status_counts[b.status] += 1
        month_label = b.check_in_date.strftime("%b %Y")
        monthly_map[month_label]["bookings"] += 1

        paid_amount = sum(float(p.amount) for p in b.payments if p.status == "Successful")
        if paid_amount > 0:
            monthly_map[month_label]["revenue"] += paid_amount
            if b.room:
                room_type_map[b.room.room_type]["revenue"] += paid_amount

        if b.room:
            room_type_map[b.room.room_type]["bookings"] += 1

    # Sort monthly trends chronologically by first booking or formatted date
    booking_trends = [
        {"month": m, "bookings": data["bookings"], "revenue": round(data["revenue"], 2)}
        for m, data in monthly_map.items()
    ]

    revenue_by_room_type = [
        {"room_type": rt, "bookings": data["bookings"], "revenue": round(data["revenue"], 2)}
        for rt, data in room_type_map.items()
    ]

    return {
        "stats": {
            "total_rooms": total_rooms,
            "available_rooms": available_rooms,
            "occupied_rooms": occupied_room_ids,
            "total_bookings": total_bookings,
            "total_revenue": round(total_revenue, 2),
            "total_users": total_users,
        },
        "booking_trends": booking_trends,
        "revenue_by_room_type": revenue_by_room_type,
        "status_breakdown": dict(status_counts),
    }


@router.get("/bookings", response_model=List[BookingOut])
def get_all_bookings(
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.images), joinedload(Booking.payments))
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [serialize_booking(b) for b in bookings]


@router.patch("/bookings/{booking_id}/status", response_model=BookingOut)
def update_booking_status(
    booking_id: int,
    payload: BookingStatusUpdate,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    booking = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.images), joinedload(Booking.payments))
        .filter(Booking.id == booking_id)
        .first()
    )
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found.")

    booking.status = payload.status
    if payload.status == "Cancelled":
        for p in booking.payments:
            if p.status == "Successful":
                p.status = "Refunded"

    db.commit()
    db.refresh(booking)
    return serialize_booking(booking)


@router.get("/users")
def get_all_users(
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    users = db.query(User).options(joinedload(User.bookings)).order_by(User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "phone": u.phone,
            "bookings_count": len(u.bookings),
            "created_at": u.created_at,
        }
        for u in users
    ]


@router.get("/reviews")
def get_all_reviews(
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    reviews = (
        db.query(Review)
        .options(joinedload(Review.user), joinedload(Review.room))
        .order_by(Review.created_at.desc())
        .all()
    )
    return [
        {
            "id": r.id,
            "room_id": r.room_id,
            "room_name": r.room.name if r.room else "Room",
            "user_name": r.user.full_name if r.user else "Guest",
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at,
        }
        for r in reviews
    ]


@router.delete("/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(
    review_id: int,
    _admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found.")

    room_id = review.room_id
    db.delete(review)
    db.flush()

    room = db.query(Room).filter(Room.id == room_id).first()
    if room:
        stats = (
            db.query(func.avg(Review.rating), func.count(Review.id))
            .filter(Review.room_id == room_id)
            .first()
        )
        room.rating = round(float(stats[0]), 1) if stats and stats[0] else 4.8
        room.review_count = int(stats[1]) if stats and stats[1] else 0

    db.commit()
    return None
