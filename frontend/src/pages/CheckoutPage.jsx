import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  Printer,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { api, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (GPay / PhonePe / BHIM)', icon: Smartphone },
  { id: 'Credit Card', label: 'Credit Card', icon: CreditCard },
  { id: 'Debit Card', label: 'Debit Card', icon: CreditCard },
  { id: 'Cash at Hotel', label: 'Cash at Hotel', icon: Banknote },
];

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const roomId = searchParams.get('roomId');
  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const guests = Number(searchParams.get('guests') || 2);
  const numRooms = Number(searchParams.get('numRooms') || 1);

  const [room, setRoom] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1); // 1: Guest Details, 2: Payment, 3: Confirmation
  const [error, setError] = useState('');

  const [guestForm, setGuestForm] = useState({
    guest_name: user?.full_name || '',
    guest_email: user?.email || '',
    guest_phone: user?.phone || '',
    special_requests: '',
  });

  const [booking, setBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [simulateOutcome, setSimulateOutcome] = useState('Successful');
  const [upiId, setUpiId] = useState('');
  const [payment, setPayment] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate(`/auth?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    if (!roomId || !checkIn || !checkOut) {
      navigate('/rooms');
      return;
    }

    Promise.all([
      api.getRoom(roomId),
      api.checkAvailability(roomId, checkIn, checkOut, numRooms),
    ])
      .then(([roomData, availData]) => {
        setRoom(roomData);
        setAvailability(availData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [roomId, checkIn, checkOut, numRooms, user, navigate]);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const created = await api.createBooking({
        room_id: Number(roomId),
        check_in_date: checkIn,
        check_out_date: checkOut,
        num_guests: guests,
        num_rooms: numRooms,
        guest_name: guestForm.guest_name,
        guest_email: guestForm.guest_email,
        guest_phone: guestForm.guest_phone,
        special_requests: guestForm.special_requests || null,
      });
      setBooking(created);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Could not create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompletePayment = async (e) => {
    e.preventDefault();
    if (!booking) return;
    setSubmitting(true);
    setError('');
    try {
      const paid = await api.createPayment({
        booking_id: booking.id,
        payment_method: paymentMethod,
        simulate_outcome: paymentMethod === 'Cash at Hotel' ? 'Pending' : simulateOutcome,
      });
      setPayment(paid);
      setStep(3);
    } catch (err) {
      setError(err.message || 'Payment failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="h-80 animate-pulse rounded-2xl bg-beige-warm" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Progress Steps */}
      <div className="mb-8 flex items-center justify-center gap-4 text-xs font-semibold">
        {['1. Guest Details', '2. Simulated Payment', '3. Confirmation'].map((label, idx) => {
          const active = step === idx + 1;
          const done = step > idx + 1;
          return (
            <div
              key={label}
              className={`flex items-center gap-2 rounded-full px-4 py-2 ${
                active
                  ? 'bg-navy text-white'
                  : done
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-beige-warm text-navy/50'
              }`}
            >
              <span>{label}</span>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {step === 1 && room && availability && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <form onSubmit={handleConfirmBooking} className="card-surface space-y-5 p-6 lg:col-span-2">
            <h1 className="font-display text-2xl font-bold text-navy">Guest Reservation Details</h1>
            <p className="text-xs text-navy/65">
              Please verify your contact information for your StayEase reservation confirmation.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">Full Name</label>
                <input
                  type="text"
                  required
                  value={guestForm.guest_name}
                  onChange={(e) => setGuestForm({ ...guestForm, guest_name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">Email Address</label>
                <input
                  type="email"
                  required
                  value={guestForm.guest_email}
                  onChange={(e) => setGuestForm({ ...guestForm, guest_email: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy/75">Phone Number</label>
              <input
                type="tel"
                required
                value={guestForm.guest_phone}
                onChange={(e) => setGuestForm({ ...guestForm, guest_phone: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy/75">
                Special Requests (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Early check-in, airport pickup, dietary preferences..."
                value={guestForm.special_requests}
                onChange={(e) => setGuestForm({ ...guestForm, special_requests: e.target.value })}
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !availability.available}
              className="btn-gold w-full py-3.5 text-sm font-bold"
            >
              {submitting ? 'Securing Room Lock...' : 'Confirm Booking & Proceed to Payment'}
            </button>
          </form>

          {/* Summary Card */}
          <div className="card-surface h-fit space-y-4 p-6">
            <img
              src={room.images?.[0]?.image_url}
              alt={room.name}
              className="h-40 w-full rounded-xl object-cover"
            />
            <div>
              <p className="text-xs font-semibold text-gold-dark">{room.location}</p>
              <h3 className="font-display text-lg font-bold text-navy">{room.name}</h3>
            </div>
            <div className="space-y-1.5 border-t border-beige-border pt-3 text-xs text-navy/75">
              <div className="flex justify-between">
                <span>Check-in</span>
                <span className="font-semibold text-navy">{checkIn}</span>
              </div>
              <div className="flex justify-between">
                <span>Check-out</span>
                <span className="font-semibold text-navy">{checkOut}</span>
              </div>
              <div className="flex justify-between">
                <span>Guests / Rooms</span>
                <span className="font-semibold text-navy">
                  {guests} Guests • {numRooms} Room(s)
                </span>
              </div>
            </div>
            <div className="space-y-1.5 border-t border-beige-border pt-3 text-xs">
              <div className="flex justify-between text-navy/75">
                <span>Subtotal ({availability.nights} nights)</span>
                <span>{formatCurrency(availability.subtotal)}</span>
              </div>
              <div className="flex justify-between text-navy/75">
                <span>Taxes (12% GST)</span>
                <span>{formatCurrency(availability.tax_amount)}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-navy">
                <span>Total Payable</span>
                <span>{formatCurrency(availability.total_price)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 2 && booking && (
        <div className="mx-auto max-w-2xl card-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-beige-border pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-900">
                <Lock className="h-3 w-3" />
                Simulated Payment Gateway (Razorpay-Ready Architecture)
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy">Complete Payment</h2>
              <p className="text-xs text-navy/60">
                Booking ID: <span className="font-mono font-semibold text-navy">{booking.booking_code}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-navy/60">Amount Due</p>
              <p className="text-2xl font-bold text-navy">{formatCurrency(booking.total_price)}</p>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900">
            <strong>Development Mode Notice:</strong> This is a simulated payment gateway. Do not enter real card numbers or sensitive banking credentials.
          </div>

          <form onSubmit={handleCompletePayment} className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                const selected = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm font-medium transition ${
                      selected
                        ? 'border-gold bg-gold-muted/40 text-navy shadow-sm'
                        : 'border-beige-border bg-white text-navy/75 hover:border-gold/60'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${selected ? 'text-gold-dark' : 'text-navy/50'}`} />
                    <span>{pm.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'UPI' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">
                  Simulated UPI ID (e.g. demo@okaxis)
                </label>
                <input
                  type="text"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="input-field"
                />
              </div>
            )}

            {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
              <div className="rounded-xl border border-beige-border bg-beige/60 p-4 text-xs text-navy/75">
                Card credentials are intentionally not collected or stored in simulated mode. Click pay below to simulate the gateway response.
              </div>
            )}

            {paymentMethod !== 'Cash at Hotel' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">
                  Simulate Gateway Outcome (For Testing)
                </label>
                <select
                  value={simulateOutcome}
                  onChange={(e) => setSimulateOutcome(e.target.value)}
                  className="input-field"
                >
                  <option value="Successful">Successful Payment</option>
                  <option value="Pending">Pending Verification</option>
                  <option value="Failed">Failed Transaction</option>
                </select>
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-gold w-full py-3.5 text-sm font-bold">
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Processing Payment...' : `Pay ${formatCurrency(booking.total_price)}`}
            </button>
          </form>
        </div>
      )}

      {step === 3 && booking && payment && (
        <div className="mx-auto max-w-2xl card-surface p-8 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-navy">Booking Confirmed!</h1>
            <p className="mt-2 text-sm text-navy/70">
              Your reservation at <strong>{booking.room_name}</strong> is locked in.
            </p>
          </div>

          <div className="rounded-2xl border border-beige-border bg-beige/70 p-5 text-left text-xs space-y-2.5">
            <div className="flex justify-between">
              <span className="text-navy/60">Booking ID</span>
              <span className="font-mono font-bold text-navy">{booking.booking_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy/60">Payment Reference</span>
              <span className="font-mono font-semibold text-navy">{payment.payment_reference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy/60">Payment Method</span>
              <span className="font-semibold text-navy">{payment.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-navy/60">Payment Status</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  payment.status === 'Successful'
                    ? 'bg-emerald-100 text-emerald-800'
                    : payment.status === 'Failed'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                }`}
              >
                {payment.status}
              </span>
            </div>
            <div className="flex justify-between border-t border-beige-border pt-2 text-sm font-bold text-navy">
              <span>Total Amount</span>
              <span>{formatCurrency(booking.total_price)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button onClick={() => window.print()} className="btn-outline text-xs">
              <Printer className="h-4 w-4" />
              Print / Save Confirmation
            </button>
            <Link to="/dashboard" className="btn-primary text-xs">
              View in My Bookings
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
