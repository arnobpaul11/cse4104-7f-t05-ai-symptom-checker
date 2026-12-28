
# AI Symptom Checker

**CSE 4104 - Software Development III** | Northern University of Business and Technology, Khulna

A web-based health guidance tool where a user describes symptoms in plain **Bangla or English**, answers adaptive AI follow-up questions, and receives possible conditions to consider, a suggested urgency level, and general next steps.

> **Disclaimer:** This is an information and guidance tool only. It does not give a medical diagnosis and does not replace a licensed doctor. In an emergency, seek medical care immediately.

## Team Information

| Field | Value |
|---|---|
| Team Name | CSE4104-7F-T05 |
| Section | 7F |
| Project Title | AI Symptom Checker |
| Team Leader | Arnob Paul |
| GitHub Repository | https://github.com/arnobpaul11/cse4104-7f-t05-ai-symptom-checker |
| Deployment Link | Not yet deployed (planned for Week 11) |

| # | Member | Student ID | Main role (Development Plan) |
|---|---|---|---|
| 1 | Arnob Paul (Team Leader) | 230321390 | Backend, authentication, admin, documentation, deployment |
| 2 | Nishat Salsabil Mou | 230321543 | Database, APIs, testing, PDF service |
| 3 | Shahriar Rashid Nibir | 230321412 | AI integration, prompts, red-flag safety layers |
| 4 | Mridul Biswas | 230321400 | Frontend, UI/UX |

## Objectives

- Chat-based symptom intake in Bangla and English with adaptive follow-up questions
- Structured result: possible conditions, urgency level (self-care / see a doctor soon / emergency), next steps
- Two-layer red-flag emergency system (rule-based + AI)
- Private health profile and symptom history, PDF summary for doctors
- Admin dashboard, deployed online, tested with 30+ AI scenarios

## Features

| ID | Feature | Priority | Status |
|---|---|---|---|
| F1 | Authentication and roles (User, Admin) | Must | Backend (Week 6) and frontend (Week 7) done |
| F2 | AI chat symptom intake | Must | Chat interface done (Week 7); AI connection planned for Week 8 |
| F3 | Structured assessment | Must | Result screen component done; data planned for Week 8 |
| F4 | Red-flag emergency alert | Must | Alert component done; red-flag engine planned for Week 8 |
| F5 | Profile-aware assessment | Must | Profile page and API done; use by the AI planned for Week 8 |
| F6 | Symptom history | Must | Done (list, delete one, delete all, pagination) |
| F7 | PDF health summary | Must | Planned for Week 9 |
| F8 | Bangla-English support | Must | Partly done (content language; full interface translation not yet) |
| F9 | Admin dashboard | Must | Users list, search, activate/deactivate done; statistics and content/rules planned for Week 9 |
| F10-F11 | Feedback and AI monitoring, personal analytics | Should | Planned |
| F12-F15 | Body map, voice input, facility finder, audit logs | Could | Planned / optional |

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), Tailwind CSS, React Router, Axios, Lucide icons (Recharts planned for analytics) |
| Backend | Node.js, Express.js, JWT, bcrypt |
| Database | PostgreSQL (Supabase) |
| AI | Google Gemini API (primary) or OpenAI API, via a provider-independent module |
| PDF | PDFKit |
| Deployment | Vercel (frontend), Render (backend), Supabase (database) |
| Tools | GitHub, Figma, Postman, draw.io, dbdiagram.io |

## Repository Structure

```
cse4104-7f-t05-ai-symptom-checker/
├── frontend/                 React + Vite + Tailwind app (Week 7)
│   ├── src/                  api, components, context, hooks, layouts, pages, routes, styles, utils
│   ├── public/  tests/  scripts/
│   ├── package.json  index.html  vite.config.js  tailwind.config.js  .env.example
├── backend/                  Express API (Week 6)
├── database/                 schema.sql, seed.sql
├── design/                   Week 5 UI/UX screens
├── Diagram/                  Week 3-4 diagrams
├── documentation/            proposal, SRS, design, API list, progress reports, Week 7 documents
│   └── week07_screenshots/   Week 7 UI screenshots
├── postman/                  Postman collection
├── screenshots/              Week 6 screenshots
├── testing/
├── .gitignore
└── README.md
```

## Progress

| Week | Deliverable | Status |
|---|---|---|
| 1-2 | Team, idea, proposal, project plan | Done |
| 3 | SRS, use case diagram, ER diagram, architecture diagram | Done |
| 4 | System design, API structure | Done |
| 5 | UI/UX design, development plan | Done |
| 6 | Backend: authentication, profile, history, content and admin user APIs, database | Done |
| 7 | Frontend: landing, register, login, dashboard, chat interface, history, profile, admin users; connected to the Week 6 APIs | Done (AI chat replies wait for Week 8) |
| 8 | AI integration | Next |

## UI/UX Design (Week 05)

Screens, user flow and design system are in the `design/` folder. Full document: `documentation/CSE4104-7F-T05_UIDesign.pdf`.

| File | Content |
|---|---|
| design/00_design_system.png | Colors, typography, components |
| design/01 to 12_*.png | Wireframes: landing, register, login, dashboard, chat, emergency alert, result, history, profile, admin overview, admin users, admin content and rules |
| design/13_mobile.png, 15_responsive.png | Mobile screens and breakpoints |
| design/14_states.png | Loading, error, empty, validation states |
| design/16_user_flow.png | User flow |

## Run the project locally

Requirements: Node.js 18+ and PostgreSQL 13+ (or a free Supabase project). Use **two terminals**: one for the backend, one for the frontend.

### 1. Backend (Terminal 1)

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env   then edit DATABASE_URL, JWT_SECRET, ADMIN_PASSWORD

npm run db:migrate          # creates the 9 tables (only if the database is empty)
npm run db:seed             # disclaimer text, red-flag rules, admin account (only if the database is empty)
npm run dev                 # http://localhost:5000/health
npm test                    # 66 automated tests (needs the database from .env)
```

Local PostgreSQL quick start: `CREATE USER symptom WITH PASSWORD 'symptom_pw'; CREATE DATABASE symptom_checker OWNER symptom;`
Supabase: copy the connection string from *Project Settings > Database*, put it in `DATABASE_URL` and set `DATABASE_SSL=true`.
Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
Keep `CORS_ORIGIN=http://localhost:5173` so the frontend is allowed to call the API. Never run `db:reset` on a database that holds data you want to keep.

### 2. Frontend (Terminal 2)

```bash
cd frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # http://localhost:5173
```

`frontend/.env` holds `VITE_API_BASE_URL=http://localhost:5000/api/v1`. Other commands: `npm run build`, `npm test` (8 unit tests), `npm run smoke` (API integration test, backend must be running).
Full beginner guide: [Frontend setup](documentation/CSE4104-7F-T05_FrontendSetup.md).

### Test with Postman
Import `postman/CSE4104-7F-T05_Week06.postman_collection.json`, check the `baseUrl`, `adminEmail` and `adminPassword` collection variables, then run the collection. Folders run in order and the login request saves the JWT automatically.

## Frontend (Week 07)

Pages: landing, register, login, dashboard, AI chat interface, emergency guidance, assessment result, history, profile, admin overview, admin users. The app uses only the APIs that exist in the Week 6 backend, shows loading, error and empty states, validates every form with the backend's rules, and works on desktop, tablet and mobile.

What is **not** connected yet: AI replies, assessments and red-flag detection (backend chat endpoints arrive in Week 8). The chat screen says so and shows no fake answers.

| | |
|---|---|
| Dashboard | ![Dashboard](documentation/week07_screenshots/08_dashboard.png) |
| Chat interface | ![Chat](documentation/week07_screenshots/11_chat.png) |
| History | ![History](documentation/week07_screenshots/15_history.png) |
| Admin users | ![Admin users](documentation/week07_screenshots/24_admin_users.png) |
| Mobile dashboard | <img src="documentation/week07_screenshots/09_dashboard_mobile.png" width="260" alt="Mobile dashboard"> |

More: [UI screenshots PDF](documentation/CSE4104-7F-T05_UI_Screenshots.pdf), [Frontend progress report](documentation/CSE4104-7F-T05_FrontendProgress.md), [Integration notes](documentation/CSE4104-7F-T05_Week07_IntegrationNotes.md), [Testing checklist](documentation/CSE4104-7F-T05_Week07_TestingChecklist.md).

## API and database documentation
- [API list](documentation/API_LIST.md)
- [Database structure](documentation/DATABASE_STRUCTURE.md)
- Full design: Week 04 System Design document

## Branches

`main` (stable, tested code only), `development` (integration), `frontend`, `backend`, `ai-integration`

## Installation

See **Run the project locally** above. Secrets go in `.env` files (see `.env.example`) and are never committed.

## Deployment

Live link: not yet deployed (planned for Week 11: Vercel, Render, Supabase).
