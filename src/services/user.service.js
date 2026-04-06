const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');
const getPagination = require('../utils/pagination');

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

async function ensureAdminSafety(userId, payload, currentUserId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isLastAdminChange = user.role === 'admin' && (payload.role && payload.role !== 'admin' || payload.status === 'inactive');

  if (!isLastAdminChange) {
    return user;
  }

  const remainingAdmins = await User.countDocuments({
    role: 'admin',
    status: 'active',
    _id: { $ne: user._id },
  });

  if (remainingAdmins === 0) {
    throw new ApiError(409, 'At least one active admin must remain');
  }

  if (user._id.toString() === currentUserId && payload.status === 'inactive') {
    throw new ApiError(409, 'You cannot deactivate your own account as the last admin');
  }

  return user;
}

async function createUser(payload) {
  const email = payload.email.toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    throw new ApiError(409, 'Email already exists');
  }

  const passwordHash = await bcrypt.hash(payload.password, Number(process.env.BCRYPT_SALT_ROUNDS || 10));
  const user = await User.create({
    name: payload.name,
    email,
    passwordHash,
    role: payload.role || 'viewer',
    status: payload.status || 'active',
  });

  return toUserResponse(user);
}

async function listUsers(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.role) filter.role = query.role;
  if (query.status) filter.status = query.status;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    items: users.map(toUserResponse),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getUserById(userId) {
  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return toUserResponse(user);
}

async function updateUser(userId, payload, currentUserId) {
  const user = await ensureAdminSafety(userId, payload, currentUserId);

  if (payload.email) {
    const email = payload.email.toLowerCase();
    const existing = await User.findOne({ email, _id: { $ne: user._id } });

    if (existing) {
      throw new ApiError(409, 'Email already exists');
    }

    user.email = email;
  }

  if (payload.name !== undefined) user.name = payload.name;
  if (payload.role !== undefined) user.role = payload.role;
  if (payload.status !== undefined) user.status = payload.status;
  if (payload.password) user.passwordHash = await bcrypt.hash(payload.password, Number(process.env.BCRYPT_SALT_ROUNDS || 10));

  await user.save();
  return toUserResponse(user);
}

async function deleteUser(userId, currentUserId) {
  const user = await ensureAdminSafety(userId, { status: 'inactive' }, currentUserId);

  if (user._id.toString() === currentUserId) {
    throw new ApiError(409, 'You cannot delete your own account');
  }

  const linkedTransactions = await Transaction.countDocuments({ createdBy: user._id, isDeleted: false });

  if (linkedTransactions > 0) {
    throw new ApiError(409, 'User has active transactions and cannot be deleted');
  }

  await User.deleteOne({ _id: user._id });
  return { deleted: true };
}

module.exports = {
  createUser,
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
};
