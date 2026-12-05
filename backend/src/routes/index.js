const express = require('express');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const { loginLimiter, registerLimiter } = require('../middleware/rateLimit');
const s = require('../validators/schemas');

const auth = require('../controllers/auth.controller');
const profile = require('../controllers/profile.controller');
const history = require('../controllers/history.controller');
const content = require('../controllers/content.controller');
const admin = require('../controllers/admin.controller');

const router = express.Router();

// Authentication (A1-A3)
router.post('/auth/register', registerLimiter, validate({ body: s.register }), auth.register);
router.post('/auth/login', loginLimiter, validate({ body: s.login }), auth.login);
router.post('/auth/logout', authenticate, auth.logout);

// Profile (P1-P2)
router.get('/profile', authenticate, profile.getProfile);
router.put('/profile', authenticate, requireRole('USER'), validate({ body: s.updateProfile }), profile.updateProfile);

// History (Y1-Y3). Declared in this order so DELETE /history (all) and DELETE /history/:id never clash.
router.get('/history', authenticate, validate({ query: s.historyQuery }), history.list);
router.delete('/history/:id', authenticate, validate({ params: s.idParam }), history.removeOne);
router.delete('/history', authenticate, validate({ query: s.deleteAllQuery }), history.removeAll);

// Public content (C1)
router.get('/content', validate({ query: s.contentQuery }), content.get);

// Admin (M2-M3 started early to prove role-based access; the rest is Week 9)
router.get('/admin/users', authenticate, requireRole('ADMIN'), validate({ query: s.adminUsersQuery }), admin.listUsers);
router.patch('/admin/users/:id/status', authenticate, requireRole('ADMIN'), validate({ params: s.idParam, body: s.statusBody }), admin.setStatus);

module.exports = router;
