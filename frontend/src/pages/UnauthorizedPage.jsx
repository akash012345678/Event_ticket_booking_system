import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { getDefaultRouteForRole } from '../utils/authRedirects';

const UnauthorizedPage = () => {
  const { user, isAuthenticated } = useAuth();
  const homeTarget = isAuthenticated ? getDefaultRouteForRole(user?.role) : '/';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#25130A] px-4 text-center">
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#6A513A]/20 blur-[110px]"
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-md">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#95856D]/45 bg-[#442A19] text-[#E6A39B]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <p className="font-display text-5xl font-extrabold tracking-tight text-[#E6A39B]">
          403
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#D6D8D0]">
          Access denied
        </h1>
        <p className="mt-2 text-sm text-[#95856D]">
          {user
            ? `Your current role (${user.role}) does not have permission to view this page.`
            : 'You do not have permission to access this resource.'}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to={homeTarget}>
            <Button variant="primary" size="md">
              <ArrowLeft className="h-4 w-4" />
              <span>Go to Available Workspace</span>
            </Button>
          </Link>
          <Link to="/">
            <Button variant="secondary" size="md">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
