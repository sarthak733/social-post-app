# Mini Social Post App — Frontend

Mobile-first dark-themed React + MUI frontend for the Mini Social Post Application.

## Tech Stack

- React 19 (Vite, plain JavaScript)
- Material UI (`@mui/material`, `@mui/icons-material`)
- Axios (with Bearer token + 401 logout interceptor)
- React Router DOM

## Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Environment Variable

Create a `.env` file in `frontend/` (see `.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
```

If omitted, the app defaults to `http://localhost:5000/api`.

## Scripts

- `npm run dev` — start the local Vite dev server (`http://localhost:5173`)
- `npm run build` — build production bundle into `dist/`
- `npm run preview` — preview the production build locally

## Features

- Public feed with infinite scroll (`IntersectionObserver`) and a fallback **Load more** button
- Skeleton loading, empty state, error state with retry, refresh button, and "You're all caught up" indicator
- Auth flow (Sign up, Log in, Log out, session restoration via `/auth/me`, automatic logout on 401)
- Create post with text, image (JPEG/PNG/WebP/GIF, max 5 MB), or both, with instant preview & remove
- Optimistic likes with rollback + snackbar on failure, server response sync, and **Liked by** dialog
- Collapsible comments section with 500-character limit and live updates
- Responsive mobile-first layout (`max-width: 600px` centered on desktop)

## Deploying to Vercel

1. Push the monorepo to GitHub.
2. Import the repository in **Vercel**.
3. Set **Root Directory** to `frontend`.
4. Confirm **Framework Preset** is **Vite** (build command: `npm run build`, output directory: `dist`).
5. Add environment variable:
   - `VITE_API_URL` = `https://<your-render-backend>.onrender.com/api` (must end with `/api`)
6. Deploy. `vercel.json` handles SPA rewrites so direct navigation to `/login`, `/signup`, and `/profile` resolves to `index.html`.
