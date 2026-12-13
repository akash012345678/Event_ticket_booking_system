import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  Ticket,
  TrendingUp,
} from 'lucide-react';
import KpiCard from '../KpiCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const AnalyticsKpiGrid = ({ kpis, loading = false }) => {
  if (loading) {
    return (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 animate-pulse rounded-2xl border border-[#95856D]/25 bg-[#25130A] p-5"
          />
        ))}
      </section>
    );
  }

  const cards = [
    {
      id: 'total-events',
      label: 'Total Events',
      value: formatNumber(kpis?.totalEvents || 0),
      caption: 'Published catalog',
      icon: CalendarDays,
    },
    {
      id: 'upcoming-events',
      label: 'Upcoming Events',
      value: formatNumber(kpis?.upcomingEvents || 0),
      caption: 'Scheduled ahead',
      icon: CalendarCheck2,
    },
    {
      id: 'confirmed-bookings',
      label: 'Confirmed Bookings',
      value: formatNumber(kpis?.totalConfirmedBookings || 0),
      caption: 'Excludes cancelled',
      icon: CheckCircle2,
    },
    {
      id: 'tickets-sold',
      label: 'Total Tickets Sold',
      value: formatNumber(kpis?.totalTicketsSold || 0),
      caption: 'Confirmed seats',
      icon: Ticket,
    },
    {
      id: 'total-revenue',
      label: 'Total Revenue',
      value: formatCurrency(kpis?.totalRevenue || 0),
      caption: 'Confirmed bookings only',
      icon: DollarSign,
    },
    {
      id: 'avg-booking-value',
      label: 'Avg Booking Value',
      value: formatCurrency(kpis?.averageBookingValue || 0),
      caption: 'Per confirmed order',
      icon: TrendingUp,
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <KpiCard
          key={card.id}
          label={card.label}
          value={card.value}
          caption={card.caption}
          icon={card.icon}
        />
      ))}
    </section>
  );
};

export default AnalyticsKpiGrid;
