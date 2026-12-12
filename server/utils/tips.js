// Rule-based tips, used when Gemini is not configured or unavailable.
import { formatINR, round2 } from './money.js';

const BY_CATEGORY = {
  Food: 'Try cooking or using the mess for a few more meals each week, and carry a water bottle and snacks.',
  Travel: 'Check for a student bus or metro pass, and share cab rides with classmates.',
  Shopping: 'Wait 48 hours before any non-essential purchase, and ask for student discounts.',
  Education: 'Borrow from the library or buy used books from seniors before buying new ones.',
  Others: 'Review "Others" and give frequent items a proper category so you can see where the money goes.',
};

export function ruleBasedTips({ categoryTotals, monthSpent, allowance, budget, forecast }) {
  const tips = [];
  const [top, amount] = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  if (amount > 0) {
    const share = Math.round((amount / monthSpent) * 100);
    tips.push({
      title: `${top} is ${share}% of your spending`,
      detail: `${BY_CATEGORY[top]} Cutting it by 15% would save about ${formatINR(amount * 0.15)}.`,
    });
  }
  if (forecast.projectedOver > 0) {
    const daysLeft = forecast.totalDays - forecast.elapsedDays;
    const perDay = daysLeft ? Math.max(0, round2((forecast.limit - monthSpent) / daysLeft)) : 0;
    tips.push({
      title: 'Slow your daily burn rate',
      detail: `At this pace you finish ${formatINR(forecast.projectedOver)} over. Aim for ${formatINR(perDay)} a day for the rest of the month.`,
    });
  }
  const tight = budget.categories.find((c) => c.level === 'exceeded' || c.level === 'warning');
  if (tight) {
    tips.push({
      title: `Pause ${tight.name} spending`,
      detail: `You have used ${tight.percent}% of that limit. Hold non-essential ${tight.name} purchases until next month.`,
    });
  }
  tips.push(
    allowance > 0
      ? { title: 'Save first, spend second', detail: `Move ${formatINR(allowance * 0.1)} (10% of your allowance) into a savings goal as soon as you receive it.` }
      : { title: 'Add your allowance', detail: 'Set your monthly pocket money in your profile to get remaining-balance and savings advice.' },
  );
  tips.push({ title: 'Do a weekly check-in', detail: 'Spend five minutes each Sunday reviewing the week and picking one expense to skip next week.' });
  return tips.slice(0, 4);
}
