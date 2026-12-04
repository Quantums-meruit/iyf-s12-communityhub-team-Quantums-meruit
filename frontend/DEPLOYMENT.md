# Frontend deployment (Vercel)

## Vercel project settings

Import the CommunityHub team repository into Vercel and use these settings:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Root directory | `frontend` |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |

Keep the root directory set to `frontend`. The Vercel rewrite in
`frontend/vercel.json` sends client-side routes to `index.html`, so paths
such as `/posts/123` and `/profile` work when opened directly.

## Environment variables

Add this variable in the Vercel project settings under **Settings → Environment
Variables**:

| Name | Value |
| --- | --- |
| `VITE_API_URL` | The Render backend's base origin, for example `https://your-communityhub-api.onrender.com` |

Use the actual Render URL supplied by the backend owner. Do not add a trailing
slash or the `/api` path. The frontend adds `/api` to authentication and profile
requests, while the shared API client calls backend routes under `/api`.

Set the variable for **Production** and **Preview** if preview deployments
should also communicate with the backend. Vite embeds `VITE_*` variables into
the browser bundle, so never put secrets or database credentials in them.

Redeploy after changing an environment variable; Vite reads it during the
build.

The backend currently has no like endpoint. Like toggles remain local to the
browser and are not synchronized across members or devices.

## Backend CORS handoff

After Vercel creates the production domain, send that exact origin (including
`https://`, without a trailing slash or page path) to the backend owner. The
backend's Render service must set `CLIENT_ORIGIN` to that origin and redeploy.
Do not change the backend's MongoDB or JWT settings as part of frontend setup.

## Verification

After both services are deployed:

1. Open `https://your-communityhub-api.onrender.com/api/health` and confirm
   the backend returns a successful health response.
2. Open the Vercel production URL and refresh the home page and a nested route
   such as `/posts`.
3. Register a test account, log in, refresh the page, and open the profile page.
4. Load the community feed, publish a post with a title and content, open it,
   and confirm it appears after refreshing the feed.
5. Check browser developer tools for failed API requests or CORS errors.
6. Confirm posts, authentication, comments, and profile requests go to the
   Render origin under `/api`.

The frontend deployment is not considered integrated until the production
Vercel origin is allowed by the Render API and the browser checks pass.
