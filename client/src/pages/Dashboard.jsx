import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import AIAdvisorCard from '../components/AIAdvisorCard.jsx';
import AlertBanner from '../components/AlertBanner.jsx';
import BudgetProgress from '../components/BudgetProgress.jsx';
import ExpenseFormModal from '../components/ExpenseFormModal.jsx';
import ExpenseTable from '../components/ExpenseTable.jsx';
import HealthScore from '../components/HealthScore.jsx';
import Navbar from '../components/Navbar.jsx';
import ProfileModal from '../components/ProfileModal.jsx';
import SavingsGoals from '../components/SavingsGoals.jsx';
import SpendingCharts from '../components/SpendingCharts.jsx';
import StatCards from '../components/StatCards.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { todayLocal } from '../utils/format.js';

export default function Dashboard() {
  const { user, logout, updateProfile } = useAuth();
  const toast = useToast();
  const [period, setPeriod] = useState('month');
  const [month, setMonth] = useState(todayLocal().slice(0, 7));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new
  const [profileOpen, setProfileOpen] = useState(false);
  const latest = useRef(0);
  const seenAlerts = useRef(new Set());

  const load = useCallback(async () => {
    const ticket = ++latest.current;
    try {
      const [summary, list, goalList] = await Promise.all([api.summary(period, todayLocal()), api.expenses(month), api.goals()]);
      if (ticket !== latest.current) return; // a newer request has superseded this one
      setData({ summary, expenses: list.expenses, goals: goalList.goals });
      setError('');
    } catch (err) {
      if (ticket === latest.current) setError(err.message);
    }
  }, [period, month]);

  useEffect(() => {
    load();
  }, [load, user.monthlyAllowance]);

  // Toast each budget alert once, when it first appears or escalates.
  useEffect(() => {
    for (const alert of data?.summary.alerts || []) {
      const key = `${data.summary.month}:${alert.id}`;
      if (seenAlerts.current.has(key)) continue;
      seenAlerts.current.add(key);
      toast(alert.message, alert.level === 'exceeded' ? 'error' : 'warning');
    }
  }, [data, toast]);

  /** Run a change, refresh the dashboard, and report the outcome. */
  async function act(change, message) {
    try {
      await change();
      await load();
      toast(message);
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  }

  const saveExpense = async (body, id) => {
    await api.saveExpense(body, id); // errors are shown inside the form
    setMonth(body.date.slice(0, 7));
    await load();
    toast(id ? 'Expense updated' : 'Expense added');
  };
  const saveBudget = async (body) => {
    await api.saveBudget(body);
    await load();
    toast('Limits saved');
  };

  return (
    <>
      <Navbar name={user.name} onAdd={() => setEditing(null)} onProfile={() => setProfileOpen(true)} onLogout={logout} />
      <main className="mx-auto max-w-6xl space-y-4 px-4 py-4 pb-24">
        {error && (
          <div className="error-text flex items-center justify-between gap-2">
            {error} <button className="btn" onClick={load}>Retry</button>
          </div>
        )}
        {!data ? (
          !error && <p className="muted py-20 text-center">Loading your dashboard…</p>
        ) : (
          <>
            <AlertBanner alerts={data.summary.alerts} />
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold">Overview</h1>
              <div className="flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700" role="group" aria-label="Summary period">
                {['week', 'month'].map((p) => (
                  <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p} className={`rounded-md px-3 py-1 text-sm font-medium ${period === p ? 'bg-indigo-600 text-white dark:bg-indigo-500' : ''}`}>
                    {p === 'week' ? 'Weekly' : 'Monthly'}
                  </button>
                ))}
              </div>
            </div>
            <StatCards summary={data.summary} />
            <SpendingCharts summary={data.summary} />
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="min-w-0 space-y-4 lg:col-span-2">
                <ExpenseTable
                  expenses={data.expenses}
                  month={month}
                  onMonthChange={setMonth}
                  onEdit={setEditing}
                  onDelete={(e) => window.confirm(`Delete "${e.title}"?`) && act(() => api.deleteExpense(e._id), 'Expense deleted')}
                />
                <AIAdvisorCard />
              </div>
              <div className="min-w-0 space-y-4">
                <BudgetProgress status={data.summary.budget} month={data.summary.month} onSave={saveBudget} />
                <HealthScore health={data.summary.health} forecast={data.summary.forecast} />
                <SavingsGoals
                  goals={data.goals}
                  remaining={data.summary.remaining}
                  onCreate={(body) => act(() => api.createGoal(body), 'Goal created')}
                  onContribute={(id, amount) => act(() => api.contribute(id, { amount, date: todayLocal() }), amount > 0 ? 'Money set aside' : 'Money withdrawn')}
                  onDelete={(g) => window.confirm(`Delete "${g.name}"? Money set aside this month returns to your balance.`) && act(() => api.deleteGoal(g._id), 'Goal deleted')}
                />
              </div>
            </div>
          </>
        )}
      </main>
      {editing !== undefined && <ExpenseFormModal expense={editing} onSave={saveExpense} onClose={() => setEditing(undefined)} />}
      {profileOpen && <ProfileModal user={user} onSave={updateProfile} onClose={() => setProfileOpen(false)} />}
    </>
  );
}
