// Pure function that assembles the dashboard payload from plain data.
import { budgetStatus, buildAlerts } from './alerts.js';
import { monthOf, monthRange, weekRange } from './dates.js';
import { forecast, healthScore } from './health.js';
import { round2, sumMoney } from './money.js';
import { periodStats } from './stats.js';

export function buildSummary({ period, today, allowance = 0, budget, expenses, goals = [] }) {
  const month = monthOf(today);
  const range = period === 'week' ? weekRange(today) : monthRange(month);
  const monthStats = periodStats(expenses, monthRange(month), today);
  const current = period === 'week' ? periodStats(expenses, range, today) : monthStats;

  const allocated = sumMoney(
    goals.flatMap((g) => g.contributions || []).filter((c) => monthOf(c.date) === month).map((c) => c.amount),
  );
  const status = budgetStatus(budget, monthStats.totalSpent, monthStats.categoryTotals);
  const limit = budget?.overall || allowance;
  const projection = forecast({ month, today, totalSpent: monthStats.totalSpent, limit });
  const health = healthScore({
    allowance,
    limit: budget?.overall || 0,
    projected: projection.projected,
    dailyTotals: monthStats.trend.slice(0, monthStats.elapsedDays).map((d) => d.total),
    categoriesOver: status.categories.filter((c) => c.level === 'exceeded').length,
  });

  return {
    period,
    range,
    month,
    ...current,
    monthSpent: monthStats.totalSpent,
    monthCategoryTotals: monthStats.categoryTotals,
    allowance,
    allocatedToGoals: allocated,
    remaining: round2(allowance - monthStats.totalSpent - allocated),
    budget: status,
    alerts: buildAlerts(status),
    forecast: projection,
    health,
  };
}
