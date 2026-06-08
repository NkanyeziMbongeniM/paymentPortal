import { useEffect, useState } from "react";
import "./App.css";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Payment from "./pages/Payment";
import EmployeePortal from "./pages/EmployeePortal";
import AuditLogs from "./pages/AuditLogs";

function getRoute() {
  return window.location.hash.replace("#", "") || "/";
}

function Navbar() {
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("employeeToken");
    window.location.hash = "/";
  };

  return (
    <nav className="navbar">
      <a href="#/" className="brand"><span className="brand-icon">▦</span> Payments Portal</a>
      <div className="nav-links">
        <a href="#/">Home</a>
        <a href="#/register">Customer Register</a>
        <a href="#/login">Customer Login</a>
        <a href="#/employee">Employee Login</a>
        <a href="#/payment">Make Payment</a>
        <a href="#/audit-logs">Audit Logs</a>
        <button className="nav-button" onClick={logout}>⇥ Log Out</button>
      </div>
    </nav>
  );
}

function Home() {
  const cards = [
    { href: "#/register", icon: "👥", title: "Customer Register", text: "Register a new customer" },
    { href: "#/login", icon: "🔐", title: "Customer Login", text: "Existing customer login" },
    { href: "#/employee", icon: "👤", title: "Employee Login", text: "Employee portal login" },
    { href: "#/payment", icon: "💳", title: "Make Payment", text: "Create a new payment" },
    { href: "#/audit-logs", icon: "📄", title: "Audit Logs", text: "View audit activity" },
    { href: "#/", icon: "↪", title: "Log Out", text: "Logout from the portal" }
  ];

  return (
    <section className="home-card">
      <div className="hero">
        <div className="hero-icon">🏦</div>
        <div>
          <h1>Welcome to the Employee International Payments Portal</h1>
          <p>Use the links in the navigation bar to access the portal features.</p>
        </div>
      </div>

      <div className="feature-grid">
        {cards.map((card) => (
          <a className="feature-card" href={card.href} key={card.title}>
            <span className="feature-icon">{card.icon}</span>
            <span>
              <strong>{card.title}</strong>
              <small>{card.text}</small>
            </span>
            <span className="arrow">→</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [route, setRoute] = useState(getRoute());

  useEffect(() => {
    const onHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  let Page = Home;
  if (route === "/register") Page = Register;
  if (route === "/login") Page = Login;
  if (route === "/payment") Page = Payment;
  if (route === "/employee") Page = EmployeePortal;
  if (route === "/audit-logs") Page = AuditLogs;

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap">
        <Page />
      </main>
    </div>
  );
}

export default App;
