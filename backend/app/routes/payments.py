from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_user
from app.database import get_db
from app.models import Payment, User
from app.schemas import PaymentCreate, PaymentOut
from app.services.payment_service import execute_payment

router = APIRouter(prefix="/payments", tags=["Payments"])


def serialize_payment(p: Payment) -> PaymentOut:
    return PaymentOut(
        id=p.id,
        payment_reference=p.payment_reference,
        booking_id=p.booking_id,
        booking_code=p.booking.booking_code if p.booking else "",
        user_id=p.user_id,
        amount=float(p.amount),
        currency=p.currency,
        payment_method=p.payment_method,
        gateway_mode=p.gateway_mode,
        gateway_order_id=p.gateway_order_id,
        gateway_payment_id=p.gateway_payment_id,
        status=p.status,
        paid_at=p.paid_at,
        created_at=p.created_at,
    )


@router.post("", response_model=PaymentOut, status_code=status.HTTP_201_CREATED)
def create_payment(
    payload: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    payment = execute_payment(
        db=db,
        user_id=current_user.id,
        booking_id=payload.booking_id,
        payment_method=payload.payment_method,
        simulate_outcome=payload.simulate_outcome or "Successful",
    )
    loaded = (
        db.query(Payment)
        .options(joinedload(Payment.booking))
        .filter(Payment.id == payment.id)
        .first()
    )
    return serialize_payment(loaded)


@router.get("/my", response_model=List[PaymentOut])
def get_my_payments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    payments = (
        db.query(Payment)
        .options(joinedload(Payment.booking))
        .filter(Payment.user_id == current_user.id)
        .order_by(Payment.created_at.desc())
        .all()
    )
    return [serialize_payment(p) for p in payments]


@router.get("/{payment_id}", response_model=PaymentOut)
def get_payment(
    payment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    payment = (
        db.query(Payment)
        .options(joinedload(Payment.booking))
        .filter(Payment.id == payment_id)
        .first()
    )
    if not payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment record not found.")
    if payment.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this payment.")
    return serialize_payment(payment)
