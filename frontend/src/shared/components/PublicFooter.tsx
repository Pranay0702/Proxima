import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function PublicFooter() {
  return (
    <footer className="border-t border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-wrap items-center justify-between gap-6 text-sm text-slate-400">
        <Logo className="h-6 text-slate-200" />
        <nav className="flex gap-6">
          <Link to="/about" className="hover:text-slate-100">About</Link>
          <a href="https://github.com/Pranay0702/Proxima" target="_blank" rel="noreferrer" className="hover:text-slate-100">Source code</a>
        </nav>
        <span>© {new Date().getFullYear()} Proxima</span>
      </div>
    </footer>
  );
}
