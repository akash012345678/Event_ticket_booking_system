import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import luxuryConcertHero from '../assets/luxury-concert-hero.jpg';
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
    <div className="grid min-h-screen grid-cols-1 bg-[#25130A] text-[#D6D8D0] lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-8 rounded-2xl border border-[#95856D]/25 bg-[#442A19]/75 p-8">
          <BrandLogo />

          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#D6D8D0]">
              Welcome <span className="text-[#1DCBBD]">back.</span>
            </h1>
            <p className="mt-2 text-sm text-[#95856D]">
              Sign in to access your VenueFlow workspace and bookings.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#95856D]/45 bg-[#25130A] p-3.5 text-xs leading-relaxed text-[#E6A39B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E6A39B]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#95856D]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95856D]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#6A513A] bg-[#25130A] py-2.5 pl-10 pr-4 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#95856D]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95856D]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#6A513A] bg-[#25130A] py-2.5 pl-10 pr-10 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#95856D] hover:text-[#1DCBBD] cursor-pointer"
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

          <p className="border-t border-[#95856D]/20 pt-5 text-sm text-[#95856D]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#1DCBBD] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden border-l border-[#95856D]/20 bg-[#25130A] lg:col-span-6 lg:block">
        <img
          src={luxuryConcertHero}
          alt="Illuminated live concert stage"
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#25130A] via-[#25130A]/25 to-transparent" />
      </div>
    </div>
  );
};

export default LoginPage;
