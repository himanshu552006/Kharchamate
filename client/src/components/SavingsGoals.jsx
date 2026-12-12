import { useState } from 'react';
import { LuTarget, LuTrash2 } from 'react-icons/lu';
import { money } from '../utils/format.js';

function Goal({ goal, onContribute, onDelete }) {
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const percent = Math.min(100, Math.floor((goal.saved / goal.target) * 100));

  async function move(sign) {
    const value = Number(amount);
    if (!(value > 0)) return;
    setBusy(true);
    if (await onContribute(goal._id, sign * value)) setAmount('');
    setBusy(false);
  }

  return (
    <li className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
      <div className="flex items-center gap-2">
        <span className="truncate text-sm font-medium">{goal.name}</span>
        <span className="muted ml-auto whitespace-nowrap">{percent >= 100 ? 'Reached' : `${percent}%`}</span>
        <button className="icon-btn btn-danger !p-1" onClick={() => onDelete(goal)} aria-label={`Delete goal ${goal.name}`}>
          <LuTrash2 />
        </button>
      </div>
      <div className="my-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${percent}%` }} />
      </div>
      <p className="muted">{money(goal.saved)} of {money(goal.target)}</p>
      <div className="mt-2 flex gap-2">
        <input className="input" type="number" min="0.01" step="0.01" placeholder="Amount" aria-label={`Amount for ${goal.name}`} value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button className="btn btn-primary" disabled={busy} onClick={() => move(1)}>Add</button>
        <button className="btn" disabled={busy || goal.saved <= 0} onClick={() => move(-1)}>Withdraw</button>
      </div>
    </li>
  );
}

export default function SavingsGoals({ goals, remaining, onCreate, onContribute, onDelete }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (await onCreate({ name, target: Number(target) })) {
      setName('');
      setTarget('');
    }
  }

  return (
    <section className="card">
      <h2 className="card-title flex items-center gap-2"><LuTarget /> Savings goals</h2>
      <p className="muted mb-3">{money(Math.max(0, remaining))} left over to allocate this month</p>
      <ul className="space-y-3">
        {goals.map((g) => (
          <Goal key={g._id} goal={g} onContribute={onContribute} onDelete={onDelete} />
        ))}
      </ul>
      <form onSubmit={submit} className="mt-3 grid grid-cols-[1fr_6rem_auto] gap-2">
        <input className="input" required maxLength={60} placeholder="New headphones" aria-label="Goal name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input" required type="number" min="1" step="0.01" placeholder="₹3000" aria-label="Target amount" value={target} onChange={(e) => setTarget(e.target.value)} />
        <button className="btn">Create</button>
      </form>
    </section>
  );
}
