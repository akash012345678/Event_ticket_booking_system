import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Edit3,
  MapPin,
  Minus,
  Plus,
  Ticket,
  Trash2,
  User,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../hooks/useAuth';
import { createBooking } from '../services/bookingService';
import { deleteEvent, fetchEventById } from '../services/eventService';
import { getApiErrorMessage } from '../utils/authRedirects';
import { getEventCoverImage } from '../utils/categoryImages';
import { canManageEvent, formatEventDate } from '../utils/eventConstants';
import { calculateOccupancy, formatCurrency, formatNumber } from '../utils/formatters';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [nowMs] = useState(() => Date.now());

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEventById(id);
      setEvent(data.event);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load event details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!event) return;

    setBookingLoading(true);
    setBookingError('');
    setConfirmedBooking(null);

    try {
      const data = await createBooking({ eventId: event._id, quantity });
      setConfirmedBooking(data.booking);

      // Refresh available seat count from server
      try {
        const refreshed = await fetchEventById(id);
        setEvent(refreshed.event);
        if (refreshed.event.availableSeats > 0) {
          setQuantity((prev) => Math.min(prev, refreshed.event.availableSeats));
        } else {
          setQuantity(1);
        }
      } catch {
        if (typeof data.availableSeats === 'number') {
          setEvent((prev) =>
            prev ? { ...prev, availableSeats: data.availableSeats } : prev
          );
        }
      }
    } catch (err) {
      setBookingError(
        getApiErrorMessage(err, 'Unable to complete booking. Please try again.')
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await deleteEvent(id);
      setDeleteModalOpen(false);
      navigate('/events', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete this event.'));
      setDeleteModalOpen(false);
    } finally {
      setDeleting(false);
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

  if (error && !event) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm text-[#929DA7] hover:text-[#F5F3EF]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>
        <Card className="p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />
          <p className="mt-3 text-sm text-rose-200">{error}</p>
          <Button variant="secondary" size="sm" onClick={loadEvent} className="mt-4">
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  if (!event) return null;

  const canManage = canManageEvent(event, user);
  const booked = Math.max(0, event.totalSeats - event.availableSeats);
  const pct = calculateOccupancy(booked, event.totalSeats);
  const isPastEvent = new Date(event.date).getTime() <= nowMs;
  const isSoldOut = event.availableSeats <= 0;
  const isAttendee = isAuthenticated && user?.role === 'attendee';
  const clampedQuantity = Math.max(
    1,
    Math.min(quantity, Math.max(1, event.availableSeats))
  );
  const estimatedTotal = Number((event.ticketPrice * clampedQuantity).toFixed(2));
  const organizerName =
    typeof event.createdBy === 'object'
      ? event.createdBy?.name || event.createdBy?.email
      : 'VenueFlow Organizer';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#929DA7] hover:text-[#F5F3EF] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>

        {canManage && (
          <div className="flex items-center gap-2.5">
            <Link to={`/events/${event._id}/edit`}>
              <Button variant="secondary" size="sm">
                <Edit3 className="h-4 w-4" />
                <span>Edit Event</span>
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="h-64 w-full overflow-hidden border-b border-[#929DA7]/15 bg-[#101113] sm:h-80">
          <img
            src={getEventCoverImage(event)}
            alt={event.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg border border-[#FF4B32]/30 bg-[#FF4B32]/12 px-3 py-1 text-xs font-medium text-[#FF7A66]">
                {event.category}
              </span>
              <span className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-2.5 py-1 font-mono text-xs text-[#C6CDD4]">
                {event.eventCode}
              </span>
            </div>
            <p className="font-display text-2xl font-bold text-[#F5F3EF]">
              {event.ticketPrice === 0
                ? 'Free'
                : formatCurrency(event.ticketPrice)}
            </p>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#F5F3EF]">
              {event.name}
            </h1>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#C6CDD4]">
              {event.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-[#929DA7]/15 pt-6 sm:grid-cols-3">
            <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113]/70 p-4">
              <p className="flex items-center gap-2 text-xs text-[#929DA7]">
                <CalendarDays className="h-4 w-4 text-[#FF4B32]" />
                <span>Date & Time</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#F5F3EF]">
                {formatEventDate(event.date)}
              </p>
            </div>

            <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113]/70 p-4">
              <p className="flex items-center gap-2 text-xs text-[#929DA7]">
                <MapPin className="h-4 w-4 text-[#FF4B32]" />
                <span>Venue</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#F5F3EF]">
                {event.venue}
              </p>
            </div>

            <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113]/70 p-4">
              <p className="flex items-center gap-2 text-xs text-[#929DA7]">
                <User className="h-4 w-4 text-[#FF4B32]" />
                <span>Organizer</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#F5F3EF]">
                {organizerName}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113]/70 p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-[#F5F3EF]">
                <Ticket className="h-4 w-4 text-[#FF4B32]" />
                <span>Seat Availability</span>
              </span>
              <span className="text-[#C6CDD4]">
                <strong className="text-[#F5F3EF]">
                  {formatNumber(event.availableSeats)}
                </strong>{' '}
                / {formatNumber(event.totalSeats)} available
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#17191C]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF4B32] to-[#FF7A66]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#929DA7]/15 bg-[#101113]/70 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F5F3EF]">
                Reserve Tickets
              </h2>
              <span className="text-sm text-[#929DA7]">
                {event.ticketPrice === 0
                  ? 'Free admission'
                  : `${formatCurrency(event.ticketPrice)} per ticket`}
              </span>
            </div>

            {confirmedBooking && (
              <div
                role="status"
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100 space-y-2"
              >
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Booking Confirmed!</span>
                </div>
                <p className="text-xs text-emerald-100/90">
                  Reference:{' '}
                  <span className="rounded border border-emerald-500/30 bg-emerald-950/50 px-1.5 py-0.5 font-mono font-semibold text-emerald-200">
                    {confirmedBooking.bookingReference}
                  </span>{' '}
                  · {confirmedBooking.quantity}{' '}
                  {confirmedBooking.quantity === 1 ? 'ticket' : 'tickets'} · Total:{' '}
                  {confirmedBooking.totalAmount === 0
                    ? 'Free'
                    : formatCurrency(confirmedBooking.totalAmount)}
                </p>
                <Link
                  to="/bookings"
                  className="inline-block text-xs font-medium text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
                >
                  View in My Bookings
                </Link>
              </div>
            )}

            {bookingError && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{bookingError}</span>
              </div>
            )}

            {isPastEvent ? (
              <p className="text-sm text-[#929DA7]">
                This event has already taken place. Ticket booking is closed.
              </p>
            ) : isSoldOut ? (
              <p className="text-sm font-medium text-amber-300">
                This event is currently sold out.
              </p>
            ) : !isAuthenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#929DA7]">
                  Sign in as an attendee to reserve tickets for this event.
                </p>
                <Link to="/login">
                  <Button size="sm">Sign In to Book</Button>
                </Link>
              </div>
            ) : !isAttendee ? (
              <p className="text-sm text-[#929DA7]">
                Ticket booking is available for attendee accounts. You are currently signed in as{' '}
                <span className="font-medium text-[#F5F3EF]">{user.role}</span>.
              </p>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <label
                      htmlFor="ticket-quantity"
                      className="block text-xs font-medium text-[#929DA7]"
                    >
                      Ticket Quantity
                    </label>
                    <div className="mt-1.5 inline-flex items-center rounded-lg border border-[#929DA7]/25 bg-[#17191C]">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((prev) => Math.max(1, prev - 1))
                        }
                        disabled={clampedQuantity <= 1 || bookingLoading}
                        className="p-2 text-[#C6CDD4] hover:text-[#F5F3EF] disabled:opacity-40 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        id="ticket-quantity"
                        type="number"
                        min={1}
                        max={event.availableSeats}
                        value={clampedQuantity}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value, 10);
                          if (Number.isNaN(parsed)) {
                            setQuantity(1);
                          } else {
                            setQuantity(
                              Math.max(1, Math.min(parsed, event.availableSeats))
                            );
                          }
                        }}
                        className="w-16 bg-transparent text-center text-sm font-semibold text-[#F5F3EF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((prev) =>
                            Math.min(event.availableSeats, prev + 1)
                          )
                        }
                        disabled={
                          clampedQuantity >= event.availableSeats || bookingLoading
                        }
                        className="p-2 text-[#C6CDD4] hover:text-[#F5F3EF] disabled:opacity-40 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#929DA7]">Total Amount</p>
                    <p className="font-display text-2xl font-bold text-[#F5F3EF]">
                      {estimatedTotal === 0
                        ? 'Free'
                        : formatCurrency(estimatedTotal)}
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={bookingLoading}
                >
                  <Ticket className="h-4 w-4" />
                  <span>
                    {bookingLoading ? 'Confirming Booking...' : 'Confirm Booking'}
                  </span>
                </Button>
              </form>
            )}
          </div>
        </div>
      </Card>

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Event"
        message={`Are you sure you want to permanently delete "${event.name}"? This action cannot be undone.`}
        confirmLabel="Delete Event"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
};

export default EventDetailsPage;
