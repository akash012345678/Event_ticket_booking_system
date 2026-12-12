import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { ApiError } from './ApiError.js';

export const AUTH_COOKIE_NAME = 'venueflow_token';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET || env.jwtSecret;
  if (!secret || secret.trim().length < 16) {
    throw new ApiError(
      500,
      'Server authentication is not properly configured (JWT_SECRET missing or too short).'
    );
  }
  return secret;
};

export const signAuthToken = (user) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || env.jwtExpiresIn || '7d';
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn }
  );
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

export const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
  secure: env.nodeEnv === 'production',
  maxAge: SEVEN_DAYS_MS,
  path: '/',
});

export const getClearCookieOptions = () => ({
  httpOnly: true,
  sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
  secure: env.nodeEnv === 'production',
  path: '/',
});
