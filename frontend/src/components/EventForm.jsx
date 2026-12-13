import { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import Button from './Button';
import Card from './Card';
import {
  EVENT_CATEGORIES,
  toDateTimeLocalValue,
} from '../utils/eventConstants';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-[#95856D]/25 bg-[#25130A] px-3.5 py-2.5 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD] focus:ring-2 focus:ring-[#1DCBBD]/25';

const EventForm = ({
  initialValues = {},
  mode = 'create',
  submitting = false,
  apiError = '',
  onSubmit,
  onCancel,
}) => {
  const [form, setForm] = useState({
    eventCode: initialValues.eventCode || '',
    name: initialValues.name || '',
    category: initialValues.category || 'Conference',
    date: toDateTimeLocalValue(initialValues.date),
    venue: initialValues.venue || '',
    ticketPrice:
      initialValues.ticketPrice !== undefined
        ? String(initialValues.ticketPrice)
        : '',
    totalSeats:
      initialValues.totalSeats !== undefined
        ? String(initialValues.totalSeats)
        : '',
    availableSeats:
      initialValues.availableSeats !== undefined
        ? String(initialValues.availableSeats)
        : '',
    imageUrl: initialValues.imageUrl || '',
    description: initialValues.description || '',
  });
  const [validationError, setValidationError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    const totalSeats = Number(form.totalSeats);
    const availableSeats =
      mode === 'edit' || form.availableSeats !== ''
        ? Number(form.availableSeats)
        : totalSeats;
    const ticketPrice = Number(form.ticketPrice);

    if (form.eventCode.trim().length < 3) {
      setValidationError('Event code must be at least 3 characters long.');
      return;
    }
    if (form.description.trim().length < 10) {
      setValidationError('Description must be at least 10 characters long.');
      return;
    }
    if (Number.isNaN(ticketPrice) || ticketPrice < 0) {
      setValidationError('Ticket price must be 0 or greater.');
      return;
    }
    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      setValidationError('Total seats must be a whole number of at least 1.');
      return;
    }
    if (!Number.isInteger(availableSeats) || availableSeats < 0) {
      setValidationError('Available seats must be 0 or greater.');
      return;
    }
    if (availableSeats > totalSeats) {
      setValidationError('Available seats cannot exceed total seats.');
      return;
    }

    onSubmit({
      eventCode: form.eventCode.trim().toUpperCase(),
      name: form.name.trim(),
      category: form.category,
      date: new Date(form.date).toISOString(),
      venue: form.venue.trim(),
      ticketPrice,
      totalSeats,
      availableSeats,
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    });
  };

  const errorMessage = validationError || apiError;

  return (
    <Card className="p-6 sm:p-8">
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#95856D]/45 bg-[#442A19] p-3.5 text-xs leading-relaxed text-[#E6A39B]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E6A39B]" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="event-code"
              className="block text-xs font-medium text-[#D6D8D0]/85"
            >
              Event Code
            </label>
            <input
              id="event-code"
              type="text"
              required
              minLength={3}
              maxLength={30}
              value={form.eventCode}
              onChange={handleChange('eventCode')}
              placeholder="VF-CONF-2027"
              className={`${INPUT_CLASS} uppercase font-mono`}
            />
          </div>

          <div>
            <label
              htmlFor="event-category"
              className="block text-xs font-medium text-[#D6D8D0]/85"
            >
              Category
            </label>
            <select
              id="event-category"
              required
              value={form.category}
              onChange={handleChange('category')}
              className={INPUT_CLASS}
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="event-name"
            className="block text-xs font-medium text-[#D6D8D0]/85"
          >
            Event Name
          </label>
          <input
            id="event-name"
            type="text"
            required
            minLength={2}
            maxLength={140}
            value={form.name}
            onChange={handleChange('name')}
            placeholder="CloudScale Summit 2027"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="event-venue"
              className="block text-xs font-medium text-[#D6D8D0]/85"
            >
              Venue
            </label>
            <input
              id="event-venue"
              type="text"
              required
              minLength={2}
              maxLength={200}
              value={form.venue}
              onChange={handleChange('venue')}
              placeholder="Moscone West, San Francisco"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="event-date"
              className="block text-xs font-medium text-[#D6D8D0]/85"
            >
              Date & Time
            </label>
            <input
              id="event-date"
              type="datetime-local"
              required
              value={form.date}
              onChange={handleChange('date')}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <label
              htmlFor="event-price"
              className="block text-xs font-medium text-[#D6D8D0]/85"
            >
              Ticket Price (USD)
            </label>
            <input
              id="event-price"
              type="number"
              required
              min="0"
              step="0.01"
              value={form.ticketPrice}
              onChange={handleChange('ticketPrice')}
              placeholder="99"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="event-total-seats"
              className="block text-xs font-medium text-[#D6D8D0]/85"
            >
              Total Seats
            </label>
            <input
              id="event-total-seats"
              type="number"
              required
              min="1"
              step="1"
              value={form.totalSeats}
              onChange={handleChange('totalSeats')}
              placeholder="500"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="event-available-seats"
              className="block text-xs font-medium text-[#D6D8D0]/85"
            >
              Available Seats {mode === 'create' ? '(optional)' : ''}
            </label>
            <input
              id="event-available-seats"
              type="number"
              required={mode === 'edit'}
              min="0"
              step="1"
              value={form.availableSeats}
              onChange={handleChange('availableSeats')}
              placeholder={form.totalSeats || '500'}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="event-image"
            className="block text-xs font-medium text-[#D6D8D0]/85"
          >
            Cover Image URL (optional)
          </label>
          <input
            id="event-image"
            type="url"
            value={form.imageUrl}
            onChange={handleChange('imageUrl')}
            placeholder="https://images.example.com/event-banner.jpg"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="event-description"
            className="block text-xs font-medium text-[#D6D8D0]/85"
          >
            Description
          </label>
          <textarea
            id="event-description"
            required
            rows={4}
            minLength={10}
            maxLength={2000}
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Describe the agenda, highlights, and what attendees should expect."
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#95856D]/25 pt-5">
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={submitting}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {mode === 'edit' ? 'Save Changes' : 'Create Event'}
            </span>
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default EventForm;
