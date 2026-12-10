import os
import uuid
from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Booking, Payment

PAYMENT_GATEWAY_MODE = os.getenv("PAYMENT_GATEWAY_MODE", "simulated")


class PaymentGatewayAdapter:
    """
    Gateway abstraction designed for seamless swap between Simulated Gateway and Razorpay.
    In production, set PAYMENT_GATEWAY_MODE=razorpay and configure RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET.
    """

    @staticmethod
    def create_order(amount: float, currency: str, booking_code: str) -> dict:
        if PAYMENT_GATEWAY_MODE == "razorpay":
            # Future Razorpay SDK integration hook:
            # client = razorpay.Client(auth=(os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET")))
            # return client.order.create({"amount": int(amount * 100), "currency": currency, "receipt": booking_code})
            raise NotImplementedError("Razorpay live mode requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.")

        return {
            "gateway_order_id": f"sim_order_{uuid.uuid4().hex[:12]}",
            "amount": amount,
            "currency": currency,
            "receipt": booking_code,
        }

    @staticmethod
    def process_payment(payment_method: str, simulate_outcome: str = "Successful") -> dict:
        if payment_method == "Cash at Hotel":
            return {
                "status": "Pending",
                "gateway_payment_id": f"cash_hold_{uuid.uuid4().hex[:10]}",
                "paid_at": None,
            }

        if simulate_outcome == "Failed":
            return {
                "status": "Failed",
                "gateway_payment_id": f"sim_fail_{uuid.uuid4().hex[:10]}",
                "paid_at": None,
            }

        if simulate_outcome == "Pending":
            return {
                "status": "Pending",
                "gateway_payment_id": f"sim_pend_{uuid.uuid4().hex[:10]}",
                "paid_at": None,
            }

        return {
            "status": "Successful",
            "gateway_payment_id": f"sim_pay_{uuid.uuid4().hex[:12]}",
            "paid_at": datetime.now(timezone.utc),
        }


def execute_payment(db: Session, user_id: int, booking_id: int, payment_method: str, simulate_outcome: str) -> Payment:
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found.")

    if booking.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to pay for this booking.")

    if booking.status == "Cancelled":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot pay for a cancelled booking.")

    existing_success = (
        db.query(Payment)
        .filter(Payment.booking_id == booking.id, Payment.status == "Successful")
        .first()
    )
    if existing_success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This booking is already paid.")

    order = PaymentGatewayAdapter.create_order(float(booking.total_price), "INR", booking.booking_code)
    result = PaymentGatewayAdapter.process_payment(payment_method, simulate_outcome)

    payment = Payment(
        payment_reference=f"PAY-{uuid.uuid4().hex[:10].upper()}",
        booking_id=booking.id,
        user_id=user_id,
        amount=booking.total_price,
        currency="INR",
        payment_method=payment_method,
        gateway_mode=PAYMENT_GATEWAY_MODE,
        gateway_order_id=order["gateway_order_id"],
        gateway_payment_id=result["gateway_payment_id"],
        status=result["status"],
        paid_at=result["paid_at"],
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment
