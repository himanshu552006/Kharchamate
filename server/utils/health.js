import { dayOfMonth, daysInMonth } from './dates.js';
import { round2 } from './money.js';

const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** Month-end projection from the current average daily burn rate. */
export function forecast({ month, today, totalSpent, limit }) {
  const totalDays = daysInMonth(month);
  const thisMonth = today.slice(0, 7);
  const elapsed = month < thisMonth ? totalDays : month > thisMonth ? 0 : dayOfMonth(today);
  const dailyRate = elapsed ? totalSpent / elapsed : 0;
  const projected = round2(dailyRate * totalDays);
  return {
    projected,
    dailyRate: round2(dailyRate),
    elapsedDays: elapsed,
    totalDays,
    limit: limit || 0,
    projectedOver: limit > 0 ? round2(Math.max(0, projected - limit)) : 0,
    confidence: elapsed >= 10 ? 'good' : elapsed >= 5 ? 'fair' : 'low',
  };
}

/**
 * Financial Health Score (0-100):
 *   Budget adherence  50  full if the projection fits the limit, zero at 150% of it;
 *                         minus 5 per category already over its limit
 *   Savings rate      30  full when 20% or more of income is projected to be left over
 *   Consistency       20  lower when spending arrives in large spikes
 * A part with no data to judge it (e.g. no allowance) is left out and the rest rescaled.
 */
export function healthScore({ allowance, limit, projected, dailyTotals, categoriesOver = 0 }) {
  const spentSomething = dailyTotals.some((v) => v > 0);
  const target = limit > 0 ? limit : allowance;
  if (!spentSomething || !(target > 0)) {
    return { score: null, label: 'Not enough data', parts: [] };
  }

  const parts = [];
  const ratio = projected / target;
  const adherence = 50 * clamp((1.5 - ratio) / 0.5) - 5 * categoriesOver;
  parts.push({ key: 'adherence', label: 'Budget adherence', max: 50, points: clamp(adherence, 0, 50) });

  if (allowance > 0) {
    const savingsRate = (allowance - projected) / allowance;
    parts.push({ key: 'savings', label: 'Savings rate', max: 30, points: 30 * clamp(savingsRate / 0.2) });
  }

  // Coefficient of variation needs a few days before it means anything.
  if (dailyTotals.length >= 5) {
    const mean = dailyTotals.reduce((a, b) => a + b, 0) / dailyTotals.length;
    const variance = dailyTotals.reduce((a, b) => a + (b - mean) ** 2, 0) / dailyTotals.length;
    const cv = Math.sqrt(variance) / mean;
    parts.push({ key: 'consistency', label: 'Consistency', max: 20, points: 20 * clamp(1 - (cv - 0.5) / 2) });
  }

  const earned = parts.reduce((a, p) => a + p.points, 0);
  const possible = parts.reduce((a, p) => a + p.max, 0);
  const score = Math.round((earned / possible) * 100);
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Needs attention' : 'At risk';
  return { score, label, parts: parts.map((p) => ({ ...p, points: Math.round(p.points) })) };
}
