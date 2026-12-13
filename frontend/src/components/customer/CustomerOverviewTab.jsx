import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import Badge from '../Badge';
import Button from '../Button';
import Card from '../Card';
import EmptyState from '../EmptyState';
import KpiCard from '../KpiCard';
import { formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const CustomerOverviewTab = ({ summary, upcomingEvents = [], loading = false }) => {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-[#DADADA] bg-[#F3F3F1] p-5"
            />
          ))}
        </div>
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Bookings',
      value: formatNumber(summary?.totalBookings || 0),
      caption: 'All-time reservations',
      icon: Ticket,
    },
    {
      label: 'Tickets Purchased',
      value: formatNumber(summary?.totalTicketsPurchased || 0),
      caption: 'Confirmed tickets',
      icon: CheckCircle2,
    },
    {
      label: 'Upcoming Confirmed',
      value: formatNumber(summary?.upcomingConfirmedBookings || 0),
      caption: 'Scheduled ahead',
      icon: CalendarCheck2,
    },
    {
      label: 'Completed Bookings',
      value: formatNumber(summary?.completedBookings || 0),
      caption: 'Past attended events',
      icon: CalendarDays,
    },
    {
      label: 'Cancelled Bookings',
      value: formatNumber(summary?.cancelledBookings || 0),
      caption: 'Released seats',
      icon: XCircle,
    },
    {
      label: 'Total Spending',
      value: formatCurrency(summary?.totalSpending || 0),
      caption: 'Confirmed bookings only',
      icon: DollarSign,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <KpiCard
            key={card.label}
            label={card.label}
            value={card.value}
            caption={card.caption}
            icon={card.icon}
          />
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#101113]">
              Upcoming Booked Events
            </h2>
            <p className="text-xs text-[#777777]">
              Your next confirmed event reservations
            </p>
          </div>
          <Link to="/events">
            <Button variant="secondary" size="sm">
              Discover More Events
            </Button>
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <Card className="p-8">
            <EmptyState
              icon={CalendarDays}
              title="No upcoming booked events"
              description="Browse available events to reserve your next ticket."
              action={
                <Link to="/events">
                  <Button size="sm">Browse Events</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.map((item) => (
              <Card key={item.bookingId} hover className="flex flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg border border-[#DADADA] bg-[#F3F3F1] px-2.5 py-1 font-mono text-[11px] font-medium text-[#E54029]">
                      {item.bookingReference}
                    </span>
                    <Badge variant="confirmed">Confirmed</Badge>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-semibold text-[#101113]">
                      {item.event.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#777777]">
                      <CalendarDays className="h-3.5 w-3.5 text-[#FF4B32]" />
                      <span>{formatEventDate(item.event.date)}</span>
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#777777]">
                      <MapPin className="h-3.5 w-3.5 text-[#FF4B32]" />
                      <span>{item.event.venue}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#DADADA] pt-3 text-xs">
                  <span className="text-[#3F4145]">
                    {formatNumber(item.quantity)}{' '}
                    {item.quantity === 1 ? 'ticket' : 'tickets'} ·{' '}
                    <strong className="text-[#101113]">
                      {formatCurrency(item.totalAmount)}
                    </strong>
                  </span>
                  <Link
                    to={`/bookings/${item.bookingId}`}
                    className="font-medium text-[#FF4B32] hover:text-[#E54029]"
                  >
                    Details →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default CustomerOverviewTab;
