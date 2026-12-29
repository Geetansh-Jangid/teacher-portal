# SDC Portal

Event registration and ticket management portal split into two deployable projects:

| Component | Stack | Host | Directory |
| --- | --- | --- | --- |
| Admin frontend | React 19, Vite 8, Tailwind CSS v4, React Router v7 | Vercel | `frontend/` |
| API backend | Express 5, MongoDB (Mongoose), Resend, Multer, ExcelJS | Render | `backend/` |

## Documentation

- [Features](FEATURES.md) — complete inventory of everything the codebase does, from startup to API endpoints and frontend features.
- [Admin Guide](ADMIN_GUIDE.md) — complete user guide for teachers, HODs, admins, and super admins.
- [Developer Guide](DEVELOPER_GUIDE.md) — architecture, local/Docker setup, env vars, API reference, testing, CI, and deployment.

## Project structure

```text
.
├── backend/
│   ├── config/          # Environment loading
│   ├── controllers/     # Request handlers (admin, app, excel, ticket)
│   ├── db/              # MongoDB connection
│   ├── middlewares/     # Auth, role checks, upload, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   ├── scripts/         # One-off scripts (seedSuperAdmin.js)
│   ├── services/        # Ticket generation service
│   ├── utils/           # Excel normalizers and email queue
│   ├── validators/      # express-validator rules
│   ├── app.js           # Express app setup
│   └── server.js        # Server entrypoint
├── frontend/
│   ├── public/          # Static public assets
│   ├── src/
│   │   ├── assets/      # Images and SVGs
│   │   ├── components/  # Tables, forms, Excel upload, route guard
│   │   ├── context/     # Admin auth context
│   │   ├── pages/       # Home, Login, Dashboard
│   │   ├── App.jsx      # Route configuration
│   │   └── main.jsx     # App entrypoint
│   └── vercel.json      # SPA rewrite rules
└── render.yaml          # Render Blueprint for backend
```

## Prerequisites

- Node.js `22.x`
- MongoDB Atlas database (or local MongoDB instance)
- Resend account with a verified sender email (`VERIFIED_FROM_EMAIL`)

## Local development

### 1. Backend

```bash
cd backend
cp .env.example .env
npm ci
npm run dev
```

Fill in `backend/.env`:
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — long random string for admin JWTs
- `APP_ADMIN_JWT_SECRET` — a different long random string for app-admin JWTs
- `VERIFIED_FROM_EMAIL` — Resend-verified sender email
- `RESEND_API_KEY` — Resend API key
- `CORS_ORIGINS` — `http://localhost:5173`

Optional: create the initial superadmin after setting `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL`, and `SUPERADMIN_PASSWORD` in `backend/.env`:

```bash
npm run seed:superadmin
```

The script is idempotent: it will not create a duplicate admin for the same email.

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Keep `VITE_BACKEND_URL=http://localhost:3000/admin` (no trailing slash). The dev server runs at `http://localhost:5173`.

## Frontend routes

- `/` — Home page
- `/login` — Admin login (stores JWT in `localStorage` under `token`)
- `/dashboard` — Protected admin dashboard (students, admins, app admins, `.xlsx` upload)

## Deployment

### Backend on Render

`render.yaml` configures the `backend` root directory, `npm ci` build command, `npm start` start command, and `/health` health check.

1. Push this repository to GitHub (never commit `.env`).
2. In Render, select **New > Blueprint** and pick this repository.
3. Provide these secret environment variables: `MONGO_URI`, `JWT_SECRET`, `APP_ADMIN_JWT_SECRET`, `VERIFIED_FROM_EMAIL`, `RESEND_API_KEY`, and `CORS_ORIGINS`.
4. Confirm `https://<your-render-service>.onrender.com/health` returns HTTP 200 with `"status":"ok"`.

### Frontend on Vercel

1. Create a Vercel project from this repository with **Root Directory** set to `frontend`.
2. Build command: `npm run build`. Output directory: `dist`. (`frontend/vercel.json` keeps React Router routes working on refresh.)
3. Add environment variable:

   ```text
   VITE_BACKEND_URL=https://<your-render-service>.onrender.com/admin
   ```

   Keep the `/admin` suffix and omit a trailing slash. Redeploy Vercel after changing this variable because Vite embeds `VITE_*` values at build time.
4. Add the Vercel origin (`https://<your-project>.vercel.app`, no path) to `CORS_ORIGINS` on Render and redeploy the backend.

## Verification checklist

- `https://<render-service>.onrender.com/health` returns 200.
- Refreshing `/login` or `/dashboard` on Vercel loads the app cleanly.
- Admin login and student list load without CORS errors.
- Uploading a small `.xlsx` file and sending one test ticket succeeds.
