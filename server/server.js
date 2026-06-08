require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "Part3DevelopmentSecret2026";

app.use(cors());
app.use(bodyParser.json());
app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests. Please try again later."
});
app.use(limiter);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many login attempts. Please try again later."
});

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
const dbPath = path.join(dataDir, "paymentsportal.db");
const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    idNumber TEXT,
    accountNumber TEXT UNIQUE,
    employeeId TEXT UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customerAccountNumber TEXT NOT NULL,
    amount TEXT NOT NULL,
    currency TEXT NOT NULL,
    provider TEXT DEFAULT 'SWIFT',
    beneficiaryAccount TEXT NOT NULL,
    swiftCode TEXT NOT NULL,
    status TEXT DEFAULT 'Pending Verification',
    verifiedBy TEXT,
    verifiedAt TEXT,
    submittedBy TEXT,
    submittedAt TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    performedBy TEXT NOT NULL,
    paymentId TEXT,
    timestamp TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

const nameRegex = /^[A-Za-z\s]{2,50}$/;
const idRegex = /^[0-9]{13}$/;
const accountRegex = /^[0-9]{8,12}$/;
const employeeIdRegex = /^EMP[0-9]{3}$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!]).{8,}$/;
const amountRegex = /^[0-9]+(\.[0-9]{1,2})?$/;
const currencyRegex = /^[A-Z]{3}$/;
const swiftRegex = /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/;

const getUserByAccount = (accountNumber) => {
  return db.prepare("SELECT * FROM users WHERE accountNumber = ? AND role = 'customer'").get(accountNumber);
};

const getEmployeeById = (employeeId) => {
  return db.prepare("SELECT * FROM users WHERE employeeId = ? AND role = 'employee'").get(employeeId);
};

const createAuditLog = (action, performedBy, paymentId) => {
  db.prepare("INSERT INTO audit_logs (action, performedBy, paymentId) VALUES (?, ?, ?)")
    .run(action, performedBy, String(paymentId));
};

const seedEmployees = async () => {
  const employees = [
    { name: "Employee One", employeeId: "EMP001", password: "Employee@123", role: "employee" },
    { name: "Employee Two", employeeId: "EMP002", password: "Employee@456", role: "employee" }
  ];

  for (const employee of employees) {
    const existing = getEmployeeById(employee.employeeId);
    if (!existing) {
      const hashedPassword = await bcrypt.hash(employee.password, 10);
      db.prepare("INSERT INTO users (name, employeeId, password, role) VALUES (?, ?, ?, ?)")
        .run(employee.name, employee.employeeId, hashedPassword, employee.role);
    }
  }

  console.log("SQLite database connected:", dbPath);
  console.log("Employee accounts seeded: EMP001 / Employee@123 and EMP002 / Employee@456");
};

app.get("/", (req, res) => {
  res.send("Secure Payments Portal backend working");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "Backend running",
    database: "SQLite local database connected",
    databaseFile: dbPath
  });
});

app.post("/api/register", async (req, res) => {
  const { name, idNumber, accountNumber, password } = req.body;

  if (!nameRegex.test(name || "")) return res.json({ message: "Invalid name" });
  if (!idRegex.test(idNumber || "")) return res.json({ message: "Invalid ID number" });
  if (!accountRegex.test(accountNumber || "")) return res.json({ message: "Invalid account number" });
  if (!passwordRegex.test(password || "")) return res.json({ message: "Weak password" });

  if (getUserByAccount(accountNumber)) return res.json({ message: "Account already registered" });

  const hashedPassword = await bcrypt.hash(password, 10);
  db.prepare("INSERT INTO users (name, idNumber, accountNumber, password, role) VALUES (?, ?, ?, ?, 'customer')")
    .run(name, idNumber, accountNumber, hashedPassword);

  res.json({ message: "Customer registered successfully" });
});

app.post("/api/login", loginLimiter, async (req, res) => {
  const { accountNumber, password } = req.body;

  if (!accountRegex.test(accountNumber || "")) return res.json({ message: "Invalid account number" });

  const user = getUserByAccount(accountNumber);
  if (!user) return res.json({ message: "Customer not found" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.json({ message: "Invalid password" });

  const token = jwt.sign({ accountNumber: user.accountNumber, role: user.role }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ message: "Customer login successful", token, role: user.role });
});

app.post("/api/employee-login", loginLimiter, async (req, res) => {
  const { employeeId, password } = req.body;

  if (!employeeIdRegex.test(employeeId || "")) return res.json({ message: "Invalid employee ID" });

  const employee = getEmployeeById(employeeId);
  if (!employee) return res.json({ message: "Employee not found" });

  const isMatch = await bcrypt.compare(password, employee.password);
  if (!isMatch) return res.json({ message: "Invalid password" });

  const token = jwt.sign({ employeeId: employee.employeeId, role: employee.role }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ message: "Employee login successful", token, role: employee.role });
});

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.json({ message: "Access denied" });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    res.json({ message: "Invalid token" });
  }
};

const requireEmployee = (req, res, next) => {
  if (req.user.role !== "employee") {
    return res.json({ message: "Employee access required" });
  }
  next();
};

app.post("/api/payment", verifyToken, async (req, res) => {
  if (req.user.role !== "customer") return res.json({ message: "Customer access required" });

  const { amount, currency, provider, beneficiaryAccount, swiftCode } = req.body;

  if (!amountRegex.test(amount || "")) return res.json({ message: "Invalid amount" });
  if (!currencyRegex.test(currency || "")) return res.json({ message: "Invalid currency" });
  if (!accountRegex.test(beneficiaryAccount || "")) return res.json({ message: "Invalid beneficiary account" });
  if (!swiftRegex.test(swiftCode || "")) return res.json({ message: "Invalid SWIFT code" });

  db.prepare(`
    INSERT INTO payments (customerAccountNumber, amount, currency, provider, beneficiaryAccount, swiftCode, status)
    VALUES (?, ?, ?, ?, ?, ?, 'Pending Verification')
  `).run(req.user.accountNumber, amount, currency, provider || "SWIFT", beneficiaryAccount, swiftCode);

  res.json({ message: "Payment submitted for employee verification" });
});

app.get("/api/payments", verifyToken, requireEmployee, (req, res) => {
  const paymentList = db.prepare("SELECT * FROM payments ORDER BY createdAt DESC").all();
  res.json(paymentList);
});

app.put("/api/payments/:id/verify", verifyToken, requireEmployee, (req, res) => {
  const payment = db.prepare("SELECT * FROM payments WHERE id = ?").get(req.params.id);

  if (!payment) return res.json({ message: "Payment not found" });
  if (payment.status !== "Pending Verification") return res.json({ message: "Already processed" });

  db.prepare("UPDATE payments SET status = 'Verified', verifiedBy = ?, verifiedAt = CURRENT_TIMESTAMP WHERE id = ?")
    .run(req.user.employeeId, req.params.id);

  createAuditLog("PAYMENT_VERIFIED", req.user.employeeId, req.params.id);
  res.json({ message: "Payment verified" });
});

app.post("/api/payments/:id/submit-swift", verifyToken, requireEmployee, (req, res) => {
  const payment = db.prepare("SELECT * FROM payments WHERE id = ?").get(req.params.id);

  if (!payment) return res.json({ message: "Payment not found" });
  if (payment.status !== "Verified") return res.json({ message: "Verify first" });

  db.prepare("UPDATE payments SET status = 'Submitted to SWIFT', submittedBy = ?, submittedAt = CURRENT_TIMESTAMP WHERE id = ?")
    .run(req.user.employeeId, req.params.id);

  createAuditLog("SUBMITTED_TO_SWIFT", req.user.employeeId, req.params.id);
  res.json({ message: "Submitted to SWIFT" });
});

app.get("/api/audit-logs", verifyToken, requireEmployee, (req, res) => {
  const logs = db.prepare("SELECT * FROM audit_logs ORDER BY timestamp DESC").all();
  res.json(logs);
});

seedEmployees().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
