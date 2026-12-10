import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  CalendarCheck,
  CreditCard,
  Download,
  Eye,
  Save,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { api, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, loading: authLoading, updateProfile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming'); // upcoming | previous | cancelled | payments | profile
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [profileForm, setProfileForm] = useState({ full_name: '', phone: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bData, pData] = await Promise.all([api.getMyBookings(), api.getMyPayments()]);
      setBookings(bData);
      setPayments(pData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setProfileForm({ full_name: user.full_name, phone: user.phone });
      loadData();
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-beige-warm" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth?redirect=/dashboard" replace />;
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const upcoming = bookings.filter(
    (b) => (b.status === 'Confirmed' || b.status === 'Checked-In') && b.check_out_date >= todayStr
  );
  const previous = bookings.filter(
    (b) => b.status === 'Completed' || (b.status !== 'Cancelled' && b.check_out_date < todayStr)
  );
  const cancelled = bookings.filter((b) => b.status === 'Cancelled');

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    setCancellingId(bookingId);
    try {
      await api.cancelBooking(bookingId);
      await loadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadConfirmation = (b) => {
    const content = [
      '==========================================',
      '        STAYEASE BOOKING CONFIRMATION     ',
      '==========================================',
      `Booking ID     : ${b.booking_code}`,
      `Status         : ${b.status}`,
      `Guest Name     : ${b.guest_name}`,
      `Guest Email    : ${b.guest_email}`,
      `Guest Phone    : ${b.guest_phone}`,
      '------------------------------------------',
      `Room           : ${b.room_name} (${b.room_type})`,
      `Location       : ${b.room_location}`,
      `Check-In       : ${b.check_in_date}`,
      `Check-Out      : ${b.check_out_date}`,
      `Nights / Rooms : ${b.nights} night(s), ${b.num_rooms} room(s)`,
      `Guests         : ${b.num_guests}`,
      '------------------------------------------',
      `Room Rate      : ${formatCurrency(b.price_per_night)} / night`,
      `Taxes (12%)    : ${formatCurrency(b.tax_amount)}`,
      `Total Paid/Due : ${formatCurrency(b.total_price)}`,
      `Payment Status : ${b.latest_payment?.status || 'Pending'} (${b.latest_payment?.payment_method || 'N/A'})`,
      '==========================================',
      'Thank you for choosing StayEase!',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b.booking_code}-confirmation.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      await updateProfile(profileForm);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileMsg(err.message);
    }
  };

  const displayedList =
    activeTab === 'upcoming'
      ? upcoming
      : activeTab === 'previous'
        ? previous
        : cancelled;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-beige-border pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Guest Portal
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-navy">
            Welcome, {user.full_name}
          </h1>
          <p className="text-xs text-navy/65">{user.email} • {user.phone}</p>
        </div>
        <Link to="/rooms" className="btn-gold text-xs">
          Book Another Stay
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-navy/60">Total Bookings</p>
          <p className="mt-1 font-display text-3xl font-bold text-navy">{bookings.length}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-navy/60">Upcoming Stays</p>
          <p className="mt-1 font-display text-3xl font-bold text-emerald-700">{upcoming.length}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-navy/60">Previous Stays</p>
          <p className="mt-1 font-display text-3xl font-bold text-navy">{previous.length}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-navy/60">Cancelled</p>
          <p className="mt-1 font-display text-3xl font-bold text-red-600">{cancelled.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-beige-border pb-3">
        {[
          { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
          { id: 'previous', label: `Previous (${previous.length})` },
          { id: 'cancelled', label: `Cancelled (${cancelled.length})` },
          { id: 'payments', label: `Payment History (${payments.length})` },
          { id: 'profile', label: 'Profile Settings' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-navy text-white'
                : 'bg-white text-navy/70 border border-beige-border hover:border-gold'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-beige-warm" />
        ) : activeTab === 'payments' ? (
          <div className="card-surface overflow-hidden">
            {payments.length === 0 ? (
              <div className="p-10 text-center text-sm text-navy/60">No payment records found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-beige-warm/70 text-navy/70 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Reference</th>
                      <th className="px-5 py-3.5">Booking ID</th>
                      <th className="px-5 py-3.5">Method</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige-border">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-beige/40">
                        <td className="px-5 py-3.5 font-mono font-semibold">{p.payment_reference}</td>
                        <td className="px-5 py-3.5 font-mono">{p.booking_code}</td>
                        <td className="px-5 py-3.5">{p.payment_method}</td>
                        <td className="px-5 py-3.5 font-semibold">{formatCurrency(p.amount)}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-semibold ${
                              p.status === 'Successful'
                                ? 'bg-emerald-100 text-emerald-800'
                                : p.status === 'Refunded'
                                  ? 'bg-blue-100 text-blue-800'
                                  : p.status === 'Failed'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-navy/60">
                          {new Date(p.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === 'profile' ? (
          <form onSubmit={handleProfileSave} className="card-surface max-w-lg space-y-4 p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-navy">
              <User className="h-5 w-5 text-gold-dark" />
              Update Profile Information
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy/75">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy/75">Phone Number</label>
              <input
                type="tel"
                required
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy/75">Email (Read-only)</label>
              <input type="email" disabled value={user.email} className="input-field bg-beige/60 opacity-75" />
            </div>
            {profileMsg && <p className="text-xs font-medium text-emerald-700">{profileMsg}</p>}
            <button type="submit" className="btn-primary text-xs">
              <Save className="h-4 w-4" />
              Save Changes
            </button>
          </form>
        ) : displayedList.length === 0 ? (
          <div className="card-surface p-10 text-center">
            <CalendarCheck className="mx-auto h-10 w-10 text-gold-dark/60" />
            <p className="mt-3 text-sm font-medium text-navy/70">
              No {activeTab} bookings found.
            </p>
            <Link to="/rooms" className="btn-outline mt-4 text-xs">
              Explore Rooms
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedList.map((b) => (
              <div
                key={b.id}
                className="card-surface flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <img
                    src={
                      b.room_image ||
                      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=400&q=80'
                    }
                    alt={b.room_name}
                    className="h-24 w-full rounded-xl object-cover sm:w-32"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-gold-dark">
                        {b.booking_code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          b.status === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'Cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {b.status}
                      </span>
                      {b.latest_payment && (
                        <span className="rounded-full bg-beige-warm px-2.5 py-0.5 text-[11px] font-medium text-navy">
                          <CreditCard className="mr-1 inline h-3 w-3" />
                          {b.latest_payment.status}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-navy">
                      {b.room_name}
                    </h3>
                    <p className="text-xs text-navy/65">
                      {b.room_location} • {b.check_in_date} to {b.check_out_date} ({b.nights} nights)
                    </p>
                    <p className="mt-1 text-sm font-bold text-navy">
                      Total: {formatCurrency(b.total_price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setSelectedBooking(b)}
                    className="btn-outline py-2 px-3 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </button>
                  <button
                    onClick={() => handleDownloadConfirmation(b)}
                    className="btn-outline py-2 px-3 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Receipt
                  </button>
                  {(b.status === 'Confirmed' || b.status === 'Checked-In') && (
                    <button
                      onClick={() => handleCancel(b.id)}
                      disabled={cancellingId === b.id}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {cancellingId === b.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm">
          <div className="card-surface w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-beige-border pb-3">
              <div>
                <p className="font-mono text-xs font-bold text-gold-dark">
                  {selectedBooking.booking_code}
                </p>
                <h3 className="font-display text-xl font-bold text-navy">
                  {selectedBooking.room_name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-1 text-navy/60 hover:bg-beige"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-navy/80">
              <div className="flex justify-between">
                <span>Guest Name</span>
                <span className="font-semibold">{selectedBooking.guest_name}</span>
              </div>
              <div className="flex justify-between">
                <span>Check-in / Check-out</span>
                <span className="font-semibold">
                  {selectedBooking.check_in_date} → {selectedBooking.check_out_date}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Guests / Rooms</span>
                <span className="font-semibold">
                  {selectedBooking.num_guests} Guests, {selectedBooking.num_rooms} Room(s)
                </span>
              </div>
              <div className="flex justify-between">
                <span>Taxes (12%)</span>
                <span className="font-semibold">{formatCurrency(selectedBooking.tax_amount)}</span>
              </div>
              <div className="flex justify-between border-t border-beige-border pt-2 text-sm font-bold text-navy">
                <span>Total Amount</span>
                <span>{formatCurrency(selectedBooking.total_price)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => handleDownloadConfirmation(selectedBooking)}
                className="btn-gold py-2 px-4 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Download Confirmation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
