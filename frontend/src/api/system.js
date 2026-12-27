import axios from 'axios';
import { HEALTH_URL } from '../utils/env.js';
// GET /health lives outside /api/v1. Returns {status, database, time}; 503 when the database is down.
export const getHealth = () => axios.get(HEALTH_URL, { timeout: 8000, validateStatus: () => true }).then((r) => ({ httpStatus: r.status, ...r.data }));
