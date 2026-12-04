# PR #24 — Frontend member profile

## Scope

Connect the signed-in member's profile screen to the authenticated profile endpoints. This PR is stacked on PR #23.

## Changes

- Add authenticated GET and PATCH requests for `/api/users/me`.
- Add a protected `/profile` route and navigation link.
- Display the member's name, username, email, and account role.
- Reuse the existing `UserProfile` component and allow members to edit their name and username.
- Synchronize successful profile changes with the shared authentication state.
- Add API-client tests for profile retrieval and updates.

## Validation

- Added Vitest coverage for the authenticated profile GET and PATCH requests.
- Runtime tests, lint, and production build have not been run in this environment.
- Before merging, run:

  `cd frontend && npm ci && npm test && npm run build && npm run lint`

- End-to-end verification requires the backend, MongoDB, and a configured `JWT_SECRET`. Verify that a signed-in member can view and update only their own name and username, and that email and role remain unchanged.

## Boundaries

This PR does not add profile-image uploads, password changes, or public member profile pages. It does not approve or merge PR #23 or earlier stacked PRs.
