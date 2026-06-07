const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { objectId, goalValidator } = require('../validators/financeValidators');
const { listGoals, createGoal, updateGoal, deleteGoal } = require('../controllers/goalController');

const router = express.Router();

router.use(protect);
router.get('/', listGoals);
router.post('/', goalValidator, validate, createGoal);
router.put('/:id', objectId, goalValidator, validate, updateGoal);
router.delete('/:id', objectId, validate, deleteGoal);

module.exports = router;
