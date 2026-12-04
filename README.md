

Week 12: Full Stack Community Hub

## Lead
- **Name:** joseph kinyanjui
- **GitHub:** [@Quantums-meruit](https://github.com/Quantums-meruit)

## member
- **Name:** Jeff Evans
- **GitHub:** [@WairimuEvans](https://github.com/WairimuEvans)
- **Date:** December 4th, 2026

# CommunityHub

CommunityHub is a community platform built by the IYF Season 12 team. It provides a shared space where members can publish posts, interact with community content, and view member information.

## Features

- Navigate Home, Posts, Post Detail, Create Post, and About pages with React Router.
- Fetch community posts from the CommunityHub API with loading, error, and retry states.
- Create and delete posts through the authenticated CommunityHub API.
- Search posts by title, content, or author.
- Like and unlike posts locally; the current backend does not yet provide a persistent likes endpoint.
- Persist local like state in browser local storage.
- Display responsive community navigation, member information, and shared page sections.
- Practice React fundamentals through individual Week 8 exercises.
- Run an Express backend backed by MongoDB for persistent posts, users, and comments.

## Technology

- React
- JavaScript (ES modules)
- Vite
- Oxlint
- Vitest

## Project structure

```text
.
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Reusable interface components
│   │   ├── context/          # Shared posts state and context hook
│   │   ├── exercises/        # Individual learning exercises
│   │   ├── hooks/            # Data fetching and local-storage hooks
│   │   ├── pages/            # Routed application pages
│   │   ├── utils/            # Reusable application logic
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── backend/
│   ├── exercises/            # Individual Node.js exercises
│   ├── src/
│   │   ├── controllers/      # API request handlers
│   │   ├── models/           # Mongoose database models
│   │   ├── middleware/       # Logging, validation, and error handling
│   │   └── routes/           # API route definitions
│   ├── .env.example
│   └── server.js
├── .gitignore
├── CONTRIBUTORS.md
└── README.md
```

## Getting started

### Requirements

- Node.js
- npm

### Install dependencies

From the repository root:

```bash
cd frontend
npm install
```

### Start the development server

```bash
npm run dev
```

Vite prints the local development URL in the terminal.

## Available scripts

Run these commands from the `frontend/` directory:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Check the frontend source with Oxlint |
| `npm test` | Run the automated test suite once |
| `npm run test:watch` | Run tests in watch mode |

## Team workflow

- Work on a dedicated feature branch.
- Keep changes focused on the assigned feature.
- Run the build and lint checks before opening a pull request.
- Open a pull request against `main`.
- Request review from another team member.
- Merge only after the required review and checks have passed.

## Lighthouse audit

Lighthouse audits were run in Chrome using the same Navigation mode and Desktop device settings on the original `main` version and the completed Week 9 feature branch.

| Category | Before (main) | After (Week 9) | Change |
| --- | ---: | ---: | ---: |
| Performance | 29 | 32 | +3 |
| Accessibility | 95 | 95 | No change |
| Best Practices | 100 | 100 | No change |
| SEO | 82 | 82 | No change |

The Week 9 version retained the original Accessibility, Best Practices, and SEO scores, while Performance increased by 3 points. Lighthouse scores can vary between runs and environments.

See [CONTRIBUTORS.md](CONTRIBUTORS.md) for the team contribution areas.


## Frontend deployment

The production frontend is deployed separately from the Express API.

### Vercel project settings

- **Root directory:** `frontend`
- **Framework preset:** Vite
- **Install command:** `npm install`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variable:** `VITE_API_URL`

Set `VITE_API_URL` to the Render backend's base origin, for example
`https://your-render-service.onrender.com`. Do not append `/api` or a trailing
slash; the frontend builds API paths from this origin. Set the variable for the
Vercel environments you use and redeploy after changing it.

### Render backend handoff

The repository's `render.yaml` defines the backend service, its
`/api/health` health check, and the required production environment variables.
The backend deployment owner must provide the actual Render service URL and set
`CLIENT_ORIGIN` to the exact deployed Vercel frontend origin. The frontend and
backend must both be deployed before end-to-end production verification.

After deployment, verify the API health endpoint, registration, login, profile
loading, post listing, post creation and deletion, and direct refresh on nested
frontend routes. Likes remain browser-local until a backend likes endpoint is
implemented.

## Backend API

The backend runs from the `backend/` directory. Copy `.env.example` to `.env`,
then install dependencies and start the server:

```bash
cd backend
npm install
npm start
```

Use `npm run dev` for Node's watch mode and `npm test` to run the API tests.
The default server URL is `http://localhost:3000`; set `PORT` in `.env` to
change it.

CommunityHub uses MongoDB with Mongoose for persistent posts, users, comments,
and numeric application IDs. Copy `.env.example` to `.env`, set
`MONGODB_URI` to your local or hosted MongoDB connection string, and keep
`.env` private. Never commit real credentials. In development, startup performs
safe repeatable seed operations for the two demo posts and users; production
startup does not seed or overwrite records.

### MongoDB Atlas setup

1. Create a cluster in MongoDB Atlas.
2. Create a database user with access to the CommunityHub database.
3. In **Network Access**, allow the IP address of the machine running the backend.
4. Select **Connect → Drivers**, copy the connection string, and replace its
   username, password, and database name as required.
5. Put the connection string in `backend/.env` as `MONGODB_URI`. URL-encode
   reserved characters in the database user's username or password.
6. Start the backend with `cd backend && npm start`.

Keep the real connection string private. Do not commit `backend/.env` or expose
database credentials in screenshots or logs.

In development, `POST /api/database-test` writes a temporary record, reads it
back, and removes it. It is disabled when `NODE_ENV=production`. This is a
connection smoke test, not a production API endpoint.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/` / `/about` | Welcome and API information pages |
| GET | `/api/health` / `/api/time` | API health status and current time |
| POST | `/api/database-test` | Development-only MongoDB write/read smoke test |
| GET | `/old-page` | Redirect example that points to `/new-page` |
| POST | `/api/auth/register` / `/api/auth/login` | Register or log in; returns a bearer token |
| GET | `/api/auth/me` | Get the authenticated member (bearer token required) |
| GET / PATCH | `/api/users/me` | Read or update the authenticated member's own profile (bearer token required) |
| GET | `/api/posts` | List posts; supports `author`, `search`, `page`, `limit`, `sort`, and `order` query parameters |
| GET | `/api/posts/:id` | Get a post |
| POST | `/api/posts` | Create a post (`title`, `content`); bearer token required; author is taken from the token |
| PUT | `/api/posts/:id` | Update your own post, or any post as an admin (`title`, `content`); bearer token required |
| DELETE | `/api/posts/:id` | Delete your own post; bearer token required |
| GET | `/api/posts/:postId/comments` | List comments for a post |
| POST | `/api/posts/:postId/comments` | Add a comment (`content`); bearer token required; author is taken from the token |
| DELETE | `/api/posts/:postId/comments/:commentId` | Delete your own comment; bearer token required |
| GET / POST | `/api/users` | List users or create a validated user |
| GET | `/api/users/:id/posts` | List posts linked to a member, with a legacy author-name fallback |
| GET | `/api/users/me` | Get the authenticated member's profile |
| PUT / PATCH | `/api/users/me` | Update the authenticated member's name and/or username |
