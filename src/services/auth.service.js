const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

function toUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function createToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

async function register(payload) {
  const userCount = await User.countDocuments();
  const isBootstrap = userCount === 0;
  const email = payload.email.toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    throw new ApiError(409, 'Email already exists');
  }

  if (!isBootstrap && payload.role && payload.role !== 'viewer') {
    throw new ApiError(403, 'Role assignment is restricted to admins');
  }

  const passwordHash = await bcrypt.hash(payload.password, Number(process.env.BCRYPT_SALT_ROUNDS || 10));
  const user = await User.create({
    name: payload.name,
    email,
    passwordHash,
    role: isBootstrap ? (payload.role || 'admin') : 'viewer',
    status: 'active',
  });

  return {
    user: toUserResponse(user),
    token: createToken(user),
  };
}

async function login(payload) {
  const email = payload.email.toLowerCase();
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, 'User account is inactive');
  }

  const isValid = await bcrypt.compare(payload.password, user.passwordHash);

  if (!isValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return {
    user: toUserResponse(user),
    token: createToken(user),
  };
}

async function me(userId) {
  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return toUserResponse(user);
}

module.exports = {
  register,
  login,
  me,
};
