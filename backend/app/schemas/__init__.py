from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


# ── Auth & User Schemas ──────────────────────────────────────────────────────

class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=30)
    password: str = Field(..., min_length=6, max_length=128)
    confirm_password: str = Field(..., min_length=6, max_length=128)

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v, info):
        if "password" in info.data and v != info.data["password"]:
            raise ValueError("Passwords do not match")
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserProfileUpdate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=7, max_length=30)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user: Optional[UserOut] = None
    admin: Optional[AdminOut] = None


# ── Room & Amenity Schemas ───────────────────────────────────────────────────

class AmenityOut(BaseModel):
    id: int
    name: str
    icon: str
    category: str

    model_config = {"from_attributes": True}


class RoomImageOut(BaseModel):
    id: int
    image_url: str
    is_primary: bool
    display_order: int

    model_config = {"from_attributes": True}


class ReviewCreate(BaseModel):
    room_id: int
    booking_id: Optional[int] = None
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=5, max_length=1000)


class ReviewOut(BaseModel):
    id: int
    room_id: int
    user_id: int
    user_name: str
    rating: int
    comment: str
    created_at: datetime


class RoomBase(BaseModel):
    name: str = Field(..., min_length=3, max_length=160)
    room_type: str = Field(..., min_length=2, max_length=80)
    location: str = Field(..., min_length=2, max_length=140)
    price_per_night: float = Field(..., gt=0)
    max_guests: int = Field(..., ge=1, le=20)
    bed_type: str = Field(..., min_length=2, max_length=80)
    room_size: str = Field(..., min_length=2, max_length=50)
    description: str = Field(..., min_length=10)
    check_in_time: str = "2:00 PM"
    check_out_time: str = "11:00 AM"
    cancellation_policy: str = (
        "Free cancellation up to 48 hours before check-in. Cancellations within 48 hours incur a 1-night charge."
    )
    is_available: bool = True
    featured: bool = False


class RoomCreate(RoomBase):
    image_urls: List[str] = Field(default_factory=list)
    amenity_names: List[str] = Field(default_factory=list)


class RoomUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=3, max_length=160)
    room_type: Optional[str] = Field(None, min_length=2, max_length=80)
    location: Optional[str] = Field(None, min_length=2, max_length=140)
    price_per_night: Optional[float] = Field(None, gt=0)
    max_guests: Optional[int] = Field(None, ge=1, le=20)
    bed_type: Optional[str] = Field(None, min_length=2, max_length=80)
    room_size: Optional[str] = Field(None, min_length=2, max_length=50)
    description: Optional[str] = Field(None, min_length=10)
    check_in_time: Optional[str] = None
    check_out_time: Optional[str] = None
    cancellation_policy: Optional[str] = None
    is_available: Optional[bool] = None
    featured: Optional[bool] = None
    image_urls: Optional[List[str]] = None
    amenity_names: Optional[List[str]] = None


class RoomOut(BaseModel):
    id: int
    name: str
    room_type: str
    location: str
    price_per_night: float
    max_guests: int
    bed_type: str
    room_size: str
    description: str
    check_in_time: str
    check_out_time: str
    cancellation_policy: str
    is_available: bool
    rating: float
    review_count: int
    featured: bool
    images: List[RoomImageOut] = []
    amenities: List[AmenityOut] = []

    model_config = {"from_attributes": True}


class RoomAvailabilityResponse(BaseModel):
    room_id: int
    available: bool
    check_in_date: date
    check_out_date: date
    nights: int
    price_per_night: float
    subtotal: float
    tax_amount: float
    total_price: float
    message: str


# ── Booking Schemas ──────────────────────────────────────────────────────────

class BookingCreate(BaseModel):
    room_id: int
    check_in_date: date
    check_out_date: date
    num_guests: int = Field(..., ge=1, le=20)
    num_rooms: int = Field(1, ge=1, le=5)
    guest_name: str = Field(..., min_length=2, max_length=120)
    guest_email: EmailStr
    guest_phone: str = Field(..., min_length=7, max_length=30)
    special_requests: Optional[str] = Field(None, max_length=500)


class BookingStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(Confirmed|Checked-In|Completed|Cancelled)$")


class PaymentSummary(BaseModel):
    id: int
    payment_reference: str
    amount: float
    currency: str
    payment_method: str
    gateway_mode: str
    status: str
    paid_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class BookingOut(BaseModel):
    id: int
    booking_code: str
    user_id: int
    room_id: int
    room_name: str
    room_location: str
    room_type: str
    room_image: Optional[str] = None
    check_in_date: date
    check_out_date: date
    num_guests: int
    num_rooms: int
    guest_name: str
    guest_email: str
    guest_phone: str
    special_requests: Optional[str] = None
    nights: int
    price_per_night: float
    tax_amount: float
    total_price: float
    status: str
    latest_payment: Optional[PaymentSummary] = None
    created_at: datetime


# ── Payment Schemas ──────────────────────────────────────────────────────────

class PaymentCreate(BaseModel):
    booking_id: int
    payment_method: str = Field(..., pattern="^(UPI|Credit Card|Debit Card|Cash at Hotel)$")
    simulate_outcome: Optional[str] = Field("Successful", pattern="^(Successful|Failed|Pending)$")


class PaymentOut(BaseModel):
    id: int
    payment_reference: str
    booking_id: int
    booking_code: str
    user_id: int
    amount: float
    currency: str
    payment_method: str
    gateway_mode: str
    gateway_order_id: Optional[str] = None
    gateway_payment_id: Optional[str] = None
    status: str
    paid_at: Optional[datetime] = None
    created_at: datetime
