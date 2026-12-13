import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Search,
  Trash2,
} from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import ConfirmModal from '../ConfirmModal';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import {
  fetchAdminEvents,
  fetchAdminUsers,
} from '../../services/adminService';
import { deleteEvent } from '../../services/eventService';
import { getApiErrorMessage } from '../../utils/authRedirects';
import { EVENT_CATEGORIES, formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const AdminEventsTab = () => {
  const [events, setEvents] = useState([]);
  const [organizers, setOrganizers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [organizerId, setOrganizerId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchAdminUsers({ role: 'organizer', limit: 100 })
      .then((data) => setOrganizers(data.users || []))
      .catch(() => {});
  }, []);

  const loadEvents = useCallback(async () => {
    if (startDate && endDate && startDate > endDate) {
      setError('Start date cannot be after end date.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category ? { category } : {}),
        ...(organizerId ? { organizerId } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      };
      const data = await fetchAdminEvents(params);
      setEvents(data.events || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load platform events.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, category, organizerId, startDate, endDate]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setFeedback('');

    try {
      await deleteEvent(deleteTarget._id);
      setFeedback(`Event "${deleteTarget.name}" removed successfully.`);
      setDeleteTarget(null);
      loadEvents();
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Unable to delete event. Events with active bookings cannot be removed.'
        )
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#929DA7]/15 bg-[#17191C]/80 p-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, code, or venue..."
            className="w-full rounded-lg border border-[#929DA7]/25 bg-[#101113] py-2 pl-9 pr-3 text-sm text-[#F5F3EF] placeholder-[#777F87] focus:border-[#FF4B32] focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-2 text-sm text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
        >
          <option value="">All Categories</option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={organizerId}
          onChange={(e) => {
            setOrganizerId(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-2 text-sm text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
        >
          <option value="">All Organizers</option>
          {organizers.map((org) => (
            <option key={org._id} value={org._id}>
              {org.name}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            aria-label="Start date"
            className="w-full rounded-lg border border-[#929DA7]/25 bg-[#101113] px-2 py-2 text-xs text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            aria-label="End date"
            className="w-full rounded-lg border border-[#929DA7]/25 bg-[#101113] px-2 py-2 text-xs text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
          />
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-5">
            <LoadingSkeleton rows={6} />
          </div>
        ) : events.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={CalendarDays}
              title="No events found"
              description="Adjust your filters to see events across organizers."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#929DA7]/15 bg-[#101113]/60 text-xs uppercase tracking-wider text-[#929DA7]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Event</th>
                    <th className="px-4 py-3 font-medium">Organizer</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Sold / Cap</th>
                    <th className="px-4 py-3 font-medium text-right">Bookings</th>
                    <th className="px-4 py-3 font-medium text-right">Revenue</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#929DA7]/12">
                  {events.map((evt) => (
                    <tr
                      key={evt._id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#F5F3EF]">{evt.name}</p>
                        <p className="text-xs text-[#929DA7]">
                          {evt.category} · {formatEventDate(evt.date)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-[#F5F3EF]">{evt.organizer?.name}</p>
                        <p className="text-xs text-[#929DA7]">
                          {evt.organizer?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={evt.status === 'upcoming' ? 'confirmed' : 'draft'}
                        >
                          {evt.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#C6CDD4]">
                        {formatNumber(evt.ticketsSold)} /{' '}
                        {formatNumber(evt.totalSeats)}{' '}
                        <span className="text-xs text-[#777F87]">
                          ({evt.capacityUtilization}%)
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#C6CDD4]">
                        {formatNumber(evt.confirmedBookings)}
                        {evt.cancelledBookings > 0 && (
                          <span className="ml-1 text-xs text-rose-400">
                            (+{evt.cancelledBookings} canc.)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#F5F3EF]">
                        {formatCurrency(evt.revenue)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/events/${evt._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#929DA7]/25 bg-[#101113] px-2.5 py-1.5 text-xs font-medium text-[#F5F3EF] hover:border-[#FF4B32]/45 hover:text-[#F5F3EF]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(evt)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#929DA7]/15 px-5 py-3.5 text-xs text-[#929DA7]">
              <span>
                Showing page {pagination.page} of {pagination.totalPages} (
                {formatNumber(pagination.total)} events)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Event"
        message={
          deleteTarget
            ? `Permanently remove "${deleteTarget.name}"? Note: events with active confirmed bookings cannot be deleted.`
            : ''
        }
        confirmLabel="Remove Event"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AdminEventsTab;
