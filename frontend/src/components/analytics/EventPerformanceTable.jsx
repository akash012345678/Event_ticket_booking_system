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
      <div className="flex items-center justify-between border-b border-[#DADADA] px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#101113]">
            Event Performance
          </h2>
          <p className="text-xs text-[#777777]">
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
            <thead className="border-b border-[#DADADA] bg-[#F3F3F1] text-xs uppercase tracking-wider text-[#777777]">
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
            <tbody className="divide-y divide-[#DADADA]">
              {events.map((evt) => (
                <tr
                  key={evt._id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/events/${evt._id}`}
                      className="font-medium text-[#101113] hover:text-[#FF4B32] transition-colors"
                    >
                      {evt.name}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#777777]">
                    {formatEventDate(evt.date)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#3F4145]">
                    {formatNumber(evt.totalCapacity)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#E54029]">
                    {formatNumber(evt.ticketsSold)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#3F4145]">
                    {formatNumber(evt.availableSeats)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#3F4145]">
                    {formatNumber(evt.confirmedBookings)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#101113]">
                    {formatCurrency(evt.revenue)}
                  </td>
                  <td className="min-w-[140px] px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F3F3F1]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FF4B32] to-[#FF7A66]"
                          style={{ width: `${evt.capacityUtilization}%` }}
                        />
                      </div>
                      <span className="w-11 text-right text-xs font-medium text-[#3F4145]">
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
