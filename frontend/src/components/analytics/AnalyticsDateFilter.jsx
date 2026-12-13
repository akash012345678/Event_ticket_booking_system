import { CalendarRange } from 'lucide-react';

const RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'custom', label: 'Custom' },
];

const GRANULARITY_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

const AnalyticsDateFilter = ({
  range,
  startDate,
  endDate,
  granularity,
  onRangeChange,
  onStartDateChange,
  onEndDateChange,
  onGranularityChange,
  showGranularity = true,
  validationError = '',
}) => {
  return (
    <div className="space-y-3 rounded-2xl border border-[#95856D]/25 bg-[#25130A] p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#95856D]">
            <CalendarRange className="h-3.5 w-3.5 text-[#1DCBBD]" />
            Range:
          </span>
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onRangeChange(opt.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                range === opt.value
                  ? 'border-[#289075]/70 bg-[#135A49]/45 text-[#1DCBBD]'
                  : 'border-[#95856D]/25 bg-[#25130A] text-[#95856D] hover:border-[#95856D]/25 hover:text-[#D6D8D0]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {showGranularity && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-[#95856D]">View:</span>
            {GRANULARITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onGranularityChange(opt.value)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  granularity === opt.value
                    ? 'border-[#289075]/70 bg-[#135A49]/45 text-[#1DCBBD]'
                    : 'border-[#95856D]/25 bg-[#25130A] text-[#95856D] hover:text-[#D6D8D0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {range === 'custom' && (
        <div className="flex flex-wrap items-end gap-3 border-t border-[#95856D]/25 pt-3">
          <div>
            <label
              htmlFor="analytics-start-date"
              className="block text-[11px] font-medium uppercase tracking-wider text-[#95856D]"
            >
              Start Date
            </label>
            <input
              id="analytics-start-date"
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="mt-1 rounded-lg border border-[#95856D]/25 bg-[#25130A] px-3 py-1.5 text-xs text-[#D6D8D0] focus:border-[#1DCBBD] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="analytics-end-date"
              className="block text-[11px] font-medium uppercase tracking-wider text-[#95856D]"
            >
              End Date
            </label>
            <input
              id="analytics-end-date"
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="mt-1 rounded-lg border border-[#95856D]/25 bg-[#25130A] px-3 py-1.5 text-xs text-[#D6D8D0] focus:border-[#1DCBBD] focus:outline-none"
            />
          </div>
          {validationError && (
            <p className="text-xs text-[#E6A39B]">{validationError}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default AnalyticsDateFilter;
