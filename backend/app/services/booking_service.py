import uuid
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Tuple

from fastapi import HTTPException, status
from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.models import Booking, Room

TAX_RATE = Decimal("0.12")  # 12% GST / Hospitality Tax


def validate_date_range(check_in: date, check_out: date) -> int:
    today = date.today()
    if check_in < today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Check-in date cannot be in the past.",
        )
    if check_out <= check_in:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Check-out date must be after check-in date.",
        )
    nights = (check_out - check_in).days
    if nights > 60:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum stay duration is 60 nights per reservation.",
        )
    return nights


def calculate_pricing(price_per_night: Decimal, nights: int, num_rooms: int = 1) -> Tuple[Decimal, Decimal, Decimal]:
    subtotal = (Decimal(str(price_per_night)) * nights * num_rooms).quantize(Decimal("0.01"))
    tax_amount = (subtotal * TAX_RATE).quantize(Decimal("0.01"))
    total_price = (subtotal + tax_amount).quantize(Decimal("0.01"))
    return subtotal, tax_amount, total_price


def has_overlapping_booking(
    db: Session,
    room_id: int,
    check_in: date,
    check_out: date,
) -> bool:
    """
    Check if any active (non-cancelled) booking overlaps [check_in, check_out).
    Overlap condition: existing.check_in < requested.check_out AND existing.check_out > requested.check_in
    """
    query = db.query(Booking).filter(
        and_(
            Booking.room_id == room_id,
            Booking.status.in_(["Confirmed", "Checked-In"]),
            Booking.check_in_date < check_out,
            Booking.check_out_date > check_in,
        )
    )
    return db.query(query.exists()).scalar()


def generate_booking_code() -> str:
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    rand_part = uuid.uuid4().hex[:6].upper()
    return f"SE-{date_part}-{rand_part}"


def create_booking_transactional(db: Session, user_id: int, payload) -> Booking:
    nights = validate_date_range(payload.check_in_date, payload.check_out_date)

    try:
        # Lock the room row during the transaction to serialize concurrent bookings for the same room
        room_query = db.query(Room).filter(Room.id == payload.room_id)
        if db.bind and db.bind.dialect.name != "sqlite":
            room_query = room_query.with_for_update()

        room = room_query.first()
        if not room:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")

        if not room.is_available:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This room is currently marked unavailable by the property.",
            )

        total_capacity = room.max_guests * payload.num_rooms
        if payload.num_guests > total_capacity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Guest count ({payload.num_guests}) exceeds maximum capacity ({total_capacity}) for {payload.num_rooms} room(s).",
            )

        if has_overlapping_booking(db, room.id, payload.check_in_date, payload.check_out_date):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Room is already booked for the selected dates. Please choose different dates.",
            )

        _, tax_amount, total_price = calculate_pricing(room.price_per_night, nights, payload.num_rooms)

        booking = Booking(
            booking_code=generate_booking_code(),
            user_id=user_id,
            room_id=room.id,
            check_in_date=payload.check_in_date,
            check_out_date=payload.check_out_date,
            num_guests=payload.num_guests,
            num_rooms=payload.num_rooms,
            guest_name=payload.guest_name.strip(),
            guest_email=payload.guest_email.strip().lower(),
            guest_phone=payload.guest_phone.strip(),
            special_requests=payload.special_requests.strip() if payload.special_requests else None,
            nights=nights,
            price_per_night=room.price_per_night,
            tax_amount=tax_amount,
            total_price=total_price,
            status="Confirmed",
        )
        db.add(booking)
        db.commit()
        db.refresh(booking)
        return booking
    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not complete booking transaction: {str(exc)}",
        )
