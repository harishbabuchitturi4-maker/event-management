const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isFirebaseConfigured, verifyFirebaseIdToken } = require('../config/firebase');
const { AppError, asyncHandler } = require('../utils/errors');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'eventify_dev_fallback_secret';
}

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      provider: user.authProvider,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function resolveUserFromToken(token) {
  // 1. Try local backend JWT first
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded?.sub) {
      const user = await User.findById(decoded.sub);
      if (user) return user;
    }
  } catch {
    // Fall through to Firebase ID token verification if configured
  }

  // 2. Try Firebase ID token verification if Firebase Admin is configured
  if (isFirebaseConfigured()) {
    const decodedFirebase = await verifyFirebaseIdToken(token);
    let user = await User.findOne({
      $or: [
        { firebaseUid: decodedFirebase.uid },
        ...(decodedFirebase.email ? [{ email: decodedFirebase.email.toLowerCase() }] : []),
      ],
    });
    if (!user && decodedFirebase.email) {
      user = await User.create({
        name: decodedFirebase.name || decodedFirebase.email.split('@')[0],
        email: decodedFirebase.email.toLowerCase(),
        firebaseUid: decodedFirebase.uid,
        profileImage: decodedFirebase.picture || '',
        authProvider:
          decodedFirebase.firebase?.sign_in_provider === 'google.com' ? 'google' : 'firebase',
        role: 'user',
      });
    }
    return user;
  }

  return null;
}

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token is missing.', 401);
  }

  const user = await resolveUserFromToken(token);
  if (!user) {
    throw new AppError('Invalid or expired authentication token.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact support.', 403);
  }

  // Always trust role from database, never from client payload
  req.user = user;
  next();
});

const optionalAuthenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  try {
    const token = authHeader.slice(7).trim();
    const user = token ? await resolveUserFromToken(token) : null;
    req.user = user && user.isActive ? user : null;
  } catch {
    req.user = null;
  }
  next();
});

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Requires one of the following roles: ${allowedRoles.join(', ')}`,
          403
        )
      );
    }
    return next();
  };
}

module.exports = {
  signAuthToken,
  authenticate,
  optionalAuthenticate,
  authorize,
};
