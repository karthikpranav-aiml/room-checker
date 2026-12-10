import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  BarChart3,
  BedDouble,
  CalendarCheck,
  Edit3,
  IndianRupee,
  LogOut,
  Plus,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';

const EMPTY_ROOM_FORM = {
  name: '',
  room_type: 'Suite',
  location: '',
  price_per_night: '',
  max_guests: 2,
  bed_type: 'King Bed',
  room_size: '500 sq ft',
  description: '',
  is_available: true,
  featured: false,
  image_urls_text: '',
  amenity_names_text: 'High-Speed Wi-Fi, King Bed, Air Conditioning',
};

export default function AdminDashboardPage() {
  const { admin, adminLogout } = useAuth();
  const [tab, setTab] = useState('overview'); // overview | rooms | bookings | users | reviews
  const [dashboard, setDashboard] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [roomForm, setRoomForm] = useState(EMPTY_ROOM_FORM);
  const [savingRoom, setSavingRoom] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [dash, rList, bList, uList, revList] = await Promise.all([
        api.getAdminDashboard(),
        api.getRooms(),
        api.getAdminBookings(),
        api.getAdminUsers(),
        api.getAdminReviews(),
      ]);
      setDashboard(dash);
      setRooms(rList);
      setBookings(bList);
      setUsers(uList);
      setReviews(revList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (admin) loadAll();
  }, [admin]);

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const openAddRoom = () => {
    setEditingRoomId(null);
    setRoomForm(EMPTY_ROOM_FORM);
    setShowRoomModal(true);
  };

  const openEditRoom = (room) => {
    setEditingRoomId(room.id);
    setRoomForm({
      name: room.name,
      room_type: room.room_type,
      location: room.location,
      price_per_night: String(room.price_per_night),
      max_guests: room.max_guests,
      bed_type: room.bed_type,
      room_size: room.room_size,
      description: room.description,
      is_available: room.is_available,
      featured: room.featured,
      image_urls_text: (room.images || []).map((i) => i.image_url).join('\n'),
      amenity_names_text: (room.amenities || []).map((a) => a.name).join(', '),
    });
    setShowRoomModal(true);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    setSavingRoom(true);
    try {
      const payload = {
        name: roomForm.name,
        room_type: roomForm.room_type,
        location: roomForm.location,
        price_per_night: Number(roomForm.price_per_night),
        max_guests: Number(roomForm.max_guests),
        bed_type: roomForm.bed_type,
        room_size: roomForm.room_size,
        description: roomForm.description,
        is_available: roomForm.is_available,
        featured: roomForm.featured,
        image_urls: roomForm.image_urls_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        amenity_names: roomForm.amenity_names_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingRoomId) {
        await api.updateRoom(editingRoomId, payload);
      } else {
        await api.createRoom(payload);
      }
      setShowRoomModal(false);
      await loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingRoom(false);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm('Delete this room permanently?')) return;
    try {
      await api.deleteRoom(roomId);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleAvailability = async (room) => {
    try {
      await api.updateRoom(room.id, { is_available: !room.is_available });
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBookingStatusChange = async (bookingId, status) => {
    try {
      await api.updateAdminBookingStatus(bookingId, status);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Remove this review?')) return;
    try {
      await api.deleteAdminReview(reviewId);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const stats = dashboard?.stats || {};
  const maxTrendRev = Math.max(...(dashboard?.booking_trends || []).map((t) => t.revenue), 1);
  const maxTypeRev = Math.max(...(dashboard?.revenue_by_room_type || []).map((t) => t.revenue), 1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-beige-border pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            StayEase Operations
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-navy">
            Administrator Dashboard
          </h1>
          <p className="text-xs text-navy/65">Signed in as {admin.full_name} ({admin.email})</p>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={openAddRoom} className="btn-gold py-2.5 px-4 text-xs">
            <Plus className="h-4 w-4" />
            Add New Room
          </button>
          <button onClick={adminLogout} className="btn-outline py-2.5 px-4 text-xs">
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-navy/60">
            <span className="text-xs font-medium">Total Rooms</span>
            <BedDouble className="h-4 w-4 text-gold-dark" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-navy">{stats.total_rooms ?? 0}</p>
        </div>
        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-navy/60">
            <span className="text-xs font-medium">Available Rooms</span>
            <BedDouble className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-700">{stats.available_rooms ?? 0}</p>
        </div>
        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-navy/60">
            <span className="text-xs font-medium">Occupied Today</span>
            <Users className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-amber-700">{stats.occupied_rooms ?? 0}</p>
        </div>
        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-navy/60">
            <span className="text-xs font-medium">Total Bookings</span>
            <CalendarCheck className="h-4 w-4 text-gold-dark" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-navy">{stats.total_bookings ?? 0}</p>
        </div>
        <div className="card-surface col-span-2 p-4 lg:col-span-1">
          <div className="flex items-center justify-between text-navy/60">
            <span className="text-xs font-medium">Total Revenue</span>
            <IndianRupee className="h-4 w-4 text-gold-dark" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-navy">
            {formatCurrency(stats.total_revenue ?? 0)}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-beige-border pb-3">
        {[
          { id: 'overview', label: 'Analytics & Charts' },
          { id: 'rooms', label: `Manage Rooms (${rooms.length})` },
          { id: 'bookings', label: `Reservations (${bookings.length})` },
          { id: 'users', label: `Users (${users.length})` },
          { id: 'reviews', label: `Reviews (${reviews.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-navy text-white'
                : 'border border-beige-border bg-white text-navy/75 hover:border-gold'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-beige-warm" />
      ) : (
        <div className="mt-6">
          {/* Overview & Charts */}
          {tab === 'overview' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="card-surface p-6">
                <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-navy">
                  <BarChart3 className="h-5 w-5 text-gold-dark" />
                  Booking Trends & Monthly Revenue
                </h3>
                <div className="mt-6 space-y-4">
                  {(dashboard?.booking_trends || []).map((item) => (
                    <div key={item.month} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span>{item.month} ({item.bookings} bookings)</span>
                        <span className="font-bold text-navy">{formatCurrency(item.revenue)}</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-beige-warm">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-navy to-gold transition-all duration-500"
                          style={{ width: `${Math.max((item.revenue / maxTrendRev) * 100, 8)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-surface p-6">
                <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-navy">
                  <IndianRupee className="h-5 w-5 text-gold-dark" />
                  Revenue Analytics by Room Category
                </h3>
                <div className="mt-6 space-y-4">
                  {(dashboard?.revenue_by_room_type || []).map((item) => (
                    <div key={item.room_type} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span>{item.room_type} ({item.bookings} bookings)</span>
                        <span className="font-bold text-navy">{formatCurrency(item.revenue)}</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-beige-warm">
                        <div
                          className="h-full rounded-full bg-gold transition-all duration-500"
                          style={{ width: `${Math.max((item.revenue / maxTypeRev) * 100, 8)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Manage Rooms */}
          {tab === 'rooms' && (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-beige-warm/80 text-navy/70 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Room</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Location</th>
                      <th className="px-5 py-3.5">Price/Night</th>
                      <th className="px-5 py-3.5">Availability</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige-border">
                    {rooms.map((r) => (
                      <tr key={r.id} className="hover:bg-beige/40">
                        <td className="px-5 py-3.5 font-semibold text-navy">{r.name}</td>
                        <td className="px-5 py-3.5">{r.room_type}</td>
                        <td className="px-5 py-3.5">{r.location}</td>
                        <td className="px-5 py-3.5 font-semibold">{formatCurrency(r.price_per_night)}</td>
                        <td className="px-5 py-3.5">
                          <button
                            onClick={() => handleToggleAvailability(r)}
                            className={`rounded-full px-3 py-1 font-semibold transition ${
                              r.is_available
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-red-100 text-red-800 hover:bg-red-200'
                            }`}
                          >
                            {r.is_available ? 'Available' : 'Unavailable'}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          <button
                            onClick={() => openEditRoom(r)}
                            className="inline-flex items-center gap-1 rounded-lg border border-beige-border px-2.5 py-1.5 hover:border-gold"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteRoom(r.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Reservations */}
          {tab === 'bookings' && (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-beige-warm/80 text-navy/70 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Booking ID</th>
                      <th className="px-5 py-3.5">Guest</th>
                      <th className="px-5 py-3.5">Room</th>
                      <th className="px-5 py-3.5">Dates</th>
                      <th className="px-5 py-3.5">Total</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige-border">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-beige/40">
                        <td className="px-5 py-3.5 font-mono font-bold text-gold-dark">{b.booking_code}</td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-navy">{b.guest_name}</p>
                          <p className="text-[11px] text-navy/60">{b.guest_email}</p>
                        </td>
                        <td className="px-5 py-3.5">{b.room_name}</td>
                        <td className="px-5 py-3.5">
                          {b.check_in_date} → {b.check_out_date}
                        </td>
                        <td className="px-5 py-3.5 font-semibold">{formatCurrency(b.total_price)}</td>
                        <td className="px-5 py-3.5">
                          <select
                            value={b.status}
                            onChange={(e) => handleBookingStatusChange(b.id, e.target.value)}
                            className="input-field w-auto py-1.5 text-xs font-semibold"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Checked-In">Checked-In</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users */}
          {tab === 'users' && (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-beige-warm/80 text-navy/70 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Phone</th>
                      <th className="px-5 py-3.5">Bookings</th>
                      <th className="px-5 py-3.5">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige-border">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-beige/40">
                        <td className="px-5 py-3.5 font-semibold text-navy">{u.full_name}</td>
                        <td className="px-5 py-3.5">{u.email}</td>
                        <td className="px-5 py-3.5">{u.phone}</td>
                        <td className="px-5 py-3.5 font-semibold">{u.bookings_count}</td>
                        <td className="px-5 py-3.5 text-navy/60">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Reviews */}
          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="card-surface flex items-start justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-navy">{rev.user_name}</span>
                      <span className="text-navy/50">on</span>
                      <span className="font-semibold text-gold-dark">{rev.room_name}</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-beige px-2 py-0.5 font-semibold">
                        <Star className="h-3 w-3 fill-gold text-gold" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-navy/80">{rev.comment}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteReview(rev.id)}
                    className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100"
                    title="Delete review"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Room Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm">
          <div className="card-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-beige-border pb-3">
              <h3 className="font-display text-xl font-bold text-navy">
                {editingRoomId ? 'Edit Room Details' : 'Add New Room'}
              </h3>
              <button onClick={() => setShowRoomModal(false)} className="p-1 text-navy/60 hover:text-navy">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Room Name</label>
                  <input
                    type="text"
                    required
                    value={roomForm.name}
                    onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Room Type</label>
                  <select
                    value={roomForm.room_type}
                    onChange={(e) => setRoomForm({ ...roomForm, room_type: e.target.value })}
                    className="input-field"
                  >
                    {['Suite', 'Villa', 'Deluxe', 'Executive', 'Standard'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Location</label>
                  <input
                    type="text"
                    required
                    value={roomForm.location}
                    onChange={(e) => setRoomForm({ ...roomForm, location: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Price / Night (₹)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={roomForm.price_per_night}
                    onChange={(e) => setRoomForm({ ...roomForm, price_per_night: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Max Guests</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={20}
                    value={roomForm.max_guests}
                    onChange={(e) => setRoomForm({ ...roomForm, max_guests: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Bed Type</label>
                  <input
                    type="text"
                    required
                    value={roomForm.bed_type}
                    onChange={(e) => setRoomForm({ ...roomForm, bed_type: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Room Size</label>
                  <input
                    type="text"
                    required
                    value={roomForm.room_size}
                    onChange={(e) => setRoomForm({ ...roomForm, room_size: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={roomForm.description}
                  onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">
                  Image URLs (one per line)
                </label>
                <textarea
                  rows={2}
                  placeholder="https://images.unsplash.com/..."
                  value={roomForm.image_urls_text}
                  onChange={(e) => setRoomForm({ ...roomForm, image_urls_text: e.target.value })}
                  className="input-field text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">
                  Facilities (comma-separated)
                </label>
                <input
                  type="text"
                  value={roomForm.amenity_names_text}
                  onChange={(e) => setRoomForm({ ...roomForm, amenity_names_text: e.target.value })}
                  className="input-field text-xs"
                />
              </div>

              <div className="flex items-center gap-6 text-xs font-medium text-navy">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={roomForm.is_available}
                    onChange={(e) => setRoomForm({ ...roomForm, is_available: e.target.checked })}
                  />
                  Available for Booking
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={roomForm.featured}
                    onChange={(e) => setRoomForm({ ...roomForm, featured: e.target.checked })}
                  />
                  Featured on Home Page
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowRoomModal(false)} className="btn-outline text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={savingRoom} className="btn-gold text-xs">
                  {savingRoom ? 'Saving...' : editingRoomId ? 'Update Room' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
