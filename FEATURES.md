# SDC Ticketing Portal — complete inventory

This repo is **two deployable apps** for event registration & QR ticket management for *"Moonlight Mysteries '26"* at JECRC:

| Part | Stack | Host |
| --- | --- | --- |
| `backend/` | Express 5, MongoDB/Mongoose, Resend, Multer, ExcelJS, `canvas`, `sharp`, `qrcode` | Render (`render.yaml`) |
| `frontend/` | React 19, Vite 8, React Router 7, Tailwind v4, Axios | Vercel (`frontend/vercel.json`) |

There are **three user types**: `superadmin` (organizers), `admin` (teachers/HODs), and `AppAdmin` (volunteers on a separate QR scanner app, which is *API-only* here).

---

## 1. What runs at startup (`backend/server.js`, `app.js`, `config/env.js`, `db/db.js`)

1. Loads `.env` via `dotenv`.
2. `validateEnvironment()` requires `MONGO_URI`, `JWT_SECRET`, `APP_ADMIN_JWT_SECRET`; additionally `VERIFIED_FROM_EMAIL` + `RESEND_API_KEY` if `EMAIL_ENABLED=true`, and `CORS_ORIGINS` if `NODE_ENV=production`. Normalizes CORS origins via `new URL(...).origin` and fails fast on invalid ones. In development it auto-adds localhost:5173, 4173, 5174 (localhost + 127.0.0.1).
3. `connectToDB()` connects Mongoose to MongoDB; on failure logs and exits 1.
4. HTTP server listens on `PORT || 3000`.
5. `SIGTERM`/`SIGINT` handlers close the server, disconnect Mongoose, and exit.
6. Express middleware chain: `trust proxy = 1`, `helmet()`, `compression()`, strict origin-based `cors()` (no-origin requests allowed for health checks/server-to-server; disallowed origins → 403), `express.json({limit:'1mb'})`, `urlencoded`, `cookieParser()`, login rate limiter (`20 requests / 15 min / IP` on `POST /admin/loginAdmin`).
7. Routes: `/admin` (admin.routes + excel.routes), `/app` (app.routes), `GET /`, `GET /health`, 404 JSON handler, central error handler (MulterError → 400, CORS → 403, `error.statusCode` or 500; 500s log and return generic message).

---

## 2. Every API endpoint

### Public
| Method & path | What it does |
| --- | --- |
| `GET /` | `{success:true, msg:"SDC Portal API is running"}` |
| `GET /health` | Checks `mongoose.connection.readyState === 1` → 200 `ok` / 503 `degraded` |

### Admin portal (`/admin`, JWT signed with `JWT_SECRET`, 7-day expiry)
| Method & path | Auth / Role | Behavior |
| --- | --- | --- |
| `POST /admin/loginAdmin` | Public + rate limit | Validates email/password (`express-validator`), lowercases email, `bcrypt.compare`, signs `{id, role, email, name}` JWT, returns `{success, token, admin}` |
| `POST /admin/logout` | Any admin | Blacklists Bearer token in `BlacklistedToken` with `expiresAt = jwt.exp` (TTL index auto-deletes it) |
| `GET /admin/adminProfile` | Any admin | Returns `req.user` from JWT |
| `POST /admin/createAdmin` | `superadmin` | Validates name (2–50), email, password (≥6), role (`admin`/`superadmin`); bcrypt hash 12 rounds; 409 on duplicate email; returns sanitized admin |
| `GET /admin/getAdmins` | `superadmin` | Lists all admins with `-password` |
| `DELETE /admin/deleteAdmin` | `superadmin` | Deletes by `{id}` in body; validates ObjectId; **refuses to delete superadmins** (403) |
| `POST /admin/createStudent` | Any admin | Validates name, studentId, email, branch (8 branches), Year (1–4), optional phone; 409 on duplicate `email`/`studentId` (Mongo 11000) |
| `GET /admin/getStudents` | `admin`/`superadmin` | Returns all students sorted by Year then name, plus aggregate `count`, `paidCount`, `scannedCount` |
| `GET /admin/searchStudents?query=` | `admin`/`superadmin` | Case-insensitive regex search on **email only** (exists but unused by the current frontend) |
| `DELETE /admin/deleteStudent` | `admin`/`superadmin` | Deletes student by `{id}` in body |
| `PATCH /admin/send-ticket` | `admin`/`superadmin` | Payment/ticket state machine (see §3) |
| `POST /admin/uploadExcel` | `admin`/`superadmin` | Multipart `file`, `.xlsx`/`.xls` ≤10 MB (see §4) |
| `POST /admin/createAppAdmin` | `superadmin` | Validates name/email/password (≥6), bcrypt hash 10 rounds, 409 on duplicate |
| `GET /admin/getAppAdmins` | `superadmin` | Lists scanner accounts (`-password`), sorted newest first; `isLoggedIn` drives Active/Offline |
| `DELETE /admin/deleteAppAdmin` | `superadmin` | Deletes scanner account by `{id}` |
| `GET /admin/stats` | `superadmin` | Aggregated event metrics (see §5) |

### Scanner app (`/app`, JWT signed with `APP_ADMIN_JWT_SECRET`, 7-day expiry)
| Method & path | Auth | Behavior |
| --- | --- | --- |
| `POST /app/appLogin` | Public | Validated email/password, bcrypt compare, **rejects already-logged-in accounts (409)**, sets `isLoggedIn=true`, returns token + appAdmin |
| `POST /app/appLogout` | AppAdmin | Blacklists token, sets `isLoggedIn=false` |
| `POST /app/scan-ticket` | AppAdmin | Validates 24-hex `mId` from QR, read-only check → `canEnter:true`, or `false` with `ALREADY_SCANNED` / `PAYMENT_INVALID`, plus student details |
| `POST /app/allow-entry` | AppAdmin | **Atomic** `findOneAndUpdate({_id, isPaid:true, isScanned:false}, {$set:{isScanned:true}})`; on loss, a follow-up read explains 404 / 409 `PAYMENT_INVALID` / 409 `ALREADY_SCANNED`; never mutates state itself |

Auth middleware: `authAdminMiddleware` checks blacklist then `jwt.verify(JWT_SECRET)`; `authAppAdminMiddleware` checks blacklist, `jwt.verify(APP_ADMIN_JWT_SECRET)`, loads `AppAdmin` and enforces `isLoggedIn === true`. `checkRole(...allowedRoles)` enforces role claims.

---

## 3. Ticket lifecycle & email pipeline

`PATCH /admin/send-ticket` (`ticket.controller.js`) toggles/queues based on `Student` fields (`isPaid`, `ticketStatus ∈ NOT_SENT|QUEUED|PROCESSING|SENT|FAILED`, `markedBy`, `markedAt`, `isScanned`):

1. **`isPaid === true`** → revoke payment: `isPaid=false`, `markedBy=null`, `markedAt=null`; ticket status kept.
2. **`ticketStatus === 'SENT'`** → just mark paid (`isPaid=true`, `markedBy=req.user.id`, `markedAt=now`); no new email.
3. **`QUEUED` / `PROCESSING`** → 409 "already being processed".
4. **`NOT_SENT` / `FAILED`** → conditional atomic set to `QUEUED`, then `enqueueEmail(() => processStudentTicket(id, adminId))`. Queue failures set `FAILED`, `isPaid=false`, clear `markedBy`/`markedAt`.

`emailQueue.js`: in-process `p-limit` queue with **concurrency 1**.

`ticket.service.js` (`processStudentTicket`) does:
1. `QUEUED → PROCESSING`.
2. Generates QR PNG via `qrcode` encoding `{"mId":"<Mongo ObjectId>"}` (version 10, error correction H, white on transparent).
3. Reads `backend/assets/ticket.png` (866×1636 background), `emailer.png` banner, and fonts `Merienda-regular.ttf` + `BebasNeue-Regular.ttf` (registerFont via `canvas`).
4. Draws background on an 866×1636 canvas, resizes QR to 546×546 via `sharp`, draws at (160, 290).
5. Draws uppercased student name in `#EE2525` at (225, 1364) and `BRANCH, 1ST/2ND/3RD/4TH YEAR` at (225, 1434) using `Bebas Neue`, with auto-shrinking font size (40–80 px) to fit width. Exports `canvas.toBuffer("image/png")`.
6. Sends HTML email via `resendSendMail.js` using Resend `emails.send` from `Student Council <VERIFIED_FROM_EMAIL>`:
   - Subject: `🎟️ Your Entry Pass | JECRC`
   - HTML: "Moonlight Mysteries '26 – Entry Pass" dark-themed responsive template with banner (`cid:emailer`), greeting, event details (Saturday 31 Oct 2026, GH Lawn JECRC, 5:30 PM onwards, entry closes 6:30 PM sharp), 6 entry rules (ID + pass, one person/non-transferable, no re-entry, no outside food, conduct), closing message, contact email/phone, footer.
   - Attachments: the generated pass PNG and inline `emailer.png` (`contentId: "emailer"`).
7. On success: `ticketStatus='SENT'`, `isPaid=true`, `markedBy=adminId`, `markedAt=now`.
8. On any failure: `ticketStatus='FAILED'`, `isPaid=false`, rethrows so the controller also logs/clears state.

---

## 4. Excel bulk import

`upload.middleware.js` → `excelNormalizer.js` → `branchNormalizer.js` → `excel.controller.js`:

- Multer disk storage in `os.tmpdir()/sdc-portal-uploads` with random filename; only `.xlsx`/`.xls`, max 10 MB; temp file deleted on success and on error.
- `normalizeExcel` uses ExcelJS, processes **every sheet**, scans **first 20 rows** for a header row containing all 5 columns (case-insensitive, non-alphanumerics stripped): `name`, `rollno`/`rollnumber`/`studentid`, `email`, `branch`/`dept`, `year`/`class`. Handles string, rich text, formula-result cells; skips empty rows; collects per-row `errors`.
- Controller checks 5 required fields, normalizes branch via 8 canonical branches with aliases (`CSE, CSAI, AIDS, IT, ECE, EE, ME, CE` — e.g. "computer science", "cse (ai)", "ai & ds", "information technology", "mechanical engineering"...), `parseInt(year)`, lowercases/trims email, trims studentId.
- Detects duplicate **email** and **studentId** within the batch and against existing DB rows (one `$or` `$in` query), skipping them with reasons.
- Inserts in **batches of 500** with `ordered:false`, collecting `insertedDocs` even on partial failure; logs duplicates; returns `summary` (`totalRows, inserted, skipped, duplicateSkipped, totalSkipped`), `sheets`, first 100 `skipped`/`duplicates`, and `parseErrors`.

---

## 5. Stats computed by `GET /admin/stats`

Single Student aggregation: `totalStudents`, `passesSent` (`isPaid=true`), `unpaid`, `totalTicketsScanned` (`isScanned=true`), `yetToEnter` (`isPaid && !isScanned`), plus `entryRate = (scanned/total*100).toFixed(2)`, `totalScanners`, `activeScanners` (`isLoggedIn=true`).

---

## 6. Frontend (`frontend/src`)

**Routes (`App.jsx`)**: `/` → redirects to `/dashboard` or `/login` based on `localStorage.token`; `/login` → email/password form calling `/loginAdmin`, stores token in `localStorage`, sets `AdminContext`, navigates to `/dashboard`; `/dashboard` → wrapped in `AdminProtectWrapper` (checks token, calls `/adminProfile` to populate `AdminContext`, shows `Loader`, redirects to `/login` on failure).

**API client**: Axios with `baseURL = VITE_BACKEND_URL`, attaches `Authorization: Bearer <token>` from localStorage, on any 401 removes token and redirects to `/login`.

**Dashboard role split**:
- `admin`: single **Students** workspace; no tab bar and no admin-management controls.
- `superadmin`: 4 tabs — **Students**, **Admins**, **App Admins**, **Stats / Overview**; header shows name + role badge; **Logout** calls `POST /logout` then clears local session (even if server call fails).

**Students workspace**:
- KPI strip: Total Students, Tickets Sent, Pending Tickets (recomputed from loaded students).
- Toolbar: **Upload Excel** (hidden file input `.xlsx,.xls` → `POST /uploadExcel` → summary `alert` + refresh via `refreshKey`), **Add Student** modal (`CreateStudent.jsx`: name, "Phone Number" field mapped to `studentId`, email, branch dropdown of 8, Year 1–4).
- `StudentTable.jsx`: loads `GET /getStudents`, filters client-side by free-text search (name, email, studentId, branch, Year), branch dropdown, year dropdown, ticket status dropdown (All/Sent/Pending/Failed), **Reset** button; header checkbox select-all-visible + per-row checkboxes; contextual bulk bar "X selected — Send Tickets" (sequential `PATCH /send-ticket` calls) and Clear; per-row mail button (single send/resend/revoke) and trash button (`window.confirm` → `DELETE /deleteStudent`); live status badges Pending/Sending/Sent/Failed with **1.5 s polling while any ticket is QUEUED/PROCESSING**; empty state with Upload Excel / Add Student CTAs; footer "Showing X of Y students".

**Admins tab** (`AdminTable`, `CreateAdmin`): table of name/email/role badge, Protected label for superadmins, delete button for admins; modal with name (2–50), email, password (≥6), role (`admin`/`superadmin`).

**App Admins tab** (`AppAdminTable`, `CreateAppAdmin`): name/email/Active-Offline status/`createdAt`/delete; modal with name, email, password; validation errors surfaced from `errors[0].msg` or `msg`.

**Stats / Overview tab**: fetches `/stats` on tab open and via **Refresh** button; displays 7 KPIs (Total Students, Passes Sent, Unpaid/Pending, Tickets Scanned, Yet To Enter, Entry Rate %, Active Scanners `n/total`), with loading/error states.

**Styling & assets**: `index.css` Tailwind v4 tokens (dark `#111216` canvas, `#181A20` surfaces, `#E5B84B` gold accent, Plus Jakarta Sans + JetBrains Mono from Google Fonts in `index.html`, custom `.dark-checkbox` with checked/indeterminate states); `Loader.jsx` SVG spinner; `public/` logo, favicon, icons; `src/assets/` bg/hero/logo images; `frontend/vite.config.js` allows `.trycloudflare.com` hosts; `vercel.json` SPA catch-all rewrite to `index.html`.

---

## 7. Data models, scripts, tests, CI, deployment

- **Mongoose models**: `Student` (unique `studentId`, unique lowercase `email`, `name`, `branch`, `Year`, `isPaid`, `markedBy` ref Admin, `markedAt`, `ticketStatus` enum, `isScanned`), `Admin` (`name`, unique `email`, `password` `select:false`, `role` enum, timestamps), `AppAdmin` (`name`, unique lowercase `email`, `password`, `isLoggedIn`, timestamps), `BlacklistedToken` (unique `token`, `expiresAt` with TTL index `expireAfterSeconds: 0`, timestamps).
- **`backend/scripts/seedSuperAdmin.js`** (`npm run seed:superadmin`): reads `SUPERADMIN_NAME/EMAIL/PASSWORD`, connects, skips if email exists, otherwise bcrypt-hashes (12) and creates a `superadmin`, then disconnects.
- **Tests** (`backend/tests/smoke.test.js`, `npm test` via `node --test`): starts `app` on an ephemeral port, asserts `GET /` 200, `GET /health` JSON status 200/503, `GET /admin/adminProfile` 401, unknown route 404.
- **CI** (`.github/workflows/ci.yml`, on pushes to `main`/`cleanup` and PRs to `main`): frontend `npm ci`, `npm run lint`, `npm run build`; backend `npm ci`, `node --check` on key files, `npm test`.
- **`mise.toml`**: pins Node 22 with tasks `db` (Docker MongoDB 7 on 27017), `setup`, `seed`, `dev-backend`, `dev-frontend`, `test`, `build`.
- **`render.yaml`**: Node web service `sdc-portal-api`, `rootDir: backend`, `npm ci` / `npm start`, health check `/health`, non-synced secrets for Mongo, both JWT secrets, Resend key/from-email, CORS origins.
- **Assets/docs**: `backend/assets/ticket.png`, `emailer.png`, font families (Merienda, Bebas Neue, Armageda), `assets/test.xlsx`, `README.md`, `ADMIN_GUIDE.md`, `DEVELOPER_GUIDE.md`, example `.env` files, `.gitignore`, `.nvmrc`, built `frontend/dist/`.

---

## 8. Notable quirks / dead code worth knowing

- `frontend/src/components/ExcelUpload.jsx` and `frontend/src/pages/dashboard.css` are **empty** (upload is handled inline in `Dashboard.jsx`); `todo` contains a stray string.
- `GET /admin/searchStudents` (email-only regex) and the `phone` validator exist on the backend but are not used by the UI; the UI searches client-side, and `CreateStudent` sends `studentId` under the label "Phone Number".
- `adminLogin` returns the full `admin` document after `.select("+password")`, i.e. **the bcrypt hash is included in the login response**.
- `processStudentTicket` catches errors, marks `FAILED`, and rethrows — `ticket.controller.js` then marks `FAILED` a second time in its `.catch`.
- Tech debt noted in `DEVELOPER_GUIDE.md`: `exceljs@4.4.0` transitive audit vulnerabilities, RPC-style route names, JWT in `localStorage` instead of HttpOnly cookies.
- Scanner endpoints (`/app/*`) are implemented, but no scanner mobile frontend lives in this repo.
