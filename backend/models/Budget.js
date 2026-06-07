const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true, min: 2000 },
    category: { type: String, required: true, trim: true },
    limit: { type: Number, required: true, min: 1 },
    alertAt: { type: Number, default: 80, min: 1, max: 100 }
  },
  { timestamps: true }
);

budgetSchema.index({ user: 1, month: 1, year: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
