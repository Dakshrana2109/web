"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

export default function AuditPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  useEffect(() => { api.get("/admin/audit").then((r) => setRows(r.data)).catch((e) => setMsg(JSON.stringify(e?.response?.data ?? e.message))); }, []);
  return (
    <main>
      <h1>Audit log</h1>
      <p className="muted">Every admin action is recorded here.</p>
      {msg && <div className="msg err">{msg}</div>}
      {rows.length === 0 && !msg && <p className="muted">No actions recorded yet.</p>}
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>Time</th><th>Admin</th><th>Action</th><th>Entity</th><th>ID</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{new Date(r.createdAt).toLocaleString("en-IN")}</td>
                <td>{r.actor?.name} <span className="muted">{r.actor?.email}</span></td>
                <td><b>{r.action}</b></td><td>{r.entity}</td><td>{r.entityId ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}