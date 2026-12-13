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
    <div className="space-y-3 rounded-2xl border border-[#929DA7]/15 bg-[#17191C]/80 p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#929DA7]">
            <CalendarRange className="h-3.5 w-3.5 text-[#FF4B32]" />
            Range:
          </span>
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onRangeChange(opt.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                range === opt.value
                  ? 'border-[#FF4B32]/45 bg-[#FF4B32]/15 text-[#FF7A66]'
                  : 'border-[#929DA7]/15 bg-[#101113] text-[#929DA7] hover:border-[#929DA7]/25 hover:text-[#F5F3EF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {showGranularity && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-[#929DA7]">View:</span>
            {GRANULARITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onGranularityChange(opt.value)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  granularity === opt.value
                    ? 'border-[#FF4B32]/45 bg-[#FF4B32]/12 text-[#FF7A66]'
                    : 'border-[#929DA7]/15 bg-[#101113] text-[#929DA7] hover:text-[#F5F3EF]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {range === 'custom' && (
        <div className="flex flex-wrap items-end gap-3 border-t border-[#929DA7]/12 pt-3">
          <div>
            <label
              htmlFor="analytics-start-date"
              className="block text-[11px] font-medium uppercase tracking-wider text-[#929DA7]"
            >
              Start Date
            </label>
            <input
              id="analytics-start-date"
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="mt-1 rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-1.5 text-xs text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="analytics-end-date"
              className="block text-[11px] font-medium uppercase tracking-wider text-[#929DA7]"
            >
              End Date
            </label>
            <input
              id="analytics-end-date"
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="mt-1 rounded-lg border border-[#929DA7]/25 bg-[#101113] px-3 py-1.5 text-xs text-[#F5F3EF] focus:border-[#FF4B32] focus:outline-none"
            />
          </div>
          {validationError && (
            <p className="text-xs text-rose-400">{validationError}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default AnalyticsDateFilter;
