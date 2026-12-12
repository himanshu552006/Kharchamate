import Expense from '../models/Expense.js';
import { HttpError } from '../middleware/errors.js';
import { loadSummary } from '../services/summaryService.js';
import { addDays, monthRange, utcToday } from '../utils/dates.js';
import { expenseQuerySchema, expenseSchema, summaryQuerySchema } from '../validators/schemas.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseExpense(body) {
  const data = expenseSchema.parse(body);
  // One day of slack: users ahead of UTC can already be on "tomorrow".
  if (data.date > addDays(utcToday(), 1)) throw new HttpError(400, 'date: cannot be in the future');
  return data;
}

export async function list(req, res) {
  const { month, category, q } = expenseQuerySchema.parse(req.query);
  const filter = { user: req.userId };
  if (month) {
    const { start, end } = monthRange(month);
    filter.date = { $gte: start, $lte: end };
  }
  if (category) filter.category = category;
  if (q) {
    const re = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: re }, { notes: re }];
  }
  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).limit(1000);
  res.json({ expenses });
}

export async function create(req, res) {
  const expense = await Expense.create({ ...parseExpense(req.body), user: req.userId });
  res.status(201).json({ expense });
}

export async function update(req, res) {
  // Filtering on `user` means nobody can edit another person's expense.
  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    parseExpense(req.body),
    { new: true, runValidators: true },
  );
  if (!expense) throw new HttpError(404, 'Expense not found');
  res.json({ expense });
}

export async function remove(req, res) {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!expense) throw new HttpError(404, 'Expense not found');
  res.status(204).end();
}

export async function summary(req, res) {
  const { period, today = utcToday() } = summaryQuerySchema.parse(req.query);
  res.json(await loadSummary(req.userId, period, today));
}
