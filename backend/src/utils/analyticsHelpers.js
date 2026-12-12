import { ApiError } from './ApiError.js';

const VALID_RANGES = new Set(['7d', '30d', '90d', 'all', 'custom']);
const VALID_GRANULARITIES = new Set(['daily', 'weekly', 'monthly']);
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const RANGE_DAYS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

const parseDateInput = (value, isEnd = false) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(400, 'Invalid date range parameter.');
  }

  const trimmed = value.trim();
  const parsed = new Date(
    DATE_ONLY_REGEX.test(trimmed)
      ? `${trimmed}T${isEnd ? '23:59:59.999' : '00:00:00.000'}Z`
      : trimmed
  );

  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(400, `Invalid date value: "${trimmed}".`);
  }

  return parsed;
};

export const parseAnalyticsDateRange = (query = {}) => {
  const hasCustomBounds = Boolean(query.startDate || query.endDate);
  const rawRange =
    typeof query.range === 'string' && query.range.trim()
      ? query.range.trim().toLowerCase()
      : hasCustomBounds
        ? 'custom'
        : '30d';

  if (!VALID_RANGES.has(rawRange)) {
    throw new ApiError(
      400,
      'Invalid range. Allowed values: 7d, 30d, 90d, custom, all.'
    );
  }

  if (rawRange === 'all') {
    return {
      range: 'all',
      startDate: null,
      endDate: null,
    };
  }

  if (rawRange === 'custom') {
    const startDate = query.startDate
      ? parseDateInput(query.startDate, false)
      : null;
    const endDate = query.endDate ? parseDateInput(query.endDate, true) : null;

    if (!startDate && !endDate) {
      throw new ApiError(
        400,
        'Provide startDate and/or endDate for a custom date range.'
      );
    }

    if (startDate && endDate && startDate.getTime() > endDate.getTime()) {
      throw new ApiError(400, 'startDate cannot be after endDate.');
    }

    return {
      range: 'custom',
      startDate,
      endDate,
    };
  }

  const days = RANGE_DAYS[rawRange];
  const now = new Date();
  const endDate = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );
  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));
  startDate.setUTCHours(0, 0, 0, 0);

  return {
    range: rawRange,
    startDate,
    endDate,
  };
};

export const parseGranularity = (query = {}) => {
  const raw =
    typeof query.granularity === 'string' && query.granularity.trim()
      ? query.granularity.trim().toLowerCase()
      : 'daily';

  if (!VALID_GRANULARITIES.has(raw)) {
    throw new ApiError(
      400,
      'Invalid granularity. Allowed values: daily, weekly, monthly.'
    );
  }

  return raw;
};

export const buildCreatedAtMatch = ({ startDate, endDate }) => {
  if (!startDate && !endDate) return null;
  const condition = {};
  if (startDate) condition.$gte = startDate;
  if (endDate) condition.$lte = endDate;
  return condition;
};

export const getDateFormatForGranularity = (granularity) => {
  switch (granularity) {
    case 'monthly':
      return '%Y-%m';
    case 'weekly':
      return '%G-W%V';
    case 'daily':
    default:
      return '%Y-%m-%d';
  }
};

export const roundCurrency = (value) =>
  Math.round((Number(value) || 0) * 100) / 100;

export const clampPercentage = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  if (num >= 100) return 100;
  return Math.round(num * 10) / 10;
};
