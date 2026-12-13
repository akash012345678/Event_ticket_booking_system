import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { AUTH_SIDE_IMAGE } from '../utils/categoryImages';
import {
  getApiErrorMessage,
  getDefaultRouteForRole,
} from '../utils/authRedirects';

const LoginPage = () => {
  const { login, user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [loading, isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = form.email.trim();
    if (!email || !form.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await login({ email, password: form.password });
      const requestedPath = location.state?.from?.pathname;
      const target =
        requestedPath && requestedPath !== '/login' && requestedPath !== '/register'
          ? requestedPath
          : getDefaultRouteForRole(signedInUser.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#17191C] text-[#F5F3EF] lg:grid-cols-12">
      {/* Left Form Panel */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-8">
          <BrandLogo />

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#F5F3EF]">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-[#929DA7]">
              Sign in to access your VenueFlow workspace and bookings.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium uppercase tracking-wider text-[#929DA7]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#929DA7]/30 bg-[#101113] py-2.5 pl-10 pr-4 text-sm text-[#F5F3EF] placeholder-[#777F87] outline-none transition focus:border-[#FF4B32] focus:ring-1 focus:ring-[#FF4B32]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium uppercase tracking-wider text-[#929DA7]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#929DA7]/30 bg-[#101113] py-2.5 pl-10 pr-10 text-sm text-[#F5F3EF] placeholder-[#777F87] outline-none transition focus:border-[#FF4B32] focus:ring-1 focus:ring-[#FF4B32]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777F87] hover:text-[#F5F3EF] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="mt-2 w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <p className="border-t border-[#929DA7]/15 pt-6 text-sm text-[#929DA7]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#FF4B32] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>

      {/* Right Photography Panel */}
      <div className="relative hidden overflow-hidden bg-[#101113] lg:col-span-6 lg:block">
        <img
          src={AUTH_SIDE_IMAGE}
          alt="Vibrant live music stage"
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17191C] via-[#17191C]/20 to-transparent" />
      </div>
    </div>
  );
};

export default LoginPage;
