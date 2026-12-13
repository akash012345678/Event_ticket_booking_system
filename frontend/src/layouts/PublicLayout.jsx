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
      isActive ? 'text-[#FF4B32]' : 'text-[#929DA7] hover:text-[#F5F3EF]'
    }`;

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#17191C] text-[#F5F3EF]">
      <header className="sticky top-0 z-40 border-b border-[#929DA7]/15 bg-[#17191C]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-8 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/events" className={navLinkClass}>
              Explore Events
            </NavLink>
            <a
              href="/#about"
              className="text-sm font-medium text-[#929DA7] transition-colors hover:text-[#F5F3EF]"
            >
              About
            </a>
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
            className="inline-flex items-center justify-center rounded-lg p-2 text-[#929DA7] hover:bg-[#292D32] hover:text-[#F5F3EF] md:hidden cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#929DA7]/15 bg-[#101113] px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#F5F3EF]"
              >
                Home
              </Link>
              <Link
                to="/events"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#929DA7] hover:text-[#F5F3EF]"
              >
                Explore Events
              </Link>
              <a
                href="/#about"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#929DA7] hover:text-[#F5F3EF]"
              >
                About
              </a>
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

      <footer className="border-t border-[#929DA7]/15 bg-[#101113] py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="space-y-3">
            <BrandLogo size="sm" />
            <p className="max-w-xs text-sm text-[#777F87]">
              Modern event operations and transactional ticket booking built for
              live stages, conferences, and communities.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm text-[#929DA7]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F5F3EF]">
              Platform
            </p>
            <Link to="/events" className="hover:text-[#FF4B32] transition-colors">
              Explore Events
            </Link>
            <Link to="/register" className="hover:text-[#FF4B32] transition-colors">
              Create Account
            </Link>
            <Link to="/login" className="hover:text-[#FF4B32] transition-colors">
              Sign In
            </Link>
          </div>
          <div className="flex flex-col justify-between gap-2 text-sm text-[#777F87] sm:items-end">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F5F3EF]">
              VenueFlow
            </p>
            <p>© {CURRENT_YEAR} VenueFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
