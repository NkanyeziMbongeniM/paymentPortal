import { useState } from "react";

function Register() {
  const [form, setForm] = useState({ name: "", idNumber: "", accountNumber: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      setMessage(data.message);
    } catch (error) {
      console.error("Error:", error);
      setMessage("Registration failed");
    }
  };

  return (
    <div>
      <h2>Customer Register</h2>
      <div className="form-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name (letters only)</label>
            <input type="text" name="name" placeholder="Enter full name" value={form.name} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>ID Number (13 digits)</label>
            <input type="text" name="idNumber" placeholder="Enter ID number" value={form.idNumber} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Account Number (8 to 12 digits)</label>
            <input type="text" name="accountNumber" placeholder="Enter account number" value={form.accountNumber} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Password (min 8 chars, uppercase, lowercase, number, symbol)</label>
            <input type="password" name="password" placeholder="Enter password" value={form.password} onChange={handleChange} />
          </div>
          <button type="submit">Register</button>
          <p className="message">{message}</p>
          <a className="footer-link" href="#/login">Already registered? Go to Customer Login</a>
        </form>

        <aside className="info-card">
          <h3>Registration Rules</h3>
          <ul>
            <li>Name must use letters only.</li>
            <li>ID number must be 13 digits.</li>
            <li>Account number must be 8 to 12 digits.</li>
            <li>Password must have uppercase, lowercase, number, symbol and at least 8 characters.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default Register;
