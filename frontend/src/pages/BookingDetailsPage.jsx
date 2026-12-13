import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Ticket,
  User,
  XCircle,
} from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { cancelBooking, fetchBookingById } from '../services/bookingService';
import { getApiErrorMessage } from '../utils/authRedirects';
import { getEventCoverImage } from '../utils/categoryImages';
import { formatEventDate } from '../utils/eventConstants';
import { formatCurrency, formatNumber } from '../utils/formatters';

const BookingDetailsPage = () => {
  const { id } = useParams();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [nowMs] = useState(() => Date.now());

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBookingById(id);
      setBooking(data.booking);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load booking details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const handleConfirmCancel = async () => {
    if (!booking) return;
    setCancelling(true);
    setError('');
    setSuccessMessage('');

    try {
      const data = await cancelBooking(booking._id);
      setBooking(data.booking);
      setSuccessMessage(
        `Booking ${data.booking.bookingReference} cancelled. Your seats have been restored.`
      );
      setCancelModalOpen(false);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel this booking.'));
      setCancelModalOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <Card className="p-8">
          <LoadingSkeleton rows={6} />
        </Card>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          to="/bookings"
          className="inline-flex items-center gap-2 text-sm text-[#95856D] hover:text-[#D6D8D0]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Bookings</span>
        </Link>
        <Card className="p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#E6A39B]" />
          <p className="mt-3 text-sm text-[#E6A39B]">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={loadBooking}
            className="mt-4"
          >
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  if (!booking) return null;

  const event = booking.event || {};
  const attendee = booking.attendee || {};
  const isConfirmed = booking.status === 'confirmed';
  const isUpcoming = event.date ? new Date(event.date).getTime() > nowMs : false;
  const canCancel = isConfirmed && isUpcoming;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/bookings"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#95856D] hover:text-[#D6D8D0] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Bookings</span>
        </Link>

        {canCancel && (
          <button
            type="button"
            onClick={() => setCancelModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#95856D]/45 bg-[#442A19] px-3 py-1.5 text-xs font-medium text-[#E6A39B] transition hover:bg-[#6A513A]/70 cursor-pointer"
          >
            <XCircle className="h-4 w-4" />
            <span>Cancel Booking</span>
          </button>
        )}
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-[#289075]/60 bg-[#135A49]/45 p-3.5 text-sm text-[#D6D8D0]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1DCBBD]" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-[#95856D]/45 bg-[#442A19] p-3.5 text-sm text-[#E6A39B]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#E6A39B]" />
          <span>{error}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="h-56 w-full overflow-hidden border-b border-dashed border-[#95856D]/40 bg-[#25130A]">
          <img
            src={getEventCoverImage(event)}
            alt={event.name || 'Event'}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-lg border border-[#95856D]/25 bg-[#25130A] px-3 py-1 font-mono text-xs font-medium text-[#1DCBBD]">
                  {booking.bookingReference}
                </span>
                <Badge variant={isConfirmed ? 'confirmed' : 'cancelled'}>
                  {booking.status}
                </Badge>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#D6D8D0] sm:text-3xl">
                {event.name || 'Event Unavailable'}
              </h1>
              {event.category && (
                <p className="text-xs text-[#95856D]">
                  Category: {event.category}
                  {event.eventCode ? ` · Code: ${event.eventCode}` : ''}
                </p>
              )}
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs text-[#95856D]">Total Amount</p>
              <p className="font-display text-2xl font-bold text-[#D6D8D0]">
                {booking.totalAmount === 0
                  ? 'Free'
                  : formatCurrency(booking.totalAmount)}
              </p>
              <p className="text-xs text-[#95856D]">
                {formatNumber(booking.quantity)}{' '}
                {booking.quantity === 1 ? 'ticket' : 'tickets'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-[#95856D]/25 pt-6 sm:grid-cols-2">
            <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A] p-4">
              <p className="flex items-center gap-2 text-xs text-[#95856D]">
                <CalendarDays className="h-4 w-4 text-[#1DCBBD]" />
                <span>Event Date & Time</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#D6D8D0]">
                {event.date ? formatEventDate(event.date) : '—'}
              </p>
            </div>

            <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A] p-4">
              <p className="flex items-center gap-2 text-xs text-[#95856D]">
                <MapPin className="h-4 w-4 text-[#1DCBBD]" />
                <span>Venue</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#D6D8D0]">
                {event.venue || '—'}
              </p>
            </div>

            <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A] p-4">
              <p className="flex items-center gap-2 text-xs text-[#95856D]">
                <User className="h-4 w-4 text-[#1DCBBD]" />
                <span>Attendee</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#D6D8D0]">
                {attendee.name || '—'}
              </p>
              {attendee.email && (
                <p className="text-xs text-[#95856D]">{attendee.email}</p>
              )}
            </div>

            <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A] p-4">
              <p className="flex items-center gap-2 text-xs text-[#95856D]">
                <Ticket className="h-4 w-4 text-[#1DCBBD]" />
                <span>Booking Timeline</span>
              </p>
              <p className="mt-1.5 text-xs text-[#D6D8D0]/85">
                Booked: <strong className="text-[#D6D8D0]">{formatEventDate(booking.createdAt)}</strong>
              </p>
              {booking.cancelledAt && (
                <p className="mt-1 text-xs text-[#E6A39B]">
                  Cancelled: <strong>{formatEventDate(booking.cancelledAt)}</strong>
                </p>
              )}
            </div>
          </div>

          {event._id && (
            <div className="border-t border-[#95856D]/25 pt-5">
              <Link to={`/events/${event._id}`}>
                <Button variant="secondary" size="sm">
                  View Event Page
                </Button>
              </Link>
            </div>
          )}
        </div>
      </Card>

      <ConfirmModal
        open={cancelModalOpen}
        title="Cancel Booking"
        message={`Are you sure you want to cancel booking ${booking.bookingReference} (${booking.quantity} ${
          booking.quantity === 1 ? 'ticket' : 'tickets'
        })? Your reserved seats will be restored.`}
        confirmLabel="Cancel Booking"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
};

export default BookingDetailsPage;
