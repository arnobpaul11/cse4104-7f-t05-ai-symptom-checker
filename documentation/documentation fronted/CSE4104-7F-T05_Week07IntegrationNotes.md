# Week 07 Integration Notes

## Structure (frontend/src)
api (one module per resource), context (auth, language, toasts), routes (guards), layouts, pages, components, utils.

## Behaviour to know
- Errors are normalised from `{error:{code,message,details}}` into one shape in `api/client.js`.
- Register returns no token. History limit is at most 50; the UI uses 10.
- Blank profile fields are sent as null, which the backend accepts.
- Admin accounts are redirected away from user pages, including /profile. The Week 05 design lists Profile for admin, so this is a difference.

## Token storage trade-off
sessionStorage clears when the tab closes but is readable by injected script. An httpOnly cookie is safer but needs backend changes. VITE_TOKEN_STORAGE=local keeps users logged in longer and increases exposure.

## Fixes prepared (optional_fix folder)
1. `pages/Chat.jsx`: conversation area gets a minimum height on small screens.
2. `pages/Profile.jsx`: saving the preferred language also updates the header toggle.

Copy both files over `frontend/src/pages/`, then retake the mobile chat screenshot.

## Week 08 hand-over
- Implement `startSession`, `sendMessage`, `getAssessment` in `api/chat.js`, then set CHAT_BACKEND_READY to true.
- `Chat.jsx` currently passes null as the session id: create and keep a session first.
- `ResultView` expects `conditions[].description`; the SRS JSON uses `possible_conditions[].explanation`. Agree one contract or map it.
- The red-flag check must run on the backend. The UI only displays the alert.

## Console messages
Two React Router v7 future-flag warnings are expected.
