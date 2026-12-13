import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  History,
  LayoutDashboard,
  RefreshCw,
  Ticket,
  User,
} from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import CustomerHistoryTab from '../components/customer/CustomerHistoryTab';
import CustomerOverviewTab from '../components/customer/CustomerOverviewTab';
import CustomerProfileTab from '../components/customer/CustomerProfileTab';
import CustomerTicketsTab from '../components/customer/CustomerTicketsTab';
import { useAuth } from '../hooks/useAuth';
import {
  cancelBooking,
  fetchMyBookings,
  fetchMyBookingSummary,
} from '../services/bookingService';
import { getApiErrorMessage } from '../utils/authRedirects';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tickets', label: 'My Tickets', icon: Ticket },
  { id: 'history', label: 'Booking History', icon: History },
  { id: 'profile', label: 'Profile', icon: User },
];

const CustomerDashboardPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') || 'overview';
  const activeTab = TABS.some((t) => t.id === requestedTab)
    ? requestedTab
    : 'overview';

  const [summary, setSummary] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryRes, bookingsRes] = await Promise.all([
        fetchMyBookingSummary(),
        fetchMyBookings(),
      ]);
      setSummary(summaryRes.summary || null);
      setUpcomingEvents(summaryRes.upcomingEvents || []);
      setBookings(bookingsRes.bookings || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectTab = (tabId) => {
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const handleCancelBooking = async (booking) => {
    setCancellingId(booking._id);
    setError('');
    setFeedback('');

    try {
      const data = await cancelBooking(booking._id);
      setFeedback(
        `Booking ${data.booking.bookingReference} cancelled. Your seats have been released.`
      );
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel this booking.'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F5F3EF] sm:text-3xl">
              Welcome back, {user?.name?.split(' ')[0] || 'Guest'}
            </h1>
            <Badge variant="published">Attendee</Badge>
          </div>
          <p className="mt-1 text-sm text-[#929DA7]">
            Track your upcoming events, manage tickets, view history, and update your profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab !== 'profile' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          )}
          <Link to="/events">
            <Button variant="primary" size="sm">
              <Compass className="h-4 w-4" />
              <span>Discover Events</span>
            </Button>
          </Link>
        </div>
      </div>

      <nav
        aria-label="Customer dashboard sections"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#929DA7]/15 bg-[#17191C] p-2"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'border border-[#FF4B32]/35 bg-[#FF4B32]/15 text-[#FF7A66] shadow-sm'
                  : 'border border-transparent text-[#929DA7] hover:bg-white/[0.05] hover:text-[#F5F3EF]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-200"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={loadData}>
            Retry
          </Button>
        </div>
      )}

      {activeTab === 'overview' && (
        <CustomerOverviewTab
          summary={summary}
          upcomingEvents={upcomingEvents}
          loading={loading}
        />
      )}
      {activeTab === 'tickets' && (
        <CustomerTicketsTab bookings={bookings} loading={loading} />
      )}
      {activeTab === 'history' && (
        <CustomerHistoryTab
          bookings={bookings}
          loading={loading}
          onCancelBooking={handleCancelBooking}
          cancellingId={cancellingId}
        />
      )}
      {activeTab === 'profile' && <CustomerProfileTab />}
    </div>
  );
};

export default CustomerDashboardPage;
