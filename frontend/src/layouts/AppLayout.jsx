import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MessageSquarePlus, History, UserRound, LogOut, ChevronDown } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import LangToggle from '../components/LangToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';

const NAV = [['/dashboard', 'Dashboard', LayoutDashboard], ['/check', 'New check', MessageSquarePlus], ['/history', 'History', History], ['/profile', 'Profile', UserRound]];
const side = ({ isActive }) => `flex items-center gap-3 rounded-lg px-3 min-h-touch text-sm font-semibold ${isActive ? 'bg-teal-100 text-teal-800' : 'text-slate-900 hover:bg-slate-100'}`;
const tab = ({ isActive }) => `flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-[11px] font-semibold ${isActive ? 'text-teal-700' : 'text-slate-500'}`;

export default function AppLayout() {
  const { user, signOut } = useAuth(); const nav = useNavigate(); const [menu, setMenu] = useState(false);
  const out = async () => { await signOut(); nav('/login', { replace: true }); };
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-300 flex items-center justify-between px-3 sm:px-6">
        <Logo to="/dashboard" />
        <div className="flex items-center gap-2 sm:gap-4">
          <LangToggle />
          <div className="relative">
            <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu" className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-teal-800 text-sm font-bold">{initials(user?.full_name)}</span>
              <span className="hidden sm:block text-sm font-semibold max-w-[10rem] truncate">{user?.full_name}</span><ChevronDown className="w-4 h-4 text-slate-500 hidden sm:block" />
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 mt-2 w-48 card shadow-lg p-1 z-40" onMouseLeave={() => setMenu(false)}>
                <NavLink role="menuitem" to="/profile" onClick={() => setMenu(false)} className="block rounded px-3 py-2 text-sm hover:bg-slate-100">My profile</NavLink>
                <button role="menuitem" onClick={out} className="w-full text-left rounded px-3 py-2 text-sm text-red-600 hover:bg-red-50">Log out</button>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-slate-300 bg-white p-3 sticky top-16 h-[calc(100vh-4rem)]">
          <nav className="space-y-1" aria-label="Sidebar">{NAV.map(([to, t, Icon]) => <NavLink key={to} to={to} className={side}><Icon className="w-4 h-4" aria-hidden="true" />{t}</NavLink>)}</nav>
          <div className="mt-auto border-t border-slate-300 pt-3">
            <button onClick={out} className="flex items-center gap-3 rounded-lg px-3 min-h-touch text-sm w-full hover:bg-slate-100"><LogOut className="w-4 h-4" aria-hidden="true" />Log out</button>
            <p className="px-3 mt-2 text-xs text-slate-500">Not a medical device.<br />v0.7 | NUBT Khulna</p>
          </div>
        </aside>
        <main className="flex-1 min-w-0 p-3 sm:p-6 pb-24 md:pb-6"><Outlet /></main>
      </div>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 flex border-t border-slate-300 bg-white" aria-label="Bottom">
        {NAV.map(([to, t, Icon]) => <NavLink key={to} to={to} className={tab}><Icon className="w-5 h-5" aria-hidden="true" />{t}</NavLink>)}
      </nav>
    </div>
  );
}
