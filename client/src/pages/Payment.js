import { useState } from "react";

function Payment() {
  const [form, setForm] = useState({ amount: "", currency: "", provider: "SWIFT", beneficiaryAccount: "", swiftCode: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: localStorage.getItem("token") },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      setMessage(data.message);
    } catch (error) {
      console.error(error);
      setMessage("Payment failed");
    }
  };

  return (
    <div>
      <h2>Make Payment</h2>
      <div className="payment-layout">
        <form className="payment-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Amount</label>
            <input type="text" name="amount" placeholder="Enter amount" value={form.amount} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Currency</label>
            <select name="currency" value={form.currency} onChange={handleChange}>
              <option value="">Select currency</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="ZAR">ZAR</option>
            </select>
          </div>
          <div className="form-group">
            <label>Beneficiary Account</label>
            <input type="text" name="beneficiaryAccount" placeholder="Enter beneficiary account" value={form.beneficiaryAccount} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>SWIFT Code</label>
            <input type="text" name="swiftCode" placeholder="Example: ABSAZAJJ" value={form.swiftCode} onChange={handleChange} />
          </div>
          <button type="submit">Pay Now</button>
          <p className="message">{message}</p>
          <a className="footer-link" href="#/">Back to Home</a>
        </form>
        <aside className="note-box">
          <h3>Notes</h3>
          <p>Please confirm all payment details before proceeding.</p>
          <p>All payments are stored in the database and reviewed by a pre-created employee before SWIFT submission.</p>
        </aside>
      </div>
    </div>
  );
}

export default Payment;
