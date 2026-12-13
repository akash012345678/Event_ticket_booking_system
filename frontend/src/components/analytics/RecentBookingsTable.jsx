import { Ticket } from 'lucide-react';
import Badge from '../Badge';
import Card from '../Card';
import EmptyState from '../EmptyState';
import LoadingSkeleton from '../LoadingSkeleton';
import { formatEventDate } from '../../utils/eventConstants';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const RecentBookingsTable = ({ bookings = [], loading = false }) => {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#95856D]/25 px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#D6D8D0]">
            Recent Bookings
          </h2>
          <p className="text-xs text-[#95856D]">
            Latest confirmed and cancelled ticket reservations
          </p>
        </div>
      </div>

      {loading ? (
        <div className="p-5">
          <LoadingSkeleton rows={4} />
        </div>
      ) : bookings.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={Ticket}
            title="No bookings yet"
            description="Recent ticket reservations matching your filter will appear here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#95856D]/25 bg-[#25130A] text-xs uppercase tracking-wider text-[#95856D]">
              <tr>
                <th className="px-5 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Attendee</th>
                <th className="px-4 py-3 font-medium text-right">Qty</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Booked At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#95856D]/20">
              {bookings.map((booking) => (
                <tr
                  key={booking._id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-[#1DCBBD]">
                    {booking.bookingReference}
                  </td>
                  <td className="px-4 py-3.5 text-[#D6D8D0]">
                    {booking.eventName}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#D6D8D0]">
                    {booking.attendeeName}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#D6D8D0]/85">
                    {formatNumber(booking.quantity)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#D6D8D0]">
                    {formatCurrency(booking.totalAmount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={booking.status}>{booking.status}</Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#95856D]">
                    {formatEventDate(booking.createdAt)}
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

export default RecentBookingsTable;
