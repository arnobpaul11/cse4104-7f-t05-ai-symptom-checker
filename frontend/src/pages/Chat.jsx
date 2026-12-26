import { useEffect, useRef, useState } from 'react';
import { Send, Info } from 'lucide-react';
import { CHAT_BACKEND_READY, sendMessage } from '../api/chat.js';
import Disclaimer from '../components/Disclaimer.jsx';
import EmergencyAlert from '../components/EmergencyAlert.jsx';
import LangToggle from '../components/LangToggle.jsx';
import { Alert, Button } from '../components/ui.jsx';
import { useLang } from '../context/LangContext.jsx';
import { validateChatMessage } from '../utils/validators.js';

const GREETING = { en: 'Hello! Please describe your symptoms in your own words.', bn: 'হ্যালো! আপনার উপসর্গগুলো নিজের ভাষায় লিখুন।' };
const MAX = 2000;

// messages: {role: 'user'|'assistant'|'system'|'emergency', text}. Only the backend (Week 08) will add 'assistant'/'emergency'.
export default function Chat() {
  const { lang } = useLang();
  const [messages, setMessages] = useState([]); const [text, setText] = useState('');
  const [error, setError] = useState(''); const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' }); }, [messages]);

  const emergency = messages.find((m) => m.role === 'emergency');

  const send = async (e) => {
    e.preventDefault();
    const v = validateChatMessage(text); setError(v);
    if (v) return;
    if (!CHAT_BACKEND_READY) {
      // Honest behaviour: nothing is sent and no AI reply is invented.
      setMessages((m) => [...m.filter((x) => x.role !== 'system'), { role: 'system', text: 'Your message was not sent. The AI assessment service is not connected yet (planned for Week 08). Your text is kept below.' }]);
      return;
    }
    setSending(true);
    try {
      const reply = await sendMessage(null, text.trim(), lang);
      setMessages((m) => [...m, { role: 'user', text: text.trim() }, ...(reply ? [reply] : [])]); setText('');
    } catch (err) { setError(err.message); } finally { setSending(false); }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-3 h-[calc(100dvh-8.5rem)] md:h-[calc(100dvh-7rem)] min-h-[28rem]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-2xl font-bold">New symptom check</h1><p className="text-sm text-slate-500">Chat language: {lang === 'bn' ? 'Bangla' : 'English'}</p></div>
        <div className="flex items-center gap-2"><LangToggle label="Chat language" /><button className="btn-outline" disabled title="Needs the assessment API (Week 08)">Get result now</button></div>
      </div>
      <Disclaimer />
      {!CHAT_BACKEND_READY && (
        <Alert tone="slate"><span className="flex items-start gap-2"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><span><strong>AI assessment is awaiting backend integration.</strong> The backend currently has no chat or assessment endpoints (planned for Week 08), so the assistant cannot reply yet. This screen shows the interface only.</span></span></Alert>
      )}
      <section className="card flex-1 overflow-y-auto p-3 sm:p-5 space-y-4" aria-label="Conversation" aria-live="polite">
        <div className="flex gap-2 items-start"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800 text-xs font-bold">AI</span>
          <p lang={lang} className="rounded-xl bg-slate-100 px-4 py-3 max-w-[85%] sm:max-w-[70%]">{GREETING[lang]}</p></div>
        {messages.map((m, i) => m.role === 'user' ? (
          <p key={i} className="ml-auto max-w-[85%] sm:max-w-[70%] rounded-xl bg-teal-700 text-white px-4 py-3 whitespace-pre-wrap break-words">{m.text}</p>
        ) : m.role === 'emergency' ? <EmergencyAlert key={i} reason={m.text} source={m.source} onNewCheck={() => setMessages([])} />
        : m.role === 'system' ? <Alert key={i} tone="amber">{m.text}</Alert>
        : <div key={i} className="flex gap-2 items-start"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800 text-xs font-bold">AI</span><p className="rounded-xl bg-slate-100 px-4 py-3 max-w-[85%] sm:max-w-[70%] whitespace-pre-wrap">{m.text}</p></div>)}
        {sending && <div className="flex items-center gap-2 text-sm italic text-slate-500"><span className="flex gap-1 rounded-xl bg-slate-100 px-3 py-3" aria-hidden="true"><i className="dot h-2 w-2 rounded-full bg-slate-400" /><i className="dot h-2 w-2 rounded-full bg-slate-400" /><i className="dot h-2 w-2 rounded-full bg-slate-400" /></span>AI is thinking...</div>}
        <div ref={endRef} />
      </section>
      <form onSubmit={send} noValidate className="card p-3">
        {emergency ? (
          <div className="flex items-center justify-between gap-3"><p className="text-slate-500 text-sm">Input paused. Please get help first.</p><button type="button" className="btn-outline" onClick={() => setMessages([])}>Start a new check</button></div>
        ) : (
          <>
            <label htmlFor="msg" className="sr-only">Describe your symptoms</label>
            <div className="flex items-end gap-2">
              <textarea id="msg" rows={2} value={text} lang={lang} maxLength={MAX + 200} onChange={(e) => { setText(e.target.value); if (error) setError(''); }}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form.requestSubmit(); } }}
                aria-invalid={!!error} aria-describedby="msg-help" placeholder={lang === 'bn' ? 'এখানে লিখুন...' : 'Type your answer here...'} className={`input resize-none flex-1 ${error ? 'input-error' : ''}`} />
              <Button type="submit" loading={sending} className="h-11 px-5" aria-label="Send message"><Send className="w-4 h-4" /><span className="hidden sm:inline">Send</span></Button>
            </div>
            <div id="msg-help" className="flex justify-between text-xs mt-1"><span role="alert" className="text-red-600">{error}</span><span className={text.length > MAX ? 'text-red-600' : 'text-slate-500'}>{text.length} / {MAX}</span></div>
          </>
        )}
      </form>
    </div>
  );
}
