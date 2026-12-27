import { http } from './client.js';
export const getContent = (type, lang) => http.get('/content', { params: { type, lang } }).then((r) => r.data); // {content_type, language, body}
