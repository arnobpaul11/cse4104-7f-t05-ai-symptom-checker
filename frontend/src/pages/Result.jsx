import { Link, useParams } from 'react-router-dom';
import { Hourglass } from 'lucide-react';
import { getAssessment, CHAT_BACKEND_READY } from '../api/chat.js';
import ResultView from '../components/ResultView.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui.jsx';
import { useAsync } from '../hooks/useAsync.js';

// Route: /history/:id/result. The Week 06 backend has no assessment endpoint, so this page shows an honest "awaiting" state.
// When CHAT_BACKEND_READY is true (Week 08) it renders the real assessment through <ResultView/>.
export default function Result() {
  const { id } = useParams();
  const a = useAsync(() => (CHAT_BACKEND_READY ? getAssessment(id) : Promise.resolve(null)), [id]);
  if (a.loading) return <div className="space-y-3 max-w-4xl"><Skeleton className="h-8 w-60" /><Skeleton className="h-24" /><Skeleton className="h-40" /></div>;
  if (a.error) return <ErrorState error={a.error} onRetry={a.reload} />;
  if (a.data) return <div className="max-w-5xl"><ResultView assessment={a.data} /></div>;
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Assessment result</h1>
      <div className="card"><EmptyState icon={Hourglass} title="Assessment details are not available yet" text="Urgency level, possible conditions, summary and next steps will be shown here once the AI assessment API is connected (Week 08). The current backend does not return assessment details." action={<Link to="/history" className="btn-outline">Back to history</Link>} /></div>
    </div>
  );
}
