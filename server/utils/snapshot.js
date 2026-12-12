import { addDays } from './dates.js';
import { sumMoney } from './money.js';

/**
 * The ONLY data sent to Gemini for insights: numbers per category and per week.
 * No name, email, user id, expense titles, merchants or notes.
 */
export function anonymizedSnapshot(summary, recentExpenses, today) {
  const weeklyTotalsLast4 = [3, 2, 1, 0].map((w) => {
    const end = addDays(today, -7 * w);
    const start = addDays(end, -6);
    return sumMoney(recentExpenses.filter((e) => e.date >= start && e.date <= end).map((e) => e.amount));
  });
  return {
    currency: 'INR',
    monthlyAllowance: summary.allowance,
    spentThisMonth: summary.monthSpent,
    categoryTotals: summary.monthCategoryTotals,
    categoryLimits: Object.fromEntries(summary.budget.categories.map((c) => [c.name, c.limit])),
    overallLimit: summary.budget.overall.limit,
    projectedMonthEnd: summary.forecast.projected,
    daysElapsed: summary.forecast.elapsedDays,
    daysInMonth: summary.forecast.totalDays,
    weeklyTotalsOldestFirst: weeklyTotalsLast4,
  };
}
