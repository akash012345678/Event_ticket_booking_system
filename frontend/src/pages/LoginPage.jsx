import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import heroStage3d from '../assets/hero-stage-3d.jpg';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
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
    <div className="grid min-h-screen grid-cols-1 bg-[#F3F3F1] text-[#101113] lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-8 rounded-2xl border border-[#DADADA] bg-[#FFFFFF] p-8">
          <BrandLogo />

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#101113]">
              Welcome <span className="text-[#FF4B32]">back.</span>
            </h1>
            <p className="mt-2 text-sm text-[#777777]">
              Sign in to access your VenueFlow workspace and bookings.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#101113]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] py-2.5 pl-10 pr-4 text-sm text-[#101113] placeholder-[#777777] outline-none transition focus:border-[#FF4B32] focus:bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#101113]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#DADADA] bg-[#F3F3F1] py-2.5 pl-10 pr-10 text-sm text-[#101113] placeholder-[#777777] outline-none transition focus:border-[#FF4B32] focus:bg-[#FFFFFF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#101113] cursor-pointer"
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

          <p className="border-t border-[#DADADA] pt-5 text-sm text-[#777777]">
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

      <div className="relative hidden overflow-hidden border-l border-[#DADADA] bg-[#F3F3F1] lg:col-span-6 lg:block">
        <img
          src={heroStage3d}
          alt="Futuristic 3D sculptural concert stage"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
};

export default LoginPage;
