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
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Admin Console
            </h1>
            <Badge variant="published">
              <ShieldCheck className="h-3 w-3" />
              Admin Only
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Signed in as <span className="text-slate-200">{user?.email}</span>. Manage platform users, events, bookings, and analytics.
          </p>
        </div>
      </div>

      {/* Section Navigation */}
      <nav
        aria-label="Admin console sections"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800/80 bg-[#0B1120] p-2"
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
                  ? 'border border-blue-500/30 bg-blue-600/20 text-blue-300 shadow-sm'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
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
