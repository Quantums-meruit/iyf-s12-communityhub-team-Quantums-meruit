# Week 11 Day 4 — User profile routes

## Scope

This change completes the two missing API requirements from the Day 4 challenge while preserving the existing frontend contract.

## Changes

- Add authenticated `PUT /api/users/me` using the existing profile validation and update handler.
- Keep `PATCH /api/users/me` available for the current frontend.
- Add `GET /api/users/:id/posts`, resolving the numeric user ID and returning posts whose author matches that member's username or name.
- Return 404 when the requested user does not exist or the ID is malformed.
- Add API coverage for authenticated PUT updates, missing authentication, member post filtering, and missing users.

## Validation

Run from `backend/`:

```bash
npm ci
npm test
```

The runtime suite has not been executed in this environment. Do not treat the tests as passing until the command is run.

## Compatibility note

The existing post model stores an author display string rather than a stable user reference on this branch. The endpoint therefore matches the member's current username and name. A stable owner reference can improve this once the ownership model is integrated.
