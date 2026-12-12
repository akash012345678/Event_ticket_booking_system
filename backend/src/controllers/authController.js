import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  AUTH_COOKIE_NAME,
  getClearCookieOptions,
  getCookieOptions,
  signAuthToken,
} from '../utils/token.js';
import {
  validateLoginInput,
  validateRegisterInput,
} from '../utils/validators.js';

const formatUserResponse = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  organization: user.organization || '',
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, organization, role } = validateRegisterInput(
    req.body
  );

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    organization,
    role,
  });

  const token = signAuthToken(user);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    token,
    user: formatUserResponse(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = validateLoginInput(req.body);

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signAuthToken(user);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: formatUserResponse(user),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, organization } = req.body || {};

  const updates = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      throw new ApiError(400, 'Name must be at least 2 characters long.');
    }
    if (name.trim().length > 100) {
      throw new ApiError(400, 'Name cannot exceed 100 characters.');
    }
    updates.name = name.trim();
  }

  if (organization !== undefined) {
    if (typeof organization !== 'string') {
      throw new ApiError(400, 'Organization must be a valid string.');
    }
    if (organization.trim().length > 120) {
      throw new ApiError(400, 'Organization name cannot exceed 120 characters.');
    }
    updates.organization = organization.trim();
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Provide name or organization to update.');
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatUserResponse(user),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  if (typeof currentPassword !== 'string' || !currentPassword) {
    throw new ApiError(400, 'Current password is required.');
  }

  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters long.');
  }

  if (newPassword === currentPassword) {
    throw new ApiError(
      400,
      'New password must be different from your current password.'
    );
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

export const logout = (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
};
