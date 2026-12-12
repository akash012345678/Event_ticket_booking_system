import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Edit3,
  MapPin,
  Ticket,
  Trash2,
  User,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../hooks/useAuth';
import { deleteEvent, fetchEventById } from '../services/eventService';
import { getApiErrorMessage } from '../utils/authRedirects';
import { canManageEvent, formatEventDate } from '../utils/eventConstants';
import { calculateOccupancy, formatCurrency, formatNumber } from '../utils/formatters';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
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
  const organizerName =
    typeof event.createdBy === 'object'
      ? event.createdBy?.name || event.createdBy?.email
      : 'VenueFlow Organizer';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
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
        {event.imageUrl && (
          <div className="h-64 w-full overflow-hidden border-b border-slate-800/80 bg-slate-900 sm:h-80">
            <img
              src={event.imageUrl}
              alt={event.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                {event.category}
              </span>
              <span className="rounded-lg border border-slate-700 bg-[#070B14] px-2.5 py-1 font-mono text-xs text-slate-300">
                {event.eventCode}
              </span>
            </div>
            <p className="font-display text-2xl font-bold text-white">
              {event.ticketPrice === 0
                ? 'Free'
                : formatCurrency(event.ticketPrice)}
            </p>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              {event.name}
            </h1>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {event.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-6 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/70 p-4">
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <CalendarDays className="h-4 w-4 text-blue-400" />
                <span>Date & Time</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-white">
                {formatEventDate(event.date)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/70 p-4">
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <MapPin className="h-4 w-4 text-blue-400" />
                <span>Venue</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-white">
                {event.venue}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/70 p-4">
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <User className="h-4 w-4 text-blue-400" />
                <span>Organizer</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-white">
                {organizerName}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/70 p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-white">
                <Ticket className="h-4 w-4 text-blue-400" />
                <span>Seat Availability</span>
              </span>
              <span className="text-slate-300">
                <strong className="text-white">
                  {formatNumber(event.availableSeats)}
                </strong>{' '}
                / {formatNumber(event.totalSeats)} available
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
                style={{ width: `${pct}%` }}
              />
            </div>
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
