import { LuCircleAlert, LuTriangleAlert } from 'react-icons/lu';

export default function AlertBanner({ alerts }) {
  if (!alerts.length) return null;
  const exceeded = alerts.some((a) => a.level === 'exceeded');
  const Icon = exceeded ? LuCircleAlert : LuTriangleAlert;
  const tone = exceeded
    ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200'
    : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200';
  return (
    <div role="alert" className={`flex gap-3 rounded-2xl border p-4 ${tone}`}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-semibold">{exceeded ? 'Budget exceeded' : 'Close to your budget'}</p>
        <ul className="text-sm">
          {alerts.map((a) => (
            <li key={a.id}>{a.message}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
