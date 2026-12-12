import { useState } from 'react';
import { LuPencil } from 'react-icons/lu';
import { CATEGORIES } from '../utils/categories.js';
import { money } from '../utils/format.js';
import Modal from './Modal.jsx';

const BAR = { ok: 'bg-emerald-500', warning: 'bg-amber-500', exceeded: 'bg-red-500', none: 'bg-slate-300 dark:bg-slate-700' };

function Line({ line }) {
  const unset = line.level === 'none';
  return (
    <li>
      <div className="mb-1 flex justify-between gap-2 text-sm">
        <span className="font-medium">{line.name}</span>
        <span className="muted text-right">
          {unset
            ? `${money(line.spent)} spent · no limit`
            : `${money(line.spent)} of ${money(line.limit)} · ${line.remaining >= 0 ? `${money(line.remaining)} left` : `${money(-line.remaining)} over`}`}
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        role="progressbar"
        aria-label={`${line.name} budget`}
        aria-valuenow={Math.round(line.percent || 0)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`h-full rounded-full ${BAR[line.level]}`} style={{ width: `${Math.min(100, line.percent || 0)}%` }} />
      </div>
    </li>
  );
}

function BudgetModal({ status, month, onSave, onClose }) {
  const [form, setForm] = useState(() => ({
    Overall: status.overall.limit || '',
    ...Object.fromEntries(status.categories.map((c) => [c.name, c.limit || ''])),
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({
        month,
        overall: Number(form.Overall) || 0,
        categories: Object.fromEntries(CATEGORIES.map((c) => [c, Number(form[c]) || 0])),
      });
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Monthly spending limits" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="muted">Leave a box empty for no limit. Limits carry forward to later months until you change them.</p>
        {['Overall', ...CATEGORIES].map((name) => (
          <label key={name} className="flex items-center gap-3 text-sm">
            <span className="w-24 font-medium">{name}</span>
            <input className="input" type="number" min="0" step="0.01" placeholder="No limit" value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          </label>
        ))}
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>Save limits</button>
      </form>
    </Modal>
  );
}

export default function BudgetProgress({ status, month, onSave }) {
  const [editing, setEditing] = useState(false);
  return (
    <section className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="card-title">Monthly budget</h2>
        <button className="btn" onClick={() => setEditing(true)}>
          <LuPencil /> Set limits
        </button>
      </div>
      <ul className="space-y-3">
        {[status.overall, ...status.categories].map((line) => (
          <Line key={line.name} line={line} />
        ))}
      </ul>
      {editing && <BudgetModal status={status} month={month} onSave={onSave} onClose={() => setEditing(false)} />}
    </section>
  );
}
