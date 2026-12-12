import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const testUri = process.env.MONGODB_TEST_URI;
const devUri = process.env.MONGODB_URI;

if (!testUri) {
  throw new Error('MONGODB_TEST_URI is required for analytics integration tests.');
}
if (devUri && testUri === devUri) {
  throw new Error('Refusing to run tests: MONGODB_TEST_URI must differ from MONGODB_URI.');
}

process.env.NODE_ENV = 'test';
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_super_secret_jwt_key_for_milestone_5_testing';
}
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Event } = await import('../src/models/Event.js');
const { default: Booking } = await import('../src/models/Booking.js');
const { signAuthToken } = await import('../src/utils/token.js');

let server;
let baseUrl;

let adminUser;
let orgA;
let orgB;
let orgEmpty;
let attendeeUser;

const authHeaders = (user) => ({
  Authorization: `Bearer ${signAuthToken(user)}`,
  'Content-Type': 'application/json',
});

const daysAgo = (n) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d;
};

const futureDays = (n) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + n);
  return d;
};

before(async () => {
  await mongoose.connect(testUri, { serverSelectionTimeoutMS: 8000 });
  assert.equal(mongoose.connection.name, 'venueflow_test');

  await Promise.all([
    User.syncIndexes(),
    Event.syncIndexes(),
    Booking.syncIndexes(),
  ]);

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await Promise.all([
    Booking.deleteMany({}),
    Event.deleteMany({}),
    User.deleteMany({}),
  ]);
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Promise.all([
    Booking.deleteMany({}),
    Event.deleteMany({}),
    User.deleteMany({}),
  ]);

  [adminUser, orgA, orgB, orgEmpty, attendeeUser] = await User.create([
    {
      name: 'Admin Analytics',
      email: 'admin.an@venueflow.io',
      password: 'Password123!',
      role: 'admin',
    },
    {
      name: 'Organizer Alpha',
      email: 'orga.an@venueflow.io',
      password: 'Password123!',
      role: 'organizer',
    },
    {
      name: 'Organizer Beta',
      email: 'orgb.an@venueflow.io',
      password: 'Password123!',
      role: 'organizer',
    },
    {
      name: 'Organizer Empty',
      email: 'orgempty.an@venueflow.io',
      password: 'Password123!',
      role: 'organizer',
    },
    {
      name: 'Attendee Analytics',
      email: 'attendee.an@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
    },
  ]);

  // Events for Org A: 1 upcoming, 1 past
  const evtA1 = await Event.create({
    eventCode: 'VF-AN-A1',
    name: 'Alpha Summit',
    description: 'Flagship tech conference hosted by Organizer Alpha.',
    venue: 'Hall A',
    category: 'Conference',
    date: futureDays(20),
    ticketPrice: 100,
    totalSeats: 10,
    availableSeats: 5,
    createdBy: orgA._id,
  });

  const evtA2 = await Event.create({
    eventCode: 'VF-AN-A2',
    name: 'Alpha Past Workshop',
    description: 'Past workshop hosted by Organizer Alpha with zero bookings.',
    venue: 'Room B',
    category: 'Workshop',
    date: daysAgo(15),
    ticketPrice: 50,
    totalSeats: 20,
    availableSeats: 20,
    createdBy: orgA._id,
  });

  // Event for Org B
  const evtB1 = await Event.create({
    eventCode: 'VF-AN-B1',
    name: 'Beta Concert',
    description: 'Music night hosted by Organizer Beta for isolation testing.',
    venue: 'Arena B',
    category: 'Concert',
    date: futureDays(30),
    ticketPrice: 200,
    totalSeats: 10,
    availableSeats: 6,
    createdBy: orgB._id,
  });

  // Seed bookings using raw collection insert so we can set historical createdAt timestamps
  await Booking.collection.insertMany([
    // Org A: confirmed 3 tickets (2 days ago) -> $300
    {
      bookingReference: 'VF-AN-0001',
      event: evtA1._id,
      attendee: attendeeUser._id,
      quantity: 3,
      totalAmount: 300,
      status: 'confirmed',
      cancelledAt: null,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    // Org A: confirmed 2 tickets (20 days ago) -> $200
    {
      bookingReference: 'VF-AN-0002',
      event: evtA1._id,
      attendee: attendeeUser._id,
      quantity: 2,
      totalAmount: 200,
      status: 'confirmed',
      cancelledAt: null,
      createdAt: daysAgo(20),
      updatedAt: daysAgo(20),
    },
    // Org A: cancelled 4 tickets (3 days ago) -> MUST NOT count toward revenue or tickets sold
    {
      bookingReference: 'VF-AN-0003',
      event: evtA1._id,
      attendee: attendeeUser._id,
      quantity: 4,
      totalAmount: 400,
      status: 'cancelled',
      cancelledAt: daysAgo(2),
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
    // Org A: old confirmed 1 ticket (60 days ago) -> outside 30d, inside 90d
    {
      bookingReference: 'VF-AN-0004',
      event: evtA2._id,
      attendee: attendeeUser._id,
      quantity: 1,
      totalAmount: 50,
      status: 'confirmed',
      cancelledAt: null,
      createdAt: daysAgo(60),
      updatedAt: daysAgo(60),
    },
    // Org B: confirmed 4 tickets (1 day ago) -> $800
    {
      bookingReference: 'VF-AN-0005',
      event: evtB1._id,
      attendee: attendeeUser._id,
      quantity: 4,
      totalAmount: 800,
      status: 'confirmed',
      cancelledAt: null,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ]);
});

describe('Milestone 5: Analytics Dashboard APIs (Real MongoDB Atlas)', () => {
  it('enforces authentication and RBAC on analytics endpoints', async () => {
    const unauth = await fetch(`${baseUrl}/api/analytics/organizer/overview`);
    assert.equal(unauth.status, 401);

    const attendeeOrg = await fetch(`${baseUrl}/api/analytics/organizer/overview`, {
      headers: authHeaders(attendeeUser),
    });
    assert.equal(attendeeOrg.status, 403);

    const attendeeAdmin = await fetch(`${baseUrl}/api/analytics/admin/overview`, {
      headers: authHeaders(attendeeUser),
    });
    assert.equal(attendeeAdmin.status, 403);

    const orgAdmin = await fetch(`${baseUrl}/api/analytics/admin/overview`, {
      headers: authHeaders(orgA),
    });
    assert.equal(orgAdmin.status, 403);
  });

  it('isolates organizer data, ignores spoofed organizerId, and excludes cancelled bookings', async () => {
    const res = await fetch(
      `${baseUrl}/api/analytics/organizer/overview?range=30d&organizerId=${orgB._id}`,
      { headers: authHeaders(orgA) }
    );
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.kpis.totalEvents, 2);
    assert.equal(body.kpis.upcomingEvents, 1);
    assert.equal(body.kpis.totalConfirmedBookings, 2);
    assert.equal(body.kpis.totalTicketsSold, 5);
    assert.equal(body.kpis.totalRevenue, 500);
    assert.equal(body.kpis.averageBookingValue, 250);

    const confirmedDist = body.statusDistribution.find((s) => s.status === 'confirmed');
    const cancelledDist = body.statusDistribution.find((s) => s.status === 'cancelled');
    assert.equal(confirmedDist.count, 2);
    assert.equal(cancelledDist.count, 1);
    assert.equal(body.recentBookings.length, 3);
  });

  it('applies 7d, 30d, 90d, and custom date range filters correctly', async () => {
    // 7d: only Org A booking from 2 days ago ($300, 3 tickets)
    const r7 = await fetch(
      `${baseUrl}/api/analytics/organizer/revenue?range=7d&granularity=daily`,
      { headers: authHeaders(orgA) }
    );
    const b7 = await r7.json();
    assert.equal(r7.status, 200);
    assert.equal(b7.totals.revenue, 300);
    assert.equal(b7.totals.ticketsSold, 3);
    assert.equal(b7.totals.bookings, 1);

    // 90d: includes 2d ($300) + 20d ($200) + 60d ($50) = $550, 6 tickets
    const r90 = await fetch(
      `${baseUrl}/api/analytics/organizer/revenue?range=90d&granularity=monthly`,
      { headers: authHeaders(orgA) }
    );
    const b90 = await r90.json();
    assert.equal(r90.status, 200);
    assert.equal(b90.totals.revenue, 550);
    assert.equal(b90.totals.ticketsSold, 6);
    assert.equal(b90.totals.bookings, 3);

    // Weekly granularity check
    const rWeekly = await fetch(
      `${baseUrl}/api/analytics/organizer/bookings?range=90d&granularity=weekly`,
      { headers: authHeaders(orgA) }
    );
    const bWeekly = await rWeekly.json();
    assert.equal(rWeekly.status, 200);
    assert.ok(bWeekly.trends.length >= 1);
    assert.match(bWeekly.trends[0].period, /^\d{4}-W\d{2}$/);

    // Custom date range (last 5 days)
    const start = daysAgo(5).toISOString().slice(0, 10);
    const end = new Date().toISOString().slice(0, 10);
    const rCustom = await fetch(
      `${baseUrl}/api/analytics/organizer/revenue?range=custom&startDate=${start}&endDate=${end}`,
      { headers: authHeaders(orgA) }
    );
    const bCustom = await rCustom.json();
    assert.equal(rCustom.status, 200);
    assert.equal(bCustom.totals.revenue, 300);
  });

  it('returns per-event performance and clamped capacity utilization', async () => {
    const res = await fetch(
      `${baseUrl}/api/analytics/organizer/events?range=30d`,
      { headers: authHeaders(orgA) }
    );
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.events.length, 2);

    const alphaSummit = body.events.find((e) => e.eventCode === 'VF-AN-A1');
    assert.equal(alphaSummit.totalCapacity, 10);
    assert.equal(alphaSummit.ticketsSold, 5);
    assert.equal(alphaSummit.availableSeats, 5);
    assert.equal(alphaSummit.confirmedBookings, 2);
    assert.equal(alphaSummit.revenue, 500);
    assert.equal(alphaSummit.capacityUtilization, 50);

    const alphaPast = body.events.find((e) => e.eventCode === 'VF-AN-A2');
    assert.equal(alphaPast.ticketsSold, 0);
    assert.equal(alphaPast.revenue, 0);
    assert.equal(alphaPast.capacityUtilization, 0);
  });

  it('returns zeroed analytics cleanly for an organizer with no events or bookings', async () => {
    const res = await fetch(`${baseUrl}/api/analytics/organizer/overview?range=30d`, {
      headers: authHeaders(orgEmpty),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.kpis.totalEvents, 0);
    assert.equal(body.kpis.totalConfirmedBookings, 0);
    assert.equal(body.kpis.totalTicketsSold, 0);
    assert.equal(body.kpis.totalRevenue, 0);
    assert.equal(body.kpis.averageBookingValue, 0);
    assert.deepEqual(body.recentBookings, []);
  });

  it('aggregates platform-wide analytics for admins', async () => {
    const res = await fetch(`${baseUrl}/api/analytics/admin/overview?range=30d`, {
      headers: authHeaders(adminUser),
    });
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.kpis.totalUsers, 5);
    assert.equal(body.kpis.totalOrganizers, 3);
    assert.equal(body.kpis.totalAttendees, 1);
    assert.equal(body.kpis.totalEvents, 3);
    assert.equal(body.kpis.upcomingEvents, 2);
    assert.equal(body.kpis.totalConfirmedBookings, 3);
    assert.equal(body.kpis.totalCancelledBookings, 1);
    assert.equal(body.kpis.totalTicketsSold, 9); // 5 (Org A) + 4 (Org B)
    assert.equal(body.kpis.totalRevenue, 1300); // 500 (Org A) + 800 (Org B)
    assert.ok(body.topEvents.length >= 2);
    assert.equal(body.topEvents[0].name, 'Beta Concert');
  });

  it('rejects invalid date ranges and granularities with 400', async () => {
    const badRange = await fetch(
      `${baseUrl}/api/analytics/organizer/overview?range=invalid`,
      { headers: authHeaders(orgA) }
    );
    assert.equal(badRange.status, 400);

    const badOrder = await fetch(
      `${baseUrl}/api/analytics/organizer/revenue?range=custom&startDate=2026-12-10&endDate=2026-12-01`,
      { headers: authHeaders(orgA) }
    );
    assert.equal(badOrder.status, 400);

    const badDate = await fetch(
      `${baseUrl}/api/analytics/organizer/revenue?range=custom&startDate=not-a-date`,
      { headers: authHeaders(orgA) }
    );
    assert.equal(badDate.status, 400);

    const badGran = await fetch(
      `${baseUrl}/api/analytics/organizer/bookings?granularity=hourly`,
      { headers: authHeaders(orgA) }
    );
    assert.equal(badGran.status, 400);
  });
});
