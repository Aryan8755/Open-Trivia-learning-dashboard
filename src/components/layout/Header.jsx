import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { GraduationCap, Menu, X } from 'lucide-react';
import { cx } from '../../utils/cx';

const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/setup', label: 'Start Quiz' },
  { to: '/history', label: 'Quiz History' },
];

function navClasses({ isActive }) {
  return cx(
    'rounded-lg px-3 py-2 text-sm transition-colors',
    isActive
      ? 'bg-primary-soft font-medium text-primary'
      : 'text-muted hover:bg-background hover:text-ink',
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isQuiz = pathname === '/quiz';

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="OpenTrivia home">
          <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-accent text-ink">
            <GraduationCap size={19} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">OpenTrivia</span>
        </Link>

        {!isQuiz && (
          <>
            <nav className="hidden items-center gap-1 sm:flex" aria-label="Main navigation">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={navClasses}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-faint hover:text-ink sm:hidden"
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </>
        )}
      </div>

      {!isQuiz && menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="animate-menu-in origin-top border-t border-line px-4 pb-3 pt-2 sm:hidden"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cx(
                  'block rounded-lg px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-primary-soft font-medium text-primary'
                    : 'text-muted hover:bg-background hover:text-ink',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
