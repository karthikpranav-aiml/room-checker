from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_user
from app.database import get_db
from app.models import Booking, Payment, Room, User
from app.schemas import BookingCreate, BookingOut, PaymentSummary
from app.services.booking_service import create_booking_transactional

router = APIRouter(prefix="/bookings", tags=["Bookings"])


def serialize_booking(b: Booking) -> BookingOut:
    primary_img = None
    if b.room and b.room.images:
        primary_img = b.room.images[0].image_url

    latest_payment = None
    if b.payments:
        sorted_payments = sorted(b.payments, key=lambda p: p.created_at, reverse=True)
        p = sorted_payments[0]
        latest_payment = PaymentSummary(
            id=p.id,
            payment_reference=p.payment_reference,
            amount=float(p.amount),
            currency=p.currency,
            payment_method=p.payment_method,
            gateway_mode=p.gateway_mode,
            status=p.status,
            paid_at=p.paid_at,
            created_at=p.created_at,
        )

    return BookingOut(
        id=b.id,
        booking_code=b.booking_code,
        user_id=b.user_id,
        room_id=b.room_id,
        room_name=b.room.name if b.room else "Room",
        room_location=b.room.location if b.room else "",
        room_type=b.room.room_type if b.room else "",
        room_image=primary_img,
        check_in_date=b.check_in_date,
        check_out_date=b.check_out_date,
        num_guests=b.num_guests,
        num_rooms=b.num_rooms,
        guest_name=b.guest_name,
        guest_email=b.guest_email,
        guest_phone=b.guest_phone,
        special_requests=b.special_requests,
        nights=b.nights,
        price_per_night=float(b.price_per_night),
        tax_amount=float(b.tax_amount),
        total_price=float(b.total_price),
        status=b.status,
        latest_payment=latest_payment,
        created_at=b.created_at,
    )


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    booking = create_booking_transactional(db, current_user.id, payload)
    loaded = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.images), joinedload(Booking.payments))
        .filter(Booking.id == booking.id)
        .first()
    )
    return serialize_booking(loaded)


@router.get("/my", response_model=List[BookingOut])
def get_my_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.room).joinedload(Room.images), joinedload(Booking.payments))
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [serialize_booking(b) for b in bookings]


@router.get("/{booking_id}", response_model=BookingOut)
def get_booking_detail(
    booking_id: int,
    current_user: User = Depends(get_current_user),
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
    if booking.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this booking.")
    return serialize_booking(booking)


@router.patch("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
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
    if booking.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to cancel this booking.")
    if booking.status in ("Cancelled", "Completed"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel a booking that is already {booking.status}.",
        )

    booking.status = "Cancelled"

    # Refund any successful payments automatically on eligible cancellation
    for payment in booking.payments:
        if payment.status == "Successful":
            payment.status = "Refunded"
        elif payment.status == "Pending":
            payment.status = "Failed"

    db.commit()
    db.refresh(booking)
    return serialize_booking(booking)
