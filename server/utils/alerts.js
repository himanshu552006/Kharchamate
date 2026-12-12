import { CATEGORIES } from './categories.js';
import { formatINR, round2 } from './money.js';

export const WARNING_AT = 80;
export const EXCEEDED_AT = 100;

export function budgetLine(name, limit, spent) {
  if (!(limit > 0)) return { name, limit: 0, spent, remaining: null, percent: null, level: 'none' };
  const percent = (spent / limit) * 100;
  const level = percent >= EXCEEDED_AT ? 'exceeded' : percent >= WARNING_AT ? 'warning' : 'ok';
  // Floor to one decimal so 99.99% is never displayed as 100%.
  return { name, limit, spent, remaining: round2(limit - spent), percent: Math.floor(percent * 10) / 10, level };
}

export function budgetStatus(budget, totalSpent, totals) {
  return {
    overall: budgetLine('Overall', budget?.overall || 0, totalSpent),
    categories: CATEGORIES.map((c) => budgetLine(c, budget?.categories?.[c] || 0, totals[c] || 0)),
  };
}

export function buildAlerts(status) {
  return [status.overall, ...status.categories]
    .filter((l) => l.level === 'warning' || l.level === 'exceeded')
    .map((l) => ({
      id: `${l.name}:${l.level}`,
      level: l.level,
      scope: l.name,
      message:
        l.level === 'exceeded'
          ? `${l.name} budget used up: ${formatINR(l.spent)} of ${formatINR(l.limit)} (${l.percent}%)`
          : `${l.name} budget at ${l.percent}%: ${formatINR(l.remaining)} left`,
    }));
}
