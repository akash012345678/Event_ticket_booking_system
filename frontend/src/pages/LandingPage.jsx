import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  MapPin,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import heroStage3d from '../assets/hero-stage-3d.jpg';
import Button from '../components/Button';
import { fetchEvents } from '../services/eventService';
import {
  CATEGORY_IMAGES,
  ORGANIZER_STAGE_IMAGE,
  getEventCoverImage,
} from '../utils/categoryImages';
import { formatEventDate } from '../utils/eventConstants';
import { formatCurrency } from '../utils/formatters';

const CATEGORIES = [
  { name: 'Concert', desc: 'Live music & stadium nights' },
  { name: 'Conference', desc: 'Summits, talks & expos' },
  { name: 'Sports', desc: 'Matches & championships' },
  { name: 'Theatre', desc: 'Stage plays & performances' },
  { name: 'Workshop', desc: 'Hands-on creative sessions' },
];

const STEPS = [
  {
    num: '01',
    title: 'Discover live stages',
    desc: 'Browse concerts, conferences, workshops, and performances with real-time seat inventory.',
  },
  {
    num: '02',
    title: 'Reserve atomically',
    desc: 'Every booking executes inside a MongoDB transaction — zero overselling, instant confirmation.',
  },
  {
    num: '03',
    title: 'Manage & analyze',
    desc: 'Organizers track revenue velocity, booking trends, and venue capacity in one place.',
  },
];

const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    let active = true;
    fetchEvents({ limit: 3 })
      .then((data) => {
        if (active) setFeaturedEvents(data.events || []);
      })
      .catch(() => {
        if (active) setFeaturedEvents([]);
      })
      .finally(() => {
        if (active) setLoadingEvents(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#F3F3F1] text-[#101113]">
      {/* Hero Section — Oversized Editorial Typography + Custom 3D Stage Visual */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#777777]">
              <span className="h-2 w-2 rounded-full bg-[#FF4B32]" />
              Event Technology Platform
            </p>

            <h1 className="font-display text-5xl font-bold leading-[0.98] tracking-[-0.04em] text-[#101113] sm:text-6xl lg:text-[4.75rem]">
              Discover Beyond{' '}
              <span className="text-[#FF4B32]">Ordinary.</span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#777777] sm:text-lg">
              Find extraordinary experiences, create unforgettable events, and
              bring people together with VenueFlow.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/events">
                <Button variant="primary" size="lg">
                  <span>Explore Events</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" size="lg">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DADADA] bg-[#F3F3F1]">
              <img
                src={heroStage3d}
                alt="Futuristic sculptural concert stage installation"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events — Live from Backend API */}
      <section className="border-t border-[#DADADA] bg-[#FFFFFF] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DADADA] pb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4B32]">
                Now On Stage
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#101113] sm:text-5xl">
                Featured Events
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101113] transition-colors hover:text-[#FF4B32]"
            >
              <span>View all events</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingEvents ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-96 animate-pulse rounded-xl bg-[#F3F3F1]"
                />
              ))}
            </div>
          ) : featuredEvents.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-[#DADADA] bg-[#F3F3F1] px-6 py-16 text-center">
              <Ticket className="mx-auto h-8 w-8 text-[#FF4B32]" />
              <p className="mt-3 font-display text-xl font-bold text-[#101113]">
                New events are coming soon
              </p>
              <p className="mt-1 text-sm text-[#777777]">
                Organizers can publish live events right from the VenueFlow workspace.
              </p>
              <Link to="/register" className="mt-5 inline-block">
                <Button variant="secondary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {featuredEvents.map((event) => (
                <Link
                  key={event._id}
                  to={`/events/${event._id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#DADADA] bg-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#101113]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F3F3F1]">
                    <img
                      src={getEventCoverImage(event)}
                      alt={event.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold uppercase tracking-wider text-[#FF4B32]">
                          {event.category}
                        </span>
                        <span className="font-mono text-[#777777]">
                          {event.availableSeats} left
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#101113] transition-colors group-hover:text-[#FF4B32]">
                        {event.name}
                      </h3>
                      <div className="space-y-1 text-xs text-[#777777]">
                        <p className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5" />
                          <span>{formatEventDate(event.date)}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{event.venue}</span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#DADADA] pt-4">
                      <span className="font-display text-xl font-bold text-[#101113]">
                        {event.ticketPrice === 0
                          ? 'Free'
                          : formatCurrency(event.ticketPrice)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#101113] group-hover:text-[#FF4B32]">
                        Discover
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Event Categories */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#777777]">
            Browse By Format
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#101113] sm:text-5xl">
            Event <span className="text-[#FF4B32]">Categories</span>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/events?category=${encodeURIComponent(cat.name)}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#DADADA] bg-[#101113]"
            >
              <img
                src={CATEGORY_IMAGES[cat.name]}
                alt={cat.name}
                className="h-full w-full object-cover opacity-90 transition-all duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101113]/90 via-[#101113]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-display text-lg font-bold text-[#FFFFFF]">
                  {cat.name}
                </p>
                <p className="mt-0.5 text-xs text-[#DADADA]">{cat.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How VenueFlow Works */}
      <section
        id="about"
        className="border-t border-[#DADADA] bg-[#FFFFFF] py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4B32]">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#101113] sm:text-5xl">
              From stage announcement to sold-out doors.
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="border-t-2 border-[#101113] pt-6 transition-colors hover:border-[#FF4B32]"
              >
                <span className="font-mono text-sm font-bold text-[#FF4B32]">
                  {step.num}
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold text-[#101113]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#777777]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Organizer & Customer Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#DADADA] bg-[#FFFFFF]">
              <img
                src={ORGANIZER_STAGE_IMAGE}
                alt="Presenter speaking on a modern conference stage"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-8 lg:col-span-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4B32]">
                Built For Both Sides
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101113] sm:text-4xl">
                Precision tools for organizers. Seamless booking for guests.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DADADA] bg-[#FFFFFF] p-6">
                <BarChart3 className="h-5 w-5 text-[#FF4B32]" />
                <h3 className="mt-3 font-display text-base font-bold text-[#101113]">
                  Organizer Benefits
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#777777]">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4B32]" />
                    <span>Live revenue & booking trends</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4B32]" />
                    <span>Real-time capacity utilization</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4B32]" />
                    <span>Active-booking deletion guard</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#DADADA] bg-[#FFFFFF] p-6">
                <ShieldCheck className="h-5 w-5 text-[#FF4B32]" />
                <h3 className="mt-3 font-display text-base font-bold text-[#101113]">
                  Customer Benefits
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#777777]">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4B32]" />
                    <span>Transactional seat reservation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4B32]" />
                    <span>Unique booking references</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4B32]" />
                    <span>One-click seat-restoring cancels</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#101113] px-8 py-14 sm:flex-row sm:items-center sm:px-14">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
              Step beyond <span className="text-[#FF4B32]">ordinary</span>.
            </h2>
            <p className="mt-2 text-sm text-[#929DA7]">
              Explore live events or create your VenueFlow account in seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/events">
              <Button variant="primary" size="lg">
                Explore Events
              </Button>
            </Link>
            <Link to="/register">
              <Button
                variant="outline"
                size="lg"
                className="border-[#FFFFFF]/40 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#101113]"
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
