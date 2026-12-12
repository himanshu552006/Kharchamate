import { useState } from 'react';
import { LuWallet } from 'react-icons/lu';
import { ThemeToggle } from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', monthlyAllowance: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isNew) await register({ ...form, monthlyAllowance: Number(form.monthlyAllowance) || 0 });
      else await login({ email: form.email, password: form.password });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="fixed top-3 right-3"><ThemeToggle /></div>
      <div className="card w-full max-w-sm">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <LuWallet className="text-indigo-600 dark:text-indigo-400" /> KharchaMate
        </h1>
        <p className="muted mt-1 mb-5">Track your pocket money and make it last the month.</p>
        <form onSubmit={submit} className="space-y-3">
          {isNew && (
            <label className="block">
              <span className="label">Name</span>
              <input className="input" required maxLength={60} autoComplete="name" value={form.name} onChange={set('name')} />
            </label>
          )}
          <label className="block">
            <span className="label">Email</span>
            <input className="input" type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input className="input" type="password" required minLength={isNew ? 8 : 1} maxLength={72} autoComplete={isNew ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} />
          </label>
          {isNew && (
            <label className="block">
              <span className="label">Monthly pocket money (₹)</span>
              <input className="input" type="number" min="0" step="0.01" value={form.monthlyAllowance} onChange={set('monthlyAllowance')} />
            </label>
          )}
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
        </form>
        <button className="mt-4 w-full text-sm text-indigo-600 dark:text-indigo-400" onClick={() => { setIsNew(!isNew); setError(''); }}>
          {isNew ? 'I already have an account' : 'New here? Create an account'}
        </button>
      </div>
    </main>
  );
}
