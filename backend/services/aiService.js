const expenseCategories = ['Food', 'Travel', 'Shopping', 'Education', 'Medical', 'Entertainment', 'Bills', 'Investments', 'Other'];
const incomeCategories = ['Salary', 'Freelancing', 'Business', 'Investments', 'Gifts', 'Other'];

const categoryRules = [
  { category: 'Food', words: ['swiggy', 'zomato', 'restaurant', 'cafe', 'pizza', 'burger', 'grocery', 'food', 'lunch', 'dinner'] },
  { category: 'Travel', words: ['uber', 'ola', 'metro', 'train', 'flight', 'bus', 'fuel', 'petrol', 'diesel', 'taxi', 'travel'] },
  { category: 'Shopping', words: ['amazon', 'flipkart', 'myntra', 'mall', 'clothes', 'shoes', 'shopping'] },
  { category: 'Education', words: ['course', 'book', 'tuition', 'college', 'exam', 'udemy', 'education'] },
  { category: 'Medical', words: ['doctor', 'medicine', 'hospital', 'pharmacy', 'clinic', 'medical'] },
  { category: 'Entertainment', words: ['movie', 'netflix', 'prime', 'spotify', 'concert', 'game', 'entertainment'] },
  { category: 'Bills', words: ['electricity', 'rent', 'wifi', 'internet', 'water', 'gas', 'bill', 'mobile', 'recharge'] },
  { category: 'Investments', words: ['sip', 'mutual fund', 'stock', 'nps', 'investment', 'crypto'] }
];

function autoCategorize(description = '', type = 'expense') {
  if (type === 'income') return 'Other';
  const text = description.toLowerCase();
  const match = categoryRules.find((rule) => rule.words.some((word) => text.includes(word)));
  return match ? match.category : 'Other';
}

function getMonthBounds(month = new Date().getMonth() + 1, year = new Date().getFullYear()) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  return { start, end };
}

function percent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function financialHealthScore({ income, expenses, budgetUsage, savingsRate }) {
  let score = 55;
  if (income > 0) score += Math.min(25, Math.max(0, savingsRate) * 1.2);
  if (budgetUsage <= 70) score += 15;
  else if (budgetUsage <= 90) score += 8;
  else score -= 12;
  if (expenses <= income * 0.6) score += 10;
  if (expenses > income && income > 0) score -= 20;
  return Math.max(0, Math.min(100, Math.round(score)));
}

function generateInsights({ income, expenses, topCategory, previousExpenses, budgetWarnings = [], goals = [] }) {
  const insights = [];
  const balance = income - expenses;
  const change = previousExpenses ? Math.round(((expenses - previousExpenses) / previousExpenses) * 100) : 0;

  if (topCategory?.category) insights.push(`${topCategory.category} is your highest spending category this month.`);
  if (change < 0) insights.push(`Your spending decreased by ${Math.abs(change)}% compared to last month.`);
  if (change > 0) insights.push(`Your spending increased by ${change}% compared to last month; review flexible expenses.`);
  if (balance > 0) insights.push(`You saved ${percent(balance, income)}% of your income this month.`);
  if (balance < 0) insights.push('Expenses are higher than income this month. Reduce discretionary spending immediately.');
  budgetWarnings.forEach((warning) => insights.push(`${warning.category} budget is at ${warning.usage}% usage.`));
  goals.filter((goal) => goal.status === 'completed').forEach((goal) => insights.push(`Savings goal "${goal.title}" is complete.`));
  if (insights.length === 0) insights.push('Your financial activity is stable. Add budgets and goals for sharper recommendations.');
  return insights.slice(0, 6);
}

function monthlySummary({ expenses, previousExpenses, topCategory, income }) {
  const change = previousExpenses ? Math.round(((expenses - previousExpenses) / previousExpenses) * 100) : 0;
  const direction = change <= 0 ? `decreased by ${Math.abs(change)}%` : `increased by ${change}%`;
  const top = topCategory?.category || 'Other';
  const savings = income > 0 ? Math.max(0, percent(income - expenses, income)) : 0;
  return `Your spending ${previousExpenses ? direction : 'has been recorded'} compared to last month. ${top} was your highest expense category. Your current savings rate is ${savings}%.`;
}

module.exports = {
  expenseCategories,
  incomeCategories,
  autoCategorize,
  getMonthBounds,
  percent,
  financialHealthScore,
  generateInsights,
  monthlySummary
};
