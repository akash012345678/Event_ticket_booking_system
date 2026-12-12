import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const CustomerTicketsTab = ({ bookings = [], loading = false }) => {
  if (loading) {
    return (
      <Card className="p-6">
        <LoadingSkeleton rows={5} />
      </Card>
    );
  }

  if (bookings.length === 0) {
    return (
      <Card className="p-8">
        <EmptyState
          icon={Ticket}
          title="No tickets yet"
          description="Your booked event tickets and confirmation references will appear here."
          action={
            <Link to="/events">
              <Button size="sm">Discover Events</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {bookings.map((booking) => {
        const event = booking.event || {};
        const isConfirmed = booking.status === 'confirmed';

        return (
          <Card key={booking._id} className="overflow-hidden">
            {event.imageUrl ? (
              <div className="h-36 w-full overflow-hidden border-b border-slate-800/80 bg-slate-900">
                <img
                  src={event.imageUrl}
                  alt={event.name || 'Event'}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-24 items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-[#0F172A] to-[#0E1B38] px-5">
                <Ticket className="h-7 w-7 text-blue-400/80" />
                <span className="font-mono text-xs text-slate-400">
                  {event.eventCode || 'TICKET'}
                </span>
              </div>
            )}

            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg border border-slate-700 bg-[#070B14] px-2.5 py-1 font-mono text-xs font-medium text-blue-300">
                  {booking.bookingReference}
                </span>
                <Badge variant={isConfirmed ? 'confirmed' : 'cancelled'}>
                  {booking.status}
                </Badge>
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {event.name || 'Event Unavailable'}
                </h3>
                <div className="mt-2 space-y-1 text-xs text-slate-400">
                  {event.date && (
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-blue-400" />
                      <span>{formatEventDate(event.date)}</span>
                    </p>
                  )}
                  {event.venue && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-blue-400" />
                      <span>{event.venue}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800/80 pt-3.5">
                <div className="text-xs text-slate-400">
                  <span>
                    {formatNumber(booking.quantity)}{' '}
                    {booking.quantity === 1 ? 'ticket' : 'tickets'}
                  </span>
                  <span className="mx-2 text-slate-600">•</span>
                  <span className="font-semibold text-white">
                    {booking.totalAmount === 0
                      ? 'Free'
                      : formatCurrency(booking.totalAmount)}
                  </span>
                </div>

                <Link to={`/bookings/${booking._id}`}>
                  <Button variant="secondary" size="sm">
                    View Details
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default CustomerTicketsTab;
