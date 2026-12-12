import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  buildCreatedAtMatch,
  clampPercentage,
  getDateFormatForGranularity,
  parseAnalyticsDateRange,
  parseGranularity,
  roundCurrency,
} from '../utils/analyticsHelpers.js';

/**
 * Derive event scope strictly from authenticated JWT user.
 * Organizers are ALWAYS locked to their own events; any organizerId supplied
 * by the client is ignored.
 */
const getOrganizerEventFilter = (user) => {
  if (user.role === 'admin') {
    return {};
  }
  return { createdBy: user._id };
};

const getScopedEventIds = async (eventFilter) => {
  const rows = await Event.find(eventFilter).select('_id').lean();
  return rows.map((row) => row._id);
};

const normalizeStatusDistribution = (rows = []) => {
  const map = { confirmed: 0, cancelled: 0 };
  for (const row of rows) {
    if (row._id === 'confirmed' || row._id === 'cancelled') {
      map[row._id] = row.count || 0;
    }
  }
  return [
    { status: 'confirmed', count: map.confirmed },
    { status: 'cancelled', count: map.cancelled },
  ];
};

const formatRangeMeta = ({ range, startDate, endDate }) => ({
  range,
  startDate: startDate ? startDate.toISOString() : null,
  endDate: endDate ? endDate.toISOString() : null,
});

const RECENT_BOOKINGS_PIPELINE = [
  { $sort: { createdAt: -1 } },
  { $limit: 10 },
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
      eventId: '$event',
      eventName: { $ifNull: [{ $arrayElemAt: ['$eventDoc.name', 0] }, 'Unknown Event'] },
      attendeeName: {
        $ifNull: [{ $arrayElemAt: ['$attendeeDoc.name', 0] }, 'Unknown Attendee'],
      },
      quantity: 1,
      totalAmount: 1,
      status: 1,
      createdAt: 1,
    },
  },
];

export const getOrganizerOverview = asyncHandler(async (req, res) => {
  const dateRange = parseAnalyticsDateRange(req.query);
  const createdAtMatch = buildCreatedAtMatch(dateRange);
  const eventFilter = getOrganizerEventFilter(req.user);
  const now = new Date();

  const [eventSummaryRows, eventIds] = await Promise.all([
    Event.aggregate([
      { $match: eventFilter },
      {
        $group: {
          _id: null,
          totalEvents: { $sum: 1 },
          upcomingEvents: {
            $sum: { $cond: [{ $gt: ['$date', now] }, 1, 0] },
          },
          totalCapacity: { $sum: '$totalSeats' },
          totalAvailableSeats: { $sum: '$availableSeats' },
        },
      },
    ]),
    getScopedEventIds(eventFilter),
  ]);

  const eventSummary = eventSummaryRows[0] || {
    totalEvents: 0,
    upcomingEvents: 0,
    totalCapacity: 0,
    totalAvailableSeats: 0,
  };

  let bookingSummary = {
    totalConfirmedBookings: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
  };
  let statusDistribution = normalizeStatusDistribution([]);
  let recentBookings = [];

  if (eventIds.length > 0) {
    const bookingMatch = { event: { $in: eventIds } };
    if (createdAtMatch) {
      bookingMatch.createdAt = createdAtMatch;
    }

    const [facet] = await Booking.aggregate([
      { $match: bookingMatch },
      {
        $facet: {
          confirmedSummary: [
            { $match: { status: 'confirmed' } },
            {
              $group: {
                _id: null,
                totalConfirmedBookings: { $sum: 1 },
                totalTicketsSold: { $sum: '$quantity' },
                totalRevenue: { $sum: '$totalAmount' },
              },
            },
          ],
          statusBreakdown: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ],
          recentBookings: RECENT_BOOKINGS_PIPELINE,
        },
      },
    ]);

    if (facet?.confirmedSummary?.[0]) {
      bookingSummary = facet.confirmedSummary[0];
    }
    statusDistribution = normalizeStatusDistribution(facet?.statusBreakdown);
    recentBookings = facet?.recentBookings || [];
  }

  const totalRevenue = roundCurrency(bookingSummary.totalRevenue);
  const averageBookingValue =
    bookingSummary.totalConfirmedBookings > 0
      ? roundCurrency(totalRevenue / bookingSummary.totalConfirmedBookings)
      : 0;

  const liveCapacityUtilization =
    eventSummary.totalCapacity > 0
      ? clampPercentage(
          ((eventSummary.totalCapacity - eventSummary.totalAvailableSeats) /
            eventSummary.totalCapacity) *
            100
        )
      : 0;

  res.status(200).json({
    success: true,
    filters: formatRangeMeta(dateRange),
    kpis: {
      totalEvents: eventSummary.totalEvents,
      upcomingEvents: eventSummary.upcomingEvents,
      totalConfirmedBookings: bookingSummary.totalConfirmedBookings,
      totalTicketsSold: bookingSummary.totalTicketsSold,
      totalRevenue,
      averageBookingValue,
      totalCapacity: eventSummary.totalCapacity,
      liveCapacityUtilization,
    },
    statusDistribution,
    recentBookings,
  });
});

export const getOrganizerRevenue = asyncHandler(async (req, res) => {
  const dateRange = parseAnalyticsDateRange(req.query);
  const granularity = parseGranularity(req.query);
  const createdAtMatch = buildCreatedAtMatch(dateRange);
  const eventIds = await getScopedEventIds(getOrganizerEventFilter(req.user));

  let series = [];
  let totals = { revenue: 0, ticketsSold: 0, bookings: 0 };

  if (eventIds.length > 0) {
    const match = {
      event: { $in: eventIds },
      status: 'confirmed',
    };
    if (createdAtMatch) {
      match.createdAt = createdAtMatch;
    }

    const format = getDateFormatForGranularity(granularity);
    const rows = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format, date: '$createdAt', timezone: 'UTC' } },
          revenue: { $sum: '$totalAmount' },
          ticketsSold: { $sum: '$quantity' },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          period: '$_id',
          revenue: { $round: ['$revenue', 2] },
          ticketsSold: 1,
          bookings: 1,
        },
      },
    ]);

    series = rows;
    totals = rows.reduce(
      (acc, row) => ({
        revenue: roundCurrency(acc.revenue + row.revenue),
        ticketsSold: acc.ticketsSold + row.ticketsSold,
        bookings: acc.bookings + row.bookings,
      }),
      { revenue: 0, ticketsSold: 0, bookings: 0 }
    );
  }

  res.status(200).json({
    success: true,
    filters: {
      ...formatRangeMeta(dateRange),
      granularity,
    },
    totals,
    series,
  });
});

export const getOrganizerBookings = asyncHandler(async (req, res) => {
  const dateRange = parseAnalyticsDateRange(req.query);
  const granularity = parseGranularity(req.query);
  const createdAtMatch = buildCreatedAtMatch(dateRange);
  const eventIds = await getScopedEventIds(getOrganizerEventFilter(req.user));

  let trends = [];
  let statusDistribution = normalizeStatusDistribution([]);
  let recentBookings = [];

  if (eventIds.length > 0) {
    const match = { event: { $in: eventIds } };
    if (createdAtMatch) {
      match.createdAt = createdAtMatch;
    }

    const format = getDateFormatForGranularity(granularity);
    const [facet] = await Booking.aggregate([
      { $match: match },
      {
        $facet: {
          trends: [
            {
              $group: {
                _id: {
                  $dateToString: { format, date: '$createdAt', timezone: 'UTC' },
                },
                confirmedBookings: {
                  $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
                },
                cancelledBookings: {
                  $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
                },
                totalBookings: { $sum: 1 },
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
            { $sort: { _id: 1 } },
            {
              $project: {
                _id: 0,
                period: '$_id',
                confirmedBookings: 1,
                cancelledBookings: 1,
                totalBookings: 1,
                ticketsSold: 1,
                revenue: { $round: ['$revenue', 2] },
              },
            },
          ],
          statusBreakdown: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ],
          recentBookings: RECENT_BOOKINGS_PIPELINE,
        },
      },
    ]);

    trends = facet?.trends || [];
    statusDistribution = normalizeStatusDistribution(facet?.statusBreakdown);
    recentBookings = facet?.recentBookings || [];
  }

  res.status(200).json({
    success: true,
    filters: {
      ...formatRangeMeta(dateRange),
      granularity,
    },
    trends,
    statusDistribution,
    recentBookings,
  });
});

export const getOrganizerEventsAnalytics = asyncHandler(async (req, res) => {
  const dateRange = parseAnalyticsDateRange(req.query);
  const createdAtMatch = buildCreatedAtMatch(dateRange);
  const eventFilter = getOrganizerEventFilter(req.user);

  const lookupPipeline = [
    {
      $match: {
        $expr: { $eq: ['$event', '$$eventId'] },
        status: 'confirmed',
        ...(createdAtMatch ? { createdAt: createdAtMatch } : {}),
      },
    },
    {
      $group: {
        _id: null,
        confirmedBookings: { $sum: 1 },
        ticketsSold: { $sum: '$quantity' },
        revenue: { $sum: '$totalAmount' },
      },
    },
  ];

  const rows = await Event.aggregate([
    { $match: eventFilter },
    { $sort: { date: 1 } },
    {
      $lookup: {
        from: 'bookings',
        let: { eventId: '$_id' },
        pipeline: lookupPipeline,
        as: 'stats',
      },
    },
    {
      $project: {
        _id: 1,
        eventCode: 1,
        name: 1,
        date: 1,
        venue: 1,
        category: 1,
        ticketPrice: 1,
        totalCapacity: '$totalSeats',
        availableSeats: 1,
        confirmedBookings: {
          $ifNull: [{ $arrayElemAt: ['$stats.confirmedBookings', 0] }, 0],
        },
        ticketsSold: {
          $ifNull: [{ $arrayElemAt: ['$stats.ticketsSold', 0] }, 0],
        },
        revenue: {
          $round: [
            { $ifNull: [{ $arrayElemAt: ['$stats.revenue', 0] }, 0] },
            2,
          ],
        },
      },
    },
  ]);

  const events = rows.map((row) => ({
    ...row,
    capacityUtilization:
      row.totalCapacity > 0
        ? clampPercentage((row.ticketsSold / row.totalCapacity) * 100)
        : 0,
    liveCapacityUtilization:
      row.totalCapacity > 0
        ? clampPercentage(
            ((row.totalCapacity - row.availableSeats) / row.totalCapacity) * 100
          )
        : 0,
  }));

  res.status(200).json({
    success: true,
    filters: formatRangeMeta(dateRange),
    events,
  });
});

export const getAdminOverview = asyncHandler(async (req, res) => {
  const dateRange = parseAnalyticsDateRange(req.query);
  const createdAtMatch = buildCreatedAtMatch(dateRange);
  const now = new Date();

  const bookingMatch = createdAtMatch ? { createdAt: createdAtMatch } : {};
  const userGrowthMatch = createdAtMatch ? { createdAt: createdAtMatch } : {};

  const [
    userSummaryRows,
    userGrowthRows,
    eventSummaryRows,
    bookingFacetRows,
    topEventsRows,
  ] = await Promise.all([
    User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          totalOrganizers: {
            $sum: { $cond: [{ $eq: ['$role', 'organizer'] }, 1, 0] },
          },
          totalAttendees: {
            $sum: { $cond: [{ $eq: ['$role', 'attendee'] }, 1, 0] },
          },
        },
      },
    ]),
    User.aggregate([
      { $match: userGrowthMatch },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$createdAt',
              timezone: 'UTC',
            },
          },
          newUsers: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          period: '$_id',
          newUsers: 1,
        },
      },
    ]),
    Event.aggregate([
      {
        $group: {
          _id: null,
          totalEvents: { $sum: 1 },
          upcomingEvents: {
            $sum: { $cond: [{ $gt: ['$date', now] }, 1, 0] },
          },
          totalCapacity: { $sum: '$totalSeats' },
          totalAvailableSeats: { $sum: '$availableSeats' },
        },
      },
    ]),
    Booking.aggregate([
      { $match: bookingMatch },
      {
        $facet: {
          confirmedSummary: [
            { $match: { status: 'confirmed' } },
            {
              $group: {
                _id: null,
                totalConfirmedBookings: { $sum: 1 },
                totalTicketsSold: { $sum: '$quantity' },
                totalRevenue: { $sum: '$totalAmount' },
              },
            },
          ],
          statusBreakdown: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ],
          bookingTrends: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$createdAt',
                    timezone: 'UTC',
                  },
                },
                confirmedBookings: {
                  $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
                },
                cancelledBookings: {
                  $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
                },
                totalBookings: { $sum: 1 },
                ticketsSold: {
                  $sum: {
                    $cond: [{ $eq: ['$status', 'confirmed'] }, '$quantity', 0],
                  },
                },
              },
            },
            { $sort: { _id: 1 } },
            {
              $project: {
                _id: 0,
                period: '$_id',
                confirmedBookings: 1,
                cancelledBookings: 1,
                totalBookings: 1,
                ticketsSold: 1,
              },
            },
          ],
          revenueTrends: [
            { $match: { status: 'confirmed' } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$createdAt',
                    timezone: 'UTC',
                  },
                },
                revenue: { $sum: '$totalAmount' },
                ticketsSold: { $sum: '$quantity' },
                bookings: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
            {
              $project: {
                _id: 0,
                period: '$_id',
                revenue: { $round: ['$revenue', 2] },
                ticketsSold: 1,
                bookings: 1,
              },
            },
          ],
          recentBookings: RECENT_BOOKINGS_PIPELINE,
        },
      },
    ]),
    Booking.aggregate([
      {
        $match: {
          ...bookingMatch,
          status: 'confirmed',
        },
      },
      {
        $group: {
          _id: '$event',
          confirmedBookings: { $sum: 1 },
          ticketsSold: { $sum: '$quantity' },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'events',
          localField: '_id',
          foreignField: '_id',
          as: 'eventDoc',
        },
      },
      {
        $project: {
          _id: 1,
          name: {
            $ifNull: [{ $arrayElemAt: ['$eventDoc.name', 0] }, 'Unknown Event'],
          },
          totalCapacity: {
            $ifNull: [{ $arrayElemAt: ['$eventDoc.totalSeats', 0] }, 0],
          },
          confirmedBookings: 1,
          ticketsSold: 1,
          revenue: { $round: ['$revenue', 2] },
        },
      },
    ]),
  ]);

  const userSummary = userSummaryRows[0] || {
    totalUsers: 0,
    totalOrganizers: 0,
    totalAttendees: 0,
  };
  const eventSummary = eventSummaryRows[0] || {
    totalEvents: 0,
    upcomingEvents: 0,
    totalCapacity: 0,
    totalAvailableSeats: 0,
  };
  const facet = bookingFacetRows[0] || {};
  const confirmed = facet.confirmedSummary?.[0] || {
    totalConfirmedBookings: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
  };

  const totalRevenue = roundCurrency(confirmed.totalRevenue);
  const averageBookingValue =
    confirmed.totalConfirmedBookings > 0
      ? roundCurrency(totalRevenue / confirmed.totalConfirmedBookings)
      : 0;
  const statusDistribution = normalizeStatusDistribution(facet.statusBreakdown);
  const totalCancelledBookings =
    statusDistribution.find((s) => s.status === 'cancelled')?.count || 0;

  const overallCapacityUtilization =
    eventSummary.totalCapacity > 0
      ? clampPercentage(
          ((eventSummary.totalCapacity - eventSummary.totalAvailableSeats) /
            eventSummary.totalCapacity) *
            100
        )
      : 0;

  const topEvents = topEventsRows.map((evt) => ({
    ...evt,
    capacityUtilization:
      evt.totalCapacity > 0
        ? clampPercentage((evt.ticketsSold / evt.totalCapacity) * 100)
        : 0,
  }));

  res.status(200).json({
    success: true,
    filters: formatRangeMeta(dateRange),
    kpis: {
      totalUsers: userSummary.totalUsers,
      totalOrganizers: userSummary.totalOrganizers,
      totalAttendees: userSummary.totalAttendees,
      totalEvents: eventSummary.totalEvents,
      upcomingEvents: eventSummary.upcomingEvents,
      totalConfirmedBookings: confirmed.totalConfirmedBookings,
      totalCancelledBookings,
      totalTicketsSold: confirmed.totalTicketsSold,
      totalRevenue,
      averageBookingValue,
      totalCapacity: eventSummary.totalCapacity,
      overallCapacityUtilization,
    },
    statusDistribution,
    userGrowth: userGrowthRows,
    bookingTrends: facet.bookingTrends || [],
    revenueTrends: facet.revenueTrends || [],
    topEvents,
    recentBookings: facet.recentBookings || [],
  });
});
