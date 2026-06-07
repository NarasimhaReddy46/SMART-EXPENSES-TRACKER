const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { autoCategorize, expenseCategories, incomeCategories } = require('../services/aiService');

function buildQuery(req) {
  const q = { user: req.user._id };
  const { type, category, paymentMethod, search, minAmount, maxAmount, startDate, endDate } = req.query;
  if (type) q.type = type;
  if (category) q.category = category;
  if (paymentMethod) q.paymentMethod = paymentMethod;
  if (search) q.description = { $regex: search, $options: 'i' };
  if (minAmount || maxAmount) q.amount = {};
  if (minAmount) q.amount.$gte = Number(minAmount);
  if (maxAmount) q.amount.$lte = Number(maxAmount);
  if (startDate || endDate) q.date = {};
  if (startDate) q.date.$gte = new Date(startDate);
  if (endDate) q.date.$lte = new Date(endDate);
  return q;
}

const listTransactions = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
  const query = buildQuery(req);
  const sort = req.query.sort || '-date';
  const [items, total] = await Promise.all([
    Transaction.find(query).sort(sort).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(query)
  ]);
  res.json({ success: true, items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

const createTransaction = asyncHandler(async (req, res) => {
  const payload = { ...req.body, user: req.user._id };
  if (!payload.category) payload.category = autoCategorize(payload.description, payload.type);
  const allowed = payload.type === 'expense' ? expenseCategories : incomeCategories;
  if (!allowed.includes(payload.category)) throw new ApiError('Category is invalid for transaction type', 422);
  const transaction = await Transaction.create(payload);
  await Notification.create({
    user: req.user._id,
    type: 'system',
    title: `${payload.type === 'expense' ? 'Expense' : 'Income'} recorded`,
    message: `${payload.category} transaction of Rs. ${payload.amount} was added.`
  });
  res.status(201).json({ success: true, transaction });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
  if (!transaction) throw new ApiError('Transaction not found', 404);
  Object.assign(transaction, req.body);
  if (!transaction.category) transaction.category = autoCategorize(transaction.description, transaction.type);
  await transaction.save();
  res.json({ success: true, transaction });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!transaction) throw new ApiError('Transaction not found', 404);
  res.json({ success: true, message: 'Transaction deleted' });
});

const categories = (req, res) => {
  res.json({ success: true, expenseCategories, incomeCategories });
};

module.exports = { listTransactions, createTransaction, updateTransaction, deleteTransaction, categories };
