import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Ticket, XCircle } from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import ConfirmModal from '../ConfirmModal';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Bookings' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const CustomerHistoryTab = ({
  bookings = [],
  loading = false,
  onCancelBooking,
  cancellingId = null,
}) => {
  const [filter, setFilter] = useState('all');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [nowMs] = useState(() => Date.now());

  const categorize = (booking) => {
    if (booking.status === 'cancelled') return 'cancelled';
    const eventDateMs = booking.event?.date
      ? new Date(booking.event.date).getTime()
      : null;
    if (eventDateMs !== null && eventDateMs > nowMs) return 'upcoming';
    return 'completed';
  };

  const filtered =
    filter === 'all'
      ? bookings
      : bookings.filter((b) => categorize(b) === filter);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    await onCancelBooking(cancelTarget);
    setCancelTarget(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filter === opt.value
                ? 'border-[#FF4B32]/45 bg-[#FF4B32]/10 text-[#E54029]'
                : 'border-[#DADADA] bg-[#F3F3F1] text-[#777777] hover:border-[#DADADA] hover:text-[#101113]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-5">
            <LoadingSkeleton rows={5} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Ticket}
              title={`No ${filter === 'all' ? '' : `${filter} `}bookings`}
              description={
                filter === 'all'
                  ? 'Bookings you place will appear in your history.'
                  : `You have no ${filter} bookings at this time.`
              }
              action={
                <Link to="/events">
                  <Button size="sm">Explore Events</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DADADA] bg-[#F3F3F1] text-xs uppercase tracking-wider text-[#777777]">
                <tr>
                  <th className="px-5 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Event Date</th>
                  <th className="px-4 py-3 font-medium text-right">Qty</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DADADA]">
                {filtered.map((booking) => {
                  const category = categorize(booking);
                  const canCancel = category === 'upcoming';

                  return (
                    <tr
                      key={booking._id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-[#FF4B32]">
                        {booking.bookingReference}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#101113]">
                        {booking.event?.name || 'Event Unavailable'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#777777]">
                        {booking.event?.date
                          ? formatEventDate(booking.event.date)
                          : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#3F4145]">
                        {formatNumber(booking.quantity)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#101113]">
                        {booking.totalAmount === 0
                          ? 'Free'
                          : formatCurrency(booking.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            booking.status === 'confirmed'
                              ? 'confirmed'
                              : 'cancelled'
                          }
                        >
                          {category === 'completed' ? 'completed' : booking.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/bookings/${booking._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-2.5 py-1.5 text-xs font-medium text-[#101113] hover:border-[#FF4B32]/45 hover:text-[#101113]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(booking)}
                              disabled={cancellingId === booking._id}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Booking"
        message={
          cancelTarget
            ? `Are you sure you want to cancel booking ${cancelTarget.bookingReference} (${cancelTarget.quantity} ${
                cancelTarget.quantity === 1 ? 'ticket' : 'tickets'
              })? Your reserved seats will be released.`
            : ''
        }
        confirmLabel="Cancel Booking"
        loading={Boolean(cancellingId)}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default CustomerHistoryTab;
