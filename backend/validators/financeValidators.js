const { body, query, param } = require('express-validator');
const { expenseCategories, incomeCategories } = require('../services/aiService');

const objectId = param('id').isMongoId().withMessage('Valid id is required');

const transactionValidator = [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
  body('category').optional().trim().isLength({ min: 2, max: 40 }).withMessage('Category is invalid'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('description').trim().isLength({ min: 2, max: 250 }).withMessage('Description must be 2 to 250 characters'),
  body('paymentMethod').isIn(['Cash', 'Card', 'UPI', 'Net Banking', 'Wallet', 'Cheque', 'Other']).withMessage('Payment method is invalid')
];

const budgetValidator = [
  body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
  body('year').isInt({ min: 2000 }).withMessage('Valid year is required'),
  body('category').isIn(expenseCategories).withMessage('Category is invalid'),
  body('limit').isFloat({ gt: 0 }).withMessage('Budget limit must be greater than zero'),
  body('alertAt').optional().isInt({ min: 1, max: 100 }).withMessage('Alert percentage must be 1 to 100')
];

const goalValidator = [
  body('title').trim().isLength({ min: 2, max: 80 }).withMessage('Title must be 2 to 80 characters'),
  body('targetAmount').isFloat({ gt: 0 }).withMessage('Target amount must be greater than zero'),
  body('currentAmount').optional().isFloat({ min: 0 }).withMessage('Current amount cannot be negative'),
  body('targetDate').isISO8601().withMessage('Valid target date is required')
];

const listQueryValidator = [
  query('type').optional().isIn(['income', 'expense']).withMessage('Invalid transaction type'),
  query('category').optional().trim().escape(),
  query('paymentMethod').optional().trim().escape(),
  query('search').optional().trim().escape(),
  query('minAmount').optional().isFloat({ min: 0 }).withMessage('Minimum amount is invalid'),
  query('maxAmount').optional().isFloat({ min: 0 }).withMessage('Maximum amount is invalid'),
  query('startDate').optional().isISO8601().withMessage('Start date is invalid'),
  query('endDate').optional().isISO8601().withMessage('End date is invalid'),
  query('sort').optional().isIn(['date', '-date', 'amount', '-amount', 'category', '-category']).withMessage('Sort is invalid')
];

module.exports = {
  objectId,
  transactionValidator,
  budgetValidator,
  goalValidator,
  listQueryValidator,
  expenseCategories,
  incomeCategories
};
