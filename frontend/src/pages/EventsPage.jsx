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
import { getEventCoverImage } from '../utils/categoryImages';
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
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#D6D8D0] sm:text-3xl">
            Events
          </h1>
          <p className="mt-1 text-sm text-[#95856D]">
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
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95856D]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event name or venue..."
              className="w-full rounded-xl border border-[#95856D]/25 bg-[#25130A] py-2 pl-10 pr-4 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD] focus:ring-2 focus:ring-[#1DCBBD]/25"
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
              className="rounded-xl border border-[#95856D]/25 bg-[#25130A] px-3 py-2 text-xs text-[#D6D8D0] outline-none transition focus:border-[#1DCBBD] focus:ring-2 focus:ring-[#1DCBBD]/25"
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
                  ? 'bg-[#1DCBBD] text-[#25130A]'
                  : 'bg-[#25130A] text-[#95856D] border border-[#95856D]/25 hover:text-[#D6D8D0] hover:border-[#95856D]/25'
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
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#95856D]/45 bg-[#442A19] p-4 text-sm text-[#E6A39B] sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#E6A39B]" />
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
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#95856D]/25 bg-[#25130A]">
                      <img
                        src={getEventCoverImage(evt)}
                        alt={evt.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-lg border border-[#289075]/40 bg-[#135A49]/45 px-2.5 py-0.5 text-xs font-medium text-[#1DCBBD]">
                            {evt.category}
                          </span>
                          <span className="font-mono text-[11px] text-[#95856D]">
                            {evt.eventCode}
                          </span>
                        </div>

                        <h2 className="mt-3.5 font-display text-lg font-semibold text-[#D6D8D0] group-hover:text-[#1DCBBD] transition-colors">
                          {evt.name}
                        </h2>

                        <div className="mt-3 space-y-1.5 text-xs text-[#95856D]">
                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-3.5 w-3.5 text-[#1DCBBD]" />
                            <span>{formatEventDate(evt.date)}</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-[#1DCBBD]" />
                            <span className="truncate">{evt.venue}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 border-t border-[#95856D]/25 pt-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#95856D]">
                            {formatNumber(evt.availableSeats)} of{' '}
                            {formatNumber(evt.totalSeats)} seats left
                          </span>
                          <span className="font-semibold text-[#D6D8D0]">
                            {evt.ticketPrice === 0
                              ? 'Free'
                              : formatCurrency(evt.ticketPrice)}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#25130A]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#135A49] to-[#1DCBBD]"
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
            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#95856D]/25 pt-4 text-xs text-[#95856D] sm:flex-row">
              <span>
                Showing page <strong className="text-[#D6D8D0]">{pagination.page}</strong> of{' '}
                <strong className="text-[#D6D8D0]">{pagination.totalPages}</strong> (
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
