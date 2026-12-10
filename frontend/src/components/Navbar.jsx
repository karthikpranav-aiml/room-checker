import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BedDouble, Menu, X, User, LogOut, ShieldCheck, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, admin, logout, adminLogout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/rooms', label: 'Explore Rooms' },
    { to: '/dashboard', label: 'My Bookings' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-beige-border bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold shadow-sm transition-transform duration-200 group-hover:scale-105">
            <BedDouble className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-navy">
              Stay<span className="text-gold-dark">Ease</span>
            </span>
            <p className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-navy/50 sm:block">
              Smart Luxury Stays
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-gold-dark underline decoration-gold decoration-2 underline-offset-8'
                    : 'text-navy/75 hover:text-navy'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {admin ? (
            <div className="flex items-center gap-2">
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold/15 px-3.5 py-2 text-xs font-semibold text-navy hover:bg-gold/25 transition"
              >
                <ShieldCheck className="h-4 w-4 text-gold-dark" />
                Admin Panel
              </Link>
              <button
                onClick={adminLogout}
                className="rounded-xl border border-beige-border px-3 py-2 text-xs font-medium text-navy/70 hover:text-navy"
              >
                Exit Admin
              </button>
            </div>
          ) : null}

          {user ? (
            <div className="flex items-center gap-2.5">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-beige-border bg-beige/60 px-3.5 py-2 text-sm font-medium text-navy hover:border-gold transition"
              >
                <User className="h-4 w-4 text-gold-dark" />
                <span className="max-w-[130px] truncate">{user.full_name}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Logout"
                className="inline-flex items-center gap-1.5 rounded-xl border border-beige-border px-3 py-2 text-sm font-medium text-navy/70 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn-primary py-2.5 px-5 text-sm">
              Login / Register
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-beige-border p-2 text-navy md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-beige-border bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-beige-warm text-navy font-semibold' : 'text-navy/75 hover:bg-beige'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="my-2 border-t border-beige-border pt-3 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-beige px-3 py-2.5 text-sm font-medium text-navy"
                  >
                    <CalendarCheck className="h-4 w-4 text-gold-dark" />
                    {user.full_name} — Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Login / Register
                </Link>
              )}

              <Link
                to={admin ? '/admin/dashboard' : '/admin/login'}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-beige-border px-3 py-2 text-xs font-medium text-navy/70"
              >
                <ShieldCheck className="h-4 w-4 text-gold-dark" />
                {admin ? 'Admin Dashboard' : 'Admin Portal'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
