import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  RefreshCw,
  ShieldCheck,
  Ticket,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import AnalyticsDateFilter from '../analytics/AnalyticsDateFilter';
import BookingTrendsChart from '../analytics/BookingTrendsChart';
import RecentBookingsTable from '../analytics/RecentBookingsTable';
import RevenueChart from '../analytics/RevenueChart';
import Button from '../Button';
import Card from '../Card';
import EmptyState from '../EmptyState';
import KpiCard from '../KpiCard';
import LoadingSkeleton from '../LoadingSkeleton';
import { fetchAdminOverview } from '../../services/analyticsService';
import { getApiErrorMessage } from '../../utils/authRedirects';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const STATUS_COLORS = ['#1DCBBD', '#95856D'];

const UserGrowthTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A] px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-[#D6D8D0]">{label}</p>
      <p className="mt-1 text-[#1DCBBD]">
        New Users: <span className="font-semibold">{formatNumber(payload[0].value)}</span>
      </p>
    </div>
  );
};

const AdminOverviewTab = () => {
  const [range, setRange] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateError, setDateError] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    if (range === 'custom') {
      if (!startDate && !endDate) {
        setDateError('Select a start date and/or end date.');
        return;
      }
      if (startDate && endDate && startDate > endDate) {
        setDateError('Start date cannot be after end date.');
        return;
      }
    }

    setDateError('');
    setLoading(true);
    setError('');

    const params =
      range === 'custom'
        ? {
            range: 'custom',
            ...(startDate ? { startDate } : {}),
            ...(endDate ? { endDate } : {}),
          }
        : { range };

    try {
      const res = await fetchAdminOverview(params);
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin overview.'));
    } finally {
      setLoading(false);
    }
  }, [range, startDate, endDate]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const kpis = data?.kpis || {};
  const statusDistribution = data?.statusDistribution || [];
  const totalStatusBookings = statusDistribution.reduce(
    (sum, item) => sum + (item.count || 0),
    0
  );
  const topEvents = data?.topEvents || [];

  const kpiCards = [
    {
      label: 'Total Users',
      value: formatNumber(kpis.totalUsers || 0),
      caption: 'Registered accounts',
      icon: Users,
    },
    {
      label: 'Organizers',
      value: formatNumber(kpis.totalOrganizers || 0),
      caption: 'Event creators',
      icon: ShieldCheck,
    },
    {
      label: 'Attendees',
      value: formatNumber(kpis.totalAttendees || 0),
      caption: 'Ticket buyers',
      icon: UserCheck,
    },
    {
      label: 'Total Events',
      value: formatNumber(kpis.totalEvents || 0),
      caption: `${formatNumber(kpis.upcomingEvents || 0)} upcoming`,
      icon: CalendarDays,
    },
    {
      label: 'Confirmed Bookings',
      value: formatNumber(kpis.totalConfirmedBookings || 0),
      caption: `${formatNumber(kpis.totalTicketsSold || 0)} tickets sold`,
      icon: CheckCircle2,
    },
    {
      label: 'Cancelled Bookings',
      value: formatNumber(kpis.totalCancelledBookings || 0),
      caption: 'Excluded from revenue',
      icon: XCircle,
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(kpis.totalRevenue || 0),
      caption: 'Confirmed bookings only',
      icon: DollarSign,
    },
    {
      label: 'Avg. Occupancy',
      value: `${kpis.overallCapacityUtilization || 0}%`,
      caption: `${formatNumber(kpis.totalCapacity || 0)} total seats`,
      icon: Ticket,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#95856D]">
          Platform-wide metrics aggregated live from MongoDB Atlas.
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={loadOverview}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      <AnalyticsDateFilter
        range={range}
        startDate={startDate}
        endDate={endDate}
        granularity="daily"
        onRangeChange={setRange}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onGranularityChange={() => {}}
        showGranularity={false}
        validationError={dateError}
      />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#95856D]/45 bg-[#442A19] p-4 text-sm text-[#E6A39B]"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#E6A39B]" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={loadOverview}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-[#95856D]/25 bg-[#25130A] p-5"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card) => (
            <KpiCard
              key={card.label}
              label={card.label}
              value={card.value}
              caption={card.caption}
              icon={card.icon}
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <BookingTrendsChart
          data={data?.bookingTrends || []}
          statusDistribution={statusDistribution}
          granularity="daily"
          loading={loading}
        />
        <RevenueChart
          data={data?.revenueTrends || []}
          totals={{ revenue: kpis.totalRevenue || 0 }}
          granularity="daily"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* User Growth */}
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-[#D6D8D0]">
              User Growth
            </h2>
            <p className="text-xs text-[#95856D]">
              Daily new user registrations in selected range
            </p>
          </div>

          {loading ? (
            <LoadingSkeleton rows={4} />
          ) : (data?.userGrowth || []).length === 0 ? (
            <EmptyState
              icon={Users}
              title="No new registrations"
              description="New accounts created in this date range will appear here."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.userGrowth}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="userGrowthFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#929DA7" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#929DA7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#27272A"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="period"
                    stroke="#71717A"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#71717A"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<UserGrowthTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="newUsers"
                    stroke="#95856D"
                    strokeWidth={2.25}
                    fill="url(#userGrowthFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Booking Status Distribution */}
        <Card className="p-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-[#D6D8D0]">
              Booking Status
            </h2>
            <p className="text-xs text-[#95856D]">
              Confirmed vs cancelled distribution
            </p>
          </div>

          {loading ? (
            <LoadingSkeleton rows={4} />
          ) : totalStatusBookings === 0 ? (
            <EmptyState
              icon={Ticket}
              title="No bookings yet"
              description="Status breakdown will appear once bookings are placed."
            />
          ) : (
            <div className="flex flex-col items-center">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {statusDistribution.map((entry, idx) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[idx % STATUS_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#17191C',
                        borderColor: '#3F3F46',
                        borderRadius: '0.75rem',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex items-center gap-5 text-xs">
                {statusDistribution.map((entry, idx) => (
                  <span
                    key={entry.status}
                    className="inline-flex items-center gap-1.5 capitalize text-[#D6D8D0]/85"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: STATUS_COLORS[idx % STATUS_COLORS.length],
                      }}
                    />
                    {entry.status}: {formatNumber(entry.count)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Top Performing Events */}
      <Card className="p-5">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-[#D6D8D0]">
            Top-Performing Events
          </h2>
          <p className="text-xs text-[#95856D]">
            Highest confirmed booking revenue across the platform
          </p>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : topEvents.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No revenue-generating events"
            description="Events with confirmed bookings in this range will appear here."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topEvents.map((e) => ({
                  ...e,
                  shortName:
                    e.name.length > 22 ? `${e.name.slice(0, 20)}…` : e.name,
                }))}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#27272A"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  stroke="#71717A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${val}`}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={130}
                  stroke="#A1A1AA"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#17191C',
                    borderColor: '#3F3F46',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill="#1DCBBD"
                  radius={[0, 6, 6, 0]}
                  barSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <RecentBookingsTable
        bookings={data?.recentBookings || []}
        loading={loading}
      />
    </div>
  );
};

export default AdminOverviewTab;
