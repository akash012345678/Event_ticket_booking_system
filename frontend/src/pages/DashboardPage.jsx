import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Plus, RefreshCw } from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import AnalyticsDateFilter from '../components/analytics/AnalyticsDateFilter';
import AnalyticsKpiGrid from '../components/analytics/AnalyticsKpiGrid';
import BookingTrendsChart from '../components/analytics/BookingTrendsChart';
import CapacityUtilizationChart from '../components/analytics/CapacityUtilizationChart';
import EventPerformanceTable from '../components/analytics/EventPerformanceTable';
import RecentBookingsTable from '../components/analytics/RecentBookingsTable';
import RevenueChart from '../components/analytics/RevenueChart';
import {
  fetchOrganizerBookings,
  fetchOrganizerEvents,
  fetchOrganizerOverview,
  fetchOrganizerRevenue,
} from '../services/analyticsService';
import { getApiErrorMessage } from '../utils/authRedirects';

const DashboardPage = () => {
  const [range, setRange] = useState('30d');
  const [granularity, setGranularity] = useState('daily');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateError, setDateError] = useState('');

  const [overview, setOverview] = useState(null);
  const [revenueData, setRevenueData] = useState({ series: [], totals: null });
  const [bookingsData, setBookingsData] = useState({
    trends: [],
    statusDistribution: [],
    recentBookings: [],
  });
  const [eventsData, setEventsData] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    if (range === 'custom') {
      if (!startDate && !endDate) {
        setDateError('Select a start date and/or end date.');
        return;
      }
      if (startDate && endDate && startDate > endDate) {
        setDateError('Start date cannot be after end date.');
        return;
      }
    }

    setDateError('');
    setLoading(true);
    setError('');

    const rangeParams =
      range === 'custom'
        ? {
            range: 'custom',
            ...(startDate ? { startDate } : {}),
            ...(endDate ? { endDate } : {}),
          }
        : { range };

    try {
      const [overviewRes, revenueRes, bookingsRes, eventsRes] =
        await Promise.all([
          fetchOrganizerOverview(rangeParams),
          fetchOrganizerRevenue({ ...rangeParams, granularity }),
          fetchOrganizerBookings({ ...rangeParams, granularity }),
          fetchOrganizerEvents(rangeParams),
        ]);

      setOverview(overviewRes);
      setRevenueData({
        series: revenueRes.series || [],
        totals: revenueRes.totals || null,
      });
      setBookingsData({
        trends: bookingsRes.trends || [],
        statusDistribution: bookingsRes.statusDistribution || [],
        recentBookings: bookingsRes.recentBookings || [],
      });
      setEventsData(eventsRes.events || []);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to load organizer analytics right now.')
      );
    } finally {
      setLoading(false);
    }
  }, [range, granularity, startDate, endDate]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#D6D8D0] sm:text-3xl">
              Organizer Analytics
            </h1>
            <Badge variant="confirmed">Live Data</Badge>
          </div>
          <p className="mt-1 text-sm text-[#95856D]">
            Real-time ticket sales, revenue, capacity utilization, and booking trends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={loadAnalytics}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Link to="/events/new">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              <span>Create Event</span>
            </Button>
          </Link>
        </div>
      </div>

      <AnalyticsDateFilter
        range={range}
        startDate={startDate}
        endDate={endDate}
        granularity={granularity}
        onRangeChange={setRange}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onGranularityChange={setGranularity}
        validationError={dateError}
      />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#95856D]/45 bg-[#442A19] p-4 text-sm text-[#E6A39B]"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#E6A39B]" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={loadAnalytics}>
            Retry
          </Button>
        </div>
      )}

      <AnalyticsKpiGrid kpis={overview?.kpis} loading={loading} />

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <BookingTrendsChart
          data={bookingsData.trends}
          statusDistribution={bookingsData.statusDistribution}
          granularity={granularity}
          loading={loading}
        />
        <RevenueChart
          data={revenueData.series}
          totals={revenueData.totals}
          granularity={granularity}
          loading={loading}
        />
      </section>

      <CapacityUtilizationChart events={eventsData} loading={loading} />

      <EventPerformanceTable events={eventsData} loading={loading} />

      <RecentBookingsTable
        bookings={bookingsData.recentBookings}
        loading={loading}
      />
    </div>
  );
};

export default DashboardPage;
