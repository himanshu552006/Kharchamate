import mongoose from 'mongoose';
import { CATEGORIES } from '../utils/categories.js';

const limit = { type: Number, default: 0, min: 0 }; // 0 means "no limit"

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
    overall: limit,
    categories: Object.fromEntries(CATEGORIES.map((c) => [c, limit])),
  },
  { timestamps: true },
);

budgetSchema.index({ user: 1, month: 1 }, { unique: true });

/** A month without its own budget inherits the most recent earlier one. */
budgetSchema.statics.effectiveFor = function (user, month) {
  return this.findOne({ user, month: { $lte: month } }).sort({ month: -1 }).lean();
};

export default mongoose.model('Budget', budgetSchema);
