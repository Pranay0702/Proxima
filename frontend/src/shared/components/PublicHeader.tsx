import { Link } from 'react-router-dom';
import DemoButton from './DemoButton';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

const mainLink = 'px-4 py-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors';

export const isLoggedIn = () => Boolean(localStorage.getItem('token') && localStorage.getItem('currentUser'));

export default function PublicHeader() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-slate-800/80 bg-canvas/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="text-slate-50"><Logo className="h-7" /></Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link to="/about" className="hidden sm:block px-3 py-2 text-sm font-medium text-slate-300 hover:text-slate-50">About</Link>
          {isLoggedIn() ? (
            <Link to="/home" className={mainLink}>Go to feed</Link>
          ) : (
            <>
              <DemoButton className="hidden sm:block px-3 py-2 text-sm font-medium text-slate-300 hover:text-slate-50 disabled:opacity-50" />
              <Link to="/login" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-slate-50">Sign in</Link>
              <Link to="/register" className={mainLink}>Join now</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
