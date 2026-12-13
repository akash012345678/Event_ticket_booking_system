import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.JWT_SECRET = 'test_super_secret_jwt_key_for_milestone_3_testing';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { default: Booking } = await import('../src/models/Booking.js');
const { default: User } = await import('../src/models/User.js');
const { default: Event, EVENT_CATEGORIES } = await import(
  '../src/models/Event.js'
);
const { signAuthToken } = await import('../src/utils/token.js');
const {
  validateCreateEventInput,
  validateUpdateEventInput,
} = await import('../src/utils/eventValidators.js');

const ADMIN_ID = new mongoose.Types.ObjectId('675000000000000000000001');
const ORG1_ID = new mongoose.Types.ObjectId('675000000000000000000002');
const ORG2_ID = new mongoose.Types.ObjectId('675000000000000000000003');
const ATTENDEE_ID = new mongoose.Types.ObjectId('675000000000000000000004');

const USERS = new Map([
  [
    ADMIN_ID.toString(),
    {
      _id: ADMIN_ID,
      name: 'Admin User',
      email: 'admin@venueflow.io',
      role: 'admin',
      isActive: true,
    },
  ],
  [
    ORG1_ID.toString(),
    {
      _id: ORG1_ID,
      name: 'Organizer One',
      email: 'org1@venueflow.io',
      role: 'organizer',
      organization: 'Org One Live',
      isActive: true,
    },
  ],
  [
    ORG2_ID.toString(),
    {
      _id: ORG2_ID,
      name: 'Organizer Two',
      email: 'org2@venueflow.io',
      role: 'organizer',
      organization: 'Org Two Events',
      isActive: true,
    },
  ],
  [
    ATTENDEE_ID.toString(),
    {
      _id: ATTENDEE_ID,
      name: 'Attendee User',
      email: 'attendee@venueflow.io',
      role: 'attendee',
      isActive: true,
    },
  ],
]);

let server;
let baseUrl;
const eventsStore = new Map();

const originalUserFindById = User.findById;
const originalEventFind = Event.find;
const originalEventFindOne = Event.findOne;
const originalEventFindById = Event.findById;
const originalEventCreate = Event.create;
const originalEventCount = Event.countDocuments;
const originalEventDelete = Event.findByIdAndDelete;
const originalBookingExists = Booking.exists;

const matchesFilter = (doc, filter = {}) => {
  if (filter.$or) {
    const anyMatch = filter.$or.some((clause) => matchesFilter(doc, clause));
    if (!anyMatch) return false;
  }

  for (const [key, val] of Object.entries(filter)) {
    if (key === '$or') continue;
    if (key === 'date' && typeof val === 'object' && val !== null) {
      const docTime = new Date(doc.date).getTime();
      if (val.$gte && docTime < new Date(val.$gte).getTime()) return false;
      if (val.$lte && docTime > new Date(val.$lte).getTime()) return false;
      continue;
    }
    if (key === 'ticketPrice' && typeof val === 'object' && val !== null) {
      const price = Number(doc.ticketPrice);
      if (val.$gte !== undefined && price < val.$gte) return false;
      if (val.$lte !== undefined && price > val.$lte) return false;
      continue;
    }
    if (key === 'createdBy') {
      if (String(doc.createdBy) !== String(val)) return false;
      continue;
    }
    if (val instanceof RegExp) {
      if (!val.test(String(doc[key] || ''))) return false;
      continue;
    }
    if (String(doc[key]) !== String(val)) return false;
  }

  return true;
};

const wrapEventRecord = (raw) => {
  const record = {
    ...raw,
    async save() {
      this.updatedAt = new Date();
      eventsStore.set(this._id.toString(), { ...this, save: undefined });
      return this;
    },
    populate() {
      const owner = USERS.get(String(this.createdBy));
      const populated = {
        ...this,
        createdBy: owner
          ? {
              _id: owner._id,
              name: owner.name,
              email: owner.email,
              organization: owner.organization || '',
              role: owner.role,
            }
          : this.createdBy,
      };
      delete populated.save;
      delete populated.populate;
      return Promise.resolve(populated);
    },
  };
  return record;
};

before(async () => {
  User.findById = (id) => Promise.resolve(USERS.get(String(id)) || null);

  Event.findOne = (query) => {
    for (const raw of eventsStore.values()) {
      if (matchesFilter(raw, query)) {
        return Promise.resolve(wrapEventRecord(raw));
      }
    }
    return Promise.resolve(null);
  };

  Event.findById = (id) => {
    const raw = eventsStore.get(String(id));
    if (!raw) {
      return {
        populate: () => Promise.resolve(null),
        then: (res, rej) => Promise.resolve(null).then(res, rej),
      };
    }
    const wrapped = wrapEventRecord(raw);
    return {
      populate: () => wrapped.populate(),
      then: (res, rej) => Promise.resolve(wrapped).then(res, rej),
    };
  };

  Event.create = async (data) => {
    for (const existing of eventsStore.values()) {
      if (existing.eventCode === data.eventCode) {
        const err = new Error('Duplicate eventCode');
        err.code = 11000;
        err.keyValue = { eventCode: data.eventCode };
        throw err;
      }
    }
    const now = new Date();
    const _id = new mongoose.Types.ObjectId();
    const raw = {
      _id,
      eventCode: data.eventCode.toUpperCase(),
      name: data.name,
      description: data.description,
      venue: data.venue,
      category: data.category,
      date: new Date(data.date),
      ticketPrice: data.ticketPrice,
      totalSeats: data.totalSeats,
      availableSeats: data.availableSeats,
      imageUrl: data.imageUrl || '',
      createdBy: data.createdBy,
      createdAt: now,
      updatedAt: now,
    };
    eventsStore.set(_id.toString(), raw);
    return wrapEventRecord(raw);
  };

  Event.find = (filter = {}) => {
    let items = Array.from(eventsStore.values()).filter((doc) =>
      matchesFilter(doc, filter)
    );
    let skipCount = 0;
    let limitCount = items.length;

    const queryObj = {
      sort() {
        items = items.sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        return queryObj;
      },
      skip(n) {
        skipCount = n;
        return queryObj;
      },
      limit(n) {
        limitCount = n;
        return queryObj;
      },
      populate() {
        const sliced = items.slice(skipCount, skipCount + limitCount).map((d) => {
          const owner = USERS.get(String(d.createdBy));
          return {
            ...d,
            createdBy: owner
              ? {
                  _id: owner._id,
                  name: owner.name,
                  email: owner.email,
                  organization: owner.organization || '',
                  role: owner.role,
                }
              : d.createdBy,
          };
        });
        return Promise.resolve(sliced);
      },
    };
    return queryObj;
  };

  Event.countDocuments = (filter = {}) => {
    const count = Array.from(eventsStore.values()).filter((doc) =>
      matchesFilter(doc, filter)
    ).length;
    return Promise.resolve(count);
  };

  Event.findByIdAndDelete = (id) => {
    const existed = eventsStore.delete(String(id));
    return Promise.resolve(existed ? { _id: id } : null);
  };

  Booking.exists = async () => null;

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  User.findById = originalUserFindById;
  Event.find = originalEventFind;
  Event.findOne = originalEventFindOne;
  Event.findById = originalEventFindById;
  Event.create = originalEventCreate;
  Event.countDocuments = originalEventCount;
  Event.findByIdAndDelete = originalEventDelete;
  Booking.exists = originalBookingExists;
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  eventsStore.clear();
});

const authHeader = (user) => ({
  Authorization: `Bearer ${signAuthToken(user)}`,
  'Content-Type': 'application/json',
});

const sampleEventPayload = (overrides = {}) => ({
  eventCode: 'VF-CONF-2027',
  name: 'CloudScale Summit 2027',
  description: 'A flagship cloud engineering conference for builders and architects.',
  venue: 'Moscone West, San Francisco',
  category: 'Conference',
  date: '2027-01-18T09:00:00.000Z',
  ticketPrice: 199,
  totalSeats: 500,
  availableSeats: 500,
  imageUrl: 'https://example.com/banner.jpg',
  ...overrides,
});

describe('Event schema & validators', () => {
  it('defines expected Event schema constraints', () => {
    assert.deepEqual(EVENT_CATEGORIES, [
      'Concert',
      'Conference',
      'Sports',
      'Theatre',
      'Workshop',
      'Other',
    ]);
    assert.equal(Event.schema.path('eventCode').options.unique, true);
    assert.equal(Event.schema.path('eventCode').options.uppercase, true);
    assert.equal(Event.schema.path('eventCode').options.trim, true);
    assert.equal(Event.schema.path('ticketPrice').options.min[0], 0);
    assert.equal(Event.schema.path('totalSeats').options.min[0], 1);
    assert.equal(Event.schema.path('availableSeats').options.min[0], 0);
    assert.equal(Event.schema.path('createdBy').options.ref, 'User');
  });

  it('validates create and update payloads and rejects invalid data', () => {
    const valid = validateCreateEventInput(
      sampleEventPayload({ eventCode: '  vf-live-01  ', createdBy: 'spoof' })
    );
    assert.equal(valid.eventCode, 'VF-LIVE-01');
    assert.equal('createdBy' in valid, false);

    assert.throws(
      () =>
        validateCreateEventInput(
          sampleEventPayload({ availableSeats: 600, totalSeats: 500 })
        ),
      (err) => err.statusCode === 400
    );

    assert.throws(
      () => validateCreateEventInput(sampleEventPayload({ ticketPrice: -10 })),
      (err) => err.statusCode === 400
    );

    assert.throws(
      () => validateCreateEventInput(sampleEventPayload({ category: 'Music' })),
      (err) => err.statusCode === 400
    );

    const update = validateUpdateEventInput(
      { name: 'Updated Name', createdBy: 'spoof' },
      { totalSeats: 500, availableSeats: 400 }
    );
    assert.equal(update.name, 'Updated Name');
    assert.equal('createdBy' in update, false);
  });
});

describe('Event HTTP APIs & RBAC', () => {
  it('allows organizers to create events and blocks attendees/unauthenticated', async () => {
    const unauth = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sampleEventPayload()),
    });
    assert.equal(unauth.status, 401);

    const attendeeRes = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(USERS.get(ATTENDEE_ID.toString())),
      body: JSON.stringify(sampleEventPayload()),
    });
    assert.equal(attendeeRes.status, 403);

    const orgRes = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(USERS.get(ORG1_ID.toString())),
      body: JSON.stringify(sampleEventPayload({ createdBy: ORG2_ID.toString() })),
    });
    assert.equal(orgRes.status, 201);
    const data = await orgRes.json();
    assert.equal(data.event.eventCode, 'VF-CONF-2027');
    assert.equal(String(data.event.createdBy), ORG1_ID.toString());
  });

  it('rejects duplicate eventCode with 409 Conflict', async () => {
    const org1 = USERS.get(ORG1_ID.toString());
    const first = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org1),
      body: JSON.stringify(sampleEventPayload()),
    });
    assert.equal(first.status, 201);

    const second = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org1),
      body: JSON.stringify(sampleEventPayload({ name: 'Another Event' })),
    });
    assert.equal(second.status, 409);
  });

  it('supports search, category filter, date filter, mine filter, and pagination', async () => {
    const org1 = USERS.get(ORG1_ID.toString());
    const org2 = USERS.get(ORG2_ID.toString());

    await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org1),
      body: JSON.stringify(
        sampleEventPayload({
          eventCode: 'EVT-001',
          name: 'Neon Pulse Concert',
          venue: 'Brooklyn Steel',
          category: 'Concert',
          date: '2027-02-10T20:00:00.000Z',
        })
      ),
    });
    await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org1),
      body: JSON.stringify(
        sampleEventPayload({
          eventCode: 'EVT-002',
          name: 'React Workshop',
          venue: 'San Francisco Hub',
          category: 'Workshop',
          date: '2027-03-05T10:00:00.000Z',
        })
      ),
    });
    await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org2),
      body: JSON.stringify(
        sampleEventPayload({
          eventCode: 'EVT-003',
          name: 'City Championship Match',
          venue: 'Apex Stadium',
          category: 'Sports',
          date: '2027-02-10T18:00:00.000Z',
        })
      ),
    });

    const page1 = await fetch(`${baseUrl}/api/events?page=1&limit=2`);
    assert.equal(page1.status, 200);
    const page1Data = await page1.json();
    assert.equal(page1Data.events.length, 2);
    assert.equal(page1Data.pagination.total, 3);
    assert.equal(page1Data.pagination.totalPages, 2);
    assert.equal(page1Data.pagination.hasNextPage, true);

    const searchVenue = await fetch(`${baseUrl}/api/events?search=Brooklyn`);
    const searchData = await searchVenue.json();
    assert.equal(searchData.events.length, 1);
    assert.equal(searchData.events[0].eventCode, 'EVT-001');

    const catRes = await fetch(`${baseUrl}/api/events?category=Sports`);
    const catData = await catRes.json();
    assert.equal(catData.events.length, 1);
    assert.equal(catData.events[0].eventCode, 'EVT-003');

    const dateRes = await fetch(`${baseUrl}/api/events?date=2027-02-10`);
    const dateData = await dateRes.json();
    assert.equal(dateData.events.length, 2);

    const mineUnauth = await fetch(`${baseUrl}/api/events?mine=true`);
    assert.equal(mineUnauth.status, 401);

    const mineOrg1 = await fetch(`${baseUrl}/api/events?mine=true`, {
      headers: authHeader(org1),
    });
    const mineData = await mineOrg1.json();
    assert.equal(mineData.events.length, 2);
  });

  it('enforces ownership restrictions for organizers and full access for admins', async () => {
    const org1 = USERS.get(ORG1_ID.toString());
    const org2 = USERS.get(ORG2_ID.toString());
    const admin = USERS.get(ADMIN_ID.toString());
    const attendee = USERS.get(ATTENDEE_ID.toString());

    const createdRes = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org1),
      body: JSON.stringify(sampleEventPayload()),
    });
    const { event } = await createdRes.json();
    const id = event._id;

    // Invalid ID & missing ID
    const badId = await fetch(`${baseUrl}/api/events/not-a-valid-id`);
    assert.equal(badId.status, 400);

    const missingId = await fetch(
      `${baseUrl}/api/events/${new mongoose.Types.ObjectId().toString()}`
    );
    assert.equal(missingId.status, 404);

    // Public read works
    const getRes = await fetch(`${baseUrl}/api/events/${id}`);
    assert.equal(getRes.status, 200);

    // Org2 cannot update Org1's event
    const org2Update = await fetch(`${baseUrl}/api/events/${id}`, {
      method: 'PUT',
      headers: authHeader(org2),
      body: JSON.stringify({ name: 'Hijacked Name' }),
    });
    assert.equal(org2Update.status, 403);

    // Attendee cannot update
    const attUpdate = await fetch(`${baseUrl}/api/events/${id}`, {
      method: 'PUT',
      headers: authHeader(attendee),
      body: JSON.stringify({ name: 'Attendee Edit' }),
    });
    assert.equal(attUpdate.status, 403);

    // Org1 can update own event (and cannot spoof createdBy)
    const org1Update = await fetch(`${baseUrl}/api/events/${id}`, {
      method: 'PUT',
      headers: authHeader(org1),
      body: JSON.stringify({
        name: 'CloudScale Summit Updated',
        createdBy: ORG2_ID.toString(),
      }),
    });
    assert.equal(org1Update.status, 200);
    const updatedData = await org1Update.json();
    assert.equal(updatedData.event.name, 'CloudScale Summit Updated');
    assert.equal(String(updatedData.event.createdBy), ORG1_ID.toString());

    // Admin can update any event
    const adminUpdate = await fetch(`${baseUrl}/api/events/${id}`, {
      method: 'PUT',
      headers: authHeader(admin),
      body: JSON.stringify({ ticketPrice: 249 }),
    });
    assert.equal(adminUpdate.status, 200);

    // Org2 cannot delete Org1's event
    const org2Del = await fetch(`${baseUrl}/api/events/${id}`, {
      method: 'DELETE',
      headers: authHeader(org2),
    });
    assert.equal(org2Del.status, 403);

    // Admin can delete any event
    const adminDel = await fetch(`${baseUrl}/api/events/${id}`, {
      method: 'DELETE',
      headers: authHeader(admin),
    });
    assert.equal(adminDel.status, 200);

    const afterDel = await fetch(`${baseUrl}/api/events/${id}`);
    assert.equal(afterDel.status, 404);
  });

  it('supports minPrice and maxPrice filtering and rejects invalid price ranges', async () => {
    const org = USERS.get(ORG1_ID.toString());

    await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org),
      body: JSON.stringify(
        sampleEventPayload({ eventCode: 'VF-PRICE-FREE', name: 'Free Meetup', ticketPrice: 0 })
      ),
    });
    await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org),
      body: JSON.stringify(
        sampleEventPayload({ eventCode: 'VF-PRICE-MID', name: 'Mid Concert', ticketPrice: 100 })
      ),
    });
    await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: authHeader(org),
      body: JSON.stringify(
        sampleEventPayload({ eventCode: 'VF-PRICE-HIGH', name: 'VIP Gala', ticketPrice: 300 })
      ),
    });

    // minPrice only
    const minRes = await fetch(`${baseUrl}/api/events?minPrice=100`);
    assert.equal(minRes.status, 200);
    const minBody = await minRes.json();
    assert.equal(minBody.events.length, 2);

    // maxPrice only
    const maxRes = await fetch(`${baseUrl}/api/events?maxPrice=100`);
    assert.equal(maxRes.status, 200);
    const maxBody = await maxRes.json();
    assert.equal(maxBody.events.length, 2);

    // minPrice and maxPrice together
    const rangeRes = await fetch(`${baseUrl}/api/events?minPrice=50&maxPrice=200`);
    assert.equal(rangeRes.status, 200);
    const rangeBody = await rangeRes.json();
    assert.equal(rangeBody.events.length, 1);
    assert.equal(rangeBody.events[0].eventCode, 'VF-PRICE-MID');

    // No matching price range
    const emptyRes = await fetch(`${baseUrl}/api/events?minPrice=500&maxPrice=1000`);
    assert.equal(emptyRes.status, 200);
    const emptyBody = await emptyRes.json();
    assert.equal(emptyBody.events.length, 0);

    // Negative price rejected
    const negMin = await fetch(`${baseUrl}/api/events?minPrice=-10`);
    assert.equal(negMin.status, 400);
    const negMax = await fetch(`${baseUrl}/api/events?maxPrice=-1`);
    assert.equal(negMax.status, 400);

    // minPrice > maxPrice rejected
    const badRange = await fetch(`${baseUrl}/api/events?minPrice=200&maxPrice=100`);
    assert.equal(badRange.status, 400);
  });
});
