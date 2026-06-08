# Part 3 Local SQLite Database Setup

This version uses a local SQLite database through Node.js built-in `node:sqlite`.
No MongoDB Atlas account, Oracle installation, or internet database connection is required.

## Run backend

```bash
cd server
npm install
npm start
```

Expected output:

```text
SQLite database connected: .../server/data/paymentsportal.db
Employee accounts seeded: EMP001 / Employee@123 and EMP002 / Employee@456
Server running on http://localhost:5000
```

## Run frontend

Open a second terminal:

```bash
cd client
npm install
npm start
```

## Test employee account

Employee ID: `EMP001`
Password: `Employee@123`

## Database evidence for report

The database file is created automatically at:

```text
server/data/paymentsportal.db
```

It stores:

- customers
- pre-created employees
- payments
- verification status
- SWIFT submission status
- audit logs

This addresses the Part 2 feedback that the previous version used temporary in-memory arrays.
