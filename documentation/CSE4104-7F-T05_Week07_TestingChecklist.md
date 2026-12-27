# CSE4104-7F-T05 – Week 07 Testing Checklist

Legend: **PASSED (executed)** = actually run during Week 07 preparation; **YOU TEST** = needs your machine/database.

## A. Environment used for the executed tests (be aware of the limits)

* Linux sandbox, Node 22, PostgreSQL 16, headless Chromium (desktop 1366×860, tablet 820×1100, mobile 390×844).
* A **copy** of your Week 06 backend + `schema.sql` / `seed.sql` against a **fresh scratch database**. Your own database and repository were never touched.
* Scratch settings: `BCRYPT_ROUNDS=4`, raised rate limits (so a long test run is not blocked).
* Google Fonts were not reachable, so system fonts were used in screenshots.
* **Not tested:** your Supabase database, Windows, Edge/Firefox/Safari, a real phone, screen readers, the Week 06 `npm test` suite (not required for the frontend).

## B. Executed results

| # | Test | How | Result |
|---|---|---|---|
| 1 | Frontend install | `npm install` | **PASSED (executed)** |
| 2 | Frontend production build | `npm run build` | **PASSED (executed)** – 1683 modules, no errors |
| 3 | Validator unit tests | `npm test` | **PASSED (executed)** – 8/8 |
| 4 | Backend connectivity (`/health`) | smoke test | **PASSED (executed)** |
| 5 | API integration through the frontend's own `src/api` modules | `npm run smoke` | **PASSED (executed)** – 43/43 (register, login, JWT, profile get/put/validation, history list/paginate/delete one/delete all, public content, role 403, admin list/search/status/self-protection, invalid and missing token, logout, network error mapping) |
| 6 | Browser end-to-end through the real UI | headless Chromium script | **PASSED (executed)** – 58/58 (see list below) |
| 7 | Responsive layout: no horizontal scroll at 390 px / 820 px on landing, dashboard, chat, history, profile, admin | included in 6 | **PASSED (executed)** |
| 8 | No uncaught JavaScript/console errors during the run | included in 6 | **PASSED (executed)** |

The 58 browser checks covered: landing sections and mobile menu; register validation (empty, bad email, weak password, mismatch, show/hide password), register → login redirect without auto-login; login wrong/right password; JWT stored with expiry; dashboard empty and populated states; chat validation, honest "not connected" behaviour, EN/BN toggle, 2000-character limit; emergency page; history list, pagination, confirm dialogs (cancel / delete one / delete all), empty state, result placeholder; profile validation, save, persistence after reload, completeness %; route protection (logged-out, user → admin, admin → dashboard, logged-in → login); logout; invalid and locally-expired token; admin overview, users list, search, deactivate/reactivate with confirmation, self-toggle disabled, empty search, placeholder page.

Bugs found by these tests and fixed before delivery: (1) history status labels did not match the real DB values `OPEN`/`COMPLETED`; (2) the "Showing X–Y of Z" footer briefly disagreed with the rows while a new page loaded.

## C. Checklist for you on your laptop (tick when done)

### Setup
- [ ] `npm install` in `frontend` finishes without errors
- [ ] `npm run build` succeeds
- [ ] `npm test` → 8 passed
- [ ] Backend `npm run dev` + http://localhost:5000/health shows `ok / connected`
- [ ] `npm run dev` in `frontend`, http://localhost:5173 opens the landing page

### Auth
- [ ] Register with empty form → messages, no request
- [ ] Register with a duplicate email → "already exists"
- [ ] Register OK → login page with green note
- [ ] Login wrong password → error; right password → dashboard
- [ ] Refresh the dashboard → still logged in
- [ ] Log out → login page; browser Back does not show private pages

### Protected routes
- [ ] Logged out: `/dashboard`, `/check`, `/history`, `/profile`, `/admin` → `/login`
- [ ] Normal user: `/admin` → `/dashboard`
- [ ] Edit the stored token → next request logs you out with a notice

### Profile
- [ ] Save name, language, DOB, gender, allergies, conditions, medications; reload keeps them
- [ ] Future date of birth is rejected (type it in the date box if your browser allows)
- [ ] 2001-character text rejected

### History
- [ ] Empty state for a new user
- [ ] With test rows: list, pagination (more than 10 rows), delete one, delete all (both ask to confirm)

### Chat / emergency / result
- [ ] Chat shows the disclaimer and the "awaiting backend" notice; Send gives "not connected yet" and no fake AI text
- [ ] Language toggle changes the greeting EN ↔ BN
- [ ] `/emergency` shows warning, Call 999, hospital link
- [ ] History → View shows the "not available yet" state

### Admin
- [ ] Admin login → `/admin` with real user count and health status
- [ ] Users list, search, pagination
- [ ] Deactivate a test user → that user cannot log in (403 message) → reactivate
- [ ] Your own admin switch is disabled

### Responsive (browser DevTools → toggle device toolbar, F12 then Ctrl+Shift+M)
- [ ] 390 px: bottom nav, no sideways scrolling on any page
- [ ] 820 px: layouts readable
- [ ] Admin users becomes cards on mobile
- [ ] Keyboard only: Tab reaches all controls, dialogs close with Esc

### Optional API smoke test with your own database
```powershell
# Folder: <repo>\frontend   (backend must be running)
$env:SMOKE_ADMIN_EMAIL="your-admin@email"; $env:SMOKE_ADMIN_PASSWORD="your-admin-password"
npm run smoke
```
It creates one throw-away `smoke.<timestamp>@example.com` user (visible in the admin list; deactivate it afterwards if you wish) and skips the history-deletion checks unless `SMOKE_DATABASE_URL` and `SMOKE_BACKEND_DIR` are also set. It never drops or resets anything.
