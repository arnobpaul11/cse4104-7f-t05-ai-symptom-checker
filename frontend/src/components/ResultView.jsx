import { CheckSquare } from 'lucide-react';
import Disclaimer from './Disclaimer.jsx';
import { URGENCY } from '../utils/format.js';

// Presentation of an assessment (design/07_result.png). Pure component: it renders whatever `assessment` it is given.
// Expected shape (Week 08 contract is NOT final): { urgency_level, urgency_note?, summary?, conditions: [{name, description?}], next_steps: [string] }
const TONE = { green: 'border-green-600 bg-green-50 text-green-700', amber: 'border-amber-500 bg-amber-100 text-amber-700', red: 'border-red-600 bg-red-100 text-red-600' };

export default function ResultView({ assessment, title, date }) {
  const u = URGENCY[assessment.urgency_level];
  const conditions = assessment.conditions || []; const steps = assessment.next_steps || [];
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Assessment result</h1>{(title || date) && <p className="text-sm text-slate-500">{[title, date].filter(Boolean).join(' | ')}</p>}</div>
      <div className={`rounded-card border-2 p-4 sm:p-5 ${TONE[u?.tone] || 'border-slate-300 bg-white'}`}>
        <p className="text-sm">Suggested urgency</p>
        <p className="text-2xl sm:text-3xl font-bold">{u?.label || 'Not available'}</p>
        {assessment.urgency_note && <p className="text-sm mt-1">{assessment.urgency_note}</p>}
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <section className="card p-4 lg:col-span-3"><h2 className="font-semibold mb-3">Possible conditions to consider</h2>
          <ul className="space-y-3">{conditions.map((c, i) => (
            <li key={i} className="rounded-lg bg-slate-100 p-3"><div className="flex justify-between gap-2"><span className="font-semibold">{c.name}</span><span className="text-xs font-bold bg-teal-100 text-teal-800 rounded-full px-2 py-0.5 h-fit">{i + 1}</span></div>{c.description && <p className="text-sm text-slate-500 mt-1">{c.description}</p>}</li>
          ))}</ul>
        </section>
        <section className="card p-4 lg:col-span-2"><h2 className="font-semibold mb-3">General next steps</h2>
          <ul className="space-y-3">{steps.map((s, i) => <li key={i} className="flex gap-2 text-sm"><CheckSquare className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />{s}</li>)}</ul>
        </section>
      </div>
      {assessment.summary && <p className="card p-4 text-sm"><span className="font-semibold">Summary: </span>{assessment.summary}</p>}
      <Disclaimer />
    </div>
  );
}
