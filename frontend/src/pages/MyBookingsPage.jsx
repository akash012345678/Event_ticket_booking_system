import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { cancelBooking, fetchMyBookings } from '../services/bookingService';
import { getApiErrorMessage } from '../utils/authRedirects';
import { formatEventDate } from '../utils/eventConstants';
import { formatCurrency, formatNumber } from '../utils/formatters';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!bookingToCancel) return;
    setCancelling(true);
    setError('');
    setSuccessMessage('');

    try {
      const data = await cancelBooking(bookingToCancel._id);
      setBookings((prev) =>
        prev.map((item) => (item._id === data.booking._id ? data.booking : item))
      );
      setSuccessMessage(
        `Booking ${data.booking.bookingReference} cancelled. Your seats have been released.`
      );
      setBookingToCancel(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel this booking.'));
      setBookingToCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#D6D8D0]">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-[#95856D]">
            View your ticket confirmations, booking references, and manage cancellations.
          </p>
        </div>

        <Link to="/events">
          <Button variant="secondary" size="sm">
            <Ticket className="h-4 w-4" />
            <span>Browse Events</span>
          </Button>
        </Link>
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

      {loading ? (
        <Card className="p-6">
          <LoadingSkeleton rows={5} />
        </Card>
      ) : bookings.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={Ticket}
            title="No bookings yet"
            description="When you reserve tickets for an event, your booking confirmation and reference number will appear here."
            action={
              <Link to="/events">
                <Button size="sm">Explore Events</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.event || {};
            const isConfirmed = booking.status === 'confirmed';

            return (
              <Card key={booking._id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-lg border border-[#95856D]/25 bg-[#25130A] px-2.5 py-1 font-mono text-xs font-medium text-[#1DCBBD]">
                        {booking.bookingReference}
                      </span>
                      <Badge variant={isConfirmed ? 'confirmed' : 'cancelled'}>
                        {booking.status}
                      </Badge>
                    </div>

                    <div>
                      {event._id ? (
                        <Link
                          to={`/events/${event._id}`}
                          className="font-display text-lg font-semibold text-[#D6D8D0] hover:text-[#1DCBBD] transition-colors"
                        >
                          {event.name || 'Untitled Event'}
                        </Link>
                      ) : (
                        <h2 className="font-display text-lg font-semibold text-[#D6D8D0]">
                          Event Unavailable
                        </h2>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#95856D]">
                      {event.date && (
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-[#1DCBBD]" />
                          <span>{formatEventDate(event.date)}</span>
                        </span>
                      )}
                      {event.venue && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#1DCBBD]" />
                          <span>{event.venue}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-row items-center justify-between gap-4 border-t border-[#95856D]/25 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-[#95856D]">
                        {formatNumber(booking.quantity)}{' '}
                        {booking.quantity === 1 ? 'ticket' : 'tickets'}
                      </p>
                      <p className="font-display text-xl font-bold text-[#D6D8D0]">
                        {booking.totalAmount === 0
                          ? 'Free'
                          : formatCurrency(booking.totalAmount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/bookings/${booking._id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#95856D]/25 bg-[#25130A] px-3 py-1.5 text-xs font-medium text-[#D6D8D0] transition hover:border-[#289075]/70 hover:text-[#D6D8D0]"
                      >
                        <span>View Details</span>
                      </Link>
                      {isConfirmed && (
                        <button
                          type="button"
                          onClick={() => setBookingToCancel(booking)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#95856D]/45 bg-[#442A19] px-3 py-1.5 text-xs font-medium text-[#E6A39B] transition hover:bg-[#6A513A]/70 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Cancel Booking</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(bookingToCancel)}
        title="Cancel Booking"
        message={
          bookingToCancel
            ? `Are you sure you want to cancel booking ${bookingToCancel.bookingReference} (${bookingToCancel.quantity} ${
                bookingToCancel.quantity === 1 ? 'ticket' : 'tickets'
              })? Your reserved seats will be released.`
            : ''
        }
        confirmLabel="Cancel Booking"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setBookingToCancel(null)}
      />
    </div>
  );
};

export default MyBookingsPage;
