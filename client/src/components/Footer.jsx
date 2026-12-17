import { Link } from 'react-router-dom';
import { Sparkles, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { EVENT_CATEGORIES } from '../utils/constants';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl btn-gradient flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-xl font-extrabold text-white tracking-tight">
                EVENT<span className="text-gradient">IFY</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Smart event discovery, instant QR ticket reservations, and full-cycle organizer
              management built on a modern MERN + Firebase architecture.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-violet-400" />
              Demo Booking Mode (Razorpay Ready)
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/events" className="hover:text-white transition">
                  Explore Events
                </Link>
              </li>
              <li>
                <Link to="/events?sort=popular" className="hover:text-white transition">
                  Popular Experiences
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Become an Organizer
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition">
                  Manage Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Top Categories
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {EVENT_CATEGORIES.slice(0, 8).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/events?category=${encodeURIComponent(cat)}`}
                    className="hover:text-white transition"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Support
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-violet-400 shrink-0" />
                <span>support@eventify.demo</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Bengaluru • Mumbai • Global</span>
              </li>
              <li className="pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-violet-300 hover:text-white font-medium transition"
                >
                  Contact Support →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} EVENTIFY. Smart Event Management Platform.</p>
          <p>Built with React, Tailwind CSS, Express, MongoDB &amp; Firebase Auth.</p>
        </div>
      </div>
    </footer>
  );
}
