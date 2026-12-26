import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { getContent } from '../api/content.js';
import { useLang } from '../context/LangContext.jsx';

// Shows the DISCLAIMER text maintained in the database (GET /content, public). Falls back to fixed text if the call fails.
const FALLBACK = {
  en: 'Information and guidance only. Not a medical diagnosis. It does not replace a licensed doctor. In an emergency, seek medical care immediately (call 999).',
  bn: 'এটি শুধু তথ্য ও দিকনির্দেশনার জন্য। এটি চিকিৎসা নির্ণয় নয়। জরুরি অবস্থায় অবিলম্বে চিকিৎসা নিন (৯৯৯)।',
};
const cache = {};

export default function Disclaimer({ className = '' }) {
  const { lang } = useLang();
  const [text, setText] = useState(cache[lang] || FALLBACK[lang]);
  useEffect(() => {
    let live = true;
    if (cache[lang]) { setText(cache[lang]); return undefined; }
    setText(FALLBACK[lang]);
    getContent('DISCLAIMER', lang).then((c) => { if (c?.body) { cache[lang] = c.body; if (live) setText(c.body); } }).catch(() => {});
    return () => { live = false; };
  }, [lang]);
  return (
    <div role="note" lang={lang} className={`flex items-start gap-2 rounded-lg border border-amber-500 bg-amber-100 px-3 py-2 text-sm text-amber-700 ${className}`}>
      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><span>{text}</span>
    </div>
  );
}
