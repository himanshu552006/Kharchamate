import { money } from '../utils/format.js';

const color = (score) => (score >= 60 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444');

export default function HealthScore({ health, forecast }) {
  const { score, label, parts } = health;
  return (
    <section className="card">
      <h2 className="card-title">Financial health and forecast</h2>
      <div className="mt-3 flex flex-col items-center">
        {/* Semicircle gauge: pathLength="100" makes the dash length equal the score. */}
        <svg viewBox="0 0 120 70" className="w-52" role="img" aria-label={score === null ? label : `Health score ${score} out of 100, ${label}`}>
          <path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="var(--chart-grid)" strokeWidth="10" strokeLinecap="round" />
          {score > 0 && (
            <path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke={color(score)} strokeWidth="10" strokeLinecap="round" pathLength="100" strokeDasharray={`${score} 100`} />
          )}
          <text x="60" y="55" textAnchor="middle" fontSize="24" fontWeight="700" fill="currentColor">
            {score ?? '—'}
          </text>
        </svg>
        <p className="font-semibold">{label}</p>
      </div>
      {parts.length > 0 && (
        <ul className="muted mt-2 space-y-0.5">
          {parts.map((p) => (
            <li key={p.key} className="flex justify-between">
              <span>{p.label}</span>
              <span>{p.points} / {p.max}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
        <p className="muted">Projected spend by month end</p>
        <p className="text-2xl font-bold">{money(forecast.projected)}</p>
        <p className="muted">
          {money(forecast.dailyRate)} a day over {forecast.elapsedDays} of {forecast.totalDays} days
        </p>
        {forecast.projectedOver > 0 && (
          <p className="mt-1 text-sm font-medium text-red-600 dark:text-red-400">{money(forecast.projectedOver)} over your limit at this pace</p>
        )}
        {forecast.confidence === 'low' && <p className="muted mt-1 !text-xs">Early in the month, so this is a rough estimate.</p>}
      </div>
    </section>
  );
}
