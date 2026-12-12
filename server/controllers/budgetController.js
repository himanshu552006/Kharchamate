import Budget from '../models/Budget.js';
import { monthOf, utcToday } from '../utils/dates.js';
import { budgetQuerySchema, budgetSchema } from '../validators/schemas.js';

export async function get(req, res) {
  const { month = monthOf(utcToday()) } = budgetQuerySchema.parse(req.query);
  res.json({ budget: await Budget.effectiveFor(req.userId, month) });
}

export async function upsert(req, res) {
  const { month, ...limits } = budgetSchema.parse(req.body);
  const budget = await Budget.findOneAndUpdate(
    { user: req.userId, month },
    limits,
    { new: true, upsert: true, runValidators: true },
  );
  res.json({ budget });
}
