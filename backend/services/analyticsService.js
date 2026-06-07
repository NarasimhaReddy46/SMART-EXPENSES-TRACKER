const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { getMonthBounds, percent, financialHealthScore, generateInsights, monthlySummary } = require('./aiService');

async function sumTransactions(userId, type, start, end) {
  const [result] = await Transaction.aggregate([
    { $match: { user: userId, type, date: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  return result?.total || 0;
}

async function categoryBreakdown(userId, type, start, end) {
  return Transaction.aggregate([
    { $match: { user: userId, type, date: { $gte: start, $lt: end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $project: { _id: 0, category: '$_id', total: 1, count: 1 } }
  ]);
}

async function monthlyTrend(userId, type, months = 12) {
  const start = new Date();
  start.setMonth(start.getMonth() - (months - 1), 1);
  start.setHours(0, 0, 0, 0);
  return Transaction.aggregate([
    { $match: { user: userId, type, date: { $gte: start } } },
    {
      $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' } },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $project: { _id: 0, label: { $concat: [{ $toString: '$_id.month' }, '/', { $toString: '$_id.year' }] }, total: 1 } }
  ]);
}

async function dashboard(userId, month = new Date().getMonth() + 1, year = new Date().getFullYear()) {
  const { start, end } = getMonthBounds(month, year);
  const previousDate = new Date(year, month - 2, 1);
  const { start: previousStart, end: previousEnd } = getMonthBounds(previousDate.getMonth() + 1, previousDate.getFullYear());

  const [income, expenses, previousExpenses, categories, incomeTrend, expenseTrend, budgets, goals] = await Promise.all([
    sumTransactions(userId, 'income', start, end),
    sumTransactions(userId, 'expense', start, end),
    sumTransactions(userId, 'expense', previousStart, previousEnd),
    categoryBreakdown(userId, 'expense', start, end),
    monthlyTrend(userId, 'income'),
    monthlyTrend(userId, 'expense'),
    Budget.find({ user: userId, month, year }).lean(),
    SavingsGoal.find({ user: userId }).sort({ targetDate: 1 }).lean()
  ]);

  const budgetUsageRows = await Promise.all(
    budgets.map(async (budget) => {
      const spent = await sumTransactions(userId, 'expense', start, end).then(async () => {
        const [row] = await Transaction.aggregate([
          { $match: { user: userId, type: 'expense', category: budget.category, date: { $gte: start, $lt: end } } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        return row?.total || 0;
      });
      return { ...budget, spent, usage: percent(spent, budget.limit), exceeded: spent > budget.limit };
    })
  );

  const totalBudget = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  const budgetUsage = percent(expenses, totalBudget);
  const savings = Math.max(0, income - expenses);
  const topCategory = categories[0] || { category: 'Other', total: 0 };
  const score = financialHealthScore({ income, expenses, budgetUsage, savingsRate: percent(savings, income) });
  const warnings = budgetUsageRows.filter((row) => row.usage >= row.alertAt);

  return {
    totals: {
      income,
      expenses,
      balance: income - expenses,
      savings,
      budgetUsage,
      healthScore: score
    },
    charts: {
      categories,
      incomeTrend,
      expenseTrend,
      budgetUsage: budgetUsageRows
    },
    goals,
    insights: generateInsights({ income, expenses, previousExpenses, topCategory, budgetWarnings: warnings, goals }),
    summary: monthlySummary({ expenses, previousExpenses, topCategory, income })
  };
}

module.exports = { dashboard, sumTransactions, categoryBreakdown, monthlyTrend };
