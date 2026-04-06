const asyncHandler = require('../utils/asyncHandler');
const transactionService = require('../services/transaction.service');

const listTransactions = asyncHandler(async (req, res) => {
  const data = await transactionService.listTransactions(req.query);
  res.status(200).json({ success: true, data });
});

const getTransaction = asyncHandler(async (req, res) => {
  const data = await transactionService.getTransactionById(req.params.id);
  res.status(200).json({ success: true, data });
});

const createTransaction = asyncHandler(async (req, res) => {
  const data = await transactionService.createTransaction(req.body, req.user._id);
  res.status(201).json({ success: true, data });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const data = await transactionService.updateTransaction(req.params.id, req.body, req.user._id);
  res.status(200).json({ success: true, data });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const data = await transactionService.deleteTransaction(req.params.id, req.user._id);
  res.status(200).json({ success: true, data });
});

module.exports = {
  listTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
