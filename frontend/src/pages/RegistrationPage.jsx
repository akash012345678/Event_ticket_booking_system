import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Lock, Mail, User } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import Card from '../components/Card';

const RegistrationPage = () => {
  const [form, setForm] = useState({
    fullName: '',
    organization: '',
    email: '',
    password: '',
  });
  const [submittedNotice, setSubmittedNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedNotice(
      'Registration API endpoints will be wired up in the authentication milestone. You can explore the Organizer Dashboard preview right away.'
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#070B14] px-4 py-12">
      <div
        className="pointer-events-none absolute top-1/4 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-blue-600/15 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <BrandLogo />
        </div>

        <Card className="p-6 sm:p-8">
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold text-white">
              Create your organizer account
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Start managing venues, tickets, and attendees with VenueFlow
            </p>
          </div>

          {submittedNotice && (
            <div className="mt-5 rounded-xl border border-blue-500/30 bg-blue-500/10 p-3.5 text-xs leading-relaxed text-blue-200">
              {submittedNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-medium text-slate-300"
              >
                Full name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Alex Mercer"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-org"
                className="block text-xs font-medium text-slate-300"
              >
                Organization or venue name
              </label>
              <div className="relative mt-1.5">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="reg-org"
                  type="text"
                  required
                  value={form.organization}
                  onChange={(e) =>
                    setForm({ ...form, organization: e.target.value })
                  }
                  placeholder="Apex Live Events"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-slate-300"
              >
                Work email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@apexlive.com"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-medium text-slate-300"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
              Create Account
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-800/80 pt-5 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-blue-400 hover:text-blue-300"
            >
              Sign in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegistrationPage;
