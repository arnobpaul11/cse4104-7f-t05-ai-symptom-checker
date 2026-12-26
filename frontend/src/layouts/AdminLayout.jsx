import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, FileText } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [['/admin', 'Overview', LayoutDashboard, true], ['/admin/users', 'Users', Users, false], ['/admin/content', 'Content & rules', FileText, false]];
const link = ({ isActive }) => `flex items-center gap-2 rounded-lg px-3 min-h-touch text-sm font-semibold whitespace-nowrap ${isActive ? 'bg-teal-100 text-teal-800' : 'text-slate-900 hover:bg-slate-100'}`;

export default function AdminLayout() {
  const { user, signOut } = useAuth(); const nav = useNavigate();
  const out = async () => { await signOut(); nav('/login', { replace: true }); };
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 h-16 bg-slate-900 text-white flex items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex items-center gap-3"><Logo to="/admin" light /><span className="rounded-full bg-teal-100 text-teal-800 text-xs font-bold px-3 py-1">ADMIN</span></div>
        <div className="flex items-center gap-3 text-sm"><span className="hidden sm:block truncate max-w-[16rem]">{user?.full_name}</span>
          <button onClick={out} className="rounded-lg border border-slate-600 px-3 min-h-touch hover:bg-slate-800">Log out</button></div>
      </header>
      <nav className="md:hidden flex gap-1 overflow-x-auto bg-white border-b border-slate-300 px-2 py-1" aria-label="Admin">
        {NAV.map(([to, t, Icon, end]) => <NavLink key={to} to={to} end={end} className={link}><Icon className="w-4 h-4" aria-hidden="true" />{t}</NavLink>)}
      </nav>
      <div className="flex flex-1">
        <aside className="hidden md:block w-60 shrink-0 border-r border-slate-300 bg-white p-3"><nav className="space-y-1" aria-label="Admin sidebar">
          {NAV.map(([to, t, Icon, end]) => <NavLink key={to} to={to} end={end} className={link}><Icon className="w-4 h-4" aria-hidden="true" />{t}</NavLink>)}</nav></aside>
        <main className="flex-1 min-w-0 p-3 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
