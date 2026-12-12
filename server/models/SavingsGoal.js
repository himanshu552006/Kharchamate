import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true }, // negative = withdrawal
    date: { type: String, required: true },
  },
  { _id: false },
);

const savingsGoalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    target: { type: Number, required: true, min: 1 },
    contributions: [contributionSchema],
  },
  { timestamps: true, optimisticConcurrency: true, toJSON: { virtuals: true } },
);

savingsGoalSchema.virtual('saved').get(function () {
  return this.contributions.reduce((sum, c) => sum + Math.round(c.amount * 100), 0) / 100;
});

export default mongoose.model('SavingsGoal', savingsGoalSchema);
