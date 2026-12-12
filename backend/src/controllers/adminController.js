import mongoose from 'mongoose';
import Booking, { BOOKING_STATUSES } from '../models/Booking.js';
import Event, { EVENT_CATEGORIES } from '../models/Event.js';
import User, { USER_ROLES } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clampPercentage, roundCurrency } from '../utils/analyticsHelpers.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (query = {}) => {
  const rawPage = parseInt(query.page, 10);
  const rawLimit = parseInt(query.limit, 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;
  return { page, limit, skip: (page - 1) * limit };
};

const ensureValidObjectId = (id, label = 'resource') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} ID format.`);
  }
};

const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

// -------------------- USERS --------------------

export const getAdminUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  if (typeof req.query.role === 'string' && req.query.role.trim()) {
    const role = req.query.role.trim().toLowerCase();
    if (!USER_ROLES.includes(role)) {
      throw new ApiError(400, 'Invalid role filter.');
    }
    filter.role = role;
  }

  if (typeof req.query.status === 'string' && req.query.status.trim()) {
    const status = req.query.status.trim().toLowerCase();
    if (status === 'active') {
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    } else {
      throw new ApiError(400, 'Invalid status filter. Use active or inactive.');
    }
  } else if (
    typeof req.query.isActive === 'string' &&
    req.query.isActive.trim()
  ) {
    const val = req.query.isActive.trim().toLowerCase();
    if (val === 'true') filter.isActive = true;
    else if (val === 'false') filter.isActive = false;
    else throw new ApiError(400, 'Invalid isActive filter.');
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    users,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

export const getAdminUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id, 'user');

  const user = await User.findById(id).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const [eventsCreated, bookingStats] = await Promise.all([
    Event.countDocuments({ createdBy: user._id }),
    Booking.aggregate([
      { $match: { attendee: user._id } },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          confirmedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
          },
          totalSpent: {
            $sum: {
              $cond: [{ $eq: ['$status', 'confirmed'] }, '$totalAmount', 0],
            },
          },
        },
      },
    ]),
  ]);

  const statsRow = bookingStats[0] || {
    totalBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    totalSpent: 0,
  };

  res.status(200).json({
    success: true,
    user,
    stats: {
      eventsCreated,
      totalBookings: statsRow.totalBookings,
      confirmedBookings: statsRow.confirmedBookings,
      cancelledBookings: statsRow.cancelledBookings,
      totalSpent: roundCurrency(statsRow.totalSpent),
    },
  });
});

export const updateAdminUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidObjectId(id, 'user');

  if (typeof req.body?.isActive !== 'boolean') {
    throw new ApiError(400, 'isActive must be a boolean value.');
  }

  const { isActive } = req.body;
  const targetUser = await User.findById(id).select('-password');
  if (!targetUser) {
    throw new ApiError(404, 'User not found.');
  }

  // Prevent an admin from deactivating their own account
  if (!isActive && targetUser._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot deactivate your own admin account.');
  }

  // Prevent deactivating the last active administrator
  if (!isActive && targetUser.role === 'admin' && targetUser.isActive) {
    const activeAdmins = await User.countDocuments({
      role: 'admin',
      isActive: true,
    });
    if (activeAdmins <= 1) {
      throw new ApiError(
        409,
        'Cannot deactivate the last active administrator account.'
      );
    }
  }

  targetUser.isActive = isActive;
  await targetUser.save();

  res.status(200).json({
    success: true,
    message: isActive
      ? 'User account activated successfully.'
      : 'User account deactivated successfully.',
    user: targetUser,
  });
});

// -------------------- EVENTS --------------------

export const getAdminEvents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const match = {};

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    match.$or = [{ name: regex }, { eventCode: regex }, { venue: regex }];
  }

  if (typeof req.query.category === 'string' && req.query.category.trim()) {
    const category = req.query.category.trim();
    if (!EVENT_CATEGORIES.includes(category)) {
      throw new ApiError(400, 'Invalid event category filter.');
    }
    match.category = category;
  }

  if (typeof req.query.organizerId === 'string' && req.query.organizerId.trim()) {
    const orgId = req.query.organizerId.trim();
    ensureValidObjectId(orgId, 'organizer');
    match.createdBy = new mongoose.Types.ObjectId(orgId);
  }

  if (req.query.startDate || req.query.endDate) {
    const dateFilter = {};
    if (req.query.startDate) {
      const start = new Date(`${String(req.query.startDate).trim()}T00:00:00.000Z`);
      if (Number.isNaN(start.getTime())) {
        throw new ApiError(400, 'Invalid startDate parameter.');
      }
      dateFilter.$gte = start;
    }
    if (req.query.endDate) {
      const end = new Date(`${String(req.query.endDate).trim()}T23:59:59.999Z`);
      if (Number.isNaN(end.getTime())) {
        throw new ApiError(400, 'Invalid endDate parameter.');
      }
      dateFilter.$lte = end;
    }
    if (dateFilter.$gte && dateFilter.$lte && dateFilter.$gte > dateFilter.$lte) {
      throw new ApiError(400, 'startDate cannot be after endDate.');
    }
    match.date = dateFilter;
  }

  const now = new Date();
  const [facet] = await Event.aggregate([
    { $match: match },
    {
      $facet: {
        totalCount: [{ $count: 'count' }],
        items: [
          { $sort: { date: -1, createdAt: -1 } },
          { $skip: skip },
          { $limit: limit },
          {
            $lookup: {
              from: 'users',
              localField: 'createdBy',
              foreignField: '_id',
              as: 'organizerDoc',
            },
          },
          {
            $lookup: {
              from: 'bookings',
              let: { eventId: '$_id' },
              pipeline: [
                { $match: { $expr: { $eq: ['$event', '$$eventId'] } } },
                {
                  $group: {
                    _id: null,
                    confirmedBookings: {
                      $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
                    },
                    cancelledBookings: {
                      $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
                    },
                    ticketsSold: {
                      $sum: {
                        $cond: [{ $eq: ['$status', 'confirmed'] }, '$quantity', 0],
                      },
                    },
                    revenue: {
                      $sum: {
                        $cond: [{ $eq: ['$status', 'confirmed'] }, '$totalAmount', 0],
                      },
                    },
                  },
                },
              ],
              as: 'bookingStats',
            },
          },
          {
            $project: {
              _id: 1,
              eventCode: 1,
              name: 1,
              venue: 1,
              category: 1,
              date: 1,
              ticketPrice: 1,
              totalSeats: 1,
              availableSeats: 1,
              createdAt: 1,
              organizer: {
                _id: { $arrayElemAt: ['$organizerDoc._id', 0] },
                name: {
                  $ifNull: [
                    { $arrayElemAt: ['$organizerDoc.name', 0] },
                    'Unknown Organizer',
                  ],
                },
                email: { $ifNull: [{ $arrayElemAt: ['$organizerDoc.email', 0] }, ''] },
                organization: {
                  $ifNull: [{ $arrayElemAt: ['$organizerDoc.organization', 0] }, ''],
                },
              },
              confirmedBookings: {
                $ifNull: [
                  { $arrayElemAt: ['$bookingStats.confirmedBookings', 0] },
                  0,
                ],
              },
              cancelledBookings: {
                $ifNull: [
                  { $arrayElemAt: ['$bookingStats.cancelledBookings', 0] },
                  0,
                ],
              },
              ticketsSold: {
                $ifNull: [{ $arrayElemAt: ['$bookingStats.ticketsSold', 0] }, 0],
              },
              revenue: {
                $round: [
                  {
                    $ifNull: [{ $arrayElemAt: ['$bookingStats.revenue', 0] }, 0],
                  },
                  2,
                ],
              },
            },
          },
        ],
      },
    },
  ]);

  const total = facet?.totalCount?.[0]?.count || 0;
  const events = (facet?.items || []).map((evt) => ({
    ...evt,
    status: new Date(evt.date).getTime() > now.getTime() ? 'upcoming' : 'past',
    capacityUtilization:
      evt.totalSeats > 0
        ? clampPercentage((evt.ticketsSold / evt.totalSeats) * 100)
        : 0,
  }));

  res.status(200).json({
    success: true,
    events,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

// -------------------- BOOKINGS --------------------

export const getAdminBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const preMatch = {};

  if (typeof req.query.status === 'string' && req.query.status.trim()) {
    const status = req.query.status.trim().toLowerCase();
    if (!BOOKING_STATUSES.includes(status)) {
      throw new ApiError(400, 'Invalid booking status filter.');
    }
    preMatch.status = status;
  }

  if (typeof req.query.eventId === 'string' && req.query.eventId.trim()) {
    const eventId = req.query.eventId.trim();
    ensureValidObjectId(eventId, 'event');
    preMatch.event = new mongoose.Types.ObjectId(eventId);
  }

  const pipeline = [
    { $match: preMatch },
    {
      $lookup: {
        from: 'events',
        localField: 'event',
        foreignField: '_id',
        as: 'eventDoc',
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'attendee',
        foreignField: '_id',
        as: 'attendeeDoc',
      },
    },
    {
      $project: {
        _id: 1,
        bookingReference: 1,
        quantity: 1,
        totalAmount: 1,
        status: 1,
        cancelledAt: 1,
        createdAt: 1,
        event: {
          _id: '$event',
          eventCode: { $ifNull: [{ $arrayElemAt: ['$eventDoc.eventCode', 0] }, ''] },
          name: {
            $ifNull: [{ $arrayElemAt: ['$eventDoc.name', 0] }, 'Unknown Event'],
          },
          date: { $arrayElemAt: ['$eventDoc.date', 0] },
          venue: { $ifNull: [{ $arrayElemAt: ['$eventDoc.venue', 0] }, ''] },
        },
        attendee: {
          _id: '$attendee',
          name: {
            $ifNull: [
              { $arrayElemAt: ['$attendeeDoc.name', 0] },
              'Unknown Attendee',
            ],
          },
          email: { $ifNull: [{ $arrayElemAt: ['$attendeeDoc.email', 0] }, ''] },
        },
      },
    },
  ];

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    pipeline.push({
      $match: {
        $or: [
          { bookingReference: regex },
          { 'attendee.name': regex },
          { 'attendee.email': regex },
        ],
      },
    });
  }

  pipeline.push({
    $facet: {
      totalCount: [{ $count: 'count' }],
      items: [
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
      ],
    },
  });

  const [facet] = await Booking.aggregate(pipeline);
  const total = facet?.totalCount?.[0]?.count || 0;
  const bookings = facet?.items || [];

  res.status(200).json({
    success: true,
    bookings,
    pagination: buildPaginationMeta(total, page, limit),
  });
});
