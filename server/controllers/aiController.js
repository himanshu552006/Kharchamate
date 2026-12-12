import Expense from '../models/Expense.js';
import { HttpError } from '../middleware/errors.js';
import { generateTips, isConfigured, structureReceipt } from '../services/gemini.js';
import { loadSummary } from '../services/summaryService.js';
import { addDays, utcToday } from '../utils/dates.js';
import { anonymizedSnapshot } from '../utils/snapshot.js';
import { ruleBasedTips } from '../utils/tips.js';
import { insightsSchema, receiptSchema } from '../validators/schemas.js';

export async function insights(req, res) {
  const { today = utcToday() } = insightsSchema.parse(req.body ?? {});
  const [summary, recent] = await Promise.all([
    loadSummary(req.userId, 'month', today),
    Expense.find({ user: req.userId, date: { $gte: addDays(today, -27), $lte: today } }).select('amount date').lean(),
  ]);
  if (!summary.monthSpent && !recent.length) throw new HttpError(400, 'Add a few expenses first');

  if (isConfigured()) {
    try {
      return res.json({ source: 'gemini', tips: await generateTips(anonymizedSnapshot(summary, recent, today)) });
    } catch (err) {
      console.warn('Gemini insights failed, using built-in tips:', err.message);
    }
  }
  res.json({ source: 'rules', tips: ruleBasedTips(summary) });
}

export async function parseReceipt(req, res) {
  const { text } = receiptSchema.parse(req.body);
  // An expected situation, so reply directly instead of logging it as a server error.
  if (!isConfigured()) return res.status(503).json({ message: 'AI parsing is not configured' });
  try {
    res.json({ receipt: await structureReceipt(text) });
  } catch (err) {
    console.warn('Gemini receipt parsing failed:', err.message);
    throw new HttpError(502, 'AI parsing failed');
  }
}
