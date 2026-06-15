const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authRepository = require('../repositories/auth.repository');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes

/**
 * Password validation: min 8 chars, 1 uppercase, 1 number, 1 special char
 */
function validatePassword(password) {
  const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(password);
}

async function register({ name, email, password, role, phone, city }) {
  if (!validatePassword(password)) {
    const err = new Error('Password must be at least 8 characters, include uppercase, number, and special character');
    err.statusCode = 422;
    throw err;
  }

  const existingUser = await authRepository.findUserByEmail(email);
  if (existingUser) {
    const err = new Error('Email already exists');
    err.statusCode = 409;
    throw err;
  }

  // Bcrypt rounds = 12
  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await authRepository.createUser({
    name,
    email,
    password: hashedPassword,
    role: (role || 'TENANT').toUpperCase(),
    phone,
    city,
  });

  return generateTokens(user);
}

async function login({ email, password }) {
  const user = await authRepository.findUserByEmail(email);
  
  if (!user) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  // Throttling / Lockout check (5 attempts = 15 min lockout)
  if (user.lockUntil && user.lockUntil > new Date()) {
    const err = new Error('Account temporarily locked due to multiple failed attempts');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    const attempts = user.loginAttempts + 1;
    const updateData = { loginAttempts: attempts };

    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      updateData.lockUntil = new Date(Date.now() + LOCK_TIME);
      updateData.loginAttempts = 0;
    }

    await authRepository.updateUser(user.id, updateData);

    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  // Reset attempts on successful login
  await authRepository.updateUser(user.id, { loginAttempts: 0, lockUntil: null });

  return generateTokens(user);
}

/**
 * JWT refresh token rotation: access = 30 days, refresh = 90 days
 */
async function generateTokens(user) {
  const accessToken = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
  const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, { expiresIn: '90d' });

  // Rotate token in database
  await authRepository.updateUser(user.id, { refreshToken });

  return { 
    accessToken, 
    refreshToken, 
    user: { id: user.id, name: user.name, email: user.email, role: user.role } 
  };
}

async function refreshToken(token) {
  let decoded;
  try {
    decoded = jwt.verify(token, JWT_REFRESH_SECRET);
  } catch {
    const err = new Error('Invalid or expired refresh token');
    err.statusCode = 401;
    throw err;
  }

  const user = await authRepository.findUserById(decoded.id);
  if (!user || user.refreshToken !== token) {
    const err = new Error('Refresh token has been revoked');
    err.statusCode = 401;
    throw err;
  }

  return generateTokens(user);
}

async function getMe(userId) {
  const user = await authRepository.findUserById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return { user };
}

async function updateProfile({ userId, name, phone, city }) {
  const user = await authRepository.updateUser(userId, {
    name,
    phone,
    city,
  });
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return { user };
}

/** SKELETONS FOR FUTURE IMPLEMENTATION **/

async function requestPasswordReset(email) {
  // TODO: Setup Resend/SendGrid integration
  // 1. Find user, 2. Generate token, 3. Send email
  console.log('Password reset logic for:', email);
}

async function verifyEmailFlow(userId) {
  // TODO: Verification logic
  await authRepository.updateUser(userId, { isVerified: true });
}

async function setupTwoFactorAuth(userId) {
  // TODO: 2FA Skeleton
  console.log('2FA setup requested for:', userId);
}

/**
 * Edge Case Test Scenarios:
 * 1. Register with duplicate email -> should return 409
 * 2. Login with 5 wrong passwords -> should return 401 and lock account
 * 3. Login with weak password -> should return 422 (Register only)
 * 4. Refresh token rotation -> old refresh token should be invalidated
 */

async function deleteAccount(userId) {
  const user = await authRepository.findUserById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  await authRepository.updateUser(userId, { deletedAt: new Date() });
  return { message: 'Account deleted' };
}

async function listAgents({ page, limit, city, q }) {
  return authRepository.findAllAgents({ page, limit, city, q });
}

module.exports = { register, login, refreshToken, getMe, updateProfile, deleteAccount, requestPasswordReset, verifyEmailFlow, setupTwoFactorAuth, listAgents };
