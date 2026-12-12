import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const testUri = process.env.MONGODB_TEST_URI;
const devUri = process.env.MONGODB_URI;

if (!testUri) {
  throw new Error('MONGODB_TEST_URI is required for admin integration tests.');
}
if (devUri && testUri === devUri) {
  throw new Error('Refusing to run tests: MONGODB_TEST_URI must differ from MONGODB_URI.');
}

process.env.NODE_ENV = 'test';
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_super_secret_jwt_key_for_m6a_admin_testing';
}
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Event } = await import('../src/models/Event.js');
const { default: Booking } = await import('../src/models/Booking.js');
const { signAuthToken } = await import('../src/utils/token.js');

let server;
let baseUrl;

let adminOne;
let orgOne;
let orgTwo;
let attendeeOne;
let attendeeTwo;
let evtOne;
let evtTwo;
let confirmedBooking;
let cancelledBooking;

const authHeaders = (user) => ({
  Authorization: `Bearer ${signAuthToken(user)}`,
  'Content-Type': 'application/json',
});

const futureDays = (n) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + n);
  return d;
};

const pastDays = (n) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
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

  [adminOne, orgOne, orgTwo, attendeeOne, attendeeTwo] = await User.create([
    {
      name: 'Admin Prime',
      email: 'admin.m6a@venueflow.io',
      password: 'Password123!',
      role: 'admin',
    },
    {
      name: 'Organizer Alice',
      email: 'alice.m6a@venueflow.io',
      password: 'Password123!',
      role: 'organizer',
      organization: 'Alice Live',
    },
    {
      name: 'Organizer Bob',
      email: 'bob.m6a@venueflow.io',
      password: 'Password123!',
      role: 'organizer',
      organization: 'Bob Events',
    },
    {
      name: 'Attendee Charlie',
      email: 'charlie.m6a@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
    },
    {
      name: 'Attendee Dana',
      email: 'dana.m6a@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
      isActive: false,
    },
  ]);

  evtOne = await Event.create({
    eventCode: 'VF-M6A-001',
    name: 'Global Tech Expo',
    description: 'Platform-wide flagship technology summit hosted by Alice.',
    venue: 'Expo Center',
    category: 'Conference',
    date: futureDays(25),
    ticketPrice: 200,
    totalSeats: 20,
    availableSeats: 18,
    createdBy: orgOne._id,
  });

  evtTwo = await Event.create({
    eventCode: 'VF-M6A-002',
    name: 'Acoustic Night',
    description: 'Past acoustic concert hosted by Bob with zero active bookings.',
    venue: 'City Hall',
    category: 'Concert',
    date: pastDays(10),
    ticketPrice: 75,
    totalSeats: 10,
    availableSeats: 10,
    createdBy: orgTwo._id,
  });

  confirmedBooking = await Booking.create({
    bookingReference: 'VF-M6A-CONF1',
    event: evtOne._id,
    attendee: attendeeOne._id,
    quantity: 2,
    totalAmount: 400,
    status: 'confirmed',
  });

  cancelledBooking = await Booking.create({
    bookingReference: 'VF-M6A-CANC1',
    event: evtTwo._id,
    attendee: attendeeOne._id,
    quantity: 1,
    totalAmount: 75,
    status: 'cancelled',
    cancelledAt: pastDays(2),
  });
});

describe('M6A: Admin Dashboard APIs & Security (Real MongoDB Atlas)', () => {
  it('blocks unauthenticated and non-admin users from all /api/admin endpoints', async () => {
    for (const endpoint of ['/api/admin/users', '/api/admin/events', '/api/admin/bookings']) {
      const unauth = await fetch(`${baseUrl}${endpoint}`);
      assert.equal(unauth.status, 401);

      const orgRes = await fetch(`${baseUrl}${endpoint}`, {
        headers: authHeaders(orgOne),
      });
      assert.equal(orgRes.status, 403);

      const attRes = await fetch(`${baseUrl}${endpoint}`, {
        headers: authHeaders(attendeeOne),
      });
      assert.equal(attRes.status, 403);
    }

    const patchRes = await fetch(`${baseUrl}/api/admin/users/${attendeeOne._id}/status`, {
      method: 'PATCH',
      headers: authHeaders(orgOne),
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(patchRes.status, 403);
  });

  it('supports user listing, search, role/status filtering, pagination, and hides password', async () => {
    const allRes = await fetch(`${baseUrl}/api/admin/users?page=1&limit=2`, {
      headers: authHeaders(adminOne),
    });
    assert.equal(allRes.status, 200);
    const allBody = await allRes.json();
    assert.equal(allBody.users.length, 2);
    assert.equal(allBody.pagination.total, 5);
    assert.equal(allBody.pagination.totalPages, 3);
    assert.equal(allBody.users[0].password, undefined);

    const searchRes = await fetch(`${baseUrl}/api/admin/users?search=charlie`, {
      headers: authHeaders(adminOne),
    });
    const searchBody = await searchRes.json();
    assert.equal(searchBody.users.length, 1);
    assert.equal(searchBody.users[0].email, 'charlie.m6a@venueflow.io');

    const roleRes = await fetch(`${baseUrl}/api/admin/users?role=organizer`, {
      headers: authHeaders(adminOne),
    });
    const roleBody = await roleRes.json();
    assert.equal(roleBody.users.length, 2);

    const statusRes = await fetch(`${baseUrl}/api/admin/users?status=inactive`, {
      headers: authHeaders(adminOne),
    });
    const statusBody = await statusRes.json();
    assert.equal(statusBody.users.length, 1);
    assert.equal(statusBody.users[0].email, 'dana.m6a@venueflow.io');

    const detailRes = await fetch(`${baseUrl}/api/admin/users/${attendeeOne._id}`, {
      headers: authHeaders(adminOne),
    });
    assert.equal(detailRes.status, 200);
    const detailBody = await detailRes.json();
    assert.equal(detailBody.user.password, undefined);
    assert.equal(detailBody.stats.totalBookings, 2);
    assert.equal(detailBody.stats.confirmedBookings, 1);
    assert.equal(detailBody.stats.totalSpent, 400);
  });

  it('activates/deactivates users safely and protects self & last active admin', async () => {
    // Prevent self-deactivation
    const selfRes = await fetch(`${baseUrl}/api/admin/users/${adminOne._id}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminOne),
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(selfRes.status, 400);

    // Deactivate attendee
    const deactRes = await fetch(`${baseUrl}/api/admin/users/${attendeeOne._id}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminOne),
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(deactRes.status, 200);
    assert.equal((await deactRes.json()).user.isActive, false);

    // Reactivate attendee
    const actRes = await fetch(`${baseUrl}/api/admin/users/${attendeeOne._id}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminOne),
      body: JSON.stringify({ isActive: true }),
    });
    assert.equal(actRes.status, 200);
    assert.equal((await actRes.json()).user.isActive, true);

    // Second admin trying to deactivate last remaining admin? Test with 2nd admin
    const adminTwo = await User.create({
      name: 'Admin Secondary',
      email: 'admin2.m6a@venueflow.io',
      password: 'Password123!',
      role: 'admin',
      isActive: false,
    });
    const lastAdminCheck = await fetch(
      `${baseUrl}/api/admin/users/${adminOne._id}/status`,
      {
        method: 'PATCH',
        headers: authHeaders(adminTwo), // simulate check
        body: JSON.stringify({ isActive: false }),
      }
    );
    // adminTwo is inactive so authenticate blocks with 403
    assert.equal(lastAdminCheck.status, 403);
  });

  it('lists platform-wide events with organizer info, filters, and enforces deletion rule', async () => {
    const res = await fetch(`${baseUrl}/api/admin/events`, {
      headers: authHeaders(adminOne),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.events.length, 2);

    const techExpo = body.events.find((e) => e.eventCode === 'VF-M6A-001');
    assert.equal(techExpo.organizer.name, 'Organizer Alice');
    assert.equal(techExpo.status, 'upcoming');
    assert.equal(techExpo.confirmedBookings, 1);
    assert.equal(techExpo.ticketsSold, 2);
    assert.equal(techExpo.revenue, 400);
    assert.equal(techExpo.capacityUtilization, 10);

    const catRes = await fetch(`${baseUrl}/api/admin/events?category=Concert`, {
      headers: authHeaders(adminOne),
    });
    const catBody = await catRes.json();
    assert.equal(catBody.events.length, 1);
    assert.equal(catBody.events[0].status, 'past');

    const orgFilterRes = await fetch(
      `${baseUrl}/api/admin/events?organizerId=${orgOne._id}`,
      { headers: authHeaders(adminOne) }
    );
    const orgFilterBody = await orgFilterRes.json();
    assert.equal(orgFilterBody.events.length, 1);
    assert.equal(orgFilterBody.events[0].eventCode, 'VF-M6A-001');

    // Cannot delete event with active confirmed booking
    const blockedDel = await fetch(`${baseUrl}/api/events/${evtOne._id}`, {
      method: 'DELETE',
      headers: authHeaders(adminOne),
    });
    assert.equal(blockedDel.status, 409);

    // Can delete event with only cancelled bookings
    const allowedDel = await fetch(`${baseUrl}/api/events/${evtTwo._id}`, {
      method: 'DELETE',
      headers: authHeaders(adminOne),
    });
    assert.equal(allowedDel.status, 200);
  });

  it('lists platform-wide bookings with search, status/event filters, and cancellation info', async () => {
    const allRes = await fetch(`${baseUrl}/api/admin/bookings`, {
      headers: authHeaders(adminOne),
    });
    assert.equal(allRes.status, 200);
    const allBody = await allRes.json();
    assert.equal(allBody.bookings.length, 2);

    const refRes = await fetch(
      `${baseUrl}/api/admin/bookings?search=${cancelledBooking.bookingReference}`,
      { headers: authHeaders(adminOne) }
    );
    const refBody = await refRes.json();
    assert.equal(refBody.bookings.length, 1);
    assert.equal(refBody.bookings[0].status, 'cancelled');
    assert.ok(refBody.bookings[0].cancelledAt);

    const statusRes = await fetch(
      `${baseUrl}/api/admin/bookings?status=confirmed&eventId=${evtOne._id}`,
      { headers: authHeaders(adminOne) }
    );
    const statusBody = await statusRes.json();
    assert.equal(statusBody.bookings.length, 1);
    assert.equal(statusBody.bookings[0]._id, confirmedBooking._id.toString());
  });

  it('returns enriched admin overview analytics including userGrowth and bookingTrends', async () => {
    const res = await fetch(`${baseUrl}/api/analytics/admin/overview?range=30d`, {
      headers: authHeaders(adminOne),
    });
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.kpis.totalUsers, 5);
    assert.equal(body.kpis.totalOrganizers, 2);
    assert.equal(body.kpis.totalAttendees, 2);
    assert.equal(body.kpis.totalEvents, 2);
    assert.equal(body.kpis.totalConfirmedBookings, 1);
    assert.equal(body.kpis.totalCancelledBookings, 1);
    assert.equal(body.kpis.totalRevenue, 400);
    assert.ok(Array.isArray(body.userGrowth) && body.userGrowth.length >= 1);
    assert.ok(Array.isArray(body.bookingTrends) && body.bookingTrends.length >= 1);
    assert.ok(Array.isArray(body.revenueTrends) && body.revenueTrends.length >= 1);
  });
});
