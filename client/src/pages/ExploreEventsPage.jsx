import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, Calendar, MapPin, ArrowUpDown, RotateCcw, CalendarX2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import EventCard from '../components/EventCard';
import { EventCardSkeleton } from '../components/Skeletons';
import { EVENT_CATEGORIES } from '../utils/constants';

export default function ExploreEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [city, setCity] = useState(searchParams.get('city') || 'All');
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'date');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [events, setEvents] = useState([]);
  const [cities, setCities] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'All');
    setCity(searchParams.get('city') || 'All');
    setDateFilter(searchParams.get('date') || '');
    setSort(searchParams.get('sort') || 'date');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function fetchEvents() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (category && category !== 'All') params.set('category', category);
        if (city && city !== 'All') params.set('city', city);
        if (dateFilter) params.set('date', dateFilter);
        if (sort) params.set('sort', sort);
        params.set('page', String(page));
        params.set('limit', '9');

        const { data } = await api.get(`/events?${params.toString()}`);
        if (!active) return;
        setEvents(data.events || []);
        setCities(data.cities || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      } catch {
        if (active) toast.error('Failed to load events.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchEvents();
    return () => {
      active = false;
    };
  }, [search, category, city, dateFilter, sort, page, toast]);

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

  const syncUrlParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === 'All') next.delete(k);
      else next.set(k, String(v));
    });
    if (!('page' in updates)) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setCity('All');
    setDateFilter('');
    setSort('date');
    setPage(1);
    setSearchParams({});
  };

  const handleToggleSave = async (eventId) => {
    if (!isAuthenticated) {
      toast.info('Please log in to save events.');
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
      toast.error('Failed to update saved event.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Banner */}
      <div className="bg-hero-theme text-slate-900 py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Explore Events
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
            Discover upcoming conferences, hackathons, workshops, concerts, and cultural showcases
            across cities.
          </p>

          {/* Search & Filter Controls */}
          <div className="mt-7 bg-white border border-slate-200 shadow-lg rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Search */}
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    syncUrlParams({ search: e.target.value });
                  }}
                  placeholder="Search event name, venue..."
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-brand-500 focus:bg-white"
                  aria-label="Search by event name"
                />
              </div>

              {/* Category */}
              <div className="md:col-span-2 relative">
                <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={category}
                  onChange={(e) => syncUrlParams({ category: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-brand-500 focus:bg-white"
                  aria-label="Filter by category"
                >
                  <option value="All">All Categories</option>
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div className="md:col-span-2 relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={city}
                  onChange={(e) => syncUrlParams({ city: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-brand-500 focus:bg-white"
                  aria-label="Filter by city"
                >
                  <option value="All">All Locations</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div className="md:col-span-2 relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={['today', 'week', 'month', 'upcoming', ''].includes(dateFilter) ? dateFilter : 'custom'}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v !== 'custom') syncUrlParams({ date: v });
                  }}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-brand-500 focus:bg-white"
                  aria-label="Filter by date"
                >
                  <option value="">Any Date</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>

              {/* Sort */}
              <div className="md:col-span-2 relative">
                <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => syncUrlParams({ sort: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-brand-500 focus:bg-white"
                  aria-label="Sort events"
                >
                  <option value="date">Soonest Date</option>
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Category Quick Pills + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {['All', ...EVENT_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => syncUrlParams({ category: cat })}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                      category === cat
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-600 font-medium">
            Showing <span className="font-bold text-slate-900">{events.length}</span> of{' '}
            <span className="font-bold text-slate-900">{pagination.total}</span> published events
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-14 text-center max-w-lg mx-auto shadow-card">
            <CalendarX2 className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h2 className="font-display text-xl font-bold text-slate-900">No matching events found</h2>
            <p className="text-sm text-slate-500 mt-1.5 mb-5">
              Try clearing your search term or selecting a different category or city.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl btn-primary text-white text-sm font-semibold shadow-glow"
            >
              Show All Events
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  isSaved={savedIds.has(event._id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => syncUrlParams({ page: pagination.page - 1 })}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm font-medium text-slate-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => syncUrlParams({ page: pagination.page + 1 })}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
