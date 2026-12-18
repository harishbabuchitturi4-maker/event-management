import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Calendar,
  Clock,
  Heart,
  QrCode,
  XCircle,
  ArrowRight,
  User as UserIcon,
  MapPin,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import EventCard from '../components/EventCard';
import TicketModal from '../components/TicketModal';
import { DashboardSkeleton } from '../components/Skeletons';
import { formatCurrency, formatShortDate } from '../utils/constants';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [savedEvents, setSavedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bookingsRes, savedRes] = await Promise.all([
        api.get('/bookings/my'),
        api.get('/saved-events'),
      ]);
      setBookings(bookingsRes.data.bookings || []);
      setSavedEvents(savedRes.data.savedEvents || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancelBooking = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? data.booking : b))
      );
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  };

  const handleRemoveSaved = async (eventId) => {
    try {
      await api.post(`/saved-events/${eventId}`);
      setSavedEvents((prev) => prev.filter((item) => item.event._id !== eventId));
      toast.info('Removed from saved events.');
    } catch {
      toast.error('Could not update saved events.');
    }
  };

  if (loading) return <DashboardSkeleton />;

  const now = new Date();
  const confirmedBookings = bookings.filter((b) => b.bookingStatus === 'confirmed');
  const upcomingBookings = confirmedBookings.filter(
    (b) => b.eventId?.date && new Date(b.eventId.date) >= now
  );
  const pastBookings = confirmedBookings.filter(
    (b) => b.eventId?.date && new Date(b.eventId.date) < now
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="bg-hero-theme rounded-3xl p-6 sm:p-8 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200 shadow-card">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
            Attendee Workspace
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your event tickets, QR passes, saved wishlist, and profile.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-white font-bold text-sm shadow-glow transition"
          >
            Discover Events
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
          >
            <UserIcon className="w-4 h-4" />
            Profile
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Registered',
            value: confirmedBookings.length,
            icon: Ticket,
            color: 'text-brand-600 bg-brand-50',
          },
          {
            label: 'Upcoming Events',
            value: upcomingBookings.length,
            icon: Calendar,
            color: 'text-blue-600 bg-blue-50',
          },
          {
            label: 'Past Events',
            value: pastBookings.length,
            icon: Clock,
            color: 'text-slate-600 bg-slate-100',
          },
          {
            label: 'Saved Events',
            value: savedEvents.length,
            icon: Heart,
            color: 'text-rose-600 bg-rose-50',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex items-center gap-4"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-slate-900">{card.value}</p>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        {[
          { id: 'bookings', label: `Booking History (${bookings.length})` },
          { id: 'saved', label: `Saved Events (${savedEvents.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition ${
              activeTab === tab.id
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <Ticket className="w-10 h-10 text-slate-400 mx-auto" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                No bookings yet
              </h2>
              <p className="text-sm text-slate-500">
                Explore upcoming events and reserve your first seat in seconds.
              </p>
              <Link
                to="/events"
                className="inline-block px-5 py-2.5 rounded-xl btn-primary text-white text-sm font-semibold"
              >
                Explore Events
              </Link>
            </div>
          ) : (
            bookings.map((booking) => {
              const event = booking.eventId || {};
              const isConfirmed = booking.bookingStatus === 'confirmed';
              const canCancel =
                isConfirmed &&
                (!event.date || new Date(event.date) >= now || event.status === 'cancelled');

              return (
                <div
                  key={booking._id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={event.image || '/images/events/tech-summit.svg'}
                      alt={event.title || 'Event'}
                      className="w-24 h-20 rounded-xl object-cover bg-brand-50 border border-slate-200 shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-md">
                          {booking.bookingId}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                            isConfirmed
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {booking.bookingStatus}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                          {booking.paymentMode === 'demo' ? 'Demo Mode' : booking.paymentStatus}
                        </span>
                      </div>

                      <Link
                        to={event._id ? `/events/${event._id}` : '/events'}
                        className="font-display text-lg font-bold text-slate-900 hover:text-brand-700 block"
                      >
                        {event.title || 'Event Unavailable'}
                      </Link>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-brand-500" />
                          {formatShortDate(event.date)} • {event.startTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-blue-500" />
                          {event.venue}, {event.city}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 md:justify-end">
                    <div className="text-left md:text-right mr-2">
                      <p className="text-xs text-slate-500">
                        {booking.ticketType} × {booking.quantity}
                      </p>
                      <p className="font-display text-base font-extrabold text-slate-900">
                        {formatCurrency(booking.totalAmount)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedTicket(booking)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-primary text-white text-xs font-semibold shadow-sm transition"
                    >
                      <QrCode className="w-4 h-4" />
                      View QR Pass
                    </button>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancelBooking(booking._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold disabled:opacity-50 transition"
                      >
                        <XCircle className="w-4 h-4" />
                        {cancellingId === booking._id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Saved Events Grid */}
      {activeTab === 'saved' && (
        <div>
          {savedEvents.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <Heart className="w-10 h-10 text-slate-400 mx-auto" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                No saved events yet
              </h2>
              <p className="text-sm text-slate-500">
                Tap the heart icon on any event card to bookmark it for later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedEvents.map((item) => (
                <EventCard
                  key={item.savedId}
                  event={item.event}
                  isSaved={true}
                  onToggleSave={handleRemoveSaved}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {selectedTicket && (
        <TicketModal
          booking={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}
