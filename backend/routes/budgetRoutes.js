const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { objectId, budgetValidator } = require('../validators/financeValidators');
const { listBudgets, createBudget, updateBudget, deleteBudget } = require('../controllers/budgetController');

const router = express.Router();

router.use(protect);
router.get('/', listBudgets);
router.post('/', budgetValidator, validate, createBudget);
router.put('/:id', objectId, budgetValidator, validate, updateBudget);
router.delete('/:id', objectId, validate, deleteBudget);

module.exports = router;
