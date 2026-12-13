import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load backend/.env before importing env.js / app.js
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const testUri = process.env.MONGODB_TEST_URI;
const devUri = process.env.MONGODB_URI;

if (!testUri) {
  throw new Error('MONGODB_TEST_URI is required to run real booking integration tests.');
}
if (devUri && testUri === devUri) {
  throw new Error('Refusing to run tests: MONGODB_TEST_URI must differ from MONGODB_URI.');
}

process.env.NODE_ENV = 'test';
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_super_secret_jwt_key_for_milestone_4_testing';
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
let organizerUser;
let attendeeOne;
let attendeeTwo;

const authHeaders = (user) => ({
  Authorization: `Bearer ${signAuthToken(user)}`,
  'Content-Type': 'application/json',
});

const createEventDoc = async (overrides = {}) => {
  const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const code = `VF-BK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  return Event.create({
    eventCode: code,
    name: 'Booking Test Concert',
    description: 'An exciting test concert for verifying transactional bookings.',
    venue: 'Grand Hall, Test City',
    category: 'Concert',
    date: futureDate,
    ticketPrice: 150,
    totalSeats: 10,
    availableSeats: 10,
    createdBy: organizerUser._id,
    ...overrides,
  });
};

before(async () => {
  await mongoose.connect(testUri, { serverSelectionTimeoutMS: 8000 });
  const dbName = mongoose.connection.name;
  assert.equal(
    dbName,
    'venueflow_test',
    `Expected venueflow_test database, connected to "${dbName}"`
  );

  // Ensure indexes (including unique bookingReference) are synced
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

  [adminUser, organizerUser, attendeeOne, attendeeTwo] = await User.create([
    {
      name: 'Admin Tester',
      email: 'admin.bk@venueflow.io',
      password: 'Password123!',
      role: 'admin',
    },
    {
      name: 'Organizer Tester',
      email: 'organizer.bk@venueflow.io',
      password: 'Password123!',
      role: 'organizer',
      organization: 'Test Events Ltd',
    },
    {
      name: 'Attendee One',
      email: 'attendee1.bk@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
    },
    {
      name: 'Attendee Two',
      email: 'attendee2.bk@venueflow.io',
      password: 'Password123!',
      role: 'attendee',
    },
  ]);
});

describe('Milestone 4: Transactional Booking Engine (Real MongoDB Atlas)', () => {
  it('creates a confirmed booking, calculates total server-side, and decrements seats', async () => {
    const event = await createEventDoc({ ticketPrice: 125.5, totalSeats: 20, availableSeats: 20 });

    const res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
      body: JSON.stringify({
        eventId: event._id.toString(),
        quantity: 3,
        totalAmount: 0.01, // spoofed client price — must be ignored
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.booking.status, 'confirmed');
    assert.equal(body.booking.quantity, 3);
    assert.equal(body.booking.totalAmount, 376.5);
    assert.match(body.booking.bookingReference, /^VF-\d{8}-[0-9A-F]{8}$/);
    assert.equal(body.availableSeats, 17);

    const freshEvent = await Event.findById(event._id);
    assert.equal(freshEvent.availableSeats, 17);
  });

  it('rejects unauthenticated users and non-attendees from booking', async () => {
    const event = await createEventDoc();

    const unauthRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 1 }),
    });
    assert.equal(unauthRes.status, 401);

    const orgRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(organizerUser),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 1 }),
    });
    assert.equal(orgRes.status, 403);

    const adminRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(adminUser),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 1 }),
    });
    assert.equal(adminRes.status, 403);
  });

  it('rejects bookings for past events', async () => {
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const event = await createEventDoc({ date: pastDate });

    const res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 1 }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /past event/i);
  });

  it('rejects invalid quantities and non-existent events', async () => {
    const event = await createEventDoc();

    for (const invalidQty of [0, -2, 1.5, 'abc', null, '']) {
      const res = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: authHeaders(attendeeOne),
        body: JSON.stringify({
          eventId: event._id.toString(),
          quantity: invalidQty,
        }),
      });
      assert.equal(res.status, 400, `Expected 400 for quantity=${String(invalidQty)}`);
    }

    const fakeId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
      body: JSON.stringify({ eventId: fakeId, quantity: 1 }),
    });
    assert.equal(notFoundRes.status, 404);
  });

  it('rejects bookings when seats are insufficient without modifying event', async () => {
    const event = await createEventDoc({ totalSeats: 4, availableSeats: 4 });

    const res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 5 }),
    });

    assert.equal(res.status, 409);
    const freshEvent = await Event.findById(event._id);
    assert.equal(freshEvent.availableSeats, 4);
    assert.equal(await Booking.countDocuments({ event: event._id }), 0);
  });

  it('prevents overselling under concurrent booking requests', async () => {
    const event = await createEventDoc({ totalSeats: 5, availableSeats: 5 });

    const requests = Array.from({ length: 10 }, () =>
      fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: authHeaders(attendeeOne),
        body: JSON.stringify({ eventId: event._id.toString(), quantity: 2 }),
      }).then(async (res) => ({ status: res.status, body: await res.json() }))
    );

    const results = await Promise.all(requests);
    const succeeded = results.filter((r) => r.status === 201);
    const conflicts = results.filter((r) => r.status === 409);

    assert.equal(succeeded.length, 2, `Expected 2 succeeded, got ${succeeded.length}`);
    assert.equal(conflicts.length, 8, `Expected 8 conflicts, got ${conflicts.length}`);

    const freshEvent = await Event.findById(event._id);
    assert.equal(freshEvent.availableSeats, 1);
    assert.equal(await Booking.countDocuments({ event: event._id, status: 'confirmed' }), 2);

    const refs = new Set(succeeded.map((r) => r.body.booking.bookingReference));
    assert.equal(refs.size, 2);
  });

  it('rolls back seat decrement when booking creation fails inside transaction', async () => {
    const event = await createEventDoc({ totalSeats: 10, availableSeats: 10 });
    const session = await mongoose.startSession();
    let rolledBack = false;

    try {
      await session.withTransaction(async () => {
        const decremented = await Event.findOneAndUpdate(
          { _id: event._id, availableSeats: { $gte: 4 } },
          { $inc: { availableSeats: -4 } },
          { new: true, session }
        );
        assert.equal(decremented.availableSeats, 6);

        await Booking.create(
          [
            {
              bookingReference: 'VF-ROLLBACK-0001',
              event: event._id,
              attendee: attendeeOne._id,
              quantity: 4,
              totalAmount: 600,
              status: 'confirmed',
            },
          ],
          { session }
        );

        throw new Error('SIMULATED_FAILURE_AFTER_DECREMENT');
      });
    } catch (err) {
      if (err.message === 'SIMULATED_FAILURE_AFTER_DECREMENT') {
        rolledBack = true;
      } else {
        throw err;
      }
    } finally {
      await session.endSession();
    }

    assert.equal(rolledBack, true);
    const freshEvent = await Event.findById(event._id);
    assert.equal(freshEvent.availableSeats, 10);
    assert.equal(await Booking.countDocuments({ bookingReference: 'VF-ROLLBACK-0001' }), 0);
  });

  it('returns only the authenticated attendee booking history and enforces authorization', async () => {
    const event = await createEventDoc({ totalSeats: 10, availableSeats: 10 });

    const b1Res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 2 }),
    });
    const b1 = (await b1Res.json()).booking;

    await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeTwo),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 1 }),
    });

    const myRes = await fetch(`${baseUrl}/api/bookings/my`, {
      headers: authHeaders(attendeeOne),
    });
    assert.equal(myRes.status, 200);
    const myBody = await myRes.json();
    assert.equal(myBody.bookings.length, 1);
    assert.equal(myBody.bookings[0]._id, b1._id);

    // Owner can view
    const ownerRes = await fetch(`${baseUrl}/api/bookings/${b1._id}`, {
      headers: authHeaders(attendeeOne),
    });
    assert.equal(ownerRes.status, 200);

    // Admin can view
    const adminRes = await fetch(`${baseUrl}/api/bookings/${b1._id}`, {
      headers: authHeaders(adminUser),
    });
    assert.equal(adminRes.status, 200);

    // Other attendee and organizer cannot view
    const otherRes = await fetch(`${baseUrl}/api/bookings/${b1._id}`, {
      headers: authHeaders(attendeeTwo),
    });
    assert.equal(otherRes.status, 403);

    const orgRes = await fetch(`${baseUrl}/api/bookings/${b1._id}`, {
      headers: authHeaders(organizerUser),
    });
    assert.equal(orgRes.status, 403);
  });

  it('cancels a booking, restores seats exactly once, and blocks repeated/concurrent cancellations', async () => {
    const event = await createEventDoc({ totalSeats: 10, availableSeats: 10 });

    const createRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 4 }),
    });
    const booking = (await createRes.json()).booking;
    assert.equal((await Event.findById(event._id)).availableSeats, 6);

    // Unauthorized user cannot cancel
    const forbiddenCancel = await fetch(`${baseUrl}/api/bookings/${booking._id}/cancel`, {
      method: 'POST',
      headers: authHeaders(attendeeTwo),
    });
    assert.equal(forbiddenCancel.status, 403);

    // Concurrent cancellations — only ONE must succeed
    const cancelAttempts = await Promise.all(
      Array.from({ length: 6 }, () =>
        fetch(`${baseUrl}/api/bookings/${booking._id}/cancel`, {
          method: 'POST',
          headers: authHeaders(attendeeOne),
        }).then(async (res) => ({ status: res.status, body: await res.json() }))
      )
    );

    const cancelledOk = cancelAttempts.filter((r) => r.status === 200);
    const cancelledConflict = cancelAttempts.filter((r) => r.status === 409);

    assert.equal(cancelledOk.length, 1);
    assert.equal(cancelledConflict.length, 5);
    assert.equal(cancelledOk[0].body.booking.status, 'cancelled');

    // Seats restored EXACTLY ONCE back to 10
    assert.equal((await Event.findById(event._id)).availableSeats, 10);

    // Repeated cancellation after already cancelled
    const repeatRes = await fetch(`${baseUrl}/api/bookings/${booking._id}/cancel`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
    });
    assert.equal(repeatRes.status, 409);
    assert.equal((await Event.findById(event._id)).availableSeats, 10);
  });

  it('rejects cancelling a booking after the event has already started without restoring seats', async () => {
    const pastEvent = await createEventDoc({
      date: new Date(Date.now() - 60 * 60 * 1000),
      totalSeats: 10,
      availableSeats: 7,
    });

    const booking = await Booking.create({
      bookingReference: 'VF-PAST-CANCEL1',
      event: pastEvent._id,
      attendee: attendeeOne._id,
      quantity: 3,
      totalAmount: 450,
      status: 'confirmed',
    });

    const cancelRes = await fetch(`${baseUrl}/api/bookings/${booking._id}/cancel`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
    });

    assert.equal(cancelRes.status, 400);
    const body = await cancelRes.json();
    assert.match(body.message, /already started/i);

    const unchangedBooking = await Booking.findById(booking._id);
    assert.equal(unchangedBooking.status, 'confirmed');
    assert.equal(unchangedBooking.cancelledAt, null);

    const unchangedEvent = await Event.findById(pastEvent._id);
    assert.equal(unchangedEvent.availableSeats, 7);
  });

  it('prevents deleting an event with active bookings and allows deletion once cancelled', async () => {
    const event = await createEventDoc({ totalSeats: 10, availableSeats: 10 });

    const createRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
      body: JSON.stringify({ eventId: event._id.toString(), quantity: 2 }),
    });
    const booking = (await createRes.json()).booking;

    const blockedDelete = await fetch(`${baseUrl}/api/events/${event._id}`, {
      method: 'DELETE',
      headers: authHeaders(organizerUser),
    });
    assert.equal(blockedDelete.status, 409);
    const blockedBody = await blockedDelete.json();
    assert.match(blockedBody.message, /active bookings/i);

    // Cancel the booking
    const cancelRes = await fetch(`${baseUrl}/api/bookings/${booking._id}/cancel`, {
      method: 'POST',
      headers: authHeaders(attendeeOne),
    });
    assert.equal(cancelRes.status, 200);

    // Now deletion succeeds
    const okDelete = await fetch(`${baseUrl}/api/events/${event._id}`, {
      method: 'DELETE',
      headers: authHeaders(organizerUser),
    });
    assert.equal(okDelete.status, 200);
    assert.equal(await Event.findById(event._id), null);
  });
});
