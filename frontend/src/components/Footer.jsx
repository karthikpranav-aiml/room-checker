import React from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-beige-border bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-navy">
                <BedDouble className="h-5 w-5" />
              </div>
              <span className="font-display text-2xl font-bold text-white">
                Stay<span className="text-gold">Ease</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-white/70">
              Curated luxury suites, coastal villas, and heritage retreats across India.
              Experience seamless real-time availability and effortless booking.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/rooms" className="hover:text-gold transition">
                  Browse All Rooms
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-gold transition">
                  My Bookings & Trips
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-gold transition">
                  About StayEase
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-gold transition">
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Destinations */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold">
              Destinations
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/rooms?location=Udaipur" className="hover:text-gold transition">
                  Udaipur, Rajasthan
                </Link>
              </li>
              <li>
                <Link to="/rooms?location=Goa" className="hover:text-gold transition">
                  North Goa, Goa
                </Link>
              </li>
              <li>
                <Link to="/rooms?location=Manali" className="hover:text-gold transition">
                  Manali, Himachal Pradesh
                </Link>
              </li>
              <li>
                <Link to="/rooms?location=Kerala" className="hover:text-gold transition">
                  Alleppey, Kerala
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Admin */}
          <div className="space-y-3">
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold">
              Concierge Desk
            </h4>
            <p className="flex items-center gap-2.5 text-sm text-white/75">
              <MapPin className="h-4 w-4 text-gold shrink-0" />
              42 Marine Drive, Mumbai 400020
            </p>
            <p className="flex items-center gap-2.5 text-sm text-white/75">
              <Phone className="h-4 w-4 text-gold shrink-0" />
              +91 22 4890 2210
            </p>
            <p className="flex items-center gap-2.5 text-sm text-white/75">
              <Mail className="h-4 w-4 text-gold shrink-0" />
              concierge@stayease.com
            </p>
            <div className="pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 hover:border-gold hover:text-gold transition"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Administrator Portal
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/55 sm:flex-row">
          <p>© {new Date().getFullYear()} StayEase Hospitality Pvt. Ltd. All rights reserved.</p>
          <p>Built with React, Tailwind CSS, FastAPI & MySQL</p>
        </div>
      </div>
    </footer>
  );
}
