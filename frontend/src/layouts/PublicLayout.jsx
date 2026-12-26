import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import LangToggle from '../components/LangToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicLayout() {
  const [open, setOpen] = useState(false); const { isAuthenticated, isAdmin } = useAuth();
  const home = isAdmin ? '/admin' : '/dashboard';
  const links = [['/#how-it-works', 'How it works'], ['/#safety', 'Safety']];
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-300 bg-white">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-3 px-4 h-16">
          <Logo />
          <nav className="hidden md:flex items-center gap-6 text-sm" aria-label="Main">
            {links.map(([to, t]) => <a key={t} href={to} className="hover:text-teal-700">{t}</a>)}
            <LangToggle />
            {isAuthenticated ? <Link to={home} className="btn-primary">Go to {isAdmin ? 'admin' : 'dashboard'}</Link> : (<><Link to="/login" className="btn-outline">Log in</Link><Link to="/register" className="btn-primary">Register</Link></>)}
          </nav>
          <button className="md:hidden p-2" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <nav className="md:hidden border-t border-slate-300 px-4 py-3 space-y-3 bg-white" aria-label="Mobile">
            {links.map(([to, t]) => <a key={t} href={to} onClick={() => setOpen(false)} className="block py-2">{t}</a>)}
            <LangToggle />
            {isAuthenticated ? <Link to={home} className="btn-primary w-full">Go to {isAdmin ? 'admin' : 'dashboard'}</Link> : (<div className="grid grid-cols-2 gap-2"><Link to="/login" className="btn-outline">Log in</Link><Link to="/register" className="btn-primary">Register</Link></div>)}
          </nav>
        )}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-slate-300 px-4 py-6 text-sm text-slate-500">
        <div className="mx-auto max-w-6xl flex flex-wrap gap-x-4 gap-y-1">CSE 4104 project <span>|</span> NUBT Khulna <span>|</span> Team CSE4104-7F-T05</div>
      </footer>
    </div>
  );
}
