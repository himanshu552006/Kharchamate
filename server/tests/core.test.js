import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budgetLine, buildAlerts } from '../utils/alerts.js';
import { isValidDate, weekRange } from '../utils/dates.js';
import { forecast, healthScore } from '../utils/health.js';
import { sumMoney } from '../utils/money.js';
import { anonymizedSnapshot } from '../utils/snapshot.js';
import { buildSummary } from '../utils/summary.js';
import { ruleBasedTips } from '../utils/tips.js';

const exp = (amount, category, date, title = 'x') => ({ amount, category, date, title, notes: 'private note' });

test('money is summed without floating point drift', () => {
  assert.equal(sumMoney([0.1, 0.2]), 0.3);
});

test('dates: validation and Monday-based weeks across a month boundary', () => {
  assert.equal(isValidDate('2026-02-29'), false);
  assert.equal(isValidDate('2028-02-29'), true);
  assert.deepEqual(weekRange('2026-12-06'), { start: '2026-11-30', end: '2026-12-06' }); // a Sunday
});

test('budget levels switch at 80% and 100%', () => {
  assert.equal(budgetLine('Food', 1000, 799.99).level, 'ok');
  assert.equal(budgetLine('Food', 1000, 800).level, 'warning');
  assert.equal(budgetLine('Food', 1000, 999.99).level, 'warning');
  assert.equal(budgetLine('Food', 1000, 999.99).percent, 99.9);
  assert.equal(budgetLine('Food', 1000, 1000).level, 'exceeded');
  assert.equal(budgetLine('Food', 0, 500).level, 'none');
  assert.equal(buildAlerts({ overall: budgetLine('Overall', 100, 120), categories: [] })[0].id, 'Overall:exceeded');
});

test('forecast projects the daily burn rate over the month', () => {
  const f = forecast({ month: '2026-12', today: '2026-12-10', totalSpent: 2000, limit: 5000 });
  assert.equal(f.projected, 6200);
  assert.equal(f.projectedOver, 1200);
});

test('health score: steady and frugal beats overspending; no data gives null', () => {
  const good = healthScore({ allowance: 6000, limit: 5000, projected: 4000, dailyTotals: Array(10).fill(130) });
  const bad = healthScore({ allowance: 6000, limit: 5000, projected: 9000, dailyTotals: [3000, 0, 0, 0, 0, 0, 0, 0, 0, 0], categoriesOver: 2 });
  assert.equal(good.score, 100);
  assert.ok(bad.score < 20);
  assert.equal(healthScore({ allowance: 6000, limit: 0, projected: 0, dailyTotals: [0, 0] }).score, null);
});

test('summary: totals, remaining money, goals and weekly view', () => {
  const expenses = [exp(500, 'Food', '2026-11-30'), exp(300, 'Food', '2026-12-01'), exp(900, 'Travel', '2026-12-10')];
  const base = {
    today: '2026-12-10',
    allowance: 6000,
    budget: { overall: 1400, categories: { Food: 1000 } },
    expenses,
    goals: [{ contributions: [{ amount: 1000, date: '2026-12-05' }, { amount: 500, date: '2026-11-05' }] }],
  };
  const month = buildSummary({ ...base, period: 'month' });
  assert.equal(month.totalSpent, 1200); // November is excluded
  assert.equal(month.dailyAverage, 120);
  assert.equal(month.remaining, 3800); // 6000 - 1200 - 1000
  assert.equal(month.topCategory.name, 'Travel');
  assert.equal(month.trend.length, 31);
  assert.equal(month.alerts[0].id, 'Overall:warning');

  const week = buildSummary({ ...base, period: 'week', today: '2026-12-03' });
  assert.equal(week.totalSpent, 800); // includes 30 November
  assert.equal(week.monthSpent, 1200);
  assert.equal(week.trend.length, 7);
});

test('nothing personal is sent to the AI, and fallback tips work', () => {
  const expenses = [exp(900, 'Food', '2026-12-09', 'Dinner with Asha')];
  const summary = buildSummary({ period: 'month', today: '2026-12-10', allowance: 3000, budget: null, expenses });
  const snapshot = JSON.stringify(anonymizedSnapshot(summary, expenses, '2026-12-10'));
  assert.ok(!snapshot.includes('Asha') && !snapshot.includes('private note'));
  assert.ok(snapshot.includes('"weeklyTotalsOldestFirst":[0,0,0,900]'));
  const tips = ruleBasedTips(summary);
  assert.ok(tips.length >= 3 && tips.length <= 4);
});
