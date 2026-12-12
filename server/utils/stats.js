import { CATEGORIES } from './categories.js';
import { eachDay } from './dates.js';
import { round2, sumMoney } from './money.js';

export function categoryTotals(expenses) {
  return Object.fromEntries(
    CATEGORIES.map((c) => [c, sumMoney(expenses.filter((e) => e.category === c).map((e) => e.amount))]),
  );
}

/** One entry per day in [start, end], including zero-spend days. */
export function dailyTrend(expenses, start, end) {
  const byDay = new Map();
  for (const e of expenses) byDay.set(e.date, sumMoney([byDay.get(e.date) || 0, e.amount]));
  return eachDay(start, end).map((date) => ({ date, total: byDay.get(date) || 0 }));
}

/** Totals for a period. `today` limits the daily average to days that have happened. */
export function periodStats(expenses, { start, end }, today) {
  const inRange = expenses.filter((e) => e.date >= start && e.date <= end);
  const totals = categoryTotals(inRange);
  const totalSpent = sumMoney(inRange.map((e) => e.amount));
  const lastDay = today < end ? today : end;
  const elapsedDays = lastDay < start ? 0 : eachDay(start, lastDay).length;
  const [topName, topTotal] = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];

  return {
    totalSpent,
    count: inRange.length,
    elapsedDays,
    dailyAverage: elapsedDays ? round2(totalSpent / elapsedDays) : 0,
    topCategory: topTotal > 0 ? { name: topName, total: topTotal } : null,
    categoryTotals: totals,
    trend: dailyTrend(inRange, start, end),
  };
}
