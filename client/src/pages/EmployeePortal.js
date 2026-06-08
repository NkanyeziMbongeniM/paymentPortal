import { useState } from "react";

function EmployeePortal() {
  const [loginForm, setLoginForm] = useState({ employeeId: "", password: "" });
  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState("");

  const handleLoginChange = (e) => setLoginForm({ ...loginForm, [e.target.name]: e.target.value });

  const employeeLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/employee-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (data.token) localStorage.setItem("employeeToken", data.token);
      setMessage(data.message);
    } catch (error) {
      console.error(error);
      setMessage("Employee login failed");
    }
  };

  const loadPayments = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/payments", {
        headers: { Authorization: localStorage.getItem("employeeToken") }
      });
      const data = await res.json();
      Array.isArray(data) ? setPayments(data) : setMessage(data.message);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load payments");
    }
  };

  const verifyPayment = async (id) => {
    const res = await fetch(`http://localhost:5000/api/payments/${id}/verify`, {
      method: "PUT",
      headers: { Authorization: localStorage.getItem("employeeToken") }
    });
    const data = await res.json();
    setMessage(data.message);
    loadPayments();
  };

  const submitToSwift = async (id) => {
    const res = await fetch(`http://localhost:5000/api/payments/${id}/submit-swift`, {
      method: "POST",
      headers: { Authorization: localStorage.getItem("employeeToken") }
    });
    const data = await res.json();
    setMessage(data.message);
    loadPayments();
  };

  return (
    <div>
      <h2>Employee Login</h2>
      <div className="form-layout">
        <form className="form-card" onSubmit={employeeLogin}>
          <div className="form-group">
            <label>Employee ID</label>
            <input type="text" name="employeeId" placeholder="Enter employee ID" value={loginForm.employeeId} onChange={handleLoginChange} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="Enter password" value={loginForm.password} onChange={handleLoginChange} />
          </div>
          <button type="submit">Login</button>
          <p className="message">{message}</p>
          <a className="footer-link" href="#/">Back to Home</a>
        </form>
        <aside className="info-card">
          <h3>Pre-created Staff Access</h3>
          <p>Employees are created by the system. There is no employee registration page.</p>
          <p><strong>Test employee:</strong> EMP001 / Employee@123</p>
          <button className="secondary-btn" onClick={loadPayments}>Load Pending/Processed Payments</button>
        </aside>
      </div>

      <div className="payment-list" style={{ marginTop: "28px" }}>
        {payments.map((payment) => {
          const paymentId = payment._id || payment.id;
          return (
            <div className="payment-item" key={paymentId}>
              <div className="payment-meta">
                <span><strong>Payment ID:</strong> {paymentId}</span>
                <span><strong>Status:</strong> <span className="status">{payment.status}</span></span>
                <span><strong>Customer Account:</strong> {payment.customerAccountNumber}</span>
                <span><strong>Amount:</strong> {payment.amount} {payment.currency}</span>
                <span><strong>Provider:</strong> {payment.provider}</span>
                <span><strong>Beneficiary Account:</strong> {payment.beneficiaryAccount}</span>
                <span><strong>SWIFT Code:</strong> {payment.swiftCode}</span>
                <span><strong>Verified By:</strong> {payment.verifiedBy || "Not verified"}</span>
                <span><strong>Submitted By:</strong> {payment.submittedBy || "Not submitted"}</span>
              </div>
              <div className="actions-row">
                <button onClick={() => verifyPayment(paymentId)}>Verify</button>
                <button className="secondary-btn" onClick={() => submitToSwift(paymentId)}>Submit to SWIFT</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default EmployeePortal;
