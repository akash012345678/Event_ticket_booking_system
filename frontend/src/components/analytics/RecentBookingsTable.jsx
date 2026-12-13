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
      <div className="flex items-center justify-between border-b border-[#DADADA] px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#101113]">
            Recent Bookings
          </h2>
          <p className="text-xs text-[#777777]">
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
            <thead className="border-b border-[#DADADA] bg-[#F3F3F1] text-xs uppercase tracking-wider text-[#777777]">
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
            <tbody className="divide-y divide-[#DADADA]">
              {bookings.map((booking) => (
                <tr
                  key={booking._id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-[#FF4B32]">
                    {booking.bookingReference}
                  </td>
                  <td className="px-4 py-3.5 text-[#101113]">
                    {booking.eventName}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#101113]">
                    {booking.attendeeName}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#3F4145]">
                    {formatNumber(booking.quantity)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#101113]">
                    {formatCurrency(booking.totalAmount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={booking.status}>{booking.status}</Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#777777]">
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
