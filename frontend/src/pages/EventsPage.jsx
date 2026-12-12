import { useMemo, useState } from 'react';
import { CalendarDays, Info, MapPin, Plus, Search } from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { calculateOccupancy, formatCurrency, formatNumber } from '../utils/formatters';
import { UPCOMING_EVENTS } from '../utils/placeholderData';

const CATEGORIES = ['All', 'Conference', 'Concert', 'Workshop', 'Tech', 'Networking'];

const EventsPage = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filteredEvents = useMemo(() => {
    return UPCOMING_EVENTS.filter((evt) => {
      const matchesCategory = category === 'All' || evt.category === category;
      const query = search.trim().toLowerCase();
      const matchesQuery =
        !query ||
        evt.title.toLowerCase().includes(query) ||
        evt.venue.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [search, category]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Events
            </h1>
            <Badge variant="sample">
              <Info className="h-3 w-3" />
              Sample Catalog
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Browse and filter scheduled events, ticket tiers, and venue capacity.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          disabled
          title="Event creation will be enabled once backend event APIs are connected"
        >
          <Plus className="h-4 w-4" />
          <span>Create Event</span>
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events or venues..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'bg-[#070B14] text-slate-400 border border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Events Grid or Empty State */}
      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No matching events found"
          description="Try adjusting your search query or switching back to all categories."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategory('All');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredEvents.map((evt) => {
            const pct = calculateOccupancy(evt.booked, evt.capacity);
            return (
              <Card key={evt.id} hover className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      {evt.category}
                    </span>
                    <Badge variant={evt.status}>{evt.status}</Badge>
                  </div>

                  <h2 className="mt-4 font-display text-lg font-semibold text-white">
                    {evt.title}
                  </h2>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-blue-400" />
                      <span>{evt.date}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-blue-400" />
                      <span>{evt.venue}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-800/80 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {formatNumber(evt.booked)} / {formatNumber(evt.capacity)} seats
                    </span>
                    <span className="font-semibold text-white">
                      {formatCurrency(evt.price)}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EventsPage;
