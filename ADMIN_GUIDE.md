# SDC Ticketing Portal — Admin Guide

This guide explains how to use every feature in the SDC Ticketing Portal. The portal supports two web roles: **Admin** (teachers and HODs) and **Super Admin** (event leads and organizers).

## 1. Signing In

1. Open the portal URL in your browser. You will be redirected to `/login` automatically if you are not signed in.
2. Enter your assigned **Email** and **Password**.
3. Click **Sign In**. If the credentials are incorrect or the server is unreachable, an error banner appears above the form.
4. Click **Logout** in the top-right header when finished. Logging out revokes your session token on the server and returns you to `/login`.

## 2. Role Overview

| Feature | Admin (Teacher / HOD) | Super Admin |
| --- | :---: | :---: |
| View, search, and filter students | Yes | Yes |
| Add a single student | Yes | Yes |
| Upload students in bulk (`.xlsx` / `.xls`) | Yes | Yes |
| Select students and send / resend tickets | Yes | Yes |
| Delete student records | Yes | Yes |
| View and manage **Admins** | No | Yes |
| View and manage **App Admins** (scanner accounts) | No | Yes |
| View **Stats / Overview** (check-in metrics) | No | Yes |

- **Admin view** opens directly on the **Students** workspace with no navigation tab bar and no admin-management controls.
- **Super Admin view** shows four navigation tabs: **Students**, **Admins**, **App Admins**, and **Stats / Overview**.

## 3. Managing Students

### KPI Summary Strip
Above the student table, three live counters update automatically whenever students are added, deleted, or issued tickets:
- **Total Students** — total student records loaded in the directory.
- **Tickets Sent** — students marked as sent/paid.
- **Pending Tickets** — students whose tickets are not yet sent (including queued or failed).

### Adding a Single Student
1. Click **Add Student** in the top-right corner of the Students workspace (or inside the empty state when no records exist).
2. Fill in **Name**, **Phone Number** (10-digit number), **Email**, **Branch** (`CSE`, `CSAI`, `AIDS`, `IT`, `ECE`, `EE`, `ME`, `CE`), and **Year** (`1st`–`4th Year`).
3. Click **Add Student**. The table refreshes automatically.

### Bulk Upload via Excel
1. Click **Upload Excel** next to **Add Student**.
2. Choose a `.xlsx` or `.xls` spreadsheet file.
3. Wait for the upload summary alert, which reports:
   - **Total rows** processed
   - **Inserted** new student records
   - **Skipped** invalid rows
   - **Duplicates** skipped because they already exist
4. The student list refreshes automatically once the alert is dismissed.

#### Required `.xlsx` / `.xls` Columns
The parser scans the **first 20 rows** of every worksheet and only imports a sheet when **all 5 required columns** are present. Header matching is case-insensitive and ignores spaces/punctuation:

| Field | Accepted header names (contains) | Example | Notes |
| --- | --- | --- | --- |
| **Name** | `name` | `Aarav Sharma` | Required |
| **Student ID** | `rollno`, `rollnumber`, `studentid` | `23CSE001` or `9876543210` | Required; stored as `studentId` and shown under **Phone Number** in the table |
| **Email** | `email` | `aarav@college.edu` | Required; duplicates skipped |
| **Branch** | `branch`, `dept` | `CSE` | Required; must match a supported branch |
| **Year** | `year`, `class` | `1`, `2`, `3`, `4` | Required; parsed as an integer |

Rows missing any of the 5 values, with an invalid branch/year, or with a duplicate Email or Student ID are skipped and reported in the upload summary.

### Searching and Filtering
- **Search bar** matches across **Name**, **Email**, **Phone Number**, **Branch**, and **Year** at the same time.
- **Branch** dropdown narrows the table to a single branch.
- **Year** dropdown narrows the table to a single academic year.
- **Ticket Status** dropdown filters by **All**, **Sent**, **Pending**, or **Failed**.
- Click **Reset** (visible whenever a search term or filter is active) to restore the full list.

### Sending Tickets (Bulk & Individual)
- **Bulk send via checkboxes:**
  1. Check the checkbox next to one or more students, or click the header checkbox to select all currently visible (filtered) students.
  2. A bulk action bar appears above the table showing `X selected — Send Tickets`.
  3. Click **Send Tickets (X)** to queue tickets for the selected students. Click **Clear** to cancel the selection.
- **Single-row send / resend:** Click the mail icon button in the **Action** column of any student row.
- **Live status badges:**
  - **Pending** — ticket has not been sent.
  - **Sending** — ticket is queued or processing; the table polls the backend automatically every 1.5 seconds until complete.
  - **Sent** — ticket was issued and sent (green badge).
  - **Failed** — ticket delivery failed; check email configuration or retry.

### Deleting a Student
1. Click the trash icon button in the **Action** column of the student row.
2. Confirm the prompt to permanently delete the student record.

## 4. Super Admin Features

### Admins Tab
View all portal administrator accounts (`Name`, `Email`, `Role`, `Action`).
- Click **Create Admin** to open the creation modal and enter **Name**, **Email**, **Password** (minimum 6 characters), and **Role** (`Admin` or `Super Admin`).
- Click the trash icon on an **Admin** row to delete that account. **Super Admin** rows are marked **Protected** and cannot be deleted from the UI.

### App Admins Tab
Manage accounts used by volunteers on the mobile QR ticket scanner app (`Name`, `Email`, `Status`, `Created`, `Action`).
- Click **Create App Admin** to add a new scanner account with **Name**, **Email**, and **Password**.
- The **Status** column shows **Active** when the scanner is currently logged in, or **Offline** otherwise.
- Click the trash icon to remove a scanner account.

### Stats / Overview Tab
Displays live event and gate check-in metrics:
- **Total Students**
- **Passes Sent**
- **Unpaid / Pending**
- **Tickets Scanned**
- **Yet To Enter**
- **Entry Rate** (`%`)
- **Active Scanners** (`active / total`)

Click **Refresh** at any time to pull the latest numbers from the server.

## 5. Troubleshooting

- **Cannot sign in / "Sign in failed":** Confirm your email and password, and verify the backend API is running and reachable.
- **Tickets stay on "Sending" or become "Failed":** Confirm the backend has `EMAIL_ENABLED=true`, a valid `RESEND_API_KEY`, and a verified `VERIFIED_FROM_EMAIL`.
- **Excel upload reports skipped rows:** Check that rows include valid names, emails, phone numbers, branches, and years.
- **Session expired:** If your token is revoked or expires, the portal automatically clears local storage and redirects you to `/login`.
