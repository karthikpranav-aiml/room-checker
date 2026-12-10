from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.models import Admin, Amenity, Booking, Payment, Review, Room, RoomImage, User


AMENITIES_SEED = [
    ("High-Speed Wi-Fi", "Wifi", "Connectivity"),
    ("Infinity Pool", "Waves", "Wellness"),
    ("King Bed", "BedDouble", "Comfort"),
    ("Private Balcony", "Sun", "View"),
    ("Complimentary Breakfast", "Coffee", "Dining"),
    ("Spa & Sauna", "Sparkles", "Wellness"),
    ("Airport Shuttle", "Plane", "Transport"),
    ("24/7 Room Service", "ConciergeBell", "Service"),
    ("Smart TV & Streaming", "Tv", "Entertainment"),
    ("Air Conditioning", "Wind", "Comfort"),
    ("Workspace Desk", "Laptop", "Business"),
    ("Ocean / Mountain View", "Mountain", "View"),
]

ROOMS_SEED = [
    {
        "name": "The Royal Heritage Suite",
        "room_type": "Suite",
        "location": "Udaipur, Rajasthan",
        "price_per_night": Decimal("12500.00"),
        "max_guests": 4,
        "bed_type": "King Canopy Bed",
        "room_size": "780 sq ft",
        "description": (
            "Overlooking the serene waters of Lake Pichola, The Royal Heritage Suite blends timeless Rajasthani craftsmanship "
            "with contemporary luxury. Enjoy hand-carved arches, a private sunset terrace, marble soaking tub, and dedicated butler service."
        ),
        "is_available": True,
        "rating": 4.9,
        "review_count": 2,
        "featured": True,
        "images": [
            "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "Infinity Pool", "King Bed", "Private Balcony", "Complimentary Breakfast", "Spa & Sauna", "24/7 Room Service"],
    },
    {
        "name": "Azure Cliffside Ocean Villa",
        "room_type": "Villa",
        "location": "North Goa, Goa",
        "price_per_night": Decimal("15800.00"),
        "max_guests": 6,
        "bed_type": "2 King Beds",
        "room_size": "1,250 sq ft",
        "description": (
            "Perched above golden Arabian Sea cliffs, this private coastal villa offers panoramic ocean views, "
            "a plunge deck, breezy open-plan living, and curated coastal dining delivered right to your veranda."
        ),
        "is_available": True,
        "rating": 4.9,
        "review_count": 1,
        "featured": True,
        "images": [
            "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "Infinity Pool", "Private Balcony", "Complimentary Breakfast", "Airport Shuttle", "Ocean / Mountain View", "Air Conditioning"],
    },
    {
        "name": "Himalayan Pine Loft",
        "room_type": "Deluxe",
        "location": "Manali, Himachal Pradesh",
        "price_per_night": Decimal("7200.00"),
        "max_guests": 3,
        "bed_type": "King Bed + Daybed",
        "room_size": "540 sq ft",
        "description": (
            "Warm cedarwood interiors meet snow-dusted Himalayan peaks. Wake up to crisp mountain air, "
            "heated oak floors, a cozy reading nook, and freshly brewed Kangra tea on your private timber balcony."
        ),
        "is_available": True,
        "rating": 4.8,
        "review_count": 1,
        "featured": True,
        "images": [
            "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "King Bed", "Private Balcony", "Complimentary Breakfast", "Smart TV & Streaming", "Ocean / Mountain View"],
    },
    {
        "name": "The Ivory Executive Studio",
        "room_type": "Executive",
        "location": "Bandra Kurla, Mumbai",
        "price_per_night": Decimal("8900.00"),
        "max_guests": 2,
        "bed_type": "Queen Plush Bed",
        "room_size": "460 sq ft",
        "description": (
            "Designed for discerning business and weekend travelers, featuring soundproofed floor-to-ceiling windows, "
            "an ergonomic executive workstation, espresso bar, and express airport transfer access."
        ),
        "is_available": True,
        "rating": 4.7,
        "review_count": 1,
        "featured": True,
        "images": [
            "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "Workspace Desk", "Airport Shuttle", "24/7 Room Service", "Smart TV & Streaming", "Air Conditioning"],
    },
    {
        "name": "Backwater Serenity Pavilion",
        "room_type": "Suite",
        "location": "Alleppey, Kerala",
        "price_per_night": Decimal("10400.00"),
        "max_guests": 3,
        "bed_type": "King Teakwood Bed",
        "room_size": "650 sq ft",
        "description": (
            "Set amidst swaying coconut palms and tranquil emerald lagoons, this pavilion features handcrafted Kerala teakwood furniture, "
            "an outdoor rain shower, and access to traditional Ayurvedic spa rituals."
        ),
        "is_available": True,
        "rating": 4.9,
        "review_count": 0,
        "featured": False,
        "images": [
            "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "King Bed", "Private Balcony", "Complimentary Breakfast", "Spa & Sauna", "Air Conditioning"],
    },
    {
        "name": "Pink City Courtyard Room",
        "room_type": "Standard",
        "location": "Jaipur, Rajasthan",
        "price_per_night": Decimal("5400.00"),
        "max_guests": 2,
        "bed_type": "Queen Bed",
        "room_size": "380 sq ft",
        "description": (
            "A charming sunlit room opening onto a bougainvillea-lined sandstone courtyard. "
            "Includes curated Jaipur block-print textiles, artisan breakfast, and peaceful garden seating."
        ),
        "is_available": True,
        "rating": 4.6,
        "review_count": 0,
        "featured": False,
        "images": [
            "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "Complimentary Breakfast", "Smart TV & Streaming", "Air Conditioning"],
    },
    {
        "name": "Ganges Riverside Sanctuary",
        "room_type": "Deluxe",
        "location": "Rishikesh, Uttarakhand",
        "price_per_night": Decimal("6800.00"),
        "max_guests": 2,
        "bed_type": "King Bed",
        "room_size": "490 sq ft",
        "description": (
            "Find restorative calm steps from the sacred riverbanks. Features organic linen bedding, "
            "private yoga deck, herbal wellness minibar, and panoramic valley views."
        ),
        "is_available": True,
        "rating": 4.8,
        "review_count": 0,
        "featured": False,
        "images": [
            "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "King Bed", "Private Balcony", "Spa & Sauna", "Ocean / Mountain View"],
    },
    {
        "name": "French Quarter Colonial Suite",
        "room_type": "Suite",
        "location": "White Town, Pondicherry",
        "price_per_night": Decimal("9200.00"),
        "max_guests": 4,
        "bed_type": "King Four-Poster Bed",
        "room_size": "690 sq ft",
        "description": (
            "Sun-drenched pastel shutters, high vaulted ceilings, and French-coastal elegance just a stroll from Promenade Beach. "
            "Includes artisanal boulangerie breakfast and private courtyard plunge access."
        ),
        "is_available": True,
        "rating": 4.7,
        "review_count": 0,
        "featured": False,
        "images": [
            "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
        ],
        "amenities": ["High-Speed Wi-Fi", "King Bed", "Private Balcony", "Complimentary Breakfast", "24/7 Room Service", "Air Conditioning"],
    },
]


def seed_database(db: Session):
    # 1. Seed Admin if not present
    admin = db.query(Admin).filter(Admin.email == "admin@stayease.com").first()
    if not admin:
        admin = Admin(
            full_name="StayEase Administrator",
            email="admin@stayease.com",
            password_hash=hash_password("Admin@1234"),
            role="superadmin",
        )
        db.add(admin)

    # 2. Seed Demo User if not present
    demo_user = db.query(User).filter(User.email == "demo@stayease.com").first()
    if not demo_user:
        demo_user = User(
            full_name="Aarav Sharma",
            email="demo@stayease.com",
            phone="+91 98765 43210",
            password_hash=hash_password("Demo@1234"),
        )
        db.add(demo_user)

    db.flush()

    # 3. Seed Amenities
    amenity_map = {}
    for name, icon, category in AMENITIES_SEED:
        existing = db.query(Amenity).filter(Amenity.name == name).first()
        if not existing:
            existing = Amenity(name=name, icon=icon, category=category)
            db.add(existing)
            db.flush()
        amenity_map[name] = existing

    # 4. Seed Rooms if empty
    if db.query(Room).count() == 0:
        created_rooms = []
        for r_data in ROOMS_SEED:
            room = Room(
                name=r_data["name"],
                room_type=r_data["room_type"],
                location=r_data["location"],
                price_per_night=r_data["price_per_night"],
                max_guests=r_data["max_guests"],
                bed_type=r_data["bed_type"],
                room_size=r_data["room_size"],
                description=r_data["description"],
                is_available=r_data["is_available"],
                rating=r_data["rating"],
                review_count=r_data["review_count"],
                featured=r_data["featured"],
            )
            for idx, img_url in enumerate(r_data["images"]):
                room.images.append(
                    RoomImage(image_url=img_url, is_primary=(idx == 0), display_order=idx)
                )
            for am_name in r_data["amenities"]:
                if am_name in amenity_map:
                    room.amenities.append(amenity_map[am_name])
            db.add(room)
            created_rooms.append(room)

        db.flush()

        # 5. Seed Sample Reviews
        sample_reviews = [
            (created_rooms[0].id, 5, "Breathtaking lake views and impeccable hospitality. The sunset terrace made our anniversary unforgettable."),
            (created_rooms[0].id, 5, "Every detail felt royal—from the marble bath to the warm morning breakfast."),
            (created_rooms[1].id, 5, "Stunning cliffside villa! Loved the coastal breeze and seamless check-in experience."),
            (created_rooms[2].id, 5, "Cozy, spotless, and the mountain view at sunrise is worth every rupee."),
            (created_rooms[3].id, 4, "Super convenient for my Mumbai work trip. Fast Wi-Fi and great espresso setup."),
        ]
        for room_id, rating, comment in sample_reviews:
            db.add(
                Review(
                    room_id=room_id,
                    user_id=demo_user.id,
                    rating=rating,
                    comment=comment,
                )
            )

        # 6. Seed Sample Bookings & Payments for Analytics & Dashboard Demo
        today = date.today()
        sample_bookings = [
            {
                "code": "SE-20261201-A1B2C3",
                "room": created_rooms[0],
                "check_in": today + timedelta(days=14),
                "check_out": today + timedelta(days=17),
                "nights": 3,
                "status": "Confirmed",
                "pay_status": "Successful",
                "method": "UPI",
            },
            {
                "code": "SE-20261110-D4E5F6",
                "room": created_rooms[2],
                "check_in": today - timedelta(days=20),
                "check_out": today - timedelta(days=18),
                "nights": 2,
                "status": "Completed",
                "pay_status": "Successful",
                "method": "Credit Card",
            },
            {
                "code": "SE-20261015-G7H8I9",
                "room": created_rooms[3],
                "check_in": today - timedelta(days=45),
                "check_out": today - timedelta(days=43),
                "nights": 2,
                "status": "Cancelled",
                "pay_status": "Refunded",
                "method": "Debit Card",
            },
        ]

        for sb in sample_bookings:
            ppn = sb["room"].price_per_night
            subtotal = ppn * sb["nights"]
            tax = (subtotal * Decimal("0.12")).quantize(Decimal("0.01"))
            total = (subtotal + tax).quantize(Decimal("0.01"))

            booking = Booking(
                booking_code=sb["code"],
                user_id=demo_user.id,
                room_id=sb["room"].id,
                check_in_date=sb["check_in"],
                check_out_date=sb["check_out"],
                num_guests=2,
                num_rooms=1,
                guest_name=demo_user.full_name,
                guest_email=demo_user.email,
                guest_phone=demo_user.phone,
                nights=sb["nights"],
                price_per_night=ppn,
                tax_amount=tax,
                total_price=total,
                status=sb["status"],
            )
            db.add(booking)
            db.flush()

            db.add(
                Payment(
                    payment_reference=f"PAY-{sb['code'][-6:]}",
                    booking_id=booking.id,
                    user_id=demo_user.id,
                    amount=total,
                    currency="INR",
                    payment_method=sb["method"],
                    gateway_mode="simulated",
                    gateway_order_id=f"sim_order_{sb['code'][-6:]}",
                    gateway_payment_id=f"sim_pay_{sb['code'][-6:]}",
                    status=sb["pay_status"],
                    paid_at=datetime.now(timezone.utc) if sb["pay_status"] in ("Successful", "Refunded") else None,
                )
            )

    db.commit()
