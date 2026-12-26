import { Link } from 'react-router-dom';
import EmergencyAlert from '../components/EmergencyAlert.jsx';

// Static safety guidance. This page does not assess anything - it only repeats general advice.
export default function EmergencyInfo() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-5">
      <h1 className="text-3xl font-bold">In an emergency</h1>
      <p className="text-slate-500">This website cannot treat anyone. If you or someone near you has a serious warning sign (for example severe chest pain, trouble breathing, heavy bleeding, sudden weakness or confusion, or loss of consciousness), get help immediately.</p>
      <EmergencyAlert reason="General guidance for any serious warning sign." />
      <Link to="/" className="text-teal-700 font-semibold underline">Back to home</Link>
    </div>
  );
}
