import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          24/7 Concierge
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-navy">Contact StayEase</h1>
        <p className="mt-2 text-sm text-navy/70">
          Have questions about group bookings, airport transfers, or special requests? Our team is here to help.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="card-surface p-6">
            <MapPin className="h-6 w-6 text-gold-dark" />
            <h3 className="mt-3 font-display text-lg font-semibold text-navy">Headquarters</h3>
            <p className="mt-1 text-sm text-navy/70">42 Marine Drive, Churchgate, Mumbai 400020</p>
          </div>
          <div className="card-surface p-6">
            <Phone className="h-6 w-6 text-gold-dark" />
            <h3 className="mt-3 font-display text-lg font-semibold text-navy">Reservations Desk</h3>
            <p className="mt-1 text-sm text-navy/70">+91 22 4890 2210 (Mon–Sun, 24 Hours)</p>
          </div>
          <div className="card-surface p-6">
            <Mail className="h-6 w-6 text-gold-dark" />
            <h3 className="mt-3 font-display text-lg font-semibold text-navy">Email Support</h3>
            <p className="mt-1 text-sm text-navy/70">concierge@stayease.com</p>
          </div>
        </div>

        <div className="card-surface p-7 lg:col-span-2">
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <h3 className="mt-4 font-display text-2xl font-bold text-navy">Message Received!</h3>
              <p className="mt-2 text-sm text-navy/70">
                Our concierge team will respond to your inquiry within 2 hours.
              </p>
              <button onClick={() => setSubmitted(false)} className="btn-outline mt-6 text-xs">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-navy">Send Us a Note</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Your Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy/75">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">Subject</label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy/75">Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input-field"
                />
              </div>
              <button type="submit" className="btn-gold">
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
