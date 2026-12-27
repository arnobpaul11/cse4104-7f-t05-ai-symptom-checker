import { Construction } from 'lucide-react';
import { EmptyState } from '../components/ui.jsx';

export default function AdminContent() {
  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-2xl font-bold">Content &amp; rules</h1>
      <div className="card"><EmptyState icon={Construction} title="Not available yet" text="Editing disclaimer text and red-flag rules needs admin APIs (M1, M4-M6) that the backend has not implemented. They are planned for Week 09. Nothing on this page changes data." /></div>
    </div>
  );
}
