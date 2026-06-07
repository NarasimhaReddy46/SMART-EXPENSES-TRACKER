const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getMonthBounds, percent } = require('../services/aiService');

const listBudgets = asyncHandler(async (req, res) => {
  const month = Number(req.query.month || new Date().getMonth() + 1);
  const year = Number(req.query.year || new Date().getFullYear());
  const budgets = await Budget.find({ user: req.user._id, month, year }).sort('category').lean();
  const { start, end } = getMonthBounds(month, year);
  const enriched = await Promise.all(
    budgets.map(async (budget) => {
      const [spent] = await Transaction.aggregate([
        { $match: { user: req.user._id, type: 'expense', category: budget.category, date: { $gte: start, $lt: end } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      return { ...budget, spent: spent?.total || 0, usage: percent(spent?.total || 0, budget.limit) };
    })
  );
  res.json({ success: true, items: enriched });
});

const createBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, budget });
});

const updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
  if (!budget) throw new ApiError('Budget not found', 404);
  if (req.body.limit) {
    await Notification.create({ user: req.user._id, type: 'budget', title: 'Budget updated', message: `${budget.category} budget is now Rs. ${budget.limit}.` });
  }
  res.json({ success: true, budget });
});

const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!budget) throw new ApiError('Budget not found', 404);
  res.json({ success: true, message: 'Budget deleted' });
});

module.exports = { listBudgets, createBudget, updateBudget, deleteBudget };
