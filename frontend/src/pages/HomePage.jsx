import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Search,
  Users,
  BedDouble,
  ShieldCheck,
  Sparkles,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';
import RoomCard from '../components/RoomCard';

const POPULAR_DESTINATIONS = [
  {
    name: 'Udaipur',
    subtitle: 'Palace Lakes & Heritage',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Goa',
    subtitle: 'Cliffside Villas & Beaches',
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Manali',
    subtitle: 'Himalayan Pine Retreats',
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Kerala',
    subtitle: 'Tranquil Backwater Pavilions',
    image: 'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=800&q=80',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [searchForm, setSearchForm] = useState({
    location: '',
    checkIn: todayStr,
    checkOut: tomorrow,
    guests: 2,
    rooms: 1,
  });

  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getRooms({ featured_only: true })
      .then((data) => setFeaturedRooms(data.slice(0, 4)))
      .catch(() => setFeaturedRooms([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.location.trim()) params.set('location', searchForm.location.trim());
    if (searchForm.checkIn) params.set('check_in', searchForm.checkIn);
    if (searchForm.checkOut) params.set('check_out', searchForm.checkOut);
    if (searchForm.guests) params.set('guests', String(searchForm.guests));
    if (searchForm.rooms) params.set('num_rooms', String(searchForm.rooms));
    navigate(`/rooms?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative flex min-h-[600px] items-center justify-center overflow-hidden bg-navy">
        <img
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1920&q=85"
          alt="Luxury Hotel Sanctuary"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/70 via-navy/50 to-navy/85" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Curated Hospitality Collection
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Your Perfect Stay
            </h1>
            <p className="mt-4 text-base text-white/85 sm:text-lg">
              Comfort, luxury and convenience — all in one place.
            </p>
          </div>

          {/* Search Booking Form */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-10 max-w-6xl rounded-2xl border border-white/15 bg-white/95 p-4 shadow-card backdrop-blur-md sm:p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70">
                  <MapPin className="h-3.5 w-3.5 text-gold-dark" />
                  Location
                </label>
                <input
                  type="text"
                  placeholder="City or destination (e.g. Udaipur, Goa)"
                  value={searchForm.location}
                  onChange={(e) => setSearchForm({ ...searchForm, location: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70">
                  <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                  Check-in
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={searchForm.checkIn}
                  onChange={(e) => setSearchForm({ ...searchForm, checkIn: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70">
                  <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                  Check-out
                </label>
                <input
                  type="date"
                  min={searchForm.checkIn || todayStr}
                  value={searchForm.checkOut}
                  onChange={(e) => setSearchForm({ ...searchForm, checkOut: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-navy/70">
                    <Users className="h-3.5 w-3.5 text-gold-dark" />
                    Guests
                  </label>
                  <select
                    value={searchForm.guests}
                    onChange={(e) => setSearchForm({ ...searchForm, guests: Number(e.target.value) })}
                    className="input-field px-2.5"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-navy/70">
                    <BedDouble className="h-3.5 w-3.5 text-gold-dark" />
                    Rooms
                  </label>
                  <select
                    value={searchForm.rooms}
                    onChange={(e) => setSearchForm({ ...searchForm, rooms: Number(e.target.value) })}
                    className="input-field px-2.5"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Room' : 'Rooms'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button type="submit" className="btn-gold w-full py-3 font-semibold shadow-sm">
                  <Search className="h-4 w-4" />
                  Search Rooms
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Handpicked Stays
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-navy sm:text-4xl">
              Featured Luxury Rooms
            </h2>
            <p className="mt-2 max-w-xl text-sm text-navy/70">
              Thoughtfully designed suites and private villas offering panoramic views, bespoke amenities, and instant confirmation.
            </p>
          </div>
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold-dark transition"
          >
            Explore All Rooms
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-2xl bg-beige-warm" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredRooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Destinations */}
      <section className="bg-beige-warm/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Where to Next
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-navy sm:text-4xl">
              Popular Destinations
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-navy/70">
              Discover our most sought-after retreats across coastal cliffs, royal lakes, and misty mountain peaks.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR_DESTINATIONS.map((dest) => (
              <Link
                key={dest.name}
                to={`/rooms?location=${encodeURIComponent(dest.name)}`}
                className="group relative h-72 overflow-hidden rounded-2xl shadow-soft"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs font-medium uppercase tracking-wider text-gold">
                    {dest.subtitle}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{dest.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold-dark">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-navy">
              Zero Double-Booking Guarantee
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              Transactional database locking ensures your selected dates are reserved exclusively for you the moment you confirm.
            </p>
          </div>
          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold-dark">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-navy">
              Flexible 48-Hour Cancellation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              Plans change. Cancel eligible reservations directly from your StayEase dashboard with instant refund tracking.
            </p>
          </div>
          <div className="card-surface p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold-dark">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-navy">
              Transparent Pricing & Receipts
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              Clear nightly rates, itemized taxes, multiple payment modes, and downloadable booking confirmations.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
