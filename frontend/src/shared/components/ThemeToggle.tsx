import { Moon, Sun } from 'lucide-react';
import { setTheme, useTheme } from '../theme';

export default function ThemeToggle() {
  const next = useTheme() === 'dark' ? 'light' : 'dark';
  const Icon = next === 'light' ? Sun : Moon;
  const label = `Switch to ${next} mode`;
  return (
    <button type="button" aria-label={label} title={label} onClick={() => setTheme(next)} className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors">
      <Icon className="h-5 w-5 md:h-4 md:w-4" />
    </button>
  );
}
