const { body, param, query } = require('express-validator');

const transactionIdValidator = [param('id').isMongoId().withMessage('Invalid transaction id')];

const createTransactionValidators = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
  body('type').isIn(['income', 'expense']).withMessage('Invalid transaction type'),
  body('category').trim().isLength({ min: 2, max: 120 }).withMessage('Category must be between 2 and 120 characters'),
  body('date').isISO8601().toDate().withMessage('Date must be valid'),
  body('notes').optional().isString().trim().isLength({ max: 500 }).withMessage('Notes must be 500 characters or less'),
];

const updateTransactionValidators = [
  body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Invalid transaction type'),
  body('category').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Category must be between 2 and 120 characters'),
  body('date').optional().isISO8601().toDate().withMessage('Date must be valid'),
  body('notes').optional().isString().trim().isLength({ max: 500 }).withMessage('Notes must be 500 characters or less'),
];

const transactionListValidators = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('type').optional().isIn(['income', 'expense']).withMessage('Invalid transaction type'),
  query('category').optional().isString().trim(),
  query('startDate').optional().isISO8601().withMessage('startDate must be valid'),
  query('endDate').optional().isISO8601().withMessage('endDate must be valid'),
  query('search').optional().isString().trim(),
  query('sortBy').optional().isString().trim(),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Invalid sort order'),
];

const summaryValidators = [
  query('startDate').optional().isISO8601().withMessage('startDate must be valid'),
  query('endDate').optional().isISO8601().withMessage('endDate must be valid'),
  query('type').optional().isIn(['income', 'expense']).withMessage('Invalid transaction type'),
  query('category').optional().isString().trim(),
];

module.exports = {
  transactionIdValidator,
  createTransactionValidators,
  updateTransactionValidators,
  transactionListValidators,
  summaryValidators,
};
