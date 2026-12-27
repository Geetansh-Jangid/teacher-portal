# SDC Ticketing Portal — Developer Guide

This guide covers architecture, local setup, environment variables, backend API routes, testing, CI, and deployment.

## 1. Repository Structure

```text
.
├── .github/workflows/ci.yml   # CI: frontend lint/build + backend syntax/tests
├── .nvmrc                     # Node version target (22)
├── render.yaml                # Render Blueprint for backend
├── ADMIN_GUIDE.md             # End-user guide for teachers, HODs, super admins
├── DEVELOPER_GUIDE.md         # This guide
├── backend/
│   ├── app.js                 # Express app, Helmet, CORS, rate limit, routes
│   ├── server.js              # HTTP server, env validation, DB connect, graceful shutdown
│   ├── config/env.js          # Environment validation & CORS origin normalization
│   ├── controllers/           # admin, app, excel, ticket handlers
│   ├── db/db.js               # Mongoose connection helper
│   ├── middlewares/           # authAdmin (with blacklist), appAuth, checkRole, upload, validate
│   ├── models/                # admin, app.admin, blacklistToken, student schemas
│   ├── routes/                # admin.routes.js, excel.routes.js, app.routes.js
│   ├── scripts/seedSuperAdmin.js
│   ├── services/ticket.service.js
│   ├── tests/smoke.test.js    # node:test smoke tests
│   ├── utils/                 # Excel normalizers & Resend email queue
│   └── validators/            # express-validator rules
└── frontend/
    ├── index.html             # Loads Plus Jakarta Sans & JetBrains Mono
    ├── vercel.json            # SPA rewrite rules
    └── src/
        ├── api/client.js      # Shared Axios instance + Bearer/401 interceptors
        ├── context/AdminContext.jsx
        ├── pages/             # Home, Login, Dashboard
        ├── components/        # StudentTable, AdminTable, AppAdminTable, modals, Loader
        └── index.css          # Tailwind v4 theme tokens & .dark-checkbox
```

## 2. Prerequisites

- **Node.js `22.x`** (matches `.nvmrc` and `engines.node`)
- **MongoDB** (Atlas cluster or local Docker container)
- **Resend account** (only required when sending ticket emails)

## 3. Local Setup

### Quickstart with `mise` (recommended)

This repo ships a [mise.toml](mise.toml) pinning Node `22` and defining tasks for DB, install, seeding, dev servers, tests, and builds.

1. Install [mise](https://mise.jdx.dev/) and activate it in your shell.
2. Run:
   ```bash
   mise trust
   mise install        # installs Node 22
   mise run setup      # runs npm ci in backend/ and frontend/
   mise run db         # starts local MongoDB 7 Docker container on 27017
   ```
3. Create local env files (never commit them — repo is public):
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
   Fill in `backend/.env` with your local or shared values. Generate secrets with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Seed your local superadmin and run both servers (in two terminals):
   ```bash
   mise run seed
   mise run dev-backend    # http://localhost:3000
   mise run dev-frontend   # http://localhost:5173
   ```
5. Other tasks: `mise run test` (backend smoke tests), `mise run build` (frontend lint + build).

> **Credentials & Public Repo Policy:** No real passwords, API keys, or `.env` files are committed. Ask the project maintainer privately for production/shared credentials, or use your own values in `backend/.env` for local development.

### Manual Setup (without `mise`)

#### Local MongoDB via Docker

```bash
docker run -d --name sdc-mongo -p 27017:27017 --restart unless-stopped mongo:7
```

Use `MONGO_URI=mongodb://127.0.0.1:27017/sdc-portal` in `backend/.env`.

### Backend

```bash
cd backend
cp .env.example .env
npm ci
npm run seed:superadmin   # creates initial superadmin (idempotent)
npm run dev               # starts API on http://localhost:3000
```

> **Note for npm 12+:** `canvas@3.2.3` has a native install script. If blocked by `allowScripts`, run `npm install-scripts approve canvas && npm rebuild canvas`.

### Frontend

```bash
cd frontend
cp .env.example .env      # keep VITE_BACKEND_URL=http://localhost:3000/admin
npm ci
npm run dev               # starts Vite on http://localhost:5173
```

## 4. Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Notes |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development` or `production` |
| `PORT` | No | Defaults to `3000` (Render sets automatically) |
| `MONGO_URI` | Yes | MongoDB Atlas or local connection string |
| `JWT_SECRET` | Yes | Long random string for admin portal JWTs |
| `APP_ADMIN_JWT_SECRET` | Yes | Separate long random string for scanner app JWTs |
| `CORS_ORIGINS` | Prod only | Comma-separated origins with `https://` and no trailing path |
| `EMAIL_ENABLED` | No | Set to `true` to enforce email env vars at startup |
| `VERIFIED_FROM_EMAIL` | If `EMAIL_ENABLED=true` | Resend-verified sender email |
| `RESEND_API_KEY` | If `EMAIL_ENABLED=true` | Resend API key |
| `SUPERADMIN_NAME` | Seed only | Used by `npm run seed:superadmin` |
| `SUPERADMIN_EMAIL` | Seed only | Used by `npm run seed:superadmin` |
| `SUPERADMIN_PASSWORD` | Seed only | Used by `npm run seed:superadmin` |

### Frontend (`frontend/.env`)

| Variable | Required | Example |
| --- | --- | --- |
| `VITE_BACKEND_URL` | Yes | `http://localhost:3000/admin` (keep `/admin`, no trailing slash) |

Vite embeds `VITE_*` values at build time; rebuild/redeploy after changing them.

## 5. Backend Security & Middleware

- **`helmet()`** sets standard HTTP security headers.
- **`express-rate-limit`** limits `POST /admin/loginAdmin` to 20 requests per 15 minutes per IP.
- **CORS** allows configured origins (plus localhost ports in non-production).
- **Token revocation:** `POST /admin/logout` inserts the Bearer token into `BlacklistedToken` with a TTL index matching the JWT `exp`. `authAdminMiddleware` checks `BlacklistedToken.exists({ token })` on every protected request.

## 6. API Reference

### Health
- `GET /` — API running message (`200`)
- `GET /health` — DB status (`200` connected, `503` disconnected)

### Admin Portal (`/admin`)
- `POST /admin/loginAdmin` — sign in, returns `{ success, token, admin }`
- `POST /admin/logout` — revoke Bearer token (requires auth)
- `GET /admin/adminProfile` — current admin profile (requires auth)
- `GET /admin/getStudents` — list all students (requires auth)
- `GET /admin/searchStudents?query=...` — backend search (requires auth)
- `POST /admin/createStudent` — add single student (requires auth)
- `DELETE /admin/deleteStudent` — delete student by `{ id }` (requires `admin` or `superadmin`)
- `PATCH /admin/send-ticket` — queue ticket email / toggle payment for `{ id }` (requires `admin` or `superadmin`)
- `POST /admin/uploadExcel` — bulk `.xlsx`/`.xls` upload (`multipart/form-data`, field `file`)
  - **Parser (`backend/utils/excel/excelNormalizer.js`):** scans the first 20 rows of every sheet and requires all 5 headers (case-insensitive, non-alphanumeric stripped):
    - `name` (header contains `name`)
    - `studentId` (header contains `rollno`, `rollnumber`, or `studentid`)
    - `email` (header contains `email`)
    - `branch` (header contains `branch` or `dept`, normalized via `branchNormalizer.js`)
    - `year` (header contains `year` or `class`, parsed with `parseInt`)
  - Missing values, invalid branch/year, or duplicate `email` / `studentId` rows are skipped and returned in `summary`.
- `GET /admin/getAdmins` — list admins (requires `superadmin`)
- `POST /admin/createAdmin` — create admin (requires `superadmin`)
- `DELETE /admin/deleteAdmin` — delete admin by `{ id }` (requires `superadmin`)
- `GET /admin/getAppAdmins` — list scanner app admins (requires `superadmin`)
- `POST /admin/createAppAdmin` — create scanner app admin (requires `superadmin`)
- `DELETE /admin/deleteAppAdmin` — delete scanner app admin by `{ id }` (requires `superadmin`)
- `GET /admin/stats` — event & scanner overview metrics (requires `superadmin`)

### Scanner App (`/app`)
Mounted in `backend/app.js` via `backend/routes/app.routes.js`. Uses `APP_ADMIN_JWT_SECRET`.

## 7. Frontend Architecture Notes

- **`src/api/client.js`** attaches `Authorization: Bearer <token>` on every request and clears `token` + redirects to `/login` on `401`.
- **Role bifurcation (`Dashboard.jsx`):**
  - `role === 'admin'`: single-view **Students** workspace (no tab bar, no admin controls in DOM).
  - `role === 'superadmin'`: **Students**, **Admins**, **App Admins**, and **Stats / Overview** tabs.
- **State refreshes:** Modals and Excel uploads increment `refreshKey` props instead of calling `window.location.reload()`.
- **Styling:** Tailwind CSS v4 with tokens in `src/index.css` (`#111216` canvas, `#181A20` surfaces, `#2C303A` borders, `#F8F9FA` primary text, `#B0B6C3` secondary text, `#E5B84B` primary accent, custom `.dark-checkbox`).

## 8. Scripts, Tests & CI

### Backend
```bash
cd backend
npm run dev              # nodemon server.js
npm start                # node server.js
npm test                 # node --test (runs tests/smoke.test.js)
npm run seed:superadmin  # node scripts/seedSuperAdmin.js
```

### Frontend
```bash
cd frontend
npm run dev              # vite dev server
npm run lint             # eslint .
npm run build            # production build to dist/
npm run preview          # preview built app
```

### CI
`.github/workflows/ci.yml` runs on pushes to `main`/`cleanup` and PRs to `main`:
- **frontend:** `npm ci`, `npm run lint`, `npm run build`
- **backend:** `npm ci`, `node --check`, `npm test`

## 9. Deployment

- **Backend (Render):** Use **New > Blueprint** with `render.yaml` (`rootDir: backend`, `buildCommand: npm ci`, `startCommand: npm start`, `healthCheckPath: /health`). Set `MONGO_URI`, `JWT_SECRET`, `APP_ADMIN_JWT_SECRET`, `CORS_ORIGINS` (and `EMAIL_ENABLED=true`, `VERIFIED_FROM_EMAIL`, `RESEND_API_KEY` if sending tickets).
- **Frontend (Vercel):** Set **Root Directory** to `frontend`, build command `npm run build`, output directory `dist`. Set `VITE_BACKEND_URL=https://<render-service>.onrender.com/admin`. `frontend/vercel.json` handles SPA routing on refresh.

## 10. Known Technical Debt

- `exceljs@4.4.0` carries 3 transitive `npm audit` vulnerabilities (`unzipper` high Zip Slip, `uuid` moderate). Do not run `npm audit fix --force` (downgrades `exceljs` to `1.7.0`). Plan a future migration to a maintained `.xlsx` parser with fixture tests.
- Admin routes use RPC-style paths (`/createStudent`, `/getStudents`, etc.). Any REST migration should be coordinated with all clients.
- Auth uses Bearer JWT in `localStorage` rather than `HttpOnly` cookies to preserve compatibility with non-browser clients.
