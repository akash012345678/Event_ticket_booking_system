import { ShieldCheck, Users, CalendarDays, Activity } from 'lucide-react';
import Badge from '../components/Badge';
import Card from '../components/Card';
import { useAuth } from '../hooks/useAuth';

const AdminDashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Admin Console
            </h1>
            <Badge variant="published">
              <ShieldCheck className="h-3 w-3" />
              Admin Only
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Signed in as <span className="text-slate-200">{user?.email}</span>. Platform administration tools will appear here.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-5">
          <Users className="h-5 w-5 text-blue-400" />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            User Management
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Manage organizer approvals, roles, and account status.
          </p>
        </Card>
        <Card className="p-5">
          <CalendarDays className="h-5 w-5 text-blue-400" />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            Platform Events
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Monitor published events and venue capacity compliance.
          </p>
        </Card>
        <Card className="p-5">
          <Activity className="h-5 w-5 text-blue-400" />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            Audit & Health
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Track authentication activity and system diagnostics.
          </p>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
