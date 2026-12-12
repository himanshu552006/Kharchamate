import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CATEGORIES, CATEGORY_META } from '../utils/categories.js';
import { compactMoney, money, shortDate } from '../utils/format.js';
import { groupByWeek } from '../utils/trend.js';

const tooltipStyle = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--chart-grid)', borderRadius: 8, fontSize: 13 },
  itemStyle: { color: 'inherit' },
  formatter: (value, name) => [money(value), name],
};

export default function SpendingCharts({ summary }) {
  const [grouping, setGrouping] = useState('day');
  const weekly = summary.period === 'month' && grouping === 'week';
  const trend = (weekly ? groupByWeek(summary.trend) : summary.trend).map((d) => ({
    ...d,
    label: weekly ? `From ${shortDate(d.date)}` : shortDate(d.date),
  }));
  const slices = CATEGORIES.map((name) => ({ name, value: summary.categoryTotals[name], fill: CATEGORY_META[name].color })).filter(
    (s) => s.value > 0,
  );

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <section className="card lg:col-span-2">
        <h2 className="card-title">Where it went</h2>
        {slices.length === 0 ? (
          <p className="muted py-16 text-center">No spending in this period yet.</p>
        ) : (
          <>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={slices} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" stroke="var(--surface)" strokeWidth={2} />
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* The legend doubles as the data table, so colour is never the only cue. */}
            <ul className="mt-3 space-y-1.5 text-sm">
              {slices.map((s) => (
                <li key={s.name} className="flex items-center gap-2">
                  <span className="size-3 rounded-sm" style={{ background: s.fill }} />
                  <span>{s.name}</span>
                  <span className="ml-auto font-medium">{money(s.value)}</span>
                  <span className="muted w-10 text-right">{Math.round((s.value / summary.totalSpent) * 100)}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="card lg:col-span-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="card-title">Spending trend</h2>
          {summary.period === 'month' && (
            <select className="input !w-auto" value={grouping} onChange={(e) => setGrouping(e.target.value)} aria-label="Group trend by">
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
            </select>
          )}
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ left: -8, right: 4, top: 4 }}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--chart-text)' }} tickLine={false} axisLine={false} minTickGap={12} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--chart-text)' }} tickFormatter={compactMoney} tickLine={false} axisLine={false} />
              <Tooltip {...tooltipStyle} cursor={{ fill: 'var(--chart-grid)', opacity: 0.4 }} />
              <Bar dataKey="total" name="Spent" fill="var(--chart-bar)" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
