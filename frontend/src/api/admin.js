import { http } from './client.js';
export const listUsers = ({ search = '', page = 1, limit = 20 } = {}) => http.get('/admin/users', { params: { search, page, limit } }).then((r) => r.data);
export const setUserStatus = (id, is_active) => http.patch(`/admin/users/${encodeURIComponent(id)}/status`, { is_active }).then((r) => r.data);
