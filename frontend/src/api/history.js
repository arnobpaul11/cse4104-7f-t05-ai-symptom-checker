import { http } from './client.js';
export const listHistory = ({ page = 1, limit = 20 } = {}) => http.get('/history', { params: { page, limit } }).then((r) => r.data); // {items,total,page,limit}
export const deleteHistoryItem = (id) => http.delete(`/history/${encodeURIComponent(id)}`).then(() => true);
export const deleteAllHistory = () => http.delete('/history', { params: { confirm: 'true' } }).then(() => true);
