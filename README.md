# InstaClone — Full-Stack Starter

A minimal Instagram-style app: photo feed + like/unlike, built with:
- **Backend:** Node.js, Express, SQLite (via better-sqlite3)
- **Frontend:** React (Vite)

## Project structure

```
insta-clone/
├── backend/
│   ├── server.js       # Express API (feed, like, unlike, create post)
│   ├── db.js           # SQLite schema + seed data
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx      # Main feed page
    │   ├── Post.jsx     # Single post card with like button
    │   ├── api.js        # Fetch helpers for the backend API
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## How to run it

### 1. Backend

```bash
cd backend
npm install
npm run start
```

This starts the API at `http://localhost:4000`. On first run it creates
`insta.db` (SQLite file) and seeds it with 3 sample users and 4 posts.

### 2. Frontend

In a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

This starts the React app at `http://localhost:5173`. It proxies `/api`
requests to the backend automatically (see `vite.config.js`).

Open `http://localhost:5173` in your browser — you'll see a feed of
posts you can like/unlike in real time.

## How the pieces fit together

- **Database (`db.js`)**: three tables — `users`, `posts`, `likes`.
  The `likes` table has a `UNIQUE(post_id, user_id)` constraint so a
  user can't like the same post twice.
- **API (`server.js`)**:
  - `GET /api/feed` — returns all posts, joined with the author info,
    a computed `like_count`, and whether the "current user" liked it.
  - `POST /api/posts/:id/like` / `DELETE /api/posts/:id/like` —
    like/unlike a post.
  - `POST /api/posts` — create a new post.
- **Frontend**: `App.jsx` fetches the feed once on load; each `Post.jsx`
  manages its own like state locally with an **optimistic UI update**
  (the heart flips instantly, then confirms with the server).

## Installing it as an app (icon + tap to open)

The frontend is now a **PWA (Progressive Web App)** — it has an app icon
(`public/icon-192.png`, `public/icon-512.png`), a manifest
(`public/manifest.json`), and a service worker (`public/sw.js`). This is
the same mechanism real apps use to show up on your home screen without
going through an app store.

**Important:** installability only works over HTTPS (or `localhost`).
`npm run dev` on `localhost` is fine for testing on your own computer,
but to install it on your **phone's home screen** you need it hosted
somewhere with HTTPS — e.g. deploy the frontend to Vercel, Netlify, or
similar (free tiers work fine), and point it at a hosted version of the
backend (e.g. Render, Railway, or Fly.io for the Express/SQLite API).

Once it's hosted on HTTPS:

- **Android (Chrome):** open the site → tap the ⋮ menu → "Add to Home
  screen" / "Install app". The icon you generated will appear on your
  home screen, and tapping it opens the app full-screen, no browser bar.
- **iPhone (Safari):** open the site → tap the Share icon → "Add to
  Home Screen". Same result — it opens like a native app.

If you just want to see this working locally first, you can install it
straight from `localhost:5173` in Chrome on your computer (look for the
install icon in the address bar) — it'll behave the same way, just
without a real internet-facing URL yet.

## Ideas to extend this

- Add real authentication (sessions or JWT) instead of the hardcoded
  `CURRENT_USER_ID`
- Add a comments table + UI
- Add image upload (e.g. using `multer` on the backend) instead of
  pasting image URLs
- Add a "stories" bar at the top
- Add infinite scroll / pagination to `/api/feed`
- Add a follow system (`follows` table: follower_id, followed_id) and
  filter the feed to only show posts from people you follow
