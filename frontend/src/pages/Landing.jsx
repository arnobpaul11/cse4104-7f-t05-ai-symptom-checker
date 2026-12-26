import { Link } from 'react-router-dom';
import { Languages, ShieldCheck, FileText, MessageCircle, ListChecks, ClipboardCheck } from 'lucide-react';
import Disclaimer from '../components/Disclaimer.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  [Languages, 'Bangla and English', 'Type and read in your own language.'],
  [ShieldCheck, 'Safety first', 'A red-flag check is planned to run before the AI.'],
  [FileText, 'Share with your doctor', 'A PDF summary is planned for a later week.'],
];
const STEPS = [
  [MessageCircle, 'Describe your symptoms', 'Write in your own words, in Bangla or English.'],
  [ListChecks, 'Answer short questions', 'The assistant asks adaptive follow-up questions.'],
  [ClipboardCheck, 'See guidance', 'Possible conditions to consider, an urgency level and general next steps.'],
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-10 md:py-16 grid gap-10 lg:grid-cols-2 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">Describe how you feel.<br /><span className="text-teal-700">Know what to do next.</span></h1>
          <p className="mt-5 text-lg text-slate-500 max-w-xl">Chat in Bangla or English. Get possible conditions to consider, an urgency level, and general next steps.</p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Link to={isAuthenticated ? '/check' : '/register'} className="btn-primary h-12 px-6 text-base">Start a symptom check</Link>
            {!isAuthenticated && <Link to="/login" className="btn-outline h-12 px-6 text-base">I have an account</Link>}
          </div>
          <p className="mt-4 text-sm text-slate-500">Private history <span className="mx-1">|</span> Not a medical diagnosis</p>
        </div>
        <div className="rounded-card border border-slate-300 bg-slate-100 p-5 space-y-3" aria-label="Illustration of the chat flow">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">How a check looks (illustration)</p>
          <div className="max-w-[80%] rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm">Describe your symptoms in your own words.</div>
          <div className="max-w-[80%] ml-auto rounded-xl bg-teal-700 text-white px-4 py-3 text-sm">Your message appears here.</div>
          <div className="rounded-xl border border-slate-300 bg-white p-4"><span className="inline-block rounded-full bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-1">Urgency level</span>
            <p className="font-semibold mt-2">Possible conditions to consider</p><p className="text-sm text-slate-500">Results and next steps appear here after an assessment.</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 grid gap-4 md:grid-cols-3">
        {FEATURES.map(([Icon, t, d]) => (
          <div key={t} className="card p-5"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-teal-800"><Icon className="w-5 h-5" aria-hidden="true" /></span><h2 className="font-bold">{t}</h2></div><p className="text-sm text-slate-500 mt-3">{d}</p></div>
        ))}
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 scroll-mt-20">
        <h2 className="text-2xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map(([Icon, t, d], i) => (
            <li key={t} className="card p-5"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-white font-bold">{i + 1}</span><Icon className="w-5 h-5 text-teal-700" aria-hidden="true" /></div><h3 className="font-semibold mt-3">{t}</h3><p className="text-sm text-slate-500 mt-1">{d}</p></li>
          ))}
        </ol>
      </section>

      <section id="safety" className="mx-auto max-w-6xl px-4 pb-14 scroll-mt-20 space-y-4">
        <h2 className="text-2xl font-bold">Safety</h2>
        <p className="text-slate-500 max-w-3xl">This tool gives general information only. It does not diagnose, prescribe or replace a licensed doctor. If you think you are having an emergency, call 999 or go to the nearest hospital without waiting.</p>
        <Disclaimer />
        <Link to="/emergency" className="inline-block text-teal-700 font-semibold underline">What to do in an emergency</Link>
      </section>
    </>
  );
}
