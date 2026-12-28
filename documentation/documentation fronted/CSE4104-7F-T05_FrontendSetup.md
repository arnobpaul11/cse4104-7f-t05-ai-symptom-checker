# Frontend Setup (Windows 10/11, VS Code)

**Need:** Node.js 22, VS Code, and your Supabase or local PostgreSQL database.

## 1. Settings files
`backend/.env` needs DATABASE_URL, DATABASE_SSL (true for Supabase), JWT_SECRET, CORS_ORIGIN=http://localhost:5173 and PORT=5000.

In `frontend`:

    copy .env.example .env

Never commit either `.env`.

## 2. Run
Terminal 1:

    cd backend
    npm install
    npm run dev

Terminal 2:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5000/health (database should be connected), then http://localhost:5173.

On a new, empty database only, first run `npm run db:migrate` and `npm run db:seed` in `backend`. Never run `npm run db:reset` on data you want to keep.

## 3. Admin account
Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in `backend/.env`, then run `npm run db:seed` in `backend`. Log in on the normal login page.

## 4. Checks (in `frontend`)

    npm test
    npm run build
    npm run smoke

`npm run smoke` needs the backend running. It creates throw-away @example.com accounts in whatever database the backend uses.

## 5. Troubleshooting
| Problem | Fix |
|---|---|
| Cannot reach the server | Start the backend; check VITE_API_BASE_URL |
| CORS error | Set CORS_ORIGIN to http://localhost:5173 and restart the backend |
| Port 5173 in use | Close the other Vite terminal |
| Database unavailable | Check DATABASE_URL and DATABASE_SSL |
| Too many login attempts | Wait 15 minutes |
| Changed .env has no effect | Restart that server |
