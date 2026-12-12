import crypto from 'crypto';
import mongoose from 'mongoose';
import { ApiError } from './ApiError.js';

export const generateBookingReference = () => {
  const now = new Date();
  const datePart = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
  ].join('');
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `VF-${datePart}-${randomPart}`;
};

export const validateCreateBookingInput = (body = {}) => {
  const eventId = typeof body.eventId === 'string' ? body.eventId.trim() : '';
  if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
    throw new ApiError(400, 'A valid event ID is required.');
  }

  const rawQuantity = body.quantity;
  if (rawQuantity === undefined || rawQuantity === null || rawQuantity === '') {
    throw new ApiError(400, 'Ticket quantity is required.');
  }

  const quantity =
    typeof rawQuantity === 'number'
      ? rawQuantity
      : typeof rawQuantity === 'string' && rawQuantity.trim() !== ''
        ? Number(rawQuantity)
        : NaN;

  if (!Number.isFinite(quantity) || !Number.isInteger(quantity) || quantity < 1) {
    throw new ApiError(400, 'Quantity must be a positive whole number.');
  }

  return { eventId, quantity };
};
