import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`flex items-center gap-2 font-bold ${light ? 'text-white' : 'text-slate-900'}`}>
      <span className={`flex h-8 w-8 items-center justify-center rounded-full ${light ? 'bg-white text-teal-700' : 'bg-teal-700 text-white'}`}><Plus className="w-5 h-5" strokeWidth={3} aria-hidden="true" /></span>
      <span>AI Symptom Checker</span>
    </Link>
  );
}
