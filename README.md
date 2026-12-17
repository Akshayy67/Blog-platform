<div align="center">

# Blog Platform

**A multi-user blog: an Express + SQLite REST API with JWT auth, posts, threaded comments, likes and admin routes, plus a React 19 frontend that can also run on built-in sample data.**

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
<br/>
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT_auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

</div>

---

## What it does

**API (`backend/`)**

- **Accounts and auth**: register and log in with JWT tokens; passwords are hashed with bcrypt (cost 12).
- **Posts**: create, edit and delete posts with draft / published status, auto-generated unique slugs and excerpts.
- **Conversation**: threaded comment replies, plus likes on both posts and comments.
- **Discovery**: paginated post listing with title/content search, plus popular and recent post endpoints.
- **Admin routes**: dashboard stats, user role changes, post and comment removal, and comment moderation, all restricted to the `admin` role.

**Frontend (`frontend/`)**

- Home feed with search, pagination and post likes; post pages with threaded comments and comment likes.
- Post editor with draft saving, a preview toggle and an image-URL preview, plus a "My posts" page.
- Login and registration screens, with the JWT kept in `localStorage`.

## Built with

| Layer | Tech |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS, Axios, lucide-react |
| Backend | Node.js, Express 4, better-sqlite3 (SQLite), jsonwebtoken, bcryptjs, Joi |
| Security | Helmet, CORS limited to `FRONTEND_URL`, express-rate-limit (100 requests / 15 min per IP on `/api/`) |

## Run it locally

```bash
git clone https://github.com/Akshayy67/Blog-platform.git
cd Blog-platform

# 1) API on http://localhost:5000
cd backend
npm install
mkdir database          # src/database.js stores the SQLite file at backend/database/blog.db
npm run dev
```

In a second terminal:

```bash
# 2) Web app on http://localhost:5173
cd Blog-platform/frontend
npm install
# point the app at the API: set VITE_API_URL=http://localhost:5000/api in frontend/.env
npm run dev
```

**Configuration**: the backend reads `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN` and `FRONTEND_URL` from `backend/.env`. The frontend reads `VITE_API_URL` and `VITE_USE_MOCK` from `frontend/.env`.

> **No backend handy?** Set `VITE_USE_MOCK=true` and the frontend runs entirely on the sample data in `frontend/src/utils/mockApi.js` (sign in as `admin@example.com` / `admin123`, or register; mock accounts are kept in `localStorage`). The frontend also falls back to that data automatically whenever an API call fails.

## How it works

- **`backend/src/server.js`** sets up Helmet, CORS and rate limiting, then mounts five routers: `auth`, `posts`, `comments`, `likes` and `admin`.
- **`backend/src/database.js`** creates the schema on startup (`users`, `posts`, `comments`, `post_likes`, `comment_likes`) with foreign keys enforced. Models in `backend/src/models/` wrap the SQL.
- **`backend/src/middleware/auth.js`** provides `authenticate`, `optionalAuth` and role-based `authorize('admin')`, and **`validation.js`** checks request bodies with Joi schemas.
- **`frontend/src/utils/api.js`** is an Axios client that attaches the JWT to every request, sends the user to `/login` on a 401, and switches to mock data when needed.

## API at a glance

| Area | Routes |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/profile`, `PUT /api/auth/change-password` |
| Posts | `GET /api/posts`, `/popular`, `/recent`, `/slug/:slug`, `/:id`, `/user/:userId`; `POST`, `PUT /:id`, `DELETE /:id` |
| Comments | `GET /api/comments/post/:postId`, `/recent`, `/user/:userId`; `POST`, `PUT /:id`, `DELETE /:id`; admin: `/pending`, `PUT /:id/moderate` |
| Likes | `POST /api/likes/posts/:postId`, `POST /api/likes/comments/:commentId`, plus per-user liked lists and stats |
| Admin | `GET /api/admin/dashboard`, `/users`, `/posts`; `PUT /users/:id/role`; `DELETE /posts/:id`, `/comments/:id` |
| Health | `GET /api/health` |

## Status

Work in progress. The admin, profile and settings pages in the frontend are placeholders, and the admin API is not wired to a UI yet. The register, post and comment forms still send a few field names that the API's Joi schemas reject (for example `first_name`, `featured_image`, `post_id`), so those requests currently fall back to the mock data instead of the database.

---

<div align="center">

Made by [@Akshayy67](https://github.com/Akshayy67)

</div>
