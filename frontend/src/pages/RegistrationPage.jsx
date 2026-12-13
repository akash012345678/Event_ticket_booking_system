import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, Loader2, Lock, Mail, User } from 'lucide-react';
import luxuryConcertHero from '../assets/luxury-concert-hero.jpg';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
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
    <div className="grid min-h-screen grid-cols-1 bg-[#25130A] text-[#D6D8D0] lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-6 rounded-2xl border border-[#95856D]/25 bg-[#442A19]/75 p-8">
          <BrandLogo />

          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#D6D8D0]">
              Create your <span className="text-[#1DCBBD]">account.</span>
            </h1>
            <p className="mt-2 text-sm text-[#95856D]">
              Join VenueFlow to discover events and reserve tickets instantly.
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
                htmlFor="reg-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#95856D]"
              >
                Full name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95856D]" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Mercer"
                  className="w-full rounded-lg border border-[#6A513A] bg-[#25130A] py-2.5 pl-10 pr-4 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-org"
                className="block text-xs font-semibold uppercase tracking-wider text-[#95856D]"
              >
                Organization (optional)
              </label>
              <div className="relative mt-1.5">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95856D]" />
                <input
                  id="reg-org"
                  type="text"
                  value={form.organization}
                  onChange={(e) =>
                    setForm({ ...form, organization: e.target.value })
                  }
                  placeholder="Apex Live Events"
                  className="w-full rounded-lg border border-[#6A513A] bg-[#25130A] py-2.5 pl-10 pr-4 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#95856D]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95856D]" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@example.com"
                  className="w-full rounded-lg border border-[#6A513A] bg-[#25130A] py-2.5 pl-10 pr-4 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#95856D]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#95856D]" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-[#6A513A] bg-[#25130A] py-2.5 pl-10 pr-4 text-sm text-[#D6D8D0] placeholder-[#95856D]/70 outline-none transition focus:border-[#1DCBBD]"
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

          <p className="text-xs text-[#95856D]">
            New public accounts are registered with the attendee role.
          </p>

          <p className="border-t border-[#95856D]/20 pt-5 text-sm text-[#95856D]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#1DCBBD] hover:underline"
            >
              Sign in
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

export default RegistrationPage;
