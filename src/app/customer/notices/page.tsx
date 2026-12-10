"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

export default function CustomerNotices() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    api.get("/auth/notices").then((r) => { setRows(r.data); api.post("/auth/notices/read", {}).catch(() => {}); }).catch(() => {});
  }, []);
  return (
    <main>
      <h1>Notices</h1>
      {rows.length === 0 && <p className="muted">No notices.</p>}
      {rows.map((n) => (
        <div key={n.id} className="card">
          <div className="row"><b>{n.title}</b><span className="muted">{new Date(n.createdAt).toLocaleString("en-IN")}</span></div>
          <p style={{ marginBottom: 0 }}>{n.body}</p>
          {!n.isRead && <span className="badge" style={{ background: "#fff3cd" }}>New</span>}
        </div>
      ))}
    </main>
  );
}