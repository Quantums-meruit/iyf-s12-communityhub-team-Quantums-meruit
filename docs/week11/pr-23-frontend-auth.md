# PR #23 — Frontend authentication

## Scope

Connect the existing React application to the Week 11 authentication endpoints. This change covers registration, login, session restoration, sign-out, and frontend route protection.

## Changes

- Add a small API client for `POST /api/auth/register`, `POST /api/auth/login`, and `GET /api/auth/me`.
- Persist the returned JWT in browser local storage and validate it when the app starts.
- Add registration and login screens with API error feedback.
- Add a protected-route wrapper for post creation and return users to the route they originally requested after signing in.
- Replace the hardcoded member identity in the frontend post context with the authenticated account.
- Show the signed-in member in the layout and expose sign-out navigation.

## Configuration

The frontend uses `VITE_API_URL` when provided. By default it calls `/api`; the Vite development server proxies those requests to `http://localhost:3000`, matching the backend's default port. Set `VITE_API_URL` to the deployed API base URL when frontend and backend are hosted separately.

## Validation

- Added focused Vitest coverage for login, registration, bearer-token requests, and API error messages.
- Runtime tests and production build have not been run in this environment. Run `cd frontend && npm ci && npm test && npm run build && npm run lint`.
- The backend must be running with `JWT_SECRET` and a working database for end-to-end verification.

## Boundaries

This PR does not implement profile editing, image uploads, or API-backed post persistence. Those remain separate tasks. It does not approve or merge PRs #20–#22.
