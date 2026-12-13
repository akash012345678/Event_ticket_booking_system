import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ShieldAlert } from 'lucide-react';
import Card from '../components/Card';
import EventForm from '../components/EventForm';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../hooks/useAuth';
import { fetchEventById, updateEvent } from '../services/eventService';
import { getApiErrorMessage } from '../utils/authRedirects';
import { canManageEvent } from '../utils/eventConstants';

const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await fetchEventById(id);
        if (active) setEvent(data.event);
      } catch (err) {
        if (active) {
          setLoadError(getApiErrorMessage(err, 'Failed to load event.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setApiError('');
    try {
      await updateEvent(id, payload);
      navigate(`/events/${id}`, { replace: true });
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Failed to update event.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="p-8">
          <LoadingSkeleton rows={6} />
        </Card>
      </div>
    );
  }

  if (loadError || !event) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm text-[#95856D] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>
        <Card className="p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#E6A39B]" />
          <p className="mt-3 text-sm text-[#E6A39B]">
            {loadError || 'Event not found.'}
          </p>
        </Card>
      </div>
    );
  }

  if (!canManageEvent(event, user)) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          to={`/events/${id}`}
          className="inline-flex items-center gap-2 text-sm text-[#95856D] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Event</span>
        </Link>
        <Card className="p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-[#E6A39B]" />
          <h2 className="mt-3 font-display text-lg font-semibold text-white">
            Permission Denied
          </h2>
          <p className="mt-1.5 text-sm text-[#95856D]">
            You can only edit events that you created.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/events/${id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#95856D] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Event</span>
        </Link>
        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Edit Event
        </h1>
        <p className="mt-1 text-sm text-[#95856D]">
          Update details for <span className="text-[#D6D8D0]">{event.name}</span>.
        </p>
      </div>

      <EventForm
        initialValues={event}
        mode="edit"
        submitting={submitting}
        apiError={apiError}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/events/${id}`)}
      />
    </div>
  );
};

export default EditEventPage;
