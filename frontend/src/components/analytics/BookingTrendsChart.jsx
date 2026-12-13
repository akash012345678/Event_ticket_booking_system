import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import Card from '../Card';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatNumber } from '../../utils/formatters';

const TrendsTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};
  return (
    <div className="rounded-xl border border-[#929DA7]/25 bg-[#17191C] px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-[#F5F3EF]">{label}</p>
      <p className="mt-1 text-emerald-400">
        Confirmed: <span className="font-semibold">{formatNumber(row.confirmedBookings || 0)}</span>
      </p>
      <p className="text-rose-400">
        Cancelled: <span className="font-semibold">{formatNumber(row.cancelledBookings || 0)}</span>
      </p>
      <p className="text-[#FF4B32]">
        Tickets Sold: <span className="font-semibold">{formatNumber(row.ticketsSold || 0)}</span>
      </p>
    </div>
  );
};

const BookingTrendsChart = ({
  data = [],
  statusDistribution = [],
  granularity = 'daily',
  loading = false,
}) => {
  const confirmedCount =
    statusDistribution.find((s) => s.status === 'confirmed')?.count || 0;
  const cancelledCount =
    statusDistribution.find((s) => s.status === 'cancelled')?.count || 0;
  const totalCount = confirmedCount + cancelledCount;
  const confirmedPct =
    totalCount > 0 ? Math.round((confirmedCount / totalCount) * 100) : 0;

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F5F3EF]">
            Booking Trends
          </h2>
          <p className="text-xs text-[#929DA7] capitalize">
            {granularity} confirmed & cancelled bookings
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Confirmed: {formatNumber(confirmedCount)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-300">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            Cancelled: {formatNumber(cancelledCount)}
          </span>
        </div>
      </div>

      {totalCount > 0 && (
        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-rose-500/30">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-500"
            style={{ width: `${confirmedPct}%` }}
          />
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No booking activity"
          description="Bookings within the selected date range will appear here."
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="confirmedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF4B32" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#FF4B32" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="cancelledFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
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
              <Tooltip content={<TrendsTooltip />} />
              <Area
                type="monotone"
                dataKey="confirmedBookings"
                stroke="#FF4B32"
                strokeWidth={2.25}
                fill="url(#confirmedFill)"
              />
              <Area
                type="monotone"
                dataKey="cancelledBookings"
                stroke="#F43F5E"
                strokeWidth={1.75}
                fill="url(#cancelledFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

export default BookingTrendsChart;
