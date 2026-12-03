# Week 11 Day 4 — User profile routes

## Scope

This change completes the two missing API requirements from the Day 4 challenge while preserving the existing frontend contract.

## Changes

- Add authenticated `PUT /api/users/me` using the existing profile validation and update handler.
- Keep `PATCH /api/users/me` available for the current frontend.
- Add `GET /api/users/:id/posts`, resolving the numeric user ID and returning posts linked to that member's stable database owner ID.
- Return 404 when the requested user does not exist or the ID is malformed.
- Add API coverage for authenticated PUT updates, missing authentication, member post filtering after a username change, and missing users.
- Update the post-list test to create posts through authenticated requests and verify stable ownership rather than trusting a request-body author.

## Validation

Run from `backend/`:

```bash
npm ci
npm test
```

The runtime suite has not been executed in this environment. Do not treat the tests as passing until the command is run.

## Compatibility note

New posts are queried by the stable `authorId` reference, so a member's posts remain associated with their profile after a username or display-name change. For older records created before ownership tracking, the endpoint falls back to a case-insensitive author-name match only when `authorId` is absent. This fallback preserves legacy visibility but cannot disambiguate two legacy accounts that share the same display name.
