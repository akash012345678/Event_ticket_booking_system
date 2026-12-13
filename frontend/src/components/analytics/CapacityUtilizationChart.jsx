import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Gauge } from 'lucide-react';
import Card from '../Card';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatNumber } from '../../utils/formatters';

const CapacityTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};
  return (
    <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A] px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-[#D6D8D0]">{row.name}</p>
      <p className="mt-1 text-[#1DCBBD]">
        Utilization: <span className="font-semibold">{row.capacityUtilization}%</span>
      </p>
      <p className="text-[#D6D8D0]/85">
        Tickets Sold: <span className="font-semibold">{formatNumber(row.ticketsSold || 0)}</span> /{' '}
        {formatNumber(row.totalCapacity || 0)}
      </p>
    </div>
  );
};

const CapacityUtilizationChart = ({ events = [], loading = false }) => {
  const chartData = events.slice(0, 8).map((evt) => ({
    ...evt,
    shortName: evt.name.length > 20 ? `${evt.name.slice(0, 18)}…` : evt.name,
  }));

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="font-display text-base font-semibold text-[#D6D8D0]">
          Capacity Utilization
        </h2>
        <p className="text-xs text-[#95856D]">
          Percentage of total seats sold per event (0–100%)
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : chartData.length === 0 ? (
        <EmptyState
          icon={Gauge}
          title="No event capacity data"
          description="Create an event to monitor seat utilization."
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#27272A"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 100]}
                stroke="#71717A"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val}%`}
              />
              <YAxis
                type="category"
                dataKey="shortName"
                width={120}
                stroke="#A1A1AA"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CapacityTooltip />} />
              <Bar
                dataKey="capacityUtilization"
                fill="#289075"
                radius={[0, 6, 6, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

export default CapacityUtilizationChart;
