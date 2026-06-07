const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { objectId, transactionValidator, listQueryValidator } = require('../validators/financeValidators');
const { listTransactions, createTransaction, updateTransaction, deleteTransaction, categories } = require('../controllers/transactionController');

const router = express.Router();

router.use(protect);
router.get('/categories', categories);
router.get('/', listQueryValidator, validate, listTransactions);
router.post('/', transactionValidator, validate, createTransaction);
router.put('/:id', objectId, transactionValidator, validate, updateTransaction);
router.delete('/:id', objectId, validate, deleteTransaction);

module.exports = router;
