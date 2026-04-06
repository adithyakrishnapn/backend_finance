const { body } = require('express-validator');

const registerValidators = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
  body('email').trim().isEmail().withMessage('Email must be valid'),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters long'),
  body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
];

const loginValidators = [
  body('email').trim().isEmail().withMessage('Email must be valid'),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters long'),
];

module.exports = {
  registerValidators,
  loginValidators,
};
