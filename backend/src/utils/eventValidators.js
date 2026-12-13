import { EVENT_CATEGORIES } from '../models/Event.js';
import { ApiError } from './ApiError.js';

const URL_REGEX = /^https?:\/\/.+/i;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const validateCreateEventInput = (body = {}) => {
  const errors = [];

  const eventCode =
    typeof body.eventCode === 'string'
      ? body.eventCode.trim().toUpperCase()
      : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  const venue = typeof body.venue === 'string' ? body.venue.trim() : '';
  const category =
    typeof body.category === 'string' ? body.category.trim() : '';
  const imageUrl =
    typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

  const rawDate = body.date ? new Date(body.date) : null;
  const ticketPrice = Number(body.ticketPrice);
  const totalSeats = Number(body.totalSeats);
  const availableSeats =
    body.availableSeats !== undefined && body.availableSeats !== ''
      ? Number(body.availableSeats)
      : totalSeats;

  if (!eventCode || eventCode.length < 3 || eventCode.length > 30) {
    errors.push('Event code must be between 3 and 30 characters.');
  }

  if (!name || name.length < 2 || name.length > 140) {
    errors.push('Event name must be between 2 and 140 characters.');
  }

  if (!description || description.length < 10 || description.length > 2000) {
    errors.push('Description must be between 10 and 2000 characters.');
  }

  if (!venue || venue.length < 2 || venue.length > 200) {
    errors.push('Venue must be between 2 and 200 characters.');
  }

  if (!EVENT_CATEGORIES.includes(category)) {
    errors.push(`Category must be one of: ${EVENT_CATEGORIES.join(', ')}.`);
  }

  if (!rawDate || Number.isNaN(rawDate.getTime())) {
    errors.push('A valid event date is required.');
  }

  if (
    body.ticketPrice === undefined ||
    body.ticketPrice === '' ||
    Number.isNaN(ticketPrice) ||
    ticketPrice < 0
  ) {
    errors.push('Ticket price must be a number greater than or equal to 0.');
  }

  if (
    body.totalSeats === undefined ||
    body.totalSeats === '' ||
    !Number.isInteger(totalSeats) ||
    totalSeats < 1
  ) {
    errors.push('Total seats must be an integer greater than or equal to 1.');
  }

  if (!Number.isInteger(availableSeats) || availableSeats < 0) {
    errors.push('Available seats must be an integer greater than or equal to 0.');
  } else if (Number.isInteger(totalSeats) && availableSeats > totalSeats) {
    errors.push('Available seats cannot exceed total seats.');
  }

  if (imageUrl && !URL_REGEX.test(imageUrl)) {
    errors.push('Image URL must start with http:// or https://.');
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0], errors);
  }

  return {
    eventCode,
    name,
    description,
    venue,
    category,
    date: rawDate,
    ticketPrice,
    totalSeats,
    availableSeats,
    imageUrl,
  };
};

export const validateUpdateEventInput = (body = {}, existingEvent = {}) => {
  const errors = [];
  const updates = {};

  if (body.eventCode !== undefined) {
    const val =
      typeof body.eventCode === 'string'
        ? body.eventCode.trim().toUpperCase()
        : '';
    if (!val || val.length < 3 || val.length > 30) {
      errors.push('Event code must be between 3 and 30 characters.');
    } else {
      updates.eventCode = val;
    }
  }

  if (body.name !== undefined) {
    const val = typeof body.name === 'string' ? body.name.trim() : '';
    if (!val || val.length < 2 || val.length > 140) {
      errors.push('Event name must be between 2 and 140 characters.');
    } else {
      updates.name = val;
    }
  }

  if (body.description !== undefined) {
    const val =
      typeof body.description === 'string' ? body.description.trim() : '';
    if (!val || val.length < 10 || val.length > 2000) {
      errors.push('Description must be between 10 and 2000 characters.');
    } else {
      updates.description = val;
    }
  }

  if (body.venue !== undefined) {
    const val = typeof body.venue === 'string' ? body.venue.trim() : '';
    if (!val || val.length < 2 || val.length > 200) {
      errors.push('Venue must be between 2 and 200 characters.');
    } else {
      updates.venue = val;
    }
  }

  if (body.category !== undefined) {
    const val = typeof body.category === 'string' ? body.category.trim() : '';
    if (!EVENT_CATEGORIES.includes(val)) {
      errors.push(`Category must be one of: ${EVENT_CATEGORIES.join(', ')}.`);
    } else {
      updates.category = val;
    }
  }

  if (body.date !== undefined) {
    const val = new Date(body.date);
    if (Number.isNaN(val.getTime())) {
      errors.push('A valid event date is required.');
    } else {
      updates.date = val;
    }
  }

  if (body.ticketPrice !== undefined) {
    const val = Number(body.ticketPrice);
    if (body.ticketPrice === '' || Number.isNaN(val) || val < 0) {
      errors.push('Ticket price must be a number greater than or equal to 0.');
    } else {
      updates.ticketPrice = val;
    }
  }

  if (body.totalSeats !== undefined) {
    const val = Number(body.totalSeats);
    if (body.totalSeats === '' || !Number.isInteger(val) || val < 1) {
      errors.push('Total seats must be an integer greater than or equal to 1.');
    } else {
      updates.totalSeats = val;
    }
  }

  if (body.availableSeats !== undefined) {
    const val = Number(body.availableSeats);
    if (body.availableSeats === '' || !Number.isInteger(val) || val < 0) {
      errors.push(
        'Available seats must be an integer greater than or equal to 0.'
      );
    } else {
      updates.availableSeats = val;
    }
  }

  if (body.imageUrl !== undefined) {
    const val = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    if (val && !URL_REGEX.test(val)) {
      errors.push('Image URL must start with http:// or https://.');
    } else {
      updates.imageUrl = val;
    }
  }

  const nextTotal =
    updates.totalSeats !== undefined
      ? updates.totalSeats
      : existingEvent.totalSeats;
  const nextAvailable =
    updates.availableSeats !== undefined
      ? updates.availableSeats
      : existingEvent.availableSeats;

  if (
    typeof nextTotal === 'number' &&
    typeof nextAvailable === 'number' &&
    nextAvailable > nextTotal
  ) {
    errors.push('Available seats cannot exceed total seats.');
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0], errors);
  }

  return updates;
};

export const buildEventFilter = (query = {}, currentUser = null) => {
  const filter = {};

  if (typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { venue: regex }];
  }

  if (
    typeof query.category === 'string' &&
    query.category.trim() &&
    query.category.trim() !== 'All'
  ) {
    const cat = query.category.trim();
    if (!EVENT_CATEGORIES.includes(cat)) {
      throw new ApiError(
        400,
        `Invalid category filter. Must be one of: ${EVENT_CATEGORIES.join(', ')}.`
      );
    }
    filter.category = cat;
  }

  if (query.date || query.dateFrom || query.dateTo) {
    filter.date = {};
    if (query.date) {
      const target = new Date(query.date);
      if (Number.isNaN(target.getTime())) {
        throw new ApiError(400, 'Invalid date filter.');
      }
      const start = new Date(target);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(target);
      end.setUTCHours(23, 59, 59, 999);
      filter.date.$gte = start;
      filter.date.$lte = end;
    } else {
      if (query.dateFrom) {
        const from = new Date(query.dateFrom);
        if (Number.isNaN(from.getTime())) {
          throw new ApiError(400, 'Invalid dateFrom filter.');
        }
        filter.date.$gte = from;
      }
      if (query.dateTo) {
        const to = new Date(query.dateTo);
        if (Number.isNaN(to.getTime())) {
          throw new ApiError(400, 'Invalid dateTo filter.');
        }
        to.setUTCHours(23, 59, 59, 999);
        filter.date.$lte = to;
      }
    }
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const hasMin =
      query.minPrice !== undefined && String(query.minPrice).trim() !== '';
    const hasMax =
      query.maxPrice !== undefined && String(query.maxPrice).trim() !== '';

    let minPrice;
    let maxPrice;

    if (hasMin) {
      minPrice = Number(query.minPrice);
      if (!Number.isFinite(minPrice) || minPrice < 0) {
        throw new ApiError(400, 'minPrice must be a non-negative number.');
      }
    }

    if (hasMax) {
      maxPrice = Number(query.maxPrice);
      if (!Number.isFinite(maxPrice) || maxPrice < 0) {
        throw new ApiError(400, 'maxPrice must be a non-negative number.');
      }
    }

    if (hasMin && hasMax && minPrice > maxPrice) {
      throw new ApiError(400, 'minPrice cannot be greater than maxPrice.');
    }

    if (hasMin || hasMax) {
      filter.ticketPrice = {};
      if (hasMin) filter.ticketPrice.$gte = minPrice;
      if (hasMax) filter.ticketPrice.$lte = maxPrice;
    }
  }

  if (query.mine === 'true') {
    if (!currentUser) {
      throw new ApiError(401, 'Authentication required to filter your events.');
    }
    filter.createdBy = currentUser._id;
  }

  const parsedPage = Number.parseInt(query.page, 10);
  const parsedLimit = Number.parseInt(query.limit, 10);

  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const limit =
    Number.isNaN(parsedLimit) || parsedLimit < 1
      ? 9
      : Math.min(50, parsedLimit);

  return { filter, page, limit };
};
