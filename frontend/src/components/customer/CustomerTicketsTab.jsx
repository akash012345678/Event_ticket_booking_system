import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatEventDate } from '../../utils/eventConstants';
import { getEventCoverImage } from '../../utils/categoryImages';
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
            <div className="h-40 w-full overflow-hidden border-b border-dashed border-[#929DA7]/35 bg-[#101113]">
              <img
                src={getEventCoverImage(event)}
                alt={event.name || 'Event'}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg border border-[#929DA7]/25 bg-[#101113] px-2.5 py-1 font-mono text-xs font-medium text-[#FF7A66]">
                  {booking.bookingReference}
                </span>
                <Badge variant={isConfirmed ? 'confirmed' : 'cancelled'}>
                  {booking.status}
                </Badge>
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-[#F5F3EF]">
                  {event.name || 'Event Unavailable'}
                </h3>
                <div className="mt-2 space-y-1 text-xs text-[#929DA7]">
                  {event.date && (
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-[#FF4B32]" />
                      <span>{formatEventDate(event.date)}</span>
                    </p>
                  )}
                  {event.venue && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#FF4B32]" />
                      <span>{event.venue}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#929DA7]/15 pt-3.5">
                <div className="text-xs text-[#929DA7]">
                  <span>
                    {formatNumber(booking.quantity)}{' '}
                    {booking.quantity === 1 ? 'ticket' : 'tickets'}
                  </span>
                  <span className="mx-2 text-[#777F87]">•</span>
                  <span className="font-semibold text-[#F5F3EF]">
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
