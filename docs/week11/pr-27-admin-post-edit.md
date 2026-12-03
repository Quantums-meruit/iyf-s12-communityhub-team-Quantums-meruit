# Week 11 Day 5 — Admin post editing

## Scope

Complete the Day 5 authorization rule: regular members can edit only their own posts, while an admin can edit any post. This change does not grant admins additional deletion or comment permissions.

## Changes

- Keep the post update endpoint protected by the existing JWT middleware.
- Load the target post by its application ID, then authorize the edit using the authenticated user's database-backed role and ID.
- Permit the post owner or a user whose stored role is `admin` to update the title and content.
- Continue returning `404 Post not found` to non-owners, avoiding disclosure of another member's resource.
- Preserve owner-only post deletion; admin override applies to editing only.
- Add a dedicated API test covering missing authentication, ordinary-member denial, owner editing, admin editing of both owned and legacy posts, and the unchanged delete restriction.
- Update the backend API endpoint documentation.

## Security notes

The role is read from the user record loaded by the JWT authentication middleware. The registration endpoint does not accept a role, and request-body fields cannot grant admin privileges. Admin assignment remains a trusted account-administration operation.

The authorization check also allows an admin to edit older posts that do not yet have an `authorId`, while ordinary members remain unable to edit those legacy records.

## Validation

Run from `backend/`:

```bash
npm ci
npm test
```

The test file is included, but the runtime suite has not been executed in this environment. Do not treat the tests as passing until they have been run against the installed dependencies.

## Commits

1. `feat(authz): allow admins to edit any post`
2. `test(authz): cover admin post editing permissions`
3. `docs(authz): document admin post editing permission`
4. `docs(authz): add Day 5 admin editing notes`

## Review status

This PR is ready for team review after the runtime test command is executed. It is not approved or merged.
