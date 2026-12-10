import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BedDouble,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Maximize2,
  ShieldAlert,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { api, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function RoomDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [room, setRoom] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookedRanges, setBookedRanges] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking panel state
  const [checkIn, setCheckIn] = useState(searchParams.get('check_in') || todayStr);
  const [checkOut, setCheckOut] = useState(searchParams.get('check_out') || tomorrowStr);
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2);
  const [numRooms, setNumRooms] = useState(Number(searchParams.get('num_rooms')) || 1);
  const [availability, setAvailability] = useState(null);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [availError, setAvailError] = useState('');

  // Calendar month state
  const [calDate, setCalDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getRoom(id),
      api.getRoomReviews(id),
      api.getBookedDates(id),
    ])
      .then(([roomData, reviewsData, datesData]) => {
        setRoom(roomData);
        setReviews(reviewsData);
        setBookedRanges(datesData);
      })
      .catch((err) => setError(err.message || 'Room not found'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!room || !checkIn || !checkOut) return;
    setCheckingAvail(true);
    setAvailError('');
    api
      .checkAvailability(room.id, checkIn, checkOut, numRooms)
      .then((res) => setAvailability(res))
      .catch((err) => {
        setAvailability(null);
        setAvailError(err.message);
      })
      .finally(() => setCheckingAvail(false));
  }, [room, checkIn, checkOut, numRooms]);

  const isDateBooked = (isoStr) => {
    return bookedRanges.some(
      (range) => isoStr >= range.check_in_date && isoStr < range.check_out_date
    );
  };

  const calendarDays = useMemo(() => {
    const year = calDate.getFullYear();
    const month = calDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const iso = `${year}-${mm}-${dd}`;
      cells.push({ day: d, iso, booked: isDateBooked(iso), past: iso < todayStr });
    }
    return cells;
  }, [calDate, bookedRanges, todayStr]);

  const handleProceedToBook = () => {
    if (!availability?.available) return;
    const params = new URLSearchParams({
      roomId: String(room.id),
      checkIn,
      checkOut,
      guests: String(guests),
      numRooms: String(numRooms),
    });
    if (!user) {
      navigate(`/auth?redirect=${encodeURIComponent(`/checkout?${params.toString()}`)}`);
      return;
    }
    navigate(`/checkout?${params.toString()}`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setSubmittingReview(true);
    setReviewMsg('');
    try {
      const created = await api.createReview(room.id, {
        room_id: room.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviews([created, ...reviews]);
      setReviewComment('');
      setReviewMsg('Thank you! Your review has been published.');
    } catch (err) {
      setReviewMsg(err.message || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl bg-beige-warm" />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h2 className="mt-4 font-display text-2xl font-bold text-navy">{error || 'Room not found'}</h2>
        <button onClick={() => navigate('/rooms')} className="btn-primary mt-6">
          Back to Explore Rooms
        </button>
      </div>
    );
  }

  const images = room.images?.length
    ? room.images
    : [{ id: 0, image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80' }];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-dark">
            <span>{room.room_type}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {room.location}
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-navy sm:text-4xl">
            {room.name}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-beige-border bg-white px-3.5 py-2 text-sm font-semibold text-navy shadow-sm">
            <Star className="h-4 w-4 fill-gold text-gold" />
            <span>{Number(room.rating || 4.8).toFixed(1)}</span>
            <span className="text-xs font-normal text-navy/60">({reviews.length} reviews)</span>
          </div>
          <span
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
              room.is_available ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {room.is_available ? 'Accepting Bookings' : 'Currently Unavailable'}
          </span>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="relative h-80 overflow-hidden rounded-2xl bg-beige-warm sm:h-[440px] lg:col-span-3">
          <img
            src={images[activeImage]?.image_url}
            alt={room.name}
            className="h-full w-full object-cover transition-all duration-500"
          />
        </div>
        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          {images.slice(0, 3).map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveImage(idx)}
              className={`relative h-24 overflow-hidden rounded-xl border-2 transition sm:h-32 lg:h-[138px] ${
                activeImage === idx ? 'border-gold shadow-md' : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img src={img.image_url} alt={`${room.name} ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sticky Booking Panel */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* Left Details */}
        <div className="space-y-8 lg:col-span-2">
          {/* Quick Specs */}
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-beige-border bg-white p-5 sm:grid-cols-4">
            <div>
              <p className="text-xs text-navy/55">Capacity</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-navy">
                <Users className="h-4 w-4 text-gold-dark" />
                Up to {room.max_guests} Guests
              </p>
            </div>
            <div>
              <p className="text-xs text-navy/55">Bed Configuration</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-navy">
                <BedDouble className="h-4 w-4 text-gold-dark" />
                {room.bed_type}
              </p>
            </div>
            <div>
              <p className="text-xs text-navy/55">Room Size</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-navy">
                <Maximize2 className="h-4 w-4 text-gold-dark" />
                {room.room_size}
              </p>
            </div>
            <div>
              <p className="text-xs text-navy/55">Check-in / Out</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-navy">
                <Clock className="h-4 w-4 text-gold-dark" />
                {room.check_in_time} / {room.check_out_time}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="card-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-navy">About This Sanctuary</h2>
            <p className="mt-3 text-sm leading-relaxed text-navy/80">{room.description}</p>
          </div>

          {/* Facilities */}
          <div className="card-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-navy">Room Facilities & Amenities</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(room.amenities || []).map((am) => (
                <div
                  key={am.id}
                  className="flex items-center gap-2.5 rounded-xl border border-beige-border bg-beige/50 px-3.5 py-2.5 text-sm font-medium text-navy"
                >
                  <Sparkles className="h-4 w-4 text-gold-dark shrink-0" />
                  <span>{am.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Availability Calendar */}
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-navy">Availability Calendar</h2>
                <p className="text-xs text-navy/60">Live reservation status for upcoming dates</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCalDate(new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1))
                  }
                  className="rounded-lg border border-beige-border p-1.5 hover:bg-beige"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[130px] text-center text-sm font-semibold text-navy">
                  {calDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalDate(new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1))
                  }
                  className="rounded-lg border border-beige-border p-1.5 hover:bg-beige"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-navy/55">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
              {calendarDays.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const isSelected = cell.iso >= checkIn && cell.iso < checkOut;
                return (
                  <div
                    key={cell.iso}
                    className={`rounded-lg py-2 font-medium transition ${
                      cell.past
                        ? 'bg-gray-100 text-gray-400'
                        : cell.booked
                          ? 'bg-red-100 text-red-700 line-through'
                          : isSelected
                            ? 'bg-gold text-navy font-bold'
                            : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {cell.day}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-navy/70">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-emerald-100 border border-emerald-300" /> Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-red-100 border border-red-300" /> Booked
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-gold" /> Your Selection
              </span>
            </div>
          </div>

          {/* Cancellation Policy */}
          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-navy">
              <ShieldAlert className="h-5 w-5 text-gold-dark" />
              House Rules & Cancellation Policy
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-navy/75">
              {room.cancellation_policy}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2 text-xs text-navy/70 sm:grid-cols-2">
              <p>• Check-in time: {room.check_in_time}</p>
              <p>• Check-out time: {room.check_out_time}</p>
              <p>• Government-issued photo ID required at check-in</p>
              <p>• Non-smoking interior rooms</p>
            </div>
          </div>

          {/* Customer Reviews */}
          <div className="card-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-navy">
              Guest Reviews ({reviews.length})
            </h2>

            {user && (
              <form onSubmit={handleReviewSubmit} className="mt-4 rounded-xl bg-beige/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-navy/70">
                    Share Your Experience
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-0.5"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= reviewRating ? 'fill-gold text-gold' : 'text-navy/25'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  minLength={5}
                  placeholder="Write a review about this room..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="input-field text-xs"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-700">{reviewMsg}</span>
                  <button type="submit" disabled={submittingReview} className="btn-primary py-2 px-4 text-xs">
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-navy/60">No guest reviews yet. Be the first to review this stay!</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-beige-border/70 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-navy">{rev.user_name}</p>
                      <div className="flex items-center gap-1 text-xs font-semibold text-navy">
                        <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                        <span>{rev.rating}.0</span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm text-navy/75">{rev.comment}</p>
                    <p className="mt-1 text-[11px] text-navy/45">
                      {new Date(rev.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sticky Booking Panel */}
        <div className="lg:col-span-1">
          <div className="card-surface sticky top-24 p-6 space-y-5 border-t-4 border-t-gold">
            <div className="flex items-baseline justify-between border-b border-beige-border pb-4">
              <div>
                <span className="text-2xl font-bold text-navy">
                  {formatCurrency(room.price_per_night)}
                </span>
                <span className="text-xs text-navy/60"> / night</span>
              </div>
              <span className="text-xs font-medium text-navy/60">+ 12% GST</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-navy/70">
                  <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                  Check-in
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="input-field px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-navy/70">
                  <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                  Check-out
                </label>
                <input
                  type="date"
                  min={checkIn || todayStr}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="input-field px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/70">Guests</label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="input-field py-2 text-xs"
                >
                  {Array.from({ length: room.max_guests * numRooms }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/70">Rooms</label>
                <select
                  value={numRooms}
                  onChange={(e) => setNumRooms(Number(e.target.value))}
                  className="input-field py-2 text-xs"
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Room' : 'Rooms'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Live Availability Status */}
            {checkingAvail ? (
              <div className="rounded-xl bg-beige p-3 text-xs text-navy/70">
                Checking real-time availability...
              </div>
            ) : availError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {availError}
              </div>
            ) : availability ? (
              <div className="space-y-3">
                <div
                  className={`flex items-start gap-2 rounded-xl p-3 text-xs font-medium ${
                    availability.available
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {availability.available ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  )}
                  <span>{availability.message}</span>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 rounded-xl bg-beige/70 p-4 text-xs">
                  <div className="flex justify-between text-navy/75">
                    <span>
                      {formatCurrency(availability.price_per_night)} × {availability.nights} night(s)
                      {numRooms > 1 ? ` × ${numRooms} rooms` : ''}
                    </span>
                    <span className="font-medium text-navy">{formatCurrency(availability.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-navy/75">
                    <span>Applicable Taxes (12% GST)</span>
                    <span className="font-medium text-navy">{formatCurrency(availability.tax_amount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-beige-border pt-2 text-sm font-bold text-navy">
                    <span>Total Price</span>
                    <span>{formatCurrency(availability.total_price)}</span>
                  </div>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleProceedToBook}
              disabled={!availability?.available || checkingAvail}
              className="btn-gold w-full py-3.5 text-sm font-bold shadow-sm"
            >
              {user ? 'Book Now' : 'Login & Book Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
