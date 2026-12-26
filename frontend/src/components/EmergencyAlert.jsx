import { AlertTriangle, MapPin, Phone } from 'lucide-react';

// Emergency panel (design/06_emergency.png). Shown by the chat page when a future backend response flags a red flag.
// Contains only general safety guidance - no diagnosis. `reason` is the text the backend sends (optional).
export default function EmergencyAlert({ reason, source, onNewCheck }) {
  return (
    <section role="alert" aria-live="assertive" className="rounded-card border-2 border-red-600 bg-red-100 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 text-white"><AlertTriangle className="w-6 h-6" aria-hidden="true" /></span>
        <div>
          <h2 className="text-xl font-bold text-red-600">Seek emergency medical care now</h2>
          <p className="text-sm text-red-700 mt-1">{reason || 'Your message may describe a serious warning sign.'}</p>
        </div>
      </div>
      <ol className="mt-4 list-decimal pl-6 space-y-1 text-sm text-red-700 border-t border-red-300 pt-3">
        <li>Call 999 (national emergency service) or go to the nearest hospital.</li>
        <li>Do not wait for more questions. Ask someone nearby to stay with you.</li>
        <li>Do not drive yourself if you feel faint or have severe pain.</li>
      </ol>
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2">
        <a href="tel:999" className="btn-danger"><Phone className="w-4 h-4" />Call 999</a>
        <a href="https://www.google.com/maps/search/hospital+near+me" target="_blank" rel="noopener noreferrer" className="btn-danger-outline"><MapPin className="w-4 h-4" />Find nearest hospital</a>
        {source && <span className="text-xs italic text-red-700 sm:ml-2">{source}</span>}
        {onNewCheck && <button onClick={onNewCheck} className="btn-outline sm:ml-auto">Start a new check</button>}
      </div>
    </section>
  );
}
