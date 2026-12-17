import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Menu,
  X,
  PlusCircle,
  LayoutDashboard,
  ShieldCheck,
  User,
  LogOut,
  CalendarDays,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    toast.info('You have been logged out.');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-white' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-navy-950/90 backdrop-blur-xl border-b border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus:outline-none"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-9 h-9 rounded-xl btn-gradient flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight text-white">
              EVENT<span className="text-gradient">IFY</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/events" className={navLinkClass}>
              Explore Events
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
            {(user?.role === 'organizer' || user?.role === 'admin') && (
              <NavLink to="/events/create" className={navLinkClass}>
                Create Event
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/dashboard" className={navLinkClass}>
                My Bookings
              </NavLink>
            )}
            {(user?.role === 'organizer' || user?.role === 'admin') && (
              <NavLink to="/organizer/dashboard" className={navLinkClass}>
                Organizer Hub
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                Admin Console
              </NavLink>
            )}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-200 hover:text-white transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white btn-gradient shadow-glow transition transform hover:-translate-y-0.5"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white transition"
                  aria-expanded={menuOpen}
                  aria-label="Open user menu"
                >
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-xs font-bold uppercase">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div className="text-left leading-tight">
                    <p className="text-xs font-semibold text-white max-w-[120px] truncate">
                      {user.name}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-violet-300 font-semibold">
                      {user.role}
                    </p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {menuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-navy-900 border border-white/10 shadow-2xl py-2 text-sm text-slate-200"
                    onMouseLeave={() => setMenuOpen(false)}
                  >
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/5 hover:text-white"
                    >
                      <LayoutDashboard className="w-4 h-4 text-violet-400" />
                      User Dashboard
                    </Link>
                    {(user.role === 'organizer' || user.role === 'admin') && (
                      <>
                        <Link
                          to="/organizer/dashboard"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/5 hover:text-white"
                        >
                          <CalendarDays className="w-4 h-4 text-blue-400" />
                          Organizer Dashboard
                        </Link>
                        <Link
                          to="/events/create"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/5 hover:text-white"
                        >
                          <PlusCircle className="w-4 h-4 text-emerald-400" />
                          Create New Event
                        </Link>
                      </>
                    )}
                    {user.role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/5 hover:text-white"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/5 hover:text-white"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      Profile Settings
                    </Link>
                    <div className="my-1 border-t border-white/10" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-rose-400 hover:bg-rose-500/10 text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-navy-900 px-4 py-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5"
          >
            Home
          </Link>
          <Link
            to="/events"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5"
          >
            Explore Events
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5"
          >
            Contact
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                User Dashboard
              </Link>
              {(user?.role === 'organizer' || user?.role === 'admin') && (
                <>
                  <Link
                    to="/events/create"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5"
                  >
                    Create Event
                  </Link>
                  <Link
                    to="/organizer/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5"
                  >
                    Organizer Dashboard
                  </Link>
                </>
              )}
              {user?.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-amber-300 hover:bg-white/5"
                >
                  Admin Dashboard
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10"
              >
                Log Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl border border-white/15 text-sm font-medium text-white"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl btn-gradient text-sm font-semibold text-white"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
