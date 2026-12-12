import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';
import SavingsGoal from '../models/SavingsGoal.js';
import User from '../models/User.js';
import { monthOf, monthRange, weekRange } from '../utils/dates.js';
import { buildSummary } from '../utils/summary.js';

/** Loads what the dashboard needs and hands it to the pure summary builder. */
export async function loadSummary(userId, period, today) {
  const month = monthOf(today);
  // A week can start in the previous month, so load the union of both ranges.
  const monthly = monthRange(month);
  const weekly = weekRange(today);
  const start = weekly.start < monthly.start ? weekly.start : monthly.start;
  const end = weekly.end > monthly.end ? weekly.end : monthly.end;

  const [user, budget, expenses, goals] = await Promise.all([
    User.findById(userId).lean(),
    Budget.effectiveFor(userId, month),
    Expense.find({ user: userId, date: { $gte: start, $lte: end } }).lean(),
    SavingsGoal.find({ user: userId }).lean(),
  ]);
  return buildSummary({ period, today, allowance: user?.monthlyAllowance, budget, expenses, goals });
}
