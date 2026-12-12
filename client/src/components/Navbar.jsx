import { useState } from 'react';
import { LuLogOut, LuMoon, LuPlus, LuWallet, LuSun, LuUser } from 'react-icons/lu';

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark);
    try {
      localStorage.setItem('km_theme', dark ? 'light' : 'dark');
    } catch {}
    setDark(!dark);
  };
  return (
    <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}>
      {dark ? <LuSun /> : <LuMoon />}
    </button>
  );
}

export default function Navbar({ name, onAdd, onProfile, onLogout }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
        <LuWallet className="size-6 text-indigo-600 dark:text-indigo-400" />
        <span className="text-lg font-bold">KharchaMate</span>
        <div className="ml-auto flex items-center gap-1">
          <button className="btn btn-primary" onClick={onAdd} aria-label="Add expense">
            <LuPlus /> <span className="hidden sm:inline">Add expense</span>
          </button>
          <ThemeToggle />
          <button className="icon-btn flex items-center gap-2" onClick={onProfile} aria-label="Profile">
            <LuUser /> <span className="hidden max-w-32 truncate text-sm md:inline">{name}</span>
          </button>
          <button className="icon-btn" onClick={onLogout} aria-label="Log out">
            <LuLogOut />
          </button>
        </div>
      </div>
    </header>
  );
}
