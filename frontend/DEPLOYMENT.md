# Frontend deployment

CommunityHub's frontend is a Vite application in the `frontend/` directory.

## Vercel project settings

When importing the team repository into Vercel, use:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Root directory | `frontend` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |

The `frontend/vercel.json` rewrite keeps React Router routes working when a page is refreshed or opened directly.

## Environment variable

Add this variable in the Vercel project's Environment Variables settings for Production (and Preview if needed):

```env
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

Replace the example host with the actual Render service URL supplied by the backend deployment owner. Keep the `/api` suffix: the frontend authentication client appends paths such as `/auth/login`, while the Express API mounts its routes under `/api`.

Vite exposes `VITE_*` variables to browser code. This value must be a public API URL only; never put database credentials, JWT secrets, or other private values in a frontend environment variable.

After saving the variable, trigger a new Vercel deployment so the production build includes it.
