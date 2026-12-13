import { useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  LayoutDashboard,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import Badge from '../components/Badge';
import AdminBookingsTab from '../components/admin/AdminBookingsTab';
import AdminEventsTab from '../components/admin/AdminEventsTab';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminUsersTab from '../components/admin/AdminUsersTab';
import { useAuth } from '../hooks/useAuth';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'bookings', label: 'Bookings', icon: Ticket },
];

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') || 'overview';
  const activeTab = TABS.some((t) => t.id === requestedTab)
    ? requestedTab
    : 'overview';

  const handleSelectTab = (tabId) => {
    setSearchParams({ tab: tabId }, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#D6D8D0] sm:text-3xl">
              Admin Console
            </h1>
            <Badge variant="published">
              <ShieldCheck className="h-3 w-3" />
              Admin Only
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[#95856D]">
            Signed in as <span className="text-[#D6D8D0]">{user?.email}</span>. Manage platform users, events, bookings, and analytics.
          </p>
        </div>
      </div>

      {/* Section Navigation */}
      <nav
        aria-label="Admin console sections"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#95856D]/25 bg-[#25130A] p-2"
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
                  ? 'border border-[#289075]/60 bg-[#135A49]/45 text-[#1DCBBD] shadow-sm'
                  : 'border border-transparent text-[#95856D] hover:bg-white/[0.05] hover:text-[#D6D8D0]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Section */}
      {activeTab === 'overview' && <AdminOverviewTab />}
      {activeTab === 'users' && <AdminUsersTab />}
      {activeTab === 'events' && <AdminEventsTab />}
      {activeTab === 'bookings' && <AdminBookingsTab />}
    </div>
  );
};

export default AdminDashboardPage;
