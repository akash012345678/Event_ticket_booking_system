import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

const FEATURES = [
  {
    icon: Ticket,
    title: 'Smart Ticketing & Tiers',
    description:
      'Launch VIP, early-bird, and general admission tiers with real-time seat inventory tracking.',
  },
  {
    icon: BarChart3,
    title: 'Live Revenue Analytics',
    description:
      'Monitor booking velocity, conversion rates, and revenue trends across every event.',
  },
  {
    icon: Users,
    title: 'Attendee Operations',
    description:
      'Manage guest lists, track check-in status, and export attendee rosters in seconds.',
  },
  {
    icon: ShieldCheck,
    title: 'Capacity & Seat Control',
    description:
      'Prevent overselling with automated venue capacity limits and instant availability updates.',
  },
];

const LandingPage = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Ambient electric blue glow */}
      <div
        className="pointer-events-none absolute -top-36 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[130px]"
        aria-hidden="true"
      />

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-300">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Modern Event Operations & Ticketing Platform</span>
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Orchestrate unforgettable events with{' '}
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-cyan-300 bg-clip-text text-transparent">
              real-time clarity
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            VenueFlow empowers organizers to launch events, manage ticket capacity,
            monitor live bookings, and analyze performance from one unified command center.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link to="/dashboard">
              <Button variant="primary" size="lg">
                <span>Explore Organizer Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary" size="lg">
                Create Organizer Account
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero Dashboard Preview Strip */}
        <div className="mt-16 rounded-2xl border border-slate-800/90 bg-[#0B1120]/90 p-4 shadow-2xl shadow-blue-950/40 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Active Events', value: '24', sub: 'Across 8 venues' },
              { label: 'Tickets Sold', value: '3,842', sub: '+18.2% this month' },
              { label: 'Gross Revenue', value: '$184,920', sub: 'Real-time settlement' },
              { label: 'Avg. Occupancy', value: '88.7%', sub: 'High-demand tiers' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 p-4"
              >
                <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                <p className="mt-1.5 font-display text-2xl font-bold text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-blue-400">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section
        id="features"
        className="mx-auto max-w-7xl border-t border-slate-800/70 px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Platform Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Built for high-velocity event teams
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Every tool you need to take an event from initial announcement to sold-out doors.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} hover className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-400">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-blue-500/25 bg-gradient-to-br from-[#0F172A] via-[#0B1120] to-[#0E1B38] px-6 py-14 text-center sm:px-12">
          <div className="mx-auto max-w-2xl">
            <CalendarCheck2 className="mx-auto h-10 w-10 text-blue-400" />
            <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
              Ready to streamline your next event?
            </h2>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              Preview the organizer workspace or browse active events right now.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/dashboard">
                <Button variant="primary" size="lg">
                  Open Dashboard
                </Button>
              </Link>
              <Link to="/events">
                <Button variant="outline" size="lg">
                  Browse Events
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
