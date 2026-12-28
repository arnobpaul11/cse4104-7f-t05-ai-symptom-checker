# Frontend Progress Report (Week 07)

## 1. Project Title
AI Symptom Checker | CSE 4104 Software Development III | Team CSE4104-7F-T05 | Section 7F | 27 December 2026

## 2. Team Information
| Member | Student ID | Planned Week 07 task (Development Plan) |
|---|---|---|
| Arnob Paul (Team Leader) | 230321390 | Authentication pages |
| Nishat Salsabil Mou | 230321543 | API gaps |
| Shahriar Rashid Nibir | 230321412 | Chat contract and mock replies |
| Mridul Biswas | 230321400 | Dashboard, history, profile, chat shell |

The tasks above are the plan, not a record of commits. The app shows no mock AI replies.

## 3. Frontend Technology Stack
| Part | Technology |
|---|---|
| UI and build | React 18, Vite 5 |
| Styling | Tailwind CSS 3, Inter and Noto Sans Bengali |
| Routing | React Router 6 |
| HTTP | Axios (one central client) |
| Icons | Lucide React |
| Tests | node:test (validators), API smoke script |

## 4. Completed Pages
| Page | Route | State |
|---|---|---|
| Landing | / | Complete |
| Emergency guidance | /emergency | Static safety advice |
| Register, Login | /register, /login | Connected |
| Dashboard | /dashboard | Connected |
| Symptom chat | /check | Interface only, AI not connected |
| Result | /history/:id/result | Awaiting assessment API |
| History | /history | Connected |
| Profile | /profile | Connected |
| Admin overview | /admin | User count and health only |
| Admin users | /admin/users | Connected |
| Admin content | /admin/content | Placeholder |

## 5. Backend APIs Integrated
| Method and endpoint | Used by |
|---|---|
| POST /api/v1/auth/register | Register |
| POST /api/v1/auth/login | Login |
| POST /api/v1/auth/logout | Log out |
| GET, PUT /api/v1/profile | Profile, dashboard |
| GET /api/v1/history | History, dashboard |
| DELETE /api/v1/history/:id | History |
| DELETE /api/v1/history?confirm=true | History |
| GET /api/v1/content | Disclaimer |
| GET /api/v1/admin/users | Admin overview and users |
| PATCH /api/v1/admin/users/:id/status | Admin users |
| GET /health | Admin overview |

## 6. Authentication Flow
1. Registration creates the account and returns no token, so the user is sent to Login.
2. Login returns a JWT, its lifetime and the user. These are kept in sessionStorage by default.
3. Axios adds the Bearer header to requests.
4. Route guards send guests to Login and keep users and admins in their own areas.
5. A 401, a deactivated account or an expired token clears the session and returns to Login.
6. Logout calls the API and deletes the local session.

## 7. Form Validation and User Experience
Register, login, profile and chat inputs are validated before submission, following the backend rules. Server field errors are shown on the form. The app has loading states, error messages with retry, empty states, toasts and delete or deactivate confirmations.

## 8. Responsive Design
Desktop uses a top bar and sidebar. Mobile uses a bottom tab bar, and tables become cards.

## 9. Current Development Progress
Authentication, profile, history and admin user management work against the backend. In a test environment (not the team database): unit tests 8/8, API smoke test 43/43, production build successful, and browser checks 15/17.

### Known issues
- On a short mobile screen (390 x 642) the chat conversation area shrinks to 46 px. A fix is prepared and passed testing (17/17).
- Changing the preferred language in Profile does not update the header toggle if it was used before. The same fix set covers this.
- The BN toggle changes the disclaimer and chat greeting, not the interface labels.

### Not yet available
AI chat and assessment (Week 08), PDF summary, feedback, analytics, and admin statistics, content and rule tools (planned Week 09).

## 10. Links
GitHub Repository: [https://github.com/arnobpaul11/cse4104-7f-t05-ai-symptom-checker.git](https://github.com/arnobpaul11/cse4104-7f-t05-ai-symptom-checker.git)

Deployment: not deployed yet.
