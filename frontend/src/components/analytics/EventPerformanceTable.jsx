import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import Card from '../Card';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const EventPerformanceTable = ({ events = [], loading = false }) => {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-white">
            Event Performance
          </h2>
          <p className="text-xs text-slate-400">
            Capacity, confirmed tickets, revenue, and seat utilization per event
          </p>
        </div>
      </div>

      {loading ? (
        <div className="p-5">
          <LoadingSkeleton rows={4} />
        </div>
      ) : events.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={CalendarDays}
            title="No events found"
            description="Publish an event to track its sales and capacity performance."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800/80 bg-[#070B14]/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium text-right">Capacity</th>
                <th className="px-4 py-3 font-medium text-right">Sold</th>
                <th className="px-4 py-3 font-medium text-right">Available</th>
                <th className="px-4 py-3 font-medium text-right">Bookings</th>
                <th className="px-4 py-3 font-medium text-right">Revenue</th>
                <th className="px-5 py-3 font-medium">Utilization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {events.map((evt) => (
                <tr
                  key={evt._id}
                  className="transition-colors hover:bg-slate-800/30"
                >
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/events/${evt._id}`}
                      className="font-medium text-white hover:text-blue-400 transition-colors"
                    >
                      {evt.name}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                    {formatEventDate(evt.date)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-300">
                    {formatNumber(evt.totalCapacity)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-blue-300">
                    {formatNumber(evt.ticketsSold)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-300">
                    {formatNumber(evt.availableSeats)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-300">
                    {formatNumber(evt.confirmedBookings)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-white">
                    {formatCurrency(evt.revenue)}
                  </td>
                  <td className="min-w-[140px] px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
                          style={{ width: `${evt.capacityUtilization}%` }}
                        />
                      </div>
                      <span className="w-11 text-right text-xs font-medium text-slate-300">
                        {evt.capacityUtilization}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default EventPerformanceTable;
