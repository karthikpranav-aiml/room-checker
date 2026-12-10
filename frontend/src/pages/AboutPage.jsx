import React from 'react';
import { Link } from 'react-router-dom';
import { Award, BedDouble, Globe, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          Our Story
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-navy sm:text-5xl">
          Reimagining Boutique Hospitality
        </h1>
        <p className="mt-4 text-base leading-relaxed text-navy/75">
          StayEase connects discerning travelers with handpicked heritage palaces, coastal villas,
          and mountain sanctuaries — backed by real-time availability, transparent pricing, and zero double-booking guarantees.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="card-surface p-7">
          <Award className="h-8 w-8 text-gold-dark" />
          <h3 className="mt-4 font-display text-xl font-semibold text-navy">Curated Quality</h3>
          <p className="mt-2 text-sm text-navy/70">
            Every StayEase property is vetted for architectural character, spotless comfort, and warm local hospitality.
          </p>
        </div>
        <div className="card-surface p-7">
          <ShieldCheck className="h-8 w-8 text-gold-dark" />
          <h3 className="mt-4 font-display text-xl font-semibold text-navy">Transactional Reliability</h3>
          <p className="mt-2 text-sm text-navy/70">
            Built with atomic database reservation locking so your dates are never double-booked.
          </p>
        </div>
        <div className="card-surface p-7">
          <Globe className="h-8 w-8 text-gold-dark" />
          <h3 className="mt-4 font-display text-xl font-semibold text-navy">Across India’s Finest Destinations</h3>
          <p className="mt-2 text-sm text-navy/70">
            From Udaipur’s royal lakes to Goa’s cliffs and Manali’s pine valleys, discover stays crafted for memorable journeys.
          </p>
        </div>
      </div>

      <div className="card-surface flex flex-col items-center justify-between gap-6 bg-navy p-8 text-white sm:flex-row">
        <div>
          <h2 className="font-display text-2xl font-bold">Ready for your next escape?</h2>
          <p className="mt-1 text-sm text-white/75">
            Browse our live collection and lock in your dates in under two minutes.
          </p>
        </div>
        <Link to="/rooms" className="btn-gold shrink-0">
          <BedDouble className="h-4 w-4" />
          Explore Rooms
        </Link>
      </div>
    </div>
  );
}
