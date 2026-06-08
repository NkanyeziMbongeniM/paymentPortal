import { useState } from "react";

function AuditLogs() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [message, setMessage] = useState("");

  const loadAuditLogs = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/audit-logs", {
        headers: { Authorization: localStorage.getItem("employeeToken") }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setAuditLogs(data);
        setMessage(data.length ? "Audit logs loaded" : "No audit logs found");
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to load audit logs");
    }
  };

  return (
    <div>
      <h2>Audit Logs</h2>
      <div className="actions-row">
        <button onClick={loadAuditLogs}>Load Audit Logs</button>
        <a className="primary-btn" href="#/employee">Go to Employee Portal</a>
      </div>
      <p className="message">{message}</p>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>User</th>
              <th>Action</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log._id || `${log.action}-${log.timestamp}-${Math.random()}`}>
                <td>{log.timestamp ? new Date(log.timestamp).toLocaleString() : "N/A"}</td>
                <td>{log.performedBy || "System"}</td>
                <td>{log.action}</td>
                <td>{log.paymentId ? `Payment ID: ${log.paymentId}` : "Login / system activity"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <a className="footer-link" href="#/">Back to Home</a>
    </div>
  );
}

export default AuditLogs;
