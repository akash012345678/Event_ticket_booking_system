import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';

process.env.JWT_SECRET = 'test_super_secret_jwt_key_for_milestone_2_testing';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { default: User, USER_ROLES } = await import('../src/models/User.js');
const { authorize } = await import('../src/middleware/auth.js');
const { AUTH_COOKIE_NAME, signAuthToken, verifyAuthToken } = await import(
  '../src/utils/token.js'
);
const { validateLoginInput, validateRegisterInput } = await import(
  '../src/utils/validators.js'
);

let server;
let baseUrl;
const usersStore = new Map();
let idCounter = 1;

const originalFindOne = User.findOne;
const originalFindById = User.findById;
const originalCreate = User.create;

const makeUserRecord = ({
  _id,
  name,
  email,
  passwordHash,
  organization = '',
  role = 'attendee',
  isActive = true,
}) => {
  const now = new Date();
  return {
    _id,
    name,
    email,
    password: passwordHash,
    organization,
    role,
    isActive,
    createdAt: now,
    updatedAt: now,
    async comparePassword(candidate) {
      return bcrypt.compare(candidate, this.password);
    },
  };
};

before(async () => {
  User.findOne = (query) => {
    const email = query?.email?.toLowerCase?.();
    const record = email ? usersStore.get(email) || null : null;
    const chain = {
      select() {
        return Promise.resolve(record);
      },
      then(resolve, reject) {
        return Promise.resolve(record).then(resolve, reject);
      },
    };
    return chain;
  };

  User.findById = (id) => {
    for (const user of usersStore.values()) {
      if (user._id.toString() === String(id)) {
        return Promise.resolve(user);
      }
    }
    return Promise.resolve(null);
  };

  User.create = async (data) => {
    if (usersStore.has(data.email)) {
      const dupErr = new Error('Duplicate key');
      dupErr.code = 11000;
      dupErr.keyValue = { email: data.email };
      throw dupErr;
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    const record = makeUserRecord({
      _id: `6750000000000000000000${String(idCounter++).padStart(2, '0')}`,
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      organization: data.organization || '',
      role: data.role || 'attendee',
      isActive: true,
    });
    usersStore.set(record.email, record);
    return record;
  };

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  User.findOne = originalFindOne;
  User.findById = originalFindById;
  User.create = originalCreate;
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  usersStore.clear();
  idCounter = 1;
});

describe('User schema & validation', () => {
  it('defines expected roles and hides password by default', () => {
    assert.deepEqual(USER_ROLES, ['admin', 'organizer', 'attendee']);
    assert.equal(User.schema.path('password').options.select, false);
    assert.equal(User.schema.path('email').options.unique, true);
    assert.equal(User.schema.path('email').options.lowercase, true);
    assert.equal(User.schema.path('email').options.trim, true);
    assert.equal(User.schema.path('role').options.default, 'attendee');
  });

  it('validates registration input and blocks admin self-assignment', () => {
    const valid = validateRegisterInput({
      name: '  Jane Doe ',
      email: '  JANE@Example.COM ',
      password: 'Password123!',
    });
    assert.equal(valid.name, 'Jane Doe');
    assert.equal(valid.email, 'jane@example.com');
    assert.equal(valid.role, 'attendee');

    assert.throws(
      () =>
        validateRegisterInput({
          name: 'Mallory',
          email: 'mallory@example.com',
          password: 'Password123!',
          role: 'admin',
        }),
      (err) => err.statusCode === 403
    );

    assert.throws(
      () =>
        validateRegisterInput({
          name: 'Bob',
          email: 'bob@example.com',
          password: 'Password123!',
          role: 'organizer',
        }),
      (err) => err.statusCode === 403
    );

    assert.throws(
      () =>
        validateRegisterInput({
          name: 'A',
          email: 'bad-email',
          password: 'short',
        }),
      (err) => err.statusCode === 400
    );
  });

  it('validates login input', () => {
    const parsed = validateLoginInput({
      email: ' USER@TEST.COM ',
      password: 'secret',
    });
    assert.equal(parsed.email, 'user@test.com');

    assert.throws(
      () => validateLoginInput({ email: '', password: '' }),
      (err) => err.statusCode === 400
    );
  });
});

describe('JWT token helpers', () => {
  it('signs and verifies JWT tokens with user sub and role', () => {
    const token = signAuthToken({
      _id: '675000000000000000000099',
      role: 'organizer',
    });
    const decoded = verifyAuthToken(token);
    assert.equal(decoded.sub, '675000000000000000000099');
    assert.equal(decoded.role, 'organizer');
  });

  it('throws when verifying a tampered token', () => {
    assert.throws(() => verifyAuthToken('invalid.jwt.token'));
  });
});

describe('Authentication HTTP APIs', () => {
  it('registers a new attendee user, hashes password, and sets HttpOnly cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Elena Rostova',
        email: 'Elena@Example.com',
        password: 'StrongPassword123!',
        organization: 'VenueFlow Events',
      }),
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.user.email, 'elena@example.com');
    assert.equal(data.user.role, 'attendee');
    assert.equal('password' in data.user, false);
    assert.ok(data.token);

    const setCookie = res.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes(`${AUTH_COOKIE_NAME}=`));
    assert.ok(setCookie.toLowerCase().includes('httponly'));

    const stored = usersStore.get('elena@example.com');
    assert.notEqual(stored.password, 'StrongPassword123!');
  });

  it('rejects duplicate email registration with 409', async () => {
    const payload = {
      name: 'First User',
      email: 'dup@example.com',
      password: 'StrongPassword123!',
    };

    const first = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(first.status, 201);

    const second = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(second.status, 409);
  });

  it('rejects self-assigned admin role during registration with 403', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Attacker',
        email: 'attacker@example.com',
        password: 'StrongPassword123!',
        role: 'admin',
      }),
    });
    assert.equal(res.status, 403);
  });

  it('logs in with valid credentials and rejects wrong password', async () => {
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Marcus Vance',
        email: 'marcus@example.com',
        password: 'CorrectPassword123!',
      }),
    });

    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'marcus@example.com',
        password: 'WrongPassword!',
      }),
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'marcus@example.com',
        password: 'CorrectPassword123!',
      }),
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.equal(data.user.email, 'marcus@example.com');
    assert.equal('password' in data.user, false);
    assert.ok(data.token);
  });

  it('protects GET /api/auth/me and accepts Bearer or Cookie auth', async () => {
    const noAuth = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(noAuth.status, 401);

    const badAuth = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: 'Bearer invalid.token.here' },
    });
    assert.equal(badAuth.status, 401);

    const reg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Priya Nair',
        email: 'priya@example.com',
        password: 'StrongPassword123!',
      }),
    });
    const { token } = await reg.json();
    const rawCookie = (reg.headers.get('set-cookie') || '').split(';')[0];

    const withBearer = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(withBearer.status, 200);
    const bearerData = await withBearer.json();
    assert.equal(bearerData.user.email, 'priya@example.com');

    const withCookie = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: rawCookie },
    });
    assert.equal(withCookie.status, 200);
  });

  it('clears cookie on POST /api/auth/logout', async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
    });
    assert.equal(res.status, 200);
    const setCookie = res.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes(`${AUTH_COOKIE_NAME}=;`));
  });

  it('keeps GET /api/health operational', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
  });
});

describe('Role-based authorization middleware', () => {
  const runAuthorize = (allowedRoles, user) =>
    new Promise((resolve) => {
      const req = { user };
      const res = {};
      authorize(...allowedRoles)(req, res, (err) => resolve(err || null));
    });

  it('allows matching roles and denies unauthorized roles', async () => {
    const unauthErr = await runAuthorize(['admin'], undefined);
    assert.equal(unauthErr.statusCode, 401);

    const attendeeErr = await runAuthorize(['organizer', 'admin'], {
      role: 'attendee',
    });
    assert.equal(attendeeErr.statusCode, 403);

    const organizerOk = await runAuthorize(['organizer', 'admin'], {
      role: 'organizer',
    });
    assert.equal(organizerOk, null);

    const organizerDeniedAdmin = await runAuthorize(['admin'], {
      role: 'organizer',
    });
    assert.equal(organizerDeniedAdmin.statusCode, 403);

    const adminOk = await runAuthorize(['admin'], { role: 'admin' });
    assert.equal(adminOk, null);
  });
});
