import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Search,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../hooks/useAuth';
import { fetchEvents } from '../services/eventService';
import { getApiErrorMessage } from '../utils/authRedirects';
import {
  EVENT_CATEGORIES,
  formatEventDate,
} from '../utils/eventConstants';
import { calculateOccupancy, formatCurrency, formatNumber } from '../utils/formatters';

const FILTER_CATEGORIES = ['All', ...EVENT_CATEGORIES];

const EventsPage = () => {
  const { user, isAuthenticated } = useAuth();
  const canCreate =
    isAuthenticated && (user?.role === 'organizer' || user?.role === 'admin');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (category !== 'All') params.category = category;
      if (dateFilter) params.date = dateFilter;

      const data = await fetchEvents(params);
      setEvents(data.events || []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load events.'));
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, category, dateFilter]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
    setDateFilter('');
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Events
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Browse live events, ticket pricing, and real-time seat availability.
          </p>
        </div>

        {canCreate && (
          <Link to="/events/new">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              <span>Create Event</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event name or venue..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by date"
              className="rounded-xl border border-slate-700/80 bg-[#070B14] px-3 py-2 text-xs text-slate-200 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            {(search || category !== 'All' || dateFilter) && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Clear
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                category === cat
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                  : 'bg-[#070B14] text-slate-400 border border-slate-800 hover:text-white hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={loadEvents}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading / Empty / Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <Card key={idx} className="p-5">
              <LoadingSkeleton rows={4} />
            </Card>
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={
            search || category !== 'All' || dateFilter
              ? 'No matching events found'
              : 'No events published yet'
          }
          description={
            search || category !== 'All' || dateFilter
              ? 'Try adjusting your search query, date, or category filters.'
              : canCreate
                ? 'Create your first event to start showcasing it to attendees.'
                : 'Check back soon for upcoming events.'
          }
          actionLabel={
            search || category !== 'All' || dateFilter
              ? 'Reset Filters'
              : undefined
          }
          onAction={
            search || category !== 'All' || dateFilter
              ? resetFilters
              : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.map((evt) => {
              const booked = Math.max(0, evt.totalSeats - evt.availableSeats);
              const pct = calculateOccupancy(booked, evt.totalSeats);
              return (
                <Link
                  key={evt._id}
                  to={`/events/${evt._id}`}
                  className="block group"
                >
                  <Card hover className="flex h-full flex-col justify-between overflow-hidden">
                    {evt.imageUrl && (
                      <div className="h-36 w-full overflow-hidden border-b border-slate-800/80 bg-slate-900">
                        <img
                          src={evt.imageUrl}
                          alt={evt.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                            {evt.category}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {evt.eventCode}
                          </span>
                        </div>

                        <h2 className="mt-3.5 font-display text-lg font-semibold text-white group-hover:text-blue-300 transition-colors">
                          {evt.name}
                        </h2>

                        <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-3.5 w-3.5 text-blue-400" />
                            <span>{formatEventDate(evt.date)}</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-blue-400" />
                            <span className="truncate">{evt.venue}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 border-t border-slate-800/80 pt-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">
                            {formatNumber(evt.availableSeats)} of{' '}
                            {formatNumber(evt.totalSeats)} seats left
                          </span>
                          <span className="font-semibold text-white">
                            {evt.ticketPrice === 0
                              ? 'Free'
                              : formatCurrency(evt.ticketPrice)}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-4 text-xs text-slate-400 sm:flex-row">
              <span>
                Showing page <strong className="text-white">{pagination.page}</strong> of{' '}
                <strong className="text-white">{pagination.totalPages}</strong> (
                {formatNumber(pagination.total)} total events)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EventsPage;
