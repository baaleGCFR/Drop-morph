import { Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CATEGORIES } from '../config/categories';
import { Container, Logo } from './ui';
import { ThemeToggle } from './ThemeToggle';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
  }`;

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/85">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="DropMorph home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {CATEGORIES.map((c) => (
            <NavLink key={c.slug} to={`/${c.slug}`} className={navClass}>
              {c.shortName}
            </NavLink>
          ))}
          <NavLink to="/blog" className={navClass}>
            Guides
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/#tools"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-500 hover:border-brand-500 hover:text-slate-800 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-100 md:inline-flex"
          >
            <Search className="h-4 w-4" aria-hidden /> Find a tool
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300 lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
          <nav className="grid gap-1" aria-label="Mobile">
            {CATEGORIES.map((c) => (
              <NavLink key={c.slug} to={`/${c.slug}`} className={navClass}>
                {c.name}
              </NavLink>
            ))}
            <NavLink to="/blog" className={navClass}>
              Guides
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
