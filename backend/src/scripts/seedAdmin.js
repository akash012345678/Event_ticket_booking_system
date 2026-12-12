import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const promptText = (rl, question) =>
  new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });

const promptHidden = (question) =>
  new Promise((resolve, reject) => {
    const stdin = process.stdin;
    const stdout = process.stdout;

    if (!stdin.isTTY) {
      reject(new Error('Interactive terminal (TTY) is required for hidden password input.'));
      return;
    }

    stdout.write(question);
    let value = '';

    const onData = (char) => {
      const str = char.toString('utf8');
      switch (str) {
        case '\n':
        case '\r':
        case '\u0004':
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          stdout.write('\n');
          resolve(value);
          break;
        case '\u0003':
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          stdout.write('\n');
          reject(new Error('Cancelled by user.'));
          break;
        case '\u007f':
        case '\b':
          if (value.length > 0) {
            value = value.slice(0, -1);
            stdout.write('\b \b');
          }
          break;
        default:
          value += str;
          stdout.write('*');
          break;
      }
    };

    stdin.resume();
    stdin.setRawMode(true);
    stdin.on('data', onData);
  });

const run = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('[SeedAdmin] MONGODB_URI is not set in backend/.env.');
    process.exit(1);
  }

  const { default: User } = await import('../models/User.js');
  const { default: app } = await import('../app.js');

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 8000,
  });

  const dbName = mongoose.connection.name;
  console.log(`[SeedAdmin] Connected to database: ${dbName}`);

  const existingAdmin = await User.findOne({ role: 'admin' }).select('email name isActive');
  if (existingAdmin) {
    console.log(
      `[SeedAdmin] An admin account already exists (${existingAdmin.email}). No duplicate created.`
    );
    await mongoose.disconnect();
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let name;
  let email;
  try {
    name = (await promptText(rl, 'Admin name [VenueFlow Admin]: ')) || 'VenueFlow Admin';
    email = (await promptText(rl, 'Admin email: ')).toLowerCase();
  } finally {
    rl.close();
  }

  if (name.length < 2) {
    throw new Error('Admin name must be at least 2 characters long.');
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid email address.');
  }

  const emailTaken = await User.findOne({ email }).select('_id');
  if (emailTaken) {
    throw new Error(`An account with email "${email}" already exists.`);
  }

  const password = await promptHidden('Admin password (min 8 chars): ');
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  const confirmPassword = await promptHidden('Confirm admin password: ');
  if (password !== confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  // Uses the existing User model (pre-save hook hashes with bcrypt cost 12)
  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    isActive: true,
  });

  console.log(
    `[SeedAdmin] Admin account created in "${dbName}" (id=${admin._id}, email=${admin.email}, role=${admin.role}, isActive=${admin.isActive}).`
  );

  // Verify login and admin analytics access against an ephemeral in-process server
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (loginRes.status !== 200) {
      throw new Error(`Login verification failed with status ${loginRes.status}.`);
    }
    const loginBody = await loginRes.json();
    console.log('[SeedAdmin] Verified POST /api/auth/login -> 200 OK');

    const analyticsRes = await fetch(`${baseUrl}/api/analytics/admin/overview`, {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    if (analyticsRes.status !== 200) {
      throw new Error(
        `Admin analytics verification failed with status ${analyticsRes.status}.`
      );
    }
    console.log('[SeedAdmin] Verified GET /api/analytics/admin/overview -> 200 OK');

    const adminUsersRes = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    if (adminUsersRes.status !== 200) {
      throw new Error(
        `Admin users verification failed with status ${adminUsersRes.status}.`
      );
    }
    console.log('[SeedAdmin] Verified GET /api/admin/users -> 200 OK');
    console.log('[SeedAdmin] All checks passed. You can now sign in at /login -> /admin.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }
};

run().catch(async (err) => {
  console.error(`[SeedAdmin] Error: ${err.message}`);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  process.exit(1);
});
