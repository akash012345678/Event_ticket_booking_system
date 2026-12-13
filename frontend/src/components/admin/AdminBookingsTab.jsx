import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  Ticket,
  X,
  XCircle,
} from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import ConfirmModal from '../ConfirmModal';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import {
  fetchAdminBookings,
  fetchAdminEvents,
} from '../../services/adminService';
import { cancelBooking } from '../../services/bookingService';
import { getApiErrorMessage } from '../../utils/authRedirects';
import { formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const AdminBookingsTab = () => {
  const [bookings, setBookings] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetchAdminEvents({ limit: 100 })
      .then((data) => setEventsList(data.events || []))
      .catch(() => {});
  }, []);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(eventFilter ? { eventId: eventFilter } : {}),
      };
      const data = await fetchAdminBookings(params);
      setBookings(data.bookings || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load bookings.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, eventFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setError('');
    setFeedback('');

    try {
      const data = await cancelBooking(cancelTarget._id);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === data.booking._id
            ? { ...b, status: data.booking.status, cancelledAt: data.booking.cancelledAt }
            : b
        )
      );
      if (selectedBooking?._id === data.booking._id) {
        setSelectedBooking((prev) =>
          prev
            ? {
                ...prev,
                status: data.booking.status,
                cancelledAt: data.booking.cancelledAt,
              }
            : prev
        );
      }
      setFeedback(
        `Booking ${cancelTarget.bookingReference} cancelled transactionally. Seats restored.`
      );
      setCancelTarget(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel booking.'));
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#929DA7]/15 bg-[#17191C]/80 p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search reference or attendee name/email..."
            className="w-full rounded-lg border border-[#929DA7]/25 bg-[#101113] py-2 pl-9 pr-3 text-sm text-[#F5F3EF] placeholder-[#777F87] focus:border-[#FF4B32] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-2 text-sm text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={eventFilter}
          onChange={(e) => {
            setEventFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-2 text-sm text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
        >
          <option value="">All Events</option>
          {eventsList.map((evt) => (
            <option key={evt._id} value={evt._id}>
              {evt.name}
            </option>
          ))}
        </select>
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
        ) : bookings.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Ticket}
              title="No bookings found"
              description="Try adjusting your search or filter criteria."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#929DA7]/15 bg-[#101113]/60 text-xs uppercase tracking-wider text-[#929DA7]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Reference</th>
                    <th className="px-4 py-3 font-medium">Attendee</th>
                    <th className="px-4 py-3 font-medium">Event</th>
                    <th className="px-4 py-3 font-medium text-right">Qty</th>
                    <th className="px-4 py-3 font-medium text-right">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#929DA7]/12">
                  {bookings.map((b) => (
                    <tr
                      key={b._id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <p className="font-mono text-xs text-[#FF4B32]">
                          {b.bookingReference}
                        </p>
                        <p className="text-[11px] text-[#777F87]">
                          {formatEventDate(b.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#F5F3EF]">
                          {b.attendee?.name}
                        </p>
                        <p className="text-xs text-[#929DA7]">
                          {b.attendee?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[#F5F3EF]">
                        {b.event?.name}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#C6CDD4]">
                        {formatNumber(b.quantity)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#F5F3EF]">
                        {formatCurrency(b.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={b.status}>{b.status}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(b)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#929DA7]/25 bg-[#101113] px-2.5 py-1.5 text-xs font-medium text-[#F5F3EF] hover:border-[#FF4B32]/45 hover:text-[#F5F3EF] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </button>
                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(b)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          )}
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
                {formatNumber(pagination.total)} bookings)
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

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <Card className="relative w-full max-w-lg p-6">
            <button
              type="button"
              onClick={() => setSelectedBooking(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-[#929DA7] hover:bg-white/[0.06] hover:text-[#F5F3EF] cursor-pointer"
              aria-label="Close booking details"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="space-y-4">
              <div>
                <p className="font-mono text-xs text-[#FF4B32]">
                  {selectedBooking.bookingReference}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#F5F3EF]">
                  {selectedBooking.event?.name}
                </h3>
                <div className="mt-2">
                  <Badge variant={selectedBooking.status}>
                    {selectedBooking.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                  <p className="text-xs text-[#929DA7]">Attendee</p>
                  <p className="mt-1 font-medium text-[#F5F3EF]">
                    {selectedBooking.attendee?.name}
                  </p>
                  <p className="text-xs text-[#929DA7]">
                    {selectedBooking.attendee?.email}
                  </p>
                </div>
                <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                  <p className="text-xs text-[#929DA7]">Quantity & Amount</p>
                  <p className="mt-1 font-medium text-[#F5F3EF]">
                    {formatNumber(selectedBooking.quantity)} tickets
                  </p>
                  <p className="text-xs text-[#FF7A66]">
                    {formatCurrency(selectedBooking.totalAmount)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                  <p className="text-xs text-[#929DA7]">Booked On</p>
                  <p className="mt-1 text-xs font-medium text-[#F5F3EF]">
                    {formatEventDate(selectedBooking.createdAt)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113] p-3">
                  <p className="text-xs text-[#929DA7]">Cancelled On</p>
                  <p className="mt-1 text-xs font-medium text-[#F5F3EF]">
                    {selectedBooking.cancelledAt
                      ? formatEventDate(selectedBooking.cancelledAt)
                      : '—'}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Booking"
        message={
          cancelTarget
            ? `Cancel booking ${cancelTarget.bookingReference} (${cancelTarget.quantity} tickets)? This uses the transactional cancellation flow and restores seats exactly once.`
            : ''
        }
        confirmLabel="Cancel Booking"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default AdminBookingsTab;
