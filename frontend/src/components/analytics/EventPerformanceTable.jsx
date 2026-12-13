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
      <div className="flex items-center justify-between border-b border-[#929DA7]/15 px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F5F3EF]">
            Event Performance
          </h2>
          <p className="text-xs text-[#929DA7]">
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
            <thead className="border-b border-[#929DA7]/15 bg-[#101113]/60 text-xs uppercase tracking-wider text-[#929DA7]">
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
            <tbody className="divide-y divide-[#929DA7]/12">
              {events.map((evt) => (
                <tr
                  key={evt._id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/events/${evt._id}`}
                      className="font-medium text-[#F5F3EF] hover:text-[#FF4B32] transition-colors"
                    >
                      {evt.name}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#929DA7]">
                    {formatEventDate(evt.date)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#C6CDD4]">
                    {formatNumber(evt.totalCapacity)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#FF7A66]">
                    {formatNumber(evt.ticketsSold)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#C6CDD4]">
                    {formatNumber(evt.availableSeats)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#C6CDD4]">
                    {formatNumber(evt.confirmedBookings)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#F5F3EF]">
                    {formatCurrency(evt.revenue)}
                  </td>
                  <td className="min-w-[140px] px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#17191C]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FF4B32] to-[#FF7A66]"
                          style={{ width: `${evt.capacityUtilization}%` }}
                        />
                      </div>
                      <span className="w-11 text-right text-xs font-medium text-[#C6CDD4]">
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
