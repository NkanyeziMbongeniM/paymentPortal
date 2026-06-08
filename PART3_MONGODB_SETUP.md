# Part 3 MongoDB Setup Guide

This version keeps the original working Part 2 structure, but adds MongoDB persistence for Part 3.

## 1. Install the new backend packages

Open a terminal in the project root, then run:

```bash
cd server
npm install
npm install mongoose dotenv
```

## 2. Create MongoDB Atlas database

Use MongoDB Atlas Free M0 cluster.

1. Create an Atlas account.
2. Create a free cluster.
3. Create a database user, for example:
   - username: paymentsadmin
   - password: your own saved password
4. Network Access: add your current IP address. For quick local testing only, you can allow `0.0.0.0/0`.
5. Click Connect > Drivers > Node.js and copy the connection string.

## 3. Create server/.env

Inside the `server` folder, create a file called `.env` and paste:

```env
PORT=5000
MONGO_URI=mongodb+srv://paymentsadmin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/paymentsportal
JWT_SECRET=Part3SecureSecret2026
```

Replace `YOUR_PASSWORD` and the cluster address with your real Atlas details.

## 4. Run backend

```bash
cd server
npm start
```

Expected output:

```text
MongoDB connected successfully
Employee accounts seeded: EMP001 / Employee@123 and EMP002 / Employee@456
Server running on http://localhost:5000
```

## 5. Run frontend

Open a second terminal:

```bash
cd client
npm install
npm start
```

## 6. Demo login details

Customer:
- Register a customer first from the Register section.
- Then login using the customer's account number and password.

Employee:
- Employee ID: EMP001
- Password: Employee@123

## 7. Part 3 evidence to screenshot

Take screenshots of:

1. MongoDB Atlas collections: users, payments, auditlogs.
2. Seeded employee account in `users` collection.
3. Customer registration and login.
4. Payment submitted with status `Pending Verification`.
5. Employee login.
6. Payment verified by employee.
7. Payment submitted to SWIFT.
8. Audit log records.
9. CircleCI pipeline.
10. SonarQube scan.
