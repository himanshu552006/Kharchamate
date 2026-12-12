import SavingsGoal from '../models/SavingsGoal.js';
import { HttpError } from '../middleware/errors.js';
import { loadSummary } from '../services/summaryService.js';
import { formatINR, toPaise } from '../utils/money.js';
import { contributionSchema, goalSchema } from '../validators/schemas.js';

const findOwned = async (req) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.userId });
  if (!goal) throw new HttpError(404, 'Goal not found');
  return goal;
};

export async function list(req, res) {
  res.json({ goals: await SavingsGoal.find({ user: req.userId }).sort({ createdAt: 1 }) });
}

export async function create(req, res) {
  const goal = await SavingsGoal.create({ ...goalSchema.parse(req.body), user: req.userId });
  res.status(201).json({ goal });
}

export async function update(req, res) {
  const goal = await findOwned(req);
  goal.set(goalSchema.parse(req.body));
  await goal.save();
  res.json({ goal });
}

export async function remove(req, res) {
  await (await findOwned(req)).deleteOne();
  res.status(204).end();
}

/** Allocate leftover pocket money to a goal (negative amount = withdraw). */
export async function contribute(req, res) {
  const { amount, date } = contributionSchema.parse(req.body);
  const goal = await findOwned(req);

  if (amount > 0) {
    const { remaining } = await loadSummary(req.userId, 'month', date);
    if (toPaise(amount) > toPaise(remaining)) {
      throw new HttpError(400, `Only ${formatINR(Math.max(0, remaining))} is left over this month`);
    }
  } else if (toPaise(-amount) > toPaise(goal.saved)) {
    throw new HttpError(400, `This goal only holds ${formatINR(goal.saved)}`);
  }

  goal.contributions.push({ amount, date });
  await goal.save();
  res.json({ goal });
}
