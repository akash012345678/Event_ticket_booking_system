import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  generateBookingReference,
  validateCreateBookingInput,
} from '../utils/bookingValidators.js';

const EVENT_POPULATE_FIELDS =
  'eventCode name venue category date ticketPrice totalSeats availableSeats imageUrl createdBy';
const ATTENDEE_POPULATE_FIELDS = 'name email role';

const ensureValidObjectId = (id, label = 'booking') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} ID format.`);
  }
};

const ensureCanAccessBooking = (booking, user) => {
  if (user.role === 'admin') {
    return;
  }

  const attendeeId =
    booking.attendee && booking.attendee._id
      ? booking.attendee._id.toString()
      : String(booking.attendee);

  if (attendeeId !== user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to access this booking.');
  }
};

export const createBooking = asyncHandler(async (req, res) => {
  const { eventId, quantity } = validateCreateBookingInput(req.body);

  const session = await mongoose.startSession();
  let createdBookingId;
  let updatedAvailableSeats;

  try {
    await session.withTransaction(async () => {
      const event = await Event.findById(eventId).session(session);
      if (!event) {
        throw new ApiError(404, 'Event not found.');
      }

      if (new Date(event.date).getTime() <= Date.now()) {
        throw new ApiError(400, 'Cannot book tickets for a past event.');
      }

      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: event._id,
          availableSeats: { $gte: quantity },
        },
        { $inc: { availableSeats: -quantity } },
        { new: true, session }
      );

      if (!updatedEvent) {
        throw new ApiError(
          409,
          'Insufficient seats available for this booking.'
        );
      }

      const totalAmount = Number((updatedEvent.ticketPrice * quantity).toFixed(2));

      const [booking] = await Booking.create(
        [
          {
            bookingReference: generateBookingReference(),
            event: updatedEvent._id,
            attendee: req.user._id,
            quantity,
            totalAmount,
            status: 'confirmed',
          },
        ],
        { session }
      );

      createdBookingId = booking._id;
      updatedAvailableSeats = updatedEvent.availableSeats;
    });
  } finally {
    await session.endSession();
  }

  const populatedBooking = await Booking.findById(createdBookingId)
    .populate('event', EVENT_POPULATE_FIELDS)
    .populate('attendee', ATTENDEE_POPULATE_FIELDS);

  res.status(201).json({
    success: true,
    message: 'Booking confirmed successfully.',
    booking: populatedBooking,
    availableSeats: updatedAvailableSeats,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ attendee: req.user._id })
    .sort({ createdAt: -1 })
    .populate('event', EVENT_POPULATE_FIELDS)
    .populate('attendee', ATTENDEE_POPULATE_FIELDS);

  res.status(200).json({
    success: true,
    bookings,
  });
});

export const getBookingById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id, 'booking');

  const booking = await Booking.findById(id)
    .populate('event', EVENT_POPULATE_FIELDS)
    .populate('attendee', ATTENDEE_POPULATE_FIELDS);

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  ensureCanAccessBooking(booking, req.user);

  res.status(200).json({
    success: true,
    booking,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id, 'booking');

  const session = await mongoose.startSession();
  let updatedAvailableSeats;

  try {
    await session.withTransaction(async () => {
      const existing = await Booking.findById(id).session(session);
      if (!existing) {
        throw new ApiError(404, 'Booking not found.');
      }

      ensureCanAccessBooking(existing, req.user);

      const cancelled = await Booking.findOneAndUpdate(
        { _id: existing._id, status: 'confirmed' },
        { $set: { status: 'cancelled', cancelledAt: new Date() } },
        { new: true, session }
      );

      if (!cancelled) {
        throw new ApiError(409, 'Booking is already cancelled.');
      }

      const updatedEvent = await Event.findByIdAndUpdate(
        cancelled.event,
        { $inc: { availableSeats: cancelled.quantity } },
        { new: true, session }
      );

      updatedAvailableSeats = updatedEvent ? updatedEvent.availableSeats : null;
    });
  } finally {
    await session.endSession();
  }

  const booking = await Booking.findById(id)
    .populate('event', EVENT_POPULATE_FIELDS)
    .populate('attendee', ATTENDEE_POPULATE_FIELDS);

  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully.',
    booking,
    availableSeats: updatedAvailableSeats,
  });
});
