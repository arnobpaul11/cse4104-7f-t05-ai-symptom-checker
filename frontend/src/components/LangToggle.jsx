import { useLang } from '../context/LangContext.jsx';
export default function LangToggle({ label = 'Language' }) {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border border-slate-300 bg-white p-0.5 text-xs font-bold">
      {[['en', 'EN'], ['bn', 'BN']].map(([v, t]) => (
        <button key={v} type="button" aria-pressed={lang === v} onClick={() => setLang(v)}
          className={`rounded-full px-3 py-1.5 min-w-[2.5rem] ${lang === v ? 'bg-teal-700 text-white' : 'text-slate-900 hover:bg-slate-100'}`}>{t}</button>
      ))}
    </div>
  );
}
