import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import ApiStatusPill from '../components/ApiStatusPill';
import Badge from '../components/Badge';
import { useAuth } from '../hooks/useAuth';

const ALL_NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Overview',
    icon: LayoutDashboard,
    roles: ['organizer', 'admin'],
  },
  {
    to: '/customer',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['attendee'],
  },
  {
    to: '/events',
    label: 'Events',
    icon: CalendarDays,
    roles: ['attendee', 'organizer', 'admin'],
  },
  {
    to: '/bookings',
    label: 'My Bookings',
    icon: Ticket,
    roles: ['attendee'],
  },
  {
    to: '/admin',
    label: 'Admin Console',
    icon: ShieldCheck,
    roles: ['admin'],
  },
];

const navClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
    isActive
      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm'
      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
  }`;

const getInitials = (name) => {
  if (!name) return 'VF';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
};

const SidebarContent = ({ user, isAuthenticated, onLogout, onNavigate }) => {
  const visibleItems = isAuthenticated
    ? ALL_NAV_ITEMS.filter((item) => item.roles.includes(user?.role))
    : ALL_NAV_ITEMS.filter((item) => item.to === '/events');

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="px-2 py-2">
          <BrandLogo size="sm" />
        </div>

        <p className="mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <nav className="mt-2 space-y-1.5">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              className={navClass}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-800/80 pt-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Landing</span>
        </Link>

        {isAuthenticated && user ? (
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-500/30 bg-blue-600/20 text-xs font-bold text-blue-400">
                {getInitials(user.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5">
              <Badge variant="published">{user.role}</Badge>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3 text-center">
            <p className="text-xs text-slate-400">Browsing as guest</p>
            <Link
              to="/login"
              className="mt-2 inline-block text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Sign in to your account
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-[#0B1120] lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            user={user}
            isAuthenticated={isAuthenticated}
            onLogout={handleLogout}
            onNavigate={undefined}
          />
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-slate-800 bg-[#0B1120]">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              user={user}
              isAuthenticated={isAuthenticated}
              onLogout={handleLogout}
              onNavigate={() => setSidebarOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#070B14]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-300">
              VenueFlow Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ApiStatusPill />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
