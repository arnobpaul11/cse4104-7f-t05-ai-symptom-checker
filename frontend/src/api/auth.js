import { http } from './client.js';
// A1 register returns {user_id, full_name, email, role} and NO token. A2 login returns {token, expires_in, user}.
export const register = ({ full_name, email, password }) => http.post('/auth/register', { full_name: full_name.trim(), email: email.trim(), password }).then((r) => r.data);
export const login = ({ email, password }) => http.post('/auth/login', { email: email.trim(), password }).then((r) => r.data);
export const logout = () => http.post('/auth/logout').then(() => true); // 204; token is deleted client-side
