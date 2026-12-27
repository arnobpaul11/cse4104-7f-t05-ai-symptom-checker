export function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
export const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || '?';
export const firstName = (name = '') => name.trim().split(/\s+/)[0] || '';

// Backend urgency_level values: SELF_CARE | SEE_DOCTOR_SOON | EMERGENCY (null while no assessment). See design/00_design_system.png.
export const URGENCY = {
  SELF_CARE: { label: 'Self-care', tone: 'green' },
  SEE_DOCTOR_SOON: { label: 'See a doctor soon', tone: 'amber' },
  EMERGENCY: { label: 'Emergency', tone: 'red' },
};
// Backend chat_sessions.status values: OPEN | COMPLETED (database/schema.sql).
export const STATUS_LABEL = { OPEN: 'In progress', COMPLETED: 'Completed' };
export const statusLabel = (s) => STATUS_LABEL[s] || (s ? String(s).replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : '-');
