import React from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Maximize2, MapPin, Star, Users, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../services/api';

export default function RoomCard({ room, queryParams = '' }) {
  const primaryImage =
    room.images?.[0]?.image_url ||
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80';

  const detailsUrl = `/rooms/${room.id}${queryParams ? `?${queryParams}` : ''}`;

  return (
    <div className="card-surface group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-card">
      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-beige-warm">
        <img
          src={primaryImage}
          alt={room.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/50 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy shadow-sm backdrop-blur-sm">
            {room.room_type}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
              room.is_available
                ? 'bg-emerald-500/95 text-white'
                : 'bg-red-500/95 text-white'
            }`}
          >
            {room.is_available ? 'Available' : 'Unavailable'}
          </span>
        </div>

        {/* Rating badge */}
        <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1 rounded-full bg-navy/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          <span>{Number(room.rating || 4.8).toFixed(1)}</span>
          {room.review_count > 0 && (
            <span className="text-white/65">({room.review_count})</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1 text-xs font-medium text-gold-dark">
              <MapPin className="h-3.5 w-3.5" />
              {room.location}
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold text-navy line-clamp-1">
              {room.name}
            </h3>
          </div>
        </div>

        {/* Specs */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl bg-beige/80 p-2.5 text-xs text-navy/75">
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-gold-dark shrink-0" />
            <span className="truncate">{room.max_guests} Guests</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-gold-dark shrink-0" />
            <span className="truncate">{room.bed_type}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-gold-dark shrink-0" />
            <span className="truncate">{room.room_size}</span>
          </div>
        </div>

        {/* Facilities pills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {(room.amenities || []).slice(0, 3).map((am) => (
            <span
              key={am.id}
              className="rounded-lg border border-beige-border bg-beige/50 px-2 py-0.5 text-[11px] font-medium text-navy/75"
            >
              {am.name}
            </span>
          ))}
          {(room.amenities || []).length > 3 && (
            <span className="rounded-lg bg-gold-muted/70 px-2 py-0.5 text-[11px] font-medium text-navy">
              +{room.amenities.length - 3} more
            </span>
          )}
        </div>

        {/* Footer price + buttons */}
        <div className="mt-auto pt-5 flex items-end justify-between border-t border-beige-border/70">
          <div>
            <p className="text-xs text-navy/55">Per night</p>
            <p className="text-xl font-bold text-navy">
              {formatCurrency(room.price_per_night)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={detailsUrl}
              className="rounded-xl border border-beige-border px-3.5 py-2 text-xs font-semibold text-navy hover:border-gold hover:bg-beige-warm/50 transition"
            >
              View Details
            </Link>
            <Link
              to={room.is_available ? detailsUrl : '#'}
              className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                room.is_available
                  ? 'bg-navy text-white hover:bg-navy-light'
                  : 'cursor-not-allowed bg-gray-200 text-gray-400'
              }`}
            >
              Book Now
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
