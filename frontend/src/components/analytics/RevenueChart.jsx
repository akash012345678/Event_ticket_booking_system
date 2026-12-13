import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DollarSign } from 'lucide-react';
import Card from '../Card';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};
  return (
    <div className="rounded-xl border border-[#929DA7]/25 bg-[#17191C] px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-[#F5F3EF]">{label}</p>
      <p className="mt-1 text-[#FF4B32]">
        Revenue: <span className="font-semibold">{formatCurrency(row.revenue || 0)}</span>
      </p>
      <p className="text-[#C6CDD4]">
        Tickets Sold: <span className="font-semibold">{formatNumber(row.ticketsSold || 0)}</span>
      </p>
    </div>
  );
};

const RevenueChart = ({
  data = [],
  totals = null,
  granularity = 'daily',
  loading = false,
}) => {
  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F5F3EF]">
            Revenue Over Time
          </h2>
          <p className="text-xs text-[#929DA7] capitalize">
            {granularity} confirmed booking revenue
          </p>
        </div>
        {totals && (
          <span className="rounded-lg border border-[#FF4B32]/30 bg-[#FF4B32]/12 px-2.5 py-1 text-xs font-semibold text-[#FF7A66]">
            Total: {formatCurrency(totals.revenue || 0)}
          </span>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title="No revenue recorded"
          description="Confirmed ticket sales in this date range will appear here."
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 12, left: -8, bottom: 0 }}
            >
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
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip content={<RevenueTooltip />} />
              <Bar
                dataKey="revenue"
                fill="#FF4B32"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

export default RevenueChart;
