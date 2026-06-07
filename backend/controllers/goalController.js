const SavingsGoal = require('../models/SavingsGoal');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listGoals = asyncHandler(async (req, res) => {
  const items = await SavingsGoal.find({ user: req.user._id }).sort({ status: 1, targetDate: 1 });
  res.json({ success: true, items });
});

const createGoal = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, goal });
});

const updateGoal = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) throw new ApiError('Savings goal not found', 404);
  const wasCompleted = goal.status === 'completed';
  Object.assign(goal, req.body);
  await goal.save();
  if (!wasCompleted && goal.status === 'completed') {
    await Notification.create({ user: req.user._id, type: 'goal', title: 'Savings goal completed', message: `${goal.title} reached its target amount.` });
  }
  res.json({ success: true, goal });
});

const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) throw new ApiError('Savings goal not found', 404);
  res.json({ success: true, message: 'Savings goal deleted' });
});

module.exports = { listGoals, createGoal, updateGoal, deleteGoal };
