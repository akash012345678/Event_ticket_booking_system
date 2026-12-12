import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import ApiStatusPill from '../components/ApiStatusPill';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/events', label: 'Events', icon: CalendarDays },
];

const navClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
    isActive
      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm'
      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
  }`;

const SidebarContent = ({ onNavigate }) => (
  <div className="flex h-full flex-col justify-between p-4">
    <div>
      <div className="px-2 py-2">
        <BrandLogo size="sm" />
      </div>

      <p className="mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Organizer Workspace
      </p>

      <nav className="mt-2 space-y-1.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
        className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Landing</span>
      </Link>
      <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600/20 text-xs font-bold text-blue-400 border border-blue-500/30">
            VF
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              Organizer Preview
            </p>
            <p className="truncate text-[11px] text-slate-400">
              organizer@venueflow.io
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-[#0B1120] lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent onNavigate={undefined} />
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
            <SidebarContent onNavigate={() => setSidebarOpen(false)} />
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
