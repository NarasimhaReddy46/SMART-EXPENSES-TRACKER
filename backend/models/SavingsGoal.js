const mongoose = require('mongoose');

const savingsGoalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    targetAmount: { type: Number, required: true, min: 1 },
    currentAmount: { type: Number, default: 0, min: 0 },
    targetDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'completed'], default: 'active' }
  },
  { timestamps: true }
);

savingsGoalSchema.pre('save', function updateStatus(next) {
  this.status = this.currentAmount >= this.targetAmount ? 'completed' : 'active';
  next();
});

module.exports = mongoose.model('SavingsGoal', savingsGoalSchema);
