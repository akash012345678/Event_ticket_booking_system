import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EventForm from '../components/EventForm';
import { createEvent } from '../services/eventService';
import { getApiErrorMessage } from '../utils/authRedirects';

const CreateEventPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setApiError('');
    try {
      const data = await createEvent(payload);
      navigate(`/events/${data.event._id}`, { replace: true });
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Failed to create event.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#95856D] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>
        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Create Event
        </h1>
        <p className="mt-1 text-sm text-[#95856D]">
          Publish a new event with venue details, ticket pricing, and seat capacity.
        </p>
      </div>

      <EventForm
        mode="create"
        submitting={submitting}
        apiError={apiError}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/events')}
      />
    </div>
  );
};

export default CreateEventPage;
