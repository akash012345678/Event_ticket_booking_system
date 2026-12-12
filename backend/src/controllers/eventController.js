import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  buildEventFilter,
  validateCreateEventInput,
  validateUpdateEventInput,
} from '../utils/eventValidators.js';

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid event ID format.');
  }
};

const ensureCanManageEvent = (event, user) => {
  if (user.role === 'admin') {
    return;
  }

  const ownerId =
    event.createdBy && event.createdBy._id
      ? event.createdBy._id.toString()
      : String(event.createdBy);

  if (ownerId !== user._id.toString()) {
    throw new ApiError(
      403,
      'You do not have permission to modify or delete this event.'
    );
  }
};

export const createEvent = asyncHandler(async (req, res) => {
  const payload = validateCreateEventInput(req.body);

  const existing = await Event.findOne({ eventCode: payload.eventCode });
  if (existing) {
    throw new ApiError(
      409,
      `An event with code "${payload.eventCode}" already exists.`
    );
  }

  const event = await Event.create({
    ...payload,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Event created successfully.',
    event,
  });
});

export const getEvents = asyncHandler(async (req, res) => {
  const { filter, page, limit } = buildEventFilter(req.query, req.user);
  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ date: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email organization role'),
    Event.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    events,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

export const getEventById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id);

  const event = await Event.findById(id).populate(
    'createdBy',
    'name email organization role'
  );

  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  res.status(200).json({
    success: true,
    event,
  });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id);

  const event = await Event.findById(id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  ensureCanManageEvent(event, req.user);

  const updates = validateUpdateEventInput(req.body, event);

  if (updates.eventCode && updates.eventCode !== event.eventCode) {
    const duplicate = await Event.findOne({ eventCode: updates.eventCode });
    if (duplicate && duplicate._id.toString() !== event._id.toString()) {
      throw new ApiError(
        409,
        `An event with code "${updates.eventCode}" already exists.`
      );
    }
  }

  Object.assign(event, updates);
  await event.save();

  res.status(200).json({
    success: true,
    message: 'Event updated successfully.',
    event,
  });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id);

  const event = await Event.findById(id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  ensureCanManageEvent(event, req.user);

  const activeBooking = await Booking.exists({
    event: event._id,
    status: 'confirmed',
  });
  if (activeBooking) {
    throw new ApiError(
      409,
      'Cannot delete an event with active bookings.'
    );
  }

  await Event.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Event deleted successfully.',
  });
});
