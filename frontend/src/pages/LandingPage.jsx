import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  MapPin,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import luxuryConcertHero from '../assets/luxury-concert-hero.jpg';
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
  { name: 'Concert', desc: 'Live music & festival nights' },
  { name: 'Conference', desc: 'Summits, talks & expos' },
  { name: 'Sports', desc: 'Matches & championships' },
  { name: 'Theatre', desc: 'Stage plays & performances' },
  { name: 'Workshop', desc: 'Hands-on creative sessions' },
];

const STEPS = [
  {
    num: '01',
    title: 'Discover live stages',
    desc: 'Browse curated concerts, conferences, workshops, and performances with live seat availability.',
  },
  {
    num: '02',
    title: 'Reserve atomically',
    desc: 'Every booking executes inside a MongoDB transaction — zero overselling, instant confirmation.',
  },
  {
    num: '03',
    title: 'Experience & analyze',
    desc: 'Attendees keep clean digital booking references while organizers track revenue and capacity.',
  },
];

const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    let active = true;
    fetchEvents({ limit: 6 })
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

  const topFeatured = featuredEvents.slice(0, 3);
  const upcomingList = featuredEvents.slice(0, 4);

  return (
    <div className="bg-[#25130A] text-[#D6D8D0]">
      {/* Full-Bleed Cinematic Concert Hero */}
      <section className="relative flex min-h-[88vh] items-end overflow-hidden bg-[#25130A]">
        <img
          src={luxuryConcertHero}
          alt="Outdoor live music concert stage bathed in amber and turquoise lights"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#25130A] via-[#25130A]/55 to-[#25130A]/30"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#25130A]/85 via-[#25130A]/40 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 sm:pb-24 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#1DCBBD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1DCBBD]" />
              Live Events & Ticket Booking
            </p>

            <h1 className="font-display text-5xl font-semibold leading-[1.03] tracking-tight text-[#D6D8D0] sm:text-6xl lg:text-7xl">
              Every Experience{' '}
              <span className="text-[#1DCBBD]">Begins Here.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#D6D8D0]/85 sm:text-lg">
              Discover extraordinary events, book your place, and create
              unforgettable memories with VenueFlow.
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

          <a
            href="#featured"
            className="mt-14 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#95856D] transition-colors hover:text-[#1DCBBD]"
          >
            <ArrowDown className="h-4 w-4" />
            <span>Scroll to discover</span>
          </a>
        </div>
      </section>

      {/* Featured Events — Live from Backend API */}
      <section
        id="featured"
        className="border-t border-[#95856D]/20 bg-[#25130A] py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#95856D]/25 pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1DCBBD]">
                Now On Stage
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold text-[#D6D8D0] sm:text-5xl">
                Featured Events
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D6D8D0] transition-colors hover:text-[#1DCBBD]"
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
                  className="h-96 animate-pulse rounded-xl bg-[#442A19]/60"
                />
              ))}
            </div>
          ) : topFeatured.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-[#95856D]/35 bg-[#442A19]/40 px-6 py-16 text-center">
              <Ticket className="mx-auto h-8 w-8 text-[#1DCBBD]" />
              <p className="mt-3 font-display text-2xl font-semibold text-[#D6D8D0]">
                New experiences are arriving soon
              </p>
              <p className="mt-1.5 text-sm text-[#95856D]">
                Organizers can publish live events right from the VenueFlow workspace.
              </p>
              <Link to="/register" className="mt-5 inline-block">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
              {topFeatured.map((event) => (
                <Link
                  key={event._id}
                  to={`/events/${event._id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#95856D]/25 bg-[#442A19]/75 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1DCBBD]/55"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#25130A]">
                    <img
                      src={getEventCoverImage(event)}
                      alt={event.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold uppercase tracking-wider text-[#1DCBBD]">
                          {event.category}
                        </span>
                        <span className="font-mono text-[#95856D]">
                          {event.availableSeats} left
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#D6D8D0] transition-colors group-hover:text-[#1DCBBD]">
                        {event.name}
                      </h3>
                      <div className="space-y-1 text-xs text-[#95856D]">
                        <p className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-[#289075]" />
                          <span>{formatEventDate(event.date)}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#289075]" />
                          <span>{event.venue}</span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#95856D]/20 pt-4">
                      <span className="font-display text-xl font-semibold text-[#D6D8D0]">
                        {event.ticketPrice === 0
                          ? 'Free'
                          : formatCurrency(event.ticketPrice)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1DCBBD]">
                        Book Now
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

      {/* Explore by Category */}
      <section className="border-t border-[#95856D]/20 bg-[#442A19]/45 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1DCBBD]">
              Explore by Category
            </p>
            <h2 className="mt-2 font-display text-4xl font-semibold text-[#D6D8D0] sm:text-5xl">
              Curated formats for every crowd.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.name)}`}
                className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#95856D]/25 bg-[#25130A]"
              >
                <img
                  src={CATEGORY_IMAGES[cat.name]}
                  alt={cat.name}
                  className="h-full w-full object-cover opacity-85 transition-all duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#25130A] via-[#25130A]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-lg font-semibold text-[#D6D8D0]">
                    {cat.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#95856D]">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events Ledger */}
      {upcomingList.length > 0 && (
        <section className="border-t border-[#95856D]/20 bg-[#25130A] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#95856D]">
                  Calendar
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[#D6D8D0] sm:text-4xl">
                  Upcoming Events
                </h2>
              </div>
              <Link
                to="/events"
                className="text-sm font-medium text-[#1DCBBD] hover:underline"
              >
                Browse full calendar →
              </Link>
            </div>

            <div className="mt-8 divide-y divide-[#95856D]/20 border-y border-[#95856D]/20">
              {upcomingList.map((evt) => (
                <Link
                  key={evt._id}
                  to={`/events/${evt._id}`}
                  className="group flex flex-col gap-3 py-5 transition-colors hover:bg-[#442A19]/35 sm:flex-row sm:items-center sm:justify-between sm:px-3"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1DCBBD]">
                      {evt.category}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#D6D8D0] group-hover:text-[#1DCBBD] transition-colors">
                      {evt.name}
                    </h3>
                    <p className="text-xs text-[#95856D]">
                      {formatEventDate(evt.date)} · {evt.venue}
                    </p>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="font-display text-lg font-semibold text-[#D6D8D0]">
                      {evt.ticketPrice === 0
                        ? 'Free'
                        : formatCurrency(evt.ticketPrice)}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#1DCBBD]">
                      View →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why VenueFlow / Organizer & Attendee Benefits */}
      <section
        id="about"
        className="border-t border-[#95856D]/20 bg-[#442A19]/40 py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#95856D]/25 bg-[#25130A]">
                <img
                  src={ORGANIZER_STAGE_IMAGE}
                  alt="Speaker on an illuminated conference stage"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-8 lg:col-span-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1DCBBD]">
                  Why VenueFlow
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[#D6D8D0] sm:text-4xl">
                  Built for remarkable hosts and unforgettable nights.
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A]/75 p-5">
                  <BarChart3 className="h-5 w-5 text-[#1DCBBD]" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#D6D8D0]">
                    For Event Organizers
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[#95856D]">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1DCBBD]" />
                      <span>Live revenue & booking trends</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1DCBBD]" />
                      <span>Real-time capacity utilization</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1DCBBD]" />
                      <span>Active-booking deletion guard</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-[#95856D]/25 bg-[#25130A]/75 p-5">
                  <Users className="h-5 w-5 text-[#1DCBBD]" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#D6D8D0]">
                    For Attendees
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-[#95856D]">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1DCBBD]" />
                      <span>Transactional seat reservation</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1DCBBD]" />
                      <span>Unique booking references</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1DCBBD]" />
                      <span>Instant seat-restoring cancels</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-[#95856D]/20 bg-[#25130A] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1DCBBD]">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-4xl font-semibold text-[#D6D8D0] sm:text-5xl">
              Three steps from discovery to doors open.
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="border-t border-[#6A513A] pt-6 transition-colors hover:border-[#1DCBBD]"
              >
                <span className="font-mono text-sm font-semibold text-[#1DCBBD]">
                  {step.num}
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#D6D8D0]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#95856D]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#289075]/45 bg-[#135A49]/45 px-8 py-14 sm:flex-row sm:items-center sm:px-14">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#1DCBBD]">
              <ShieldCheck className="h-4 w-4" />
              <span>Ready to begin</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#D6D8D0] sm:text-4xl">
              Find your next unforgettable night.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/events">
              <Button variant="primary" size="lg">
                Explore Events
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="outline" size="lg">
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
