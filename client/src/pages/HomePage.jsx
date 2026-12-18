import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  QrCode,
  BarChart3,
  Zap,
  CalendarCheck,
  Users,
  MapPin,
  Ticket,
  Quote,
  Cpu,
  Wrench,
  Terminal,
  Music,
  Landmark,
  Trophy,
  GraduationCap,
  Briefcase,
  Clapperboard,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import EventCard from '../components/EventCard';
import { EventCardSkeleton } from '../components/Skeletons';
import { CATEGORY_DETAILS, EVENT_CATEGORIES } from '../utils/constants';

const CATEGORY_ICONS = {
  Technology: Cpu,
  Workshops: Wrench,
  Hackathons: Terminal,
  Music: Music,
  Cultural: Landmark,
  Sports: Trophy,
  Education: GraduationCap,
  Business: Briefcase,
  Entertainment: Clapperboard,
};

const TESTIMONIALS = [
  {
    name: 'Rohan Kulkarni',
    role: 'Engineering Lead, Bengaluru',
    quote:
      'Booking team passes for our summit took under 60 seconds, and the instant QR tickets saved us at check-in.',
  },
  {
    name: 'Ananya Deshmukh',
    role: 'Community Organizer, Mumbai',
    quote:
      'Managing 500+ hackathon attendees, exporting CSV rosters, and tracking seat availability in one dashboard is effortless.',
  },
  {
    name: 'Siddharth Verma',
    role: 'Founder & Speaker, New Delhi',
    quote:
      'The bright, airy interface feels polished and trustworthy. Eventify makes every local meetup look world-class.',
  },
];

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [featuredRes, upcomingRes, catRes, statsRes] = await Promise.all([
          api.get('/events?featured=true&limit=3&sort=popular'),
          api.get('/events?limit=6&sort=date'),
          api.get('/events/categories'),
          api.get('/events/stats'),
        ]);

        if (!active) return;
        setFeaturedEvents(featuredRes.data.events || []);
        setUpcomingEvents(upcomingRes.data.events || []);
        setCategories(catRes.data.categories || []);
        setStats(statsRes.data.stats || null);
      } catch {
        // Keep UI graceful if backend is temporarily unreachable
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedIds(new Set());
      return;
    }
    api
      .get('/saved-events')
      .then(({ data }) => {
        setSavedIds(new Set((data.savedEvents || []).map((s) => s.event._id)));
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/events?search=${encodeURIComponent(q)}` : '/events');
  };

  const handleToggleSave = async (eventId) => {
    if (!isAuthenticated) {
      toast.info('Please log in to save events to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/saved-events/${eventId}`);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(eventId);
        else next.delete(eventId);
        return next;
      });
      toast.success(data.message);
    } catch {
      toast.error('Could not update saved events.');
    }
  };

  const createEventTarget =
    user?.role === 'organizer' || user?.role === 'admin'
      ? '/events/create'
      : '/register?role=organizer';

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-hero-theme text-slate-900 overflow-hidden border-b border-slate-200/80">
        <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 pb-28">
          <div className="max-w-3xl mx-auto text-center space-y-7">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-xs sm:text-sm font-semibold text-brand-700 shadow-sm">
              <Sparkles className="w-4 h-4 text-brand-600" />
              Smart Event Discovery &amp; Instant QR Ticketing
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-slate-900">
              Discover Events. <span className="text-brand-gradient">Create Memories.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Explore curated tech summits, 48-hour hackathons, hands-on workshops, concerts, and
              cultural showcases—or launch and manage your own unforgettable events in minutes.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white border border-slate-200 shadow-xl"
            >
              <div className="flex-1 flex items-center gap-3 px-3">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events, hackathons, cities, or topics..."
                  className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-sm sm:text-base focus:outline-none py-2"
                  aria-label="Search events"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl btn-primary text-white font-semibold text-sm shadow-glow transition hover:scale-[1.02] cursor-pointer"
              >
                Search Events
              </button>
            </form>

            {/* Hero CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-900 border border-slate-300 font-bold text-sm hover:bg-slate-50 hover:border-brand-300 transition shadow-sm"
              >
                Explore Events
                <ArrowRight className="w-4 h-4 text-brand-600" />
              </Link>
              <Link
                to={createEventTarget}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-800 font-semibold text-sm transition"
              >
                Create Event
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CLEAR STARTING POINTS FOR EACH KIND OF VISITOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14" aria-labelledby="getting-started-title">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">A simple guide</span>
          <h2 id="getting-started-title" className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            What would you like to do?
          </h2>
          <p className="text-slate-600 mt-3">Choose your goal and we’ll take you to the right place.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { title: 'Find an event', desc: 'Browse events by city, date, or interest. Book tickets and keep your passes in one place.', action: 'Explore events', to: '/events', icon: Ticket },
            { title: 'Host an event', desc: 'Create an event, manage ticket capacity, and keep track of your attendees.', action: 'Become an organizer', to: createEventTarget, icon: CalendarCheck },
            { title: 'Manage the platform', desc: 'Review event submissions and manage accounts from the admin console.', action: user?.role === 'admin' ? 'Open admin console' : 'About Eventify', to: user?.role === 'admin' ? '/admin/dashboard' : '/contact', icon: ShieldCheck },
          ].map((path) => {
            const Icon = path.icon;
            return (
              <article key={path.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4"><Icon className="w-5 h-5" /></div>
                <h3 className="font-display text-lg font-bold text-slate-900">{path.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2 min-h-12">{path.desc}</p>
                <Link to={path.to} className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-brand-700 hover:text-brand-900">
                  {path.action}<ArrowRight className="w-4 h-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* REAL DATABASE STATISTICS SECTION */}
      <section className="relative -mt-8 z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Published Events',
              value: stats ? stats.totalEvents : '—',
              icon: CalendarCheck,
              color: 'text-brand-600 bg-brand-50',
            },
            {
              label: 'Confirmed Bookings',
              value: stats ? stats.totalBookings : '—',
              icon: Ticket,
              color: 'text-blue-600 bg-blue-50',
            },
            {
              label: 'Active Organizers',
              value: stats ? stats.activeOrganizers : '—',
              icon: Users,
              color: 'text-emerald-600 bg-emerald-50',
            },
            {
              label: 'Cities Covered',
              value: stats ? stats.citiesCovered : '—',
              icon: MapPin,
              color: 'text-amber-600 bg-amber-50',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-slate-900">{stat.value}</p>
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURED EVENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Handpicked Highlights
            </span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
              Featured Events
            </h2>
          </div>
          <Link
            to="/events?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            View all featured
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? [1, 2, 3].map((i) => <EventCardSkeleton key={i} />)
            : featuredEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  isSaved={savedIds.has(event._id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
        </div>
        {!loading && featuredEvents.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="font-semibold text-slate-800">No featured events yet</p>
            <p className="text-sm text-slate-600 mt-1">Browse all events to see what’s coming up.</p>
            <Link to="/events" className="inline-flex items-center gap-1 mt-4 text-sm font-semibold text-brand-700">Browse events <ArrowRight className="w-4 h-4" /></Link>
          </div>
        )}
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="bg-gradient-to-br from-brand-50/70 via-white to-sky-50/70 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                Browse by Interest
              </span>
              <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
                Popular Categories
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
            >
              Explore all categories
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EVENT_CATEGORIES.map((catName) => {
              const Icon = CATEGORY_ICONS[catName] || Sparkles;
              const info = CATEGORY_DETAILS[catName];
              const count = categories.find((c) => c.name === catName)?.count ?? 0;

              return (
                <Link
                  key={catName}
                  to={`/events?category=${encodeURIComponent(catName)}`}
                  className="group flex items-center justify-between p-5 rounded-2xl bg-white hover:border-brand-300 border border-slate-200 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center shadow-sm`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-slate-900 group-hover:text-brand-700 transition">
                        {catName}
                      </h3>
                      <p className="text-xs text-slate-500">{info.tagline}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                    {count} {count === 1 ? 'event' : 'events'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Happening Soon
            </span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
              Upcoming Events
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
          >
            Browse full calendar
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? [1, 2, 3, 4, 5, 6].map((i) => <EventCardSkeleton key={i} />)
            : upcomingEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  isSaved={savedIds.has(event._id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
        </div>
        {!loading && upcomingEvents.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="font-semibold text-slate-800">No upcoming events to show</p>
            <p className="text-sm text-slate-600 mt-1">Try exploring all events or check back later.</p>
            <Link to="/events" className="inline-flex items-center gap-1 mt-4 text-sm font-semibold text-brand-700">Explore events <ArrowRight className="w-4 h-4" /></Link>
          </div>
        )}
      </section>

      {/* WHY CHOOSE EVENTIFY */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Built for Modern Experiences
            </span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
              Why Choose Eventify?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-3">
              Engineered for reliability, real-time seat accuracy, and effortless event operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Zero Overselling',
                desc: 'Atomic database reservations guarantee exact ticket availability even during traffic spikes.',
                icon: Zap,
              },
              {
                title: 'Instant QR Passes',
                desc: 'Every confirmed reservation generates a unique booking ID, downloadable pass, and QR code.',
                icon: QrCode,
              },
              {
                title: 'Organizer Analytics',
                desc: 'Track ticket velocity, manage participant lists, and export CSV attendee rosters in one click.',
                icon: BarChart3,
              },
              {
                title: 'Role-Secured Access',
                desc: 'Backend-verified tokens and strict attendee, organizer, and admin authorization boundaries.',
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-brand-300 transition"
                >
                  <div className="w-11 h-11 rounded-xl btn-primary flex items-center justify-center text-white mb-4 shadow-glow">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Community Voices
          </span>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            Loved by Attendees &amp; Organizers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card flex flex-col justify-between"
            >
              <div>
                <Quote className="w-8 h-8 text-brand-200 mb-3" />
                <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <p className="font-display font-bold text-sm text-slate-900">{t.name}</p>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
