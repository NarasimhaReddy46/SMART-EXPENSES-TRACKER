const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const Notification = require('../models/Notification');

dotenv.config();

const today = new Date();
const month = today.getMonth() + 1;
const year = today.getFullYear();

async function run() {
  await connectDB();
  await Promise.all([User.deleteMany({ email: 'demo@expensepro.com' })]);
  const user = await User.create({
    name: 'Demo Student',
    email: 'demo@expensepro.com',
    password: 'DemoPass123',
    profile: { occupation: 'Final Year Student', monthlyIncomeTarget: 50000 }
  });

  const transactions = [
    ['income', 45000, 'Salary', 'Internship stipend', 'Net Banking', 2],
    ['income', 8500, 'Freelancing', 'Landing page project', 'UPI', 6],
    ['expense', 250, 'Food', 'Swiggy Order Rs. 250', 'UPI', 3],
    ['expense', 1800, 'Bills', 'Monthly internet bill', 'Card', 4],
    ['expense', 3200, 'Education', 'Online certification course', 'Card', 5],
    ['expense', 1450, 'Travel', 'Metro and cab travel', 'UPI', 8],
    ['expense', 2600, 'Shopping', 'Amazon headphones purchase', 'Card', 11],
    ['expense', 950, 'Entertainment', 'Movie and snacks', 'Wallet', 13],
    ['expense', 5000, 'Investments', 'Monthly SIP contribution', 'Net Banking', 15],
    ['expense', 700, 'Medical', 'Pharmacy medicines', 'UPI', 17]
  ].map(([type, amount, category, description, paymentMethod, day]) => ({
    user: user._id,
    type,
    amount,
    category,
    description,
    paymentMethod,
    date: new Date(year, month - 1, day)
  }));

  await Transaction.insertMany(transactions);
  await Budget.insertMany([
    { user: user._id, month, year, category: 'Food', limit: 6000, alertAt: 80 },
    { user: user._id, month, year, category: 'Travel', limit: 4000, alertAt: 75 },
    { user: user._id, month, year, category: 'Shopping', limit: 5000, alertAt: 85 },
    { user: user._id, month, year, category: 'Education', limit: 6000, alertAt: 80 },
    { user: user._id, month, year, category: 'Bills', limit: 3500, alertAt: 80 }
  ]);
  await SavingsGoal.insertMany([
    { user: user._id, title: 'Emergency Fund', targetAmount: 100000, currentAmount: 42000, targetDate: new Date(year, month + 5, 1) },
    { user: user._id, title: 'New Laptop', targetAmount: 85000, currentAmount: 30000, targetDate: new Date(year, month + 3, 15) }
  ]);
  await Notification.create({
    user: user._id,
    type: 'summary',
    title: 'Demo account ready',
    message: 'Sample income, expenses, budgets, goals and reports are available.'
  });

  console.log('Seed complete');
  console.log('Email: demo@expensepro.com');
  console.log('Password: DemoPass123');
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
