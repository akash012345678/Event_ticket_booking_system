import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarDays,
  DollarSign,
  Info,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import KpiCard from '../components/KpiCard';
import { calculateOccupancy, formatCurrency, formatNumber } from '../utils/formatters';
import {
  BOOKING_TRENDS,
  CAPACITY_OVERVIEW,
  DASHBOARD_KPIS,
  RECENT_BOOKINGS,
  UPCOMING_EVENTS,
} from '../utils/placeholderData';

const KPI_ICONS = {
  'total-events': CalendarDays,
  'total-bookings': Ticket,
  'total-revenue': DollarSign,
  'total-attendees': Users,
};

const CustomChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-white">{label}</p>
      <p className="mt-1 text-blue-400">
        Bookings: <span className="font-semibold">{formatNumber(payload[0].value)}</span>
      </p>
      {payload[0].payload?.revenue != null && (
        <p className="text-slate-300">
          Revenue: <span className="font-semibold">{formatCurrency(payload[0].payload.revenue)}</span>
        </p>
      )}
    </div>
  );
};

const DashboardPage = () => {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header + Sample Data Notice */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Organizer Dashboard
            </h1>
            <Badge variant="sample">
              <Info className="h-3 w-3" />
              Sample Preview Data
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Monitor event performance, seat capacity, and recent ticket bookings.
          </p>
        </div>

        <Link to="/events">
          <Button variant="primary" size="md">
            View All Events
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DASHBOARD_KPIS.map((kpi) => (
          <KpiCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            change={kpi.change}
            caption={kpi.caption}
            icon={KPI_ICONS[kpi.id]}
          />
        ))}
      </section>

      {/* Charts & Capacity Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Booking Trends Chart */}
        <Card className="p-5 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Booking Trends
              </h2>
              <p className="text-xs text-slate-400">
                Monthly ticket volume across active events
              </p>
            </div>
            <span className="rounded-lg border border-slate-800 bg-[#070B14] px-2.5 py-1 text-xs text-slate-300">
              Last 7 months
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={BOOKING_TRENDS}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="bookingFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1E293B"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#bookingFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Event Capacity Overview */}
        <Card className="p-5">
          <div className="mb-5">
            <h2 className="font-display text-base font-semibold text-white">
              Event Capacity Overview
            </h2>
            <p className="text-xs text-slate-400">
              Seat utilization for top upcoming events
            </p>
          </div>

          <div className="space-y-5">
            {CAPACITY_OVERVIEW.map((item) => {
              const pct = calculateOccupancy(item.booked, item.capacity);
              return (
                <div key={item.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{item.name}</span>
                    <span className="text-slate-400">
                      {formatNumber(item.booked)} / {formatNumber(item.capacity)} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      {/* Recent Bookings & Upcoming Events */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Bookings Table */}
        <Card className="overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Recent Bookings
              </h2>
              <p className="text-xs text-slate-400">
                Latest ticket reservations (placeholder data)
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800/80 bg-[#070B14]/60 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Booking</th>
                  <th className="px-5 py-3 font-medium">Attendee</th>
                  <th className="px-5 py-3 font-medium">Event</th>
                  <th className="px-5 py-3 font-medium">Seats</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {RECENT_BOOKINGS.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-blue-400">
                      {booking.id}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-white">{booking.attendee}</p>
                      <p className="text-xs text-slate-400">{booking.date}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">{booking.event}</td>
                    <td className="px-5 py-3.5 text-slate-300">{booking.tickets}</td>
                    <td className="px-5 py-3.5 font-medium text-white">
                      {formatCurrency(booking.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={booking.status}>{booking.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Upcoming Events Section */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Upcoming Events
              </h2>
              <p className="text-xs text-slate-400">Next scheduled sessions</p>
            </div>
            <Link
              to="/events"
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              See all
            </Link>
          </div>

          <div className="space-y-3.5">
            {UPCOMING_EVENTS.slice(0, 4).map((evt) => {
              const pct = calculateOccupancy(evt.booked, evt.capacity);
              return (
                <div
                  key={evt.id}
                  className="rounded-xl border border-slate-800/80 bg-[#070B14]/70 p-3.5 transition-colors hover:border-blue-500/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{evt.title}</h3>
                    <span className="shrink-0 text-xs font-semibold text-blue-400">
                      {formatCurrency(evt.price)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{evt.date}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      {evt.venue}
                    </span>
                    <span className="shrink-0 font-medium text-slate-300">{pct}% full</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>
    </div>
  );
};

export default DashboardPage;
