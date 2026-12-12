import { useState } from 'react';
import { LuPencil, LuSearch, LuTrash2 } from 'react-icons/lu';
import { CATEGORIES } from '../utils/categories.js';
import { money, shortDate, todayLocal } from '../utils/format.js';
import CategoryBadge from './CategoryBadge.jsx';

export default function ExpenseTable({ expenses, month, onMonthChange, onEdit, onDelete }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const needle = query.trim().toLowerCase();
  const rows = expenses.filter(
    (e) => (!category || e.category === category) && (!needle || `${e.title} ${e.notes}`.toLowerCase().includes(needle)),
  );

  return (
    <section className="card">
      <h2 className="card-title mb-3">Expenses</h2>
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <LuSearch className="pointer-events-none absolute top-3 left-3 text-slate-400" />
          <input className="input !pl-9" placeholder="Search title or notes" aria-label="Search expenses" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className="input" aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input className="input" type="month" aria-label="Month" max={todayLocal().slice(0, 7)} value={month} onChange={(e) => e.target.value && onMonthChange(e.target.value)} />
      </div>

      {rows.length === 0 ? (
        <p className="muted py-8 text-center">{expenses.length ? 'Nothing matches those filters.' : 'No expenses in this month.'}</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((e) => (
            <li key={e._id} className="flex items-center gap-2 py-2.5 sm:gap-4">
              <span className="muted w-14 shrink-0">{shortDate(e.date)}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{e.title}</p>
                <CategoryBadge category={e.category} />
                {e.notes && <p className="muted truncate !text-xs">{e.notes}</p>}
              </div>
              <span className="text-sm font-semibold whitespace-nowrap">{money(e.amount)}</span>
              <div className="flex">
                <button className="icon-btn" onClick={() => onEdit(e)} aria-label={`Edit ${e.title}`}>
                  <LuPencil />
                </button>
                <button className="icon-btn btn-danger" onClick={() => onDelete(e)} aria-label={`Delete ${e.title}`}>
                  <LuTrash2 />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
