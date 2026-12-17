const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signAuthToken } = require('../middleware/auth');
const { isFirebaseConfigured, verifyFirebaseIdToken } = require('../config/firebase');
const { AppError, asyncHandler } = require('../utils/errors');
const { isValidEmail, sanitizeString } = require('../utils/validators');

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    profileImage: user.profileImage || '',
    phone: user.phone || '',
    role: user.role,
    authProvider: user.authProvider,
    isActive: user.isActive,
    isDemo: user.isDemo,
    createdAt: user.createdAt,
  };
}

const register = asyncHandler(async (req, res) => {
  const name = sanitizeString(req.body.name, 80);
  const email = sanitizeString(req.body.email, 120).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  // Only allow 'user' or 'organizer' on self-registration; never trust 'admin' from client
  const requestedRole = req.body.accountType === 'organizer' ? 'organizer' : 'user';

  if (!name || name.length < 2) {
    throw new AppError('Full name must be at least 2 characters.', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    authProvider: 'local',
    role: requestedRole,
  });

  const token = signAuthToken(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: serializeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const email = sanitizeString(req.body.email, 120).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('This account has been deactivated.', 403);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAuthToken(user);

  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: serializeUser(user),
  });
});

const firebaseSync = asyncHandler(async (req, res) => {
  const { idToken, name, accountType } = req.body;
  if (!idToken) {
    throw new AppError('Firebase ID token is required.', 400);
  }
  if (!isFirebaseConfigured()) {
    throw new AppError('Firebase Authentication is not configured on this server.', 503);
  }

  const decoded = await verifyFirebaseIdToken(idToken);
  const email = decoded.email?.toLowerCase();
  if (!email) {
    throw new AppError('Firebase account does not have an email address.', 400);
  }

  let user = await User.findOne({
    $or: [{ firebaseUid: decoded.uid }, { email }],
  });

  if (!user) {
    const safeRole = accountType === 'organizer' ? 'organizer' : 'user';
    user = await User.create({
      name: sanitizeString(name || decoded.name || email.split('@')[0], 80),
      email,
      firebaseUid: decoded.uid,
      profileImage: decoded.picture || '',
      authProvider:
        decoded.firebase?.sign_in_provider === 'google.com' ? 'google' : 'firebase',
      role: safeRole,
    });
  } else {
    if (!user.firebaseUid) {
      user.firebaseUid = decoded.uid;
    }
    if (!user.profileImage && decoded.picture) {
      user.profileImage = decoded.picture;
    }
    await user.save();
  }

  if (!user.isActive) {
    throw new AppError('This account has been deactivated.', 403);
  }

  const token = signAuthToken(user);

  res.json({
    success: true,
    token,
    user: serializeUser(user),
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const email = sanitizeString(req.body.email, 120).toLowerCase();
  if (!isValidEmail(email)) {
    throw new AppError('Please enter a valid email address.', 400);
  }

  const user = await User.findOne({ email });
  if (!user) {
    // Do not leak account existence
    return res.json({
      success: true,
      message: 'If an account matches that email, password reset instructions have been generated.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  res.json({
    success: true,
    message: 'Password reset token generated. Check your email (or dev preview below).',
    ...(process.env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const token = sanitizeString(req.body.token, 120);
  const newPassword = typeof req.body.password === 'string' ? req.body.password : '';

  if (!token || newPassword.length < 6) {
    throw new AppError('Valid reset token and a new password (min 6 chars) are required.', 400);
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Reset token is invalid or has expired.', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully. You can now log in.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: serializeUser(req.user),
    authConfig: {
      firebaseEnabled: isFirebaseConfigured(),
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const name = req.body.name !== undefined ? sanitizeString(req.body.name, 80) : req.user.name;
  const phone = req.body.phone !== undefined ? sanitizeString(req.body.phone, 24) : req.user.phone;
  const profileImage =
    req.body.profileImage !== undefined
      ? sanitizeString(req.body.profileImage, 500)
      : req.user.profileImage;

  if (!name || name.length < 2) {
    throw new AppError('Name must be at least 2 characters.', 400);
  }

  req.user.name = name;
  req.user.phone = phone;
  req.user.profileImage = profileImage;
  await req.user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: serializeUser(req.user),
  });
});

const logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

module.exports = {
  register,
  login,
  firebaseSync,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  logout,
  serializeUser,
};
