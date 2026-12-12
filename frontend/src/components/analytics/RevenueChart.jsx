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
    <div className="rounded-xl border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-white">{label}</p>
      <p className="mt-1 text-blue-400">
        Revenue: <span className="font-semibold">{formatCurrency(row.revenue || 0)}</span>
      </p>
      <p className="text-slate-300">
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
          <h2 className="font-display text-base font-semibold text-white">
            Revenue Over Time
          </h2>
          <p className="text-xs text-slate-400 capitalize">
            {granularity} confirmed booking revenue
          </p>
        </div>
        {totals && (
          <span className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-300">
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
                stroke="#1E293B"
                vertical={false}
              />
              <XAxis
                dataKey="period"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip content={<RevenueTooltip />} />
              <Bar
                dataKey="revenue"
                fill="#3B82F6"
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
