import { ApiError } from './ApiError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegisterInput = (body = {}) => {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const organization =
    typeof body.organization === 'string' ? body.organization.trim() : '';

  if (body.role !== undefined && body.role !== null && body.role !== '') {
    const requestedRole = String(body.role).toLowerCase();
    if (requestedRole === 'admin') {
      throw new ApiError(
        403,
        'Self-assigning the admin role through public registration is not permitted.'
      );
    }
    if (requestedRole !== 'attendee') {
      throw new ApiError(
        403,
        'Public registration only creates attendee accounts.'
      );
    }
  }

  const errors = [];

  if (!name || name.length < 2) {
    errors.push('Name must be at least 2 characters long.');
  } else if (name.length > 100) {
    errors.push('Name cannot exceed 100 characters.');
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('A valid email address is required.');
  }

  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }

  if (organization.length > 120) {
    errors.push('Organization name cannot exceed 120 characters.');
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0], errors);
  }

  return { name, email, password, organization, role: 'attendee' };
};

export const validateLoginInput = (body = {}) => {
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  const errors = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('A valid email address is required.');
  }

  if (!password) {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0], errors);
  }

  return { email, password };
};
