const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { updateProfile, changePassword } = require('../controllers/profileController');

const router = express.Router();

router.use(protect);
router.put(
  '/',
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
    body('phone').optional().trim().isLength({ max: 25 }).withMessage('Phone is too long'),
    body('occupation').optional().trim().isLength({ max: 80 }).withMessage('Occupation is too long'),
    body('monthlyIncomeTarget').optional().isFloat({ min: 0 }).withMessage('Income target cannot be negative'),
    body('avatar').optional().isString().isLength({ max: 500000 }).withMessage('Avatar payload is too large')
  ],
  validate,
  updateProfile
);
router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isStrongPassword({ minLength: 8, minSymbols: 0 }).withMessage('New password must be at least 8 characters and include uppercase, lowercase and a number')
  ],
  validate,
  changePassword
);

module.exports = router;
