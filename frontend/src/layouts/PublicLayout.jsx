import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { getDefaultRouteForRole } from '../utils/authRedirects';

const CURRENT_YEAR = new Date().getFullYear();

const PublicLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-blue-400' : 'text-slate-300 hover:text-white'
    }`;

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="/#features"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Features
            </a>
            <NavLink to="/events" className={navLinkClass}>
              Events
            </NavLink>
            {isAuthenticated &&
              (user?.role === 'organizer' || user?.role === 'admin') && (
                <NavLink to="/dashboard" className={navLinkClass}>
                  Organizer Dashboard
                </NavLink>
              )}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated && user ? (
              <>
                <Link to={getDefaultRouteForRole(user.role)}>
                  <Button variant="secondary" size="sm">
                    {user.name}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-800 bg-[#0B1120] px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3">
              <a
                href="/#features"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-300 hover:text-white"
              >
                Features
              </a>
              <Link
                to="/events"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-300 hover:text-white"
              >
                Events
              </Link>
              {isAuthenticated && user ? (
                <div className="flex gap-3 pt-2">
                  <Link
                    to={getDefaultRouteForRole(user.role)}
                    className="flex-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="secondary" size="sm" className="w-full">
                      Workspace
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="flex-1"
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="flex gap-3 pt-2">
                  <Link
                    to="/login"
                    className="flex-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      Sign In
                    </Button>
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="primary" size="sm" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-800/80 bg-[#070B14] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo size="sm" />
          <p>© {CURRENT_YEAR} VenueFlow. Event Management & Ticket Booking Platform.</p>
          <div className="flex items-center gap-6">
            <Link to="/events" className="hover:text-white transition-colors">
              Events
            </Link>
            <Link to="/login" className="hover:text-white transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
