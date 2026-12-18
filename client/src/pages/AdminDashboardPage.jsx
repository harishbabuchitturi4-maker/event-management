import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarDays,
  Ticket,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Star,
  Trash2,
  Search,
  UserCheck,
  Clock,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import AnalyticsBarChart from '../components/AnalyticsBarChart';
import AdminLogo from '../components/AdminLogo';
import { DashboardSkeleton } from '../components/Skeletons';
import { formatCurrency, formatShortDate } from '../utils/constants';

export default function AdminDashboardPage() {
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [eventsByCategory, setEventsByCategory] = useState([]);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('approvals');
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [dashRes, eventsRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/events'),
        api.get('/admin/users?limit=50'),
      ]);
      setStats(dashRes.data.stats);
      setEventsByCategory(dashRes.data.eventsByCategory || []);
      setEvents(eventsRes.data.events || []);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load admin console.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEventStatus = async (eventId, status) => {
    try {
      const { data } = await api.patch(`/admin/events/${eventId}/status`, { status });
      setEvents((prev) => prev.map((e) => (e._id === eventId ? data.event : e)));
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleToggleFeatured = async (eventId) => {
    try {
      const { data } = await api.patch(`/admin/events/${eventId}/featured`);
      setEvents((prev) =>
        prev.map((e) => (e._id === eventId ? { ...e, isFeatured: data.event.isFeatured } : e))
      );
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}`);
      setEvents((prev) => prev.filter((e) => e._id !== eventId));
      toast.success('Event removed from platform.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleToggleUserActive = async (userId, nextActive) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/status`, {
        isActive: nextActive,
      });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success(data.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (loading) return <DashboardSkeleton />;

  const pendingEvents = events.filter((e) => e.status === 'pending');
  const filteredEvents = events.filter((e) =>
    eventFilter === 'all' ? true : e.status === eventFilter
  );
  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const categoryChartItems = eventsByCategory.map((c) => ({
    label: c._id,
    value: c.count,
    displayValue: `${c.count} events (${c.ticketsSold} tickets)`,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Banner */}
      <div className="bg-hero-theme rounded-3xl p-6 sm:p-8 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200 shadow-card">
        <div className="flex items-start sm:items-center gap-4">
          <AdminLogo size="lg" />
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
              <ShieldCheck className="w-4 h-4" />
              Platform Administration
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5 text-slate-900">
              Admin Control Console
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Monitor platform health, approve or reject submitted events, and manage user roles.
            </p>
          </div>
        </div>
        <div className="px-4 py-2.5 rounded-xl bg-white border border-amber-200 text-xs shadow-sm self-start sm:self-center">
          <p className="text-slate-500 font-medium">Pending Event Reviews</p>
          <p className="font-display text-xl font-extrabold text-amber-600">
            {pendingEvents.length}
          </p>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Users',
            value: stats?.totalUsers ?? 0,
            icon: Users,
            color: 'text-brand-600 bg-brand-50',
          },
          {
            label: 'Total Events',
            value: stats?.totalEvents ?? 0,
            icon: CalendarDays,
            color: 'text-blue-600 bg-blue-50',
          },
          {
            label: 'Confirmed Bookings',
            value: stats?.confirmedBookings ?? 0,
            icon: Ticket,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Active Organizers',
            value: stats?.activeOrganizers ?? 0,
            icon: UserCheck,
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

      {/* Analytics + Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-6">
          <AnalyticsBarChart
            title="Events by Category"
            subtitle="Live breakdown across published & submitted events"
            items={categoryChartItems}
          />
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase">Demo Volume Tracked</p>
            <p className="font-display text-2xl font-extrabold text-slate-900">
              {formatCurrency(stats?.totalDemoRevenue ?? 0)}
            </p>
            <p className="text-xs text-slate-500">
              Across {stats?.totalTicketsBooked ?? 0} reserved seats
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200">
            {[
              { id: 'approvals', label: `Pending Approvals (${pendingEvents.length})` },
              { id: 'events', label: `Manage Events (${events.length})` },
              { id: 'users', label: `Manage Users (${users.length})` },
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

          {/* Pending Approvals */}
          {activeTab === 'approvals' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-card divide-y divide-slate-100">
              {pendingEvents.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <p className="font-bold text-slate-900">All caught up!</p>
                  <p className="text-xs text-slate-500">
                    No submitted events are currently awaiting approval.
                  </p>
                </div>
              ) : (
                pendingEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">
                          <Clock className="w-3 h-3" />
                          Pending Review
                        </span>
                        <span className="text-xs text-slate-500">{ev.category}</span>
                      </div>
                      <Link
                        to={`/events/${ev._id}`}
                        className="font-display font-bold text-slate-900 hover:text-brand-700 block"
                      >
                        {ev.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        By {ev.organizerId?.name || 'Organizer'} • {formatShortDate(ev.date)} •{' '}
                        {ev.city}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEventStatus(ev._id, 'published')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEventStatus(ev._id, 'rejected')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* All Events Management */}
          {activeTab === 'events' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-wrap gap-2">
                {['all', 'published', 'pending', 'draft', 'rejected', 'cancelled'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setEventFilter(s)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                      eventFilter === s
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="divide-y divide-slate-100">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            ev.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700'
                              : ev.status === 'pending'
                                ? 'bg-amber-50 text-amber-700'
                                : ev.status === 'rejected' || ev.status === 'cancelled'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {ev.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {ev.city} • {formatShortDate(ev.date)}
                        </span>
                      </div>
                      <Link
                        to={`/events/${ev._id}`}
                        className="font-bold text-sm text-slate-900 hover:text-brand-700"
                      >
                        {ev.title}
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(ev._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                          ev.isFeatured
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${ev.isFeatured ? 'fill-amber-500' : ''}`} />
                        {ev.isFeatured ? 'Featured' : 'Feature'}
                      </button>

                      {ev.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => handleEventStatus(ev._id, 'published')}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold"
                        >
                          Publish
                        </button>
                      )}
                      {ev.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleEventStatus(ev._id, 'rejected')}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold"
                        >
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev._id)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                        title="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Users Management */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users by name or email..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <div
                    key={u._id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {u.name}{' '}
                        {!u.isActive && (
                          <span className="ml-1.5 px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] uppercase">
                            Suspended
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold bg-white"
                        aria-label={`Change role for ${u.name}`}
                      >
                        <option value="user">user</option>
                        <option value="organizer">organizer</option>
                        <option value="admin">admin</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleToggleUserActive(u._id, !u.isActive)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          u.isActive
                            ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
