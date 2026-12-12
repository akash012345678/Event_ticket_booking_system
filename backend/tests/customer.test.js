import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const testUri = process.env.MONGODB_TEST_URI;
const devUri = process.env.MONGODB_URI;

if (!testUri) {
  throw new Error('MONGODB_TEST_URI is required for customer integration tests.');
}
if (devUri && testUri === devUri) {
  throw new Error('Refusing to run tests: MONGODB_TEST_URI must differ from MONGODB_URI.');
}

process.env.NODE_ENV = 'test';
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_super_secret_jwt_key_for_m6b_customer_testing';
}
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Event } = await import('../src/models/Event.js');
const { default: Booking } = await import('../src/models/Booking.js');
const { signAuthToken } = await import('../src/utils/token.js');

let server;
let baseUrl;

let organizer;
let customerOne;
let customerTwo;
let customerEmpty;
let upcomingEvent;
let pastEvent;
let upcomingBooking;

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

  [organizer, customerOne, customerTwo, customerEmpty] = await User.create([
    {
      name: 'Org Host',
      email: 'org.m6b@venueflow.io',
      password: 'Password123!',
      role: 'organizer',
    },
    {
      name: 'Customer One',
      email: 'cust1.m6b@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
      organization: 'Acme Co',
    },
    {
      name: 'Customer Two',
      email: 'cust2.m6b@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
    },
    {
      name: 'Customer Empty',
      email: 'empty.m6b@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
    },
  ]);

  upcomingEvent = await Event.create({
    eventCode: 'VF-M6B-UP1',
    name: 'Future Design Fest',
    description: 'An upcoming design conference for creative builders.',
    venue: 'Studio Arena',
    category: 'Conference',
    date: futureDays(14),
    ticketPrice: 120,
    totalSeats: 20,
    availableSeats: 18,
    createdBy: organizer._id,
  });

  pastEvent = await Event.create({
    eventCode: 'VF-M6B-PAST1',
    name: 'Past Indie Night',
    description: 'A completed music showcase event.',
    venue: 'Blue Note Club',
    category: 'Concert',
    date: pastDays(7),
    ticketPrice: 80,
    totalSeats: 15,
    availableSeats: 14,
    createdBy: organizer._id,
  });

  // Customer One: 1 upcoming confirmed (2x120=240), 1 completed confirmed (1x80=80), 1 cancelled (3x120=360)
  upcomingBooking = await Booking.create({
    bookingReference: 'VF-M6B-UPBK',
    event: upcomingEvent._id,
    attendee: customerOne._id,
    quantity: 2,
    totalAmount: 240,
    status: 'confirmed',
  });

  await Booking.create({
    bookingReference: 'VF-M6B-CMPBK',
    event: pastEvent._id,
    attendee: customerOne._id,
    quantity: 1,
    totalAmount: 80,
    status: 'confirmed',
  });

  await Booking.create({
    bookingReference: 'VF-M6B-CANCBK',
    event: upcomingEvent._id,
    attendee: customerOne._id,
    quantity: 3,
    totalAmount: 360,
    status: 'cancelled',
    cancelledAt: pastDays(1),
  });

  // Customer Two booking (must NEVER leak into Customer One's summary)
  await Booking.create({
    bookingReference: 'VF-M6B-OTHER',
    event: upcomingEvent._id,
    attendee: customerTwo._id,
    quantity: 4,
    totalAmount: 480,
    status: 'confirmed',
  });
});

describe('M6B: Customer Dashboard APIs & Security (Real MongoDB Atlas)', () => {
  it('computes accurate upcoming, completed, cancelled, tickets, and spending scoped to JWT user', async () => {
    const res = await fetch(
      `${baseUrl}/api/bookings/summary?attendeeId=${customerTwo._id}`,
      { headers: authHeaders(customerOne) }
    );
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.summary.totalBookings, 3);
    assert.equal(body.summary.totalTicketsPurchased, 3); // 2 + 1 (excludes 3 cancelled)
    assert.equal(body.summary.upcomingConfirmedBookings, 1);
    assert.equal(body.summary.completedBookings, 1);
    assert.equal(body.summary.cancelledBookings, 1);
    assert.equal(body.summary.totalSpending, 320); // 240 + 80 (excludes 360 cancelled)
    assert.equal(body.upcomingEvents.length, 1);
    assert.equal(body.upcomingEvents[0].bookingReference, 'VF-M6B-UPBK');
  });

  it('returns zeroed summary for an attendee with no bookings', async () => {
    const res = await fetch(`${baseUrl}/api/bookings/summary`, {
      headers: authHeaders(customerEmpty),
    });
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.summary.totalBookings, 0);
    assert.equal(body.summary.totalTicketsPurchased, 0);
    assert.equal(body.summary.totalSpending, 0);
    assert.deepEqual(body.upcomingEvents, []);
  });

  it('enforces booking ownership and restores seats on cancellation', async () => {
    const unauth = await fetch(`${baseUrl}/api/bookings/${upcomingBooking._id}`);
    assert.equal(unauth.status, 401);

    const otherRes = await fetch(
      `${baseUrl}/api/bookings/${upcomingBooking._id}`,
      { headers: authHeaders(customerTwo) }
    );
    assert.equal(otherRes.status, 403);

    const ownerRes = await fetch(
      `${baseUrl}/api/bookings/${upcomingBooking._id}`,
      { headers: authHeaders(customerOne) }
    );
    assert.equal(ownerRes.status, 200);

    const cancelRes = await fetch(
      `${baseUrl}/api/bookings/${upcomingBooking._id}/cancel`,
      { method: 'POST', headers: authHeaders(customerOne) }
    );
    assert.equal(cancelRes.status, 200);
    assert.equal((await Event.findById(upcomingEvent._id)).availableSeats, 20);

    const afterSummary = await (
      await fetch(`${baseUrl}/api/bookings/summary`, {
        headers: authHeaders(customerOne),
      })
    ).json();
    assert.equal(afterSummary.summary.upcomingConfirmedBookings, 0);
    assert.equal(afterSummary.summary.cancelledBookings, 2);
    assert.equal(afterSummary.summary.totalSpending, 80);
  });

  it('updates permitted profile fields without allowing role escalation or leaking password', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'PATCH',
      headers: authHeaders(customerOne),
      body: JSON.stringify({ name: 'A' }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'PATCH',
      headers: authHeaders(customerOne),
      body: JSON.stringify({
        name: 'Customer Updated',
        organization: 'New Org',
        role: 'admin', // must be ignored
        isActive: false, // must be ignored
      }),
    });
    assert.equal(okRes.status, 200);
    const body = await okRes.json();
    assert.equal(body.user.name, 'Customer Updated');
    assert.equal(body.user.organization, 'New Org');
    assert.equal(body.user.role, 'attendee');
    assert.equal(body.user.isActive, true);
    assert.equal(body.user.password, undefined);
  });

  it('validates and updates password securely', async () => {
    const wrongCur = await fetch(`${baseUrl}/api/auth/password`, {
      method: 'PATCH',
      headers: authHeaders(customerOne),
      body: JSON.stringify({
        currentPassword: 'WrongPassword!',
        newPassword: 'BrandNewPassword1!',
      }),
    });
    assert.equal(wrongCur.status, 401);

    const shortNew = await fetch(`${baseUrl}/api/auth/password`, {
      method: 'PATCH',
      headers: authHeaders(customerOne),
      body: JSON.stringify({
        currentPassword: 'Password123!',
        newPassword: 'short',
      }),
    });
    assert.equal(shortNew.status, 400);

    const sameNew = await fetch(`${baseUrl}/api/auth/password`, {
      method: 'PATCH',
      headers: authHeaders(customerOne),
      body: JSON.stringify({
        currentPassword: 'Password123!',
        newPassword: 'Password123!',
      }),
    });
    assert.equal(sameNew.status, 400);

    const okPw = await fetch(`${baseUrl}/api/auth/password`, {
      method: 'PATCH',
      headers: authHeaders(customerOne),
      body: JSON.stringify({
        currentPassword: 'Password123!',
        newPassword: 'BrandNewPassword1!',
      }),
    });
    assert.equal(okPw.status, 200);

    // Confirm old password fails login, new password succeeds
    const oldLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: customerOne.email,
        password: 'Password123!',
      }),
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: customerOne.email,
        password: 'BrandNewPassword1!',
      }),
    });
    assert.equal(newLogin.status, 200);
  });
});
