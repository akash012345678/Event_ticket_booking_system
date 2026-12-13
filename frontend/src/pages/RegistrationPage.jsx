import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, Loader2, Lock, Mail, User } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { AUTH_SIDE_IMAGE } from '../utils/categoryImages';
import {
  getApiErrorMessage,
  getDefaultRouteForRole,
} from '../utils/authRedirects';

const RegistrationPage = () => {
  const { register, user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    organization: '',
    email: '',
    password: '',
  });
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

    const name = form.name.trim();
    const email = form.email.trim();
    const organization = form.organization.trim();

    if (name.length < 2) {
      setError('Full name must be at least 2 characters long.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register({
        name,
        email,
        password: form.password,
        organization,
      });
      navigate(getDefaultRouteForRole(createdUser.role), { replace: true });
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to create your account right now.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#17191C] text-[#F5F3EF] lg:grid-cols-12">
      {/* Left Form Panel */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-7">
          <BrandLogo />

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#F5F3EF]">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-[#929DA7]">
              Join VenueFlow to discover events and reserve tickets instantly.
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
                htmlFor="reg-name"
                className="block text-xs font-medium uppercase tracking-wider text-[#929DA7]"
              >
                Full name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Mercer"
                  className="w-full rounded-lg border border-[#929DA7]/30 bg-[#101113] py-2.5 pl-10 pr-4 text-sm text-[#F5F3EF] placeholder-[#777F87] outline-none transition focus:border-[#FF4B32] focus:ring-1 focus:ring-[#FF4B32]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-org"
                className="block text-xs font-medium uppercase tracking-wider text-[#929DA7]"
              >
                Organization (optional)
              </label>
              <div className="relative mt-1.5">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
                <input
                  id="reg-org"
                  type="text"
                  value={form.organization}
                  onChange={(e) =>
                    setForm({ ...form, organization: e.target.value })
                  }
                  placeholder="Apex Live Events"
                  className="w-full rounded-lg border border-[#929DA7]/30 bg-[#101113] py-2.5 pl-10 pr-4 text-sm text-[#F5F3EF] placeholder-[#777F87] outline-none transition focus:border-[#FF4B32] focus:ring-1 focus:ring-[#FF4B32]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium uppercase tracking-wider text-[#929DA7]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@example.com"
                  className="w-full rounded-lg border border-[#929DA7]/30 bg-[#101113] py-2.5 pl-10 pr-4 text-sm text-[#F5F3EF] placeholder-[#777F87] outline-none transition focus:border-[#FF4B32] focus:ring-1 focus:ring-[#FF4B32]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-medium uppercase tracking-wider text-[#929DA7]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F87]" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-[#929DA7]/30 bg-[#101113] py-2.5 pl-10 pr-4 text-sm text-[#F5F3EF] placeholder-[#777F87] outline-none transition focus:border-[#FF4B32] focus:ring-1 focus:ring-[#FF4B32]"
                />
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
                  <span>Creating account...</span>
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <p className="text-xs text-[#777F87]">
            New public accounts are registered with the attendee role.
          </p>

          <p className="border-t border-[#929DA7]/15 pt-5 text-sm text-[#929DA7]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#FF4B32] hover:underline"
            >
              Sign in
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

export default RegistrationPage;
