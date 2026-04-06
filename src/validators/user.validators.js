const { body, param, query } = require('express-validator');

const userIdValidator = [param('id').isMongoId().withMessage('Invalid user id')];

const createUserValidators = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
  body('email').trim().isEmail().withMessage('Email must be valid'),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters long'),
  body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
];

const updateUserValidators = [
  body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
  body('email').optional().trim().isEmail().withMessage('Email must be valid'),
  body('password').optional().isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters long'),
  body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
];

const userListValidators = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
  query('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
  query('search').optional().isString().trim(),
];

module.exports = {
  userIdValidator,
  createUserValidators,
  updateUserValidators,
  userListValidators,
};
