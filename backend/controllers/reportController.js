const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const { dashboard, sumTransactions, categoryBreakdown, monthlyTrend } = require('../services/analyticsService');
const { getMonthBounds, financialHealthScore, monthlySummary } = require('../services/aiService');
const { transactionsToCsv, reportToPdf } = require('../services/exportService');

function periodBounds(period) {
  const now = new Date();
  if (period === 'daily') return { start: new Date(now.getFullYear(), now.getMonth(), now.getDate()), end: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) };
  if (period === 'weekly') {
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return { start, end };
  }
  if (period === 'yearly') return { start: new Date(now.getFullYear(), 0, 1), end: new Date(now.getFullYear() + 1, 0, 1) };
  return getMonthBounds(now.getMonth() + 1, now.getFullYear());
}

const getReport = asyncHandler(async (req, res) => {
  const period = req.query.period || 'monthly';
  const { start, end } = periodBounds(period);
  const previousStart = new Date(start);
  const previousEnd = new Date(end);
  const span = end.getTime() - start.getTime();
  previousStart.setTime(start.getTime() - span);
  previousEnd.setTime(end.getTime() - span);
  const [income, expenses, previousExpenses, categories, incomeTrend, expenseTrend] = await Promise.all([
    sumTransactions(req.user._id, 'income', start, end),
    sumTransactions(req.user._id, 'expense', start, end),
    sumTransactions(req.user._id, 'expense', previousStart, previousEnd),
    categoryBreakdown(req.user._id, 'expense', start, end),
    monthlyTrend(req.user._id, 'income'),
    monthlyTrend(req.user._id, 'expense')
  ]);
  const savings = Math.max(0, income - expenses);
  const data = {
    totals: {
      income,
      expenses,
      balance: income - expenses,
      savings,
      budgetUsage: 0,
      healthScore: financialHealthScore({ income, expenses, budgetUsage: 0, savingsRate: income ? Math.round((savings / income) * 100) : 0 })
    },
    charts: { categories, incomeTrend, expenseTrend, budgetUsage: [] },
    goals: [],
    insights: [],
    summary: monthlySummary({ expenses, previousExpenses, topCategory: categories[0], income })
  };
  res.json({ success: true, report: { period, ...data } });
});

const exportCsv = asyncHandler(async (req, res) => {
  const { start, end } = periodBounds(req.query.period || 'monthly');
  const transactions = await Transaction.find({ user: req.user._id, date: { $gte: start, $lt: end } }).sort('-date');
  res.header('Content-Type', 'text/csv');
  res.attachment(`expense-report-${req.query.period || 'monthly'}.csv`);
  res.send(transactionsToCsv(transactions));
});

const exportPdf = asyncHandler(async (req, res) => {
  const period = req.query.period || 'monthly';
  const data = await dashboard(req.user._id);
  const buffer = await reportToPdf({ period, ...data });
  res.header('Content-Type', 'application/pdf');
  res.attachment(`expense-report-${period}.pdf`);
  res.send(buffer);
});

module.exports = { getReport, exportCsv, exportPdf };
