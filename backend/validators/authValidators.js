const { body } = require('express-validator');

const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isStrongPassword({ minLength: 8, minSymbols: 0 }).withMessage('Password must be at least 8 characters and include uppercase, lowercase and a number')
];

const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

const forgotPasswordValidator = [body('email').isEmail().normalizeEmail().withMessage('Valid email is required')];

const resetPasswordValidator = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isStrongPassword({ minLength: 8, minSymbols: 0 }).withMessage('Password must be at least 8 characters and include uppercase, lowercase and a number')
];

module.exports = { registerValidator, loginValidator, forgotPasswordValidator, resetPasswordValidator };
