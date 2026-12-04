# API List - Week 06 (implemented)

Base URL (local): `http://localhost:5000`  |  API prefix: `/api/v1`  |  Format: JSON (UTF-8)
Auth: `Authorization: Bearer <JWT>` for every endpoint marked User or Admin.
IDs (A1, P1, ...) match the Week 04 API Design Document.

**Error format (all endpoints):** `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [ { "field": "...", "message": "..." } ] } }`
`details` appears only for validation errors.

| ID | Method and endpoint | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| - | `GET /health` | Public | Server and database check | 200 | 503 database down |
| A1 | `POST /api/v1/auth/register` | Public | Create a USER account | 201 `{user_id, full_name, email, role}` | 400 invalid input, 409 email exists, 429 rate limit |
| A2 | `POST /api/v1/auth/login` | Public | Verify password, issue JWT | 200 `{token, expires_in, user}` | 400, 401 wrong credentials, 403 deactivated, 429 (10 per 15 min per IP) |
| A3 | `POST /api/v1/auth/logout` | User, Admin | End session (stateless: client deletes token) | 204 | 401 |
| P1 | `GET /api/v1/profile` | User, Admin | Own account + health profile | 200 `{user, health_profile}` | 401, 403 |
| P2 | `PUT /api/v1/profile` | User | Partial update of own profile | 200 `{user, health_profile}` | 400, 401, 403 |
| Y1 | `GET /api/v1/history?page=1&limit=20` | User, Admin | List own sessions (newest first, with urgency) | 200 `{items, total, page, limit}` | 400, 401 |
| Y2 | `DELETE /api/v1/history/:id` | User, Admin (owner) | Delete one session (cascade) | 204 | 400 bad id, 401, 404 not found or not yours |
| Y3 | `DELETE /api/v1/history?confirm=true` | User, Admin | Delete all own history | 204 | 400 confirm missing, 401 |
| C1 | `GET /api/v1/content?type=&lang=` | Public | Disclaimer / safety notice text | 200 `{content_type, language, body}` | 400, 404 not set |
| M2 | `GET /api/v1/admin/users?search=&page=&limit=` | Admin | Search accounts (no health or chat data) | 200 `{items, total, page, limit}` | 400, 401, 403 |
| M3 | `PATCH /api/v1/admin/users/:id/status` | Admin | Deactivate / reactivate an account | 200 `{user_id, is_active}` | 400, 401, 403, 404 |

M2 and M3 were started early to demonstrate role-based access control. The remaining admin APIs (M1, M4-M6) are planned for Week 09. Chat APIs (H1-H4), PDF (R1), feedback (F1) and analytics (N1) are planned for Weeks 08-09.

## Details

### A1 Register
Request
```json
{ "full_name": "Arnob Paul", "email": "arnob@example.com", "password": "StrongPass123" }
```
Rules: name 2-100 chars; valid email (stored lower-case); password 8-72 bytes with at least one letter and one number; no other fields allowed (so `role` cannot be sent).
Response `201`
```json
{ "user_id": "75ddc6a2-...", "full_name": "Arnob Paul", "email": "arnob@example.com", "role": "USER" }
```

### A2 Login
Request `{ "email": "...", "password": "..." }`
Response `200`
```json
{ "token": "<JWT>", "expires_in": 86400,
  "user": { "user_id": "...", "full_name": "Arnob Paul", "role": "USER", "preferred_language": "en" } }
```
Wrong password and unknown email return the same `401 INVALID_CREDENTIALS` message.

### P2 Update profile (all fields optional, at least one required)
```json
{ "full_name": "Arnob Paul", "preferred_language": "bn", "date_of_birth": "2002-03-14",
  "gender": "male", "allergies": "Penicillin", "existing_conditions": "Asthma", "current_medications": "" }
```
- `preferred_language`: `bn` | `en`
- `gender`: `male` | `female` | `other` | `prefer_not_to_say`
- `date_of_birth`: `YYYY-MM-DD`, a real date, not in the future
- text fields: max 2000 chars; empty string clears the field
- `email` and `role` cannot be changed here (400)

### Y1 History item
```json
{ "session_id": "...", "title": "Stomach pain", "language": "en", "status": "COMPLETED",
  "started_at": "2026-12-01T04:10:00.000Z", "urgency_level": "SELF_CARE" }
```
`urgency_level` is `null` while the session has no assessment yet.

## Security rules enforced in this week's code
- Passwords hashed with bcrypt (cost from `BCRYPT_ROUNDS`, default 12); never returned.
- JWT HS256, 24 h expiry; verified on every protected request; account is re-checked in the database, so deactivation works immediately.
- Role check middleware (`requireRole`) for ADMIN routes.
- Every history query filters by the authenticated user's id; someone else's id returns 404, not 403.
- All SQL is parameterised. Input validated with zod. Helmet headers, CORS whitelist, 100 kb body limit, rate limiting.
