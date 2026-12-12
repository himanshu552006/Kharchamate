import { LuCalendarDays, LuReceipt, LuTrophy, LuWallet } from 'react-icons/lu';
import { money } from '../utils/format.js';

export default function StatCards({ summary }) {
  const span = summary.period === 'week' ? 'this week' : 'this month';
  const cards = [
    { label: 'Total spent', value: money(summary.totalSpent), hint: `${summary.count} expenses ${span}`, icon: LuReceipt },
    {
      label: 'Remaining pocket money',
      value: summary.allowance ? money(summary.remaining) : 'Not set',
      hint: !summary.allowance
        ? 'Add your allowance in Profile'
        : summary.allocatedToGoals
          ? `${money(summary.allocatedToGoals)} moved to goals`
          : `of ${money(summary.allowance)} this month`,
      icon: LuWallet,
      danger: summary.allowance > 0 && summary.remaining < 0,
    },
    { label: 'Daily average', value: money(summary.dailyAverage), hint: `over ${summary.elapsedDays} days`, icon: LuCalendarDays },
    {
      label: 'Highest category',
      value: summary.topCategory?.name || '—',
      hint: summary.topCategory ? `${money(summary.topCategory.total)} ${span}` : 'No spending yet',
      icon: LuTrophy,
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, hint, icon: Icon, danger }) => (
        <div key={label} className="card">
          <div className="muted flex items-center justify-between gap-2">
            <span>{label}</span>
            <Icon className="shrink-0" />
          </div>
          <p className={`mt-2 truncate text-xl font-bold sm:text-2xl ${danger ? 'text-red-600 dark:text-red-400' : ''}`}>{value}</p>
          <p className="muted mt-1 !text-xs">{hint}</p>
        </div>
      ))}
    </div>
  );
}
