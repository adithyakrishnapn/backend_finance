const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');
const getPagination = require('../utils/pagination');

function buildMatch(query) {
  const match = { isDeleted: false };

  if (query.type) match.type = query.type;
  if (query.category) match.category = query.category;

  if (query.startDate || query.endDate) {
    match.date = {};
  }

  if (query.startDate) {
    match.date.$gte = new Date(query.startDate);
  }

  if (query.endDate) {
    const endDate = new Date(query.endDate);
    endDate.setHours(23, 59, 59, 999);
    match.date.$lte = endDate;
  }

  if (query.search) {
    match.$or = [
      { category: { $regex: query.search, $options: 'i' } },
      { notes: { $regex: query.search, $options: 'i' } },
    ];
  }

  return match;
}

async function createTransaction(payload, actorId) {
  return Transaction.create({
    amount: payload.amount,
    type: payload.type,
    category: payload.category,
    date: payload.date,
    notes: payload.notes || '',
    createdBy: actorId,
    updatedBy: actorId,
  });
}

async function listTransactions(query) {
  const { page, limit, skip } = getPagination(query);
  const match = buildMatch(query);
  const sortBy = query.sortBy || 'date';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    Transaction.find(match)
      .populate('createdBy', 'name email role')
      .populate('updatedBy', 'name email role')
      .sort({ [sortBy]: sortOrder, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(match),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getTransactionById(transactionId) {
  const transaction = await Transaction.findOne({ _id: transactionId, isDeleted: false })
    .populate('createdBy', 'name email role')
    .populate('updatedBy', 'name email role');

  if (!transaction) {
    throw new ApiError(404, 'Transaction not found');
  }

  return transaction;
}

async function updateTransaction(transactionId, payload, actorId) {
  const transaction = await Transaction.findOne({ _id: transactionId, isDeleted: false });

  if (!transaction) {
    throw new ApiError(404, 'Transaction not found');
  }

  if (payload.amount !== undefined) transaction.amount = payload.amount;
  if (payload.type !== undefined) transaction.type = payload.type;
  if (payload.category !== undefined) transaction.category = payload.category;
  if (payload.date !== undefined) transaction.date = payload.date;
  if (payload.notes !== undefined) transaction.notes = payload.notes;

  transaction.updatedBy = actorId;
  await transaction.save();

  return transaction;
}

async function deleteTransaction(transactionId, actorId) {
  const transaction = await Transaction.findOne({ _id: transactionId, isDeleted: false });

  if (!transaction) {
    throw new ApiError(404, 'Transaction not found');
  }

  transaction.isDeleted = true;
  transaction.deletedAt = new Date();
  transaction.updatedBy = actorId;
  await transaction.save();

  return { deleted: true };
}

module.exports = {
  createTransaction,
  listTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
