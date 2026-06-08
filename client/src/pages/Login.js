import { useState } from "react";

function Login() {
  const [form, setForm] = useState({ accountNumber: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.token) localStorage.setItem("token", data.token);
      setMessage(data.message);
    } catch (error) {
      console.error(error);
      setMessage("Login failed");
    }
  };

  return (
    <div>
      <h2>Customer Login</h2>
      <div className="form-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Account Number</label>
            <input type="text" name="accountNumber" placeholder="Enter account number" value={form.accountNumber} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="Enter password" value={form.password} onChange={handleChange} />
          </div>
          <button type="submit">Login</button>
          <p className="message">{message}</p>
          <a className="footer-link" href="#/register">Don't have an account? Register here</a>
        </form>
        <aside className="info-card">
          <h3>Secure Login</h3>
          <p>Customer authentication uses hashed passwords and a JWT token for protected payment actions.</p>
        </aside>
      </div>
    </div>
  );
}

export default Login;
