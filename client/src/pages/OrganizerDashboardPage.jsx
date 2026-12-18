import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  CalendarDays,
  Ticket,
  IndianRupee,
  Users,
  Edit3,
  Trash2,
  Ban,
  Download,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import AnalyticsBarChart from '../components/AnalyticsBarChart';
import { DashboardSkeleton } from '../components/Skeletons';
import { formatCurrency, formatShortDate } from '../utils/constants';

export default function OrganizerDashboardPage() {
  const toast = useToast();

  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Participants Modal
  const [participantsModal, setParticipantsModal] = useState(null);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  // Capacity Edit Modal
  const [capacityModal, setCapacityModal] = useState(null);
  const [newTotalTickets, setNewTotalTickets] = useState('');

  const loadOrganizerData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events/organizer/my');
      setEvents(data.events || []);
      setStats(data.stats || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load organizer dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizerData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenParticipants = async (event) => {
    setLoadingParticipants(true);
    setParticipantsModal({ event, participants: [] });
    try {
      const { data } = await api.get(`/events/${event._id}/participants`);
      setParticipantsModal({ event, participants: data.participants || [] });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      setParticipantsModal(null);
    } finally {
      setLoadingParticipants(false);
    }
  };

  const handleExportCsv = async (event) => {
    try {
      const response = await api.get(`/events/${event._id}/participants/csv`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-participants.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Participant CSV downloaded!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not export CSV.'));
    }
  };

  const handleCancelEvent = async (eventId) => {
    try {
      const { data } = await api.patch(`/events/${eventId}/cancel`);
      setEvents((prev) => prev.map((e) => (e._id === eventId ? { ...e, status: data.event.status } : e)));
      toast.info('Event marked as cancelled.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}`);
      setEvents((prev) => prev.filter((e) => e._id !== eventId));
      toast.success('Event deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleSaveCapacity = async (e) => {
    e.preventDefault();
    if (!capacityModal) return;
    try {
      const { data } = await api.put(`/events/${capacityModal._id}`, {
        totalTickets: Number(newTotalTickets),
      });
      setEvents((prev) =>
        prev.map((ev) =>
          ev._id === capacityModal._id
            ? {
                ...ev,
                totalTickets: data.event.totalTickets,
                availableTickets: data.event.availableTickets,
              }
            : ev
        )
      );
      toast.success('Ticket availability updated!');
      setCapacityModal(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) return <DashboardSkeleton />;

  const chartItems = events.slice(0, 6).map((e) => ({
    label: e.title,
    value: e.ticketsSold || 0,
    displayValue: `${e.ticketsSold || 0} / ${e.totalTickets}`,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-hero-theme rounded-3xl p-6 sm:p-8 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200 shadow-card">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
            Organizer Studio
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-slate-900">
            Organizer Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Create events, manage ticket capacity, review participants, and export CSV lists.
          </p>
        </div>
        <Link
          to="/events/create"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl btn-primary text-white text-sm font-bold shadow-glow"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Event
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Events',
            value: stats?.totalEvents ?? 0,
            icon: CalendarDays,
            color: 'text-brand-600 bg-brand-50',
          },
          {
            label: 'Published Live',
            value: stats?.publishedEvents ?? 0,
            icon: Users,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Confirmed Tickets',
            value: stats?.totalTicketsSold ?? 0,
            icon: Ticket,
            color: 'text-blue-600 bg-blue-50',
          },
          {
            label: 'Demo Revenue',
            value: formatCurrency(stats?.totalRevenue ?? 0),
            icon: IndianRupee,
            color: 'text-amber-600 bg-amber-50',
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

      {/* Analytics + Events Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4">
          <AnalyticsBarChart
            title="Ticket Velocity"
            subtitle="Tickets reserved vs capacity across your events"
            items={chartItems}
          />
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">Your Events</h2>
            <span className="text-xs font-medium text-slate-500">{events.length} total</span>
          </div>

          {events.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm text-slate-500">You haven’t created any events yet.</p>
              <Link
                to="/events/create"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-primary text-white text-xs font-bold"
              >
                <PlusCircle className="w-4 h-4" />
                Create Your First Event
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {events.map((ev) => (
                <div
                  key={ev._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={ev.image}
                      alt={ev.title}
                      className="w-20 h-16 rounded-xl object-cover bg-brand-50 border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            ev.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700'
                              : ev.status === 'pending'
                                ? 'bg-amber-50 text-amber-700'
                                : ev.status === 'cancelled' || ev.status === 'rejected'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ev.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatShortDate(ev.date)} • {ev.city}
                        </span>
                      </div>
                      <Link
                        to={`/events/${ev._id}`}
                        className="font-display font-bold text-slate-900 hover:text-brand-700"
                      >
                        {ev.title}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {ev.availableTickets} / {ev.totalTickets} seats left •{' '}
                        {formatCurrency(ev.ticketPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenParticipants(ev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      title="View Participants"
                    >
                      <Users className="w-3.5 h-3.5" />
                      Roster
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportCsv(ev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      title="Export CSV"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCapacityModal(ev);
                        setNewTotalTickets(String(ev.totalTickets));
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      title="Adjust Capacity"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Seats
                    </button>
                    <Link
                      to={`/events/${ev._id}/edit`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-semibold"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </Link>
                    {ev.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleCancelEvent(ev._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold"
                        title="Cancel Event"
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(ev._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold"
                      title="Delete Event"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Participants Modal */}
      {participantsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Registered Participants
                </h3>
                <p className="text-xs text-slate-500">{participantsModal.event.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportCsv(participantsModal.event)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg btn-primary text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => setParticipantsModal(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {loadingParticipants ? (
                <p className="text-sm text-slate-500 text-center py-8">Loading participants...</p>
              ) : participantsModal.participants.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  No bookings recorded for this event yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {participantsModal.participants.map((p) => (
                    <div
                      key={p._id}
                      className="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {p.attendeeDetails?.fullName}{' '}
                          <span className="font-mono text-xs font-medium text-brand-600 ml-1">
                            ({p.bookingId})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {p.attendeeDetails?.email}
                          {p.attendeeDetails?.phone ? ` • ${p.attendeeDetails.phone}` : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-xs text-slate-800">
                          {p.ticketType} × {p.quantity}
                        </p>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.bookingStatus === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {p.bookingStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Capacity Modal */}
      {capacityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSaveCapacity}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900">
              Adjust Ticket Capacity
            </h3>
            <p className="text-xs text-slate-500">{capacityModal.title}</p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Total Tickets (Reserved: {capacityModal.totalTickets - capacityModal.availableTickets})
              </label>
              <input
                type="number"
                min={Math.max(1, capacityModal.totalTickets - capacityModal.availableTickets)}
                required
                value={newTotalTickets}
                onChange={(e) => setNewTotalTickets(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCapacityModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl btn-primary text-white text-xs font-bold"
              >
                Save Capacity
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
