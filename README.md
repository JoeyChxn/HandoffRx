# pharmacy-handoff-dashboard

Unstyled staff dashboard: login (invite-only; no self signup), and a logged-in dashboard with organization/location switching.

## Setup

1. `npm install`
2. `cp .env.example .env.local` and fill in `VITE_COGNITO_USER_POOL_ID` / `VITE_COGNITO_CLIENT_ID` (staff pool, `PharmacyHandoffAuth` stack)
3. `npm run dev` → http://localhost:3000 (port is fixed: the API CORS allowlist only has `localhost:3000`)

## Layout

- `src/auth/` Cognito wrapper (SRP via `amazon-cognito-identity-js`) + `AuthProvider` / `useAuth`
- `src/api/` fetch client (sends the ID token) and endpoint functions: `GET /staff/me`, `GET /staff/me/organizations`
- `src/workspace/` loads profile + organizations, tracks selected org/location (persisted in localStorage)
- `src/pages/` Login, Dashboard — plain markup, no CSS
