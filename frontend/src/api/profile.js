import { http } from './client.js';
export const getProfile = () => http.get('/profile').then((r) => r.data);          // {user, health_profile}
export const updateProfile = (body) => http.put('/profile', body).then((r) => r.data);
