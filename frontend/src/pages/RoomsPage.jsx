import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api';
import RoomCard from '../components/RoomCard';

const ROOM_TYPES = ['All', 'Suite', 'Villa', 'Deluxe', 'Executive', 'Standard'];

export default function RoomsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    room_type: searchParams.get('room_type') || 'All',
    guests: searchParams.get('guests') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    min_rating: searchParams.get('min_rating') || '',
    check_in: searchParams.get('check_in') || '',
    check_out: searchParams.get('check_out') || '',
    sort_by: searchParams.get('sort_by') || 'featured',
  });
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    api.getAmenities().then(setAmenities).catch(() => {});
  }, []);

  const fetchRooms = async (activeFilters, activeFacilities) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        ...activeFilters,
        facilities: activeFacilities.length > 0 ? activeFacilities.join(',') : undefined,
      };
      if (params.room_type === 'All') delete params.room_type;
      const data = await api.getRooms(params);
      setRooms(data);
    } catch (err) {
      setError(err.message || 'Unable to load rooms.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms(filters, selectedFacilities);
  }, [filters.sort_by, filters.room_type, filters.min_rating, selectedFacilities]);

  const handleApplyFilters = (e) => {
    e?.preventDefault();
    const nextParams = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'All') nextParams.set(k, v);
    });
    setSearchParams(nextParams);
    fetchRooms(filters, selectedFacilities);
  };

  const handleReset = () => {
    const clean = {
      location: '',
      room_type: 'All',
      guests: '',
      min_price: '',
      max_price: '',
      min_rating: '',
      check_in: '',
      check_out: '',
      sort_by: 'featured',
    };
    setFilters(clean);
    setSelectedFacilities([]);
    setSearchParams({});
    fetchRooms(clean, []);
  };

  const toggleFacility = (name) => {
    setSelectedFacilities((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const dateQuery = new URLSearchParams();
  if (filters.check_in) dateQuery.set('check_in', filters.check_in);
  if (filters.check_out) dateQuery.set('check_out', filters.check_out);
  if (filters.guests) dateQuery.set('guests', filters.guests);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-beige-border pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            StayEase Collection
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-navy sm:text-4xl">
            Explore Available Rooms
          </h1>
          <p className="mt-1 text-sm text-navy/65">
            {loading ? 'Searching properties...' : `Showing ${rooms.length} curated ${rooms.length === 1 ? 'stay' : 'stays'}`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="btn-outline py-2 px-3.5 text-xs lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-navy/70">Sort:</label>
            <select
              value={filters.sort_by}
              onChange={(e) => setFilters({ ...filters, sort_by: e.target.value })}
              className="input-field w-auto py-2 text-xs font-medium"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Filters Sidebar */}
        <aside
          className={`lg:col-span-1 ${showMobileFilters ? 'block' : 'hidden'} lg:block`}
        >
          <form onSubmit={handleApplyFilters} className="card-surface space-y-6 p-5 sticky top-24">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
                <Filter className="h-4 w-4 text-gold-dark" />
                Filters
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-navy/60 hover:text-navy"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            {/* Location */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy/70">
                Location
              </label>
              <input
                type="text"
                placeholder="e.g. Udaipur, Goa, Mumbai"
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="input-field py-2 text-xs"
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/70">Check-in</label>
                <input
                  type="date"
                  value={filters.check_in}
                  onChange={(e) => setFilters({ ...filters, check_in: e.target.value })}
                  className="input-field px-2 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/70">Check-out</label>
                <input
                  type="date"
                  value={filters.check_out}
                  onChange={(e) => setFilters({ ...filters, check_out: e.target.value })}
                  className="input-field px-2 py-2 text-xs"
                />
              </div>
            </div>

            {/* Room Type */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-navy/70">
                Room Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ROOM_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFilters({ ...filters, room_type: type })}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      filters.room_type === type
                        ? 'bg-navy text-white'
                        : 'border border-beige-border bg-beige/60 text-navy hover:border-gold'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy/70">
                Price Range (₹ / night)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  min={0}
                  value={filters.min_price}
                  onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  min={0}
                  value={filters.max_price}
                  onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                  className="input-field py-2 text-xs"
                />
              </div>
            </div>

            {/* Guests & Rating */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/70">Min Guests</label>
                <select
                  value={filters.guests}
                  onChange={(e) => setFilters({ ...filters, guests: e.target.value })}
                  className="input-field py-2 text-xs"
                >
                  <option value="">Any</option>
                  {[1, 2, 3, 4, 5, 6].map((g) => (
                    <option key={g} value={g}>
                      {g}+ Guests
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/70">Min Rating</label>
                <select
                  value={filters.min_rating}
                  onChange={(e) => setFilters({ ...filters, min_rating: e.target.value })}
                  className="input-field py-2 text-xs"
                >
                  <option value="">Any</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.7">4.7+ Stars</option>
                  <option value="4.9">4.9+ Stars</option>
                </select>
              </div>
            </div>

            {/* Facilities */}
            {amenities.length > 0 && (
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-navy/70">
                  Facilities
                </label>
                <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                  {amenities.map((am) => (
                    <label key={am.id} className="flex cursor-pointer items-center gap-2 text-xs text-navy/80">
                      <input
                        type="checkbox"
                        checked={selectedFacilities.includes(am.name)}
                        onChange={() => toggleFacility(am.name)}
                        className="h-3.5 w-3.5 rounded border-beige-border text-navy focus:ring-gold"
                      />
                      <span>{am.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-2.5 text-xs">
              <Search className="h-3.5 w-3.5" />
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Room Grid */}
        <div className="lg:col-span-3">
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-96 animate-pulse rounded-2xl bg-beige-warm" />
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <div className="card-surface flex flex-col items-center justify-center p-12 text-center">
              <Search className="h-10 w-10 text-gold-dark/60" />
              <h3 className="mt-4 font-display text-xl font-semibold text-navy">
                No matching rooms found
              </h3>
              <p className="mt-2 max-w-md text-sm text-navy/65">
                Try adjusting your price range, clearing some facility filters, or choosing different check-in and check-out dates.
              </p>
              <button onClick={handleReset} className="btn-outline mt-6 text-xs">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} queryParams={dateQuery.toString()} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
