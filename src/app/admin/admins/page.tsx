"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const PERMS = ["vendors", "outlets", "complaints", "payroll", "settings"];

export default function AdminsPage() {
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [rows, setRows] = useState<any[]>([]);
  const [me, setMe] = useState("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };

  async function load() { try { setRows((await api.get("/auth/admins")).data); } catch (e) { err(e); } }
  useEffect(() => { try { setMe(JSON.parse(sessionStorage.getItem("user") || "{}").email ?? ""); } catch {} load(); }, []);

  const isMain = !!me && me === rows[0]?.email;
  const edit = (id: number, patch: any) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const toggle = (r: any, p: string) => edit(r.id, { permissions: (r.permissions ?? []).includes(p) ? r.permissions.filter((x: string) => x !== p) : [...(r.permissions ?? []), p] });

  async function create() {
    if (!f.name.trim() || !f.email.trim() || f.password.length < 8) { setBad(true); setMsg("Enter name, email and a password of at least 8 characters"); return; }
    try { await api.post("/auth/admins", { name: f.name.trim(), email: f.email.trim(), password: f.password }); setBad(false); setMsg("Admin account created"); setF({ name: "", email: "", password: "" }); load(); } catch (e) { err(e); }
  }
  async function save(r: any) {
    try { await api.patch(`/admin/managers/${r.id}`, { isManager: !!r.isManager, permissions: r.permissions ?? [] }); setBad(false); setMsg(r.name + " saved"); } catch (e) { err(e); }
  }

  return (
    <main style={{ maxWidth: 900 }}>
      <h1>Admins and managers</h1>
      <p className="muted">The main admin ({rows[0]?.email ?? "..."}) creates admins and assigns manager permissions.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      {isMain ? (
        <div className="card">
          <b>Create admin</b><br />
          <input placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input type="password" placeholder="Password (min 8)" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <button className="btn" onClick={create}>Create admin</button>
        </div>
      ) : <div className="msg err">Only the main admin can create admins or change permissions.</div>}
      {rows.map((r, i) => (
        <div key={r.id} className="card">
          <div className="row">
            <div><b>{r.name}</b> <span className="muted">{r.email}</span> {i === 0 && <span className="badge" style={{ background: "#a3e4b8" }}>Main admin</span>}</div>
            {i > 0 && isMain && (
              <label><input type="checkbox" style={{ width: "auto" }} checked={!!r.isManager} onChange={(e) => edit(r.id, { isManager: e.target.checked })} /> Manager</label>
            )}
          </div>
          {i > 0 && r.isManager && (
            <div style={{ marginTop: 8 }}>
              {PERMS.map((p) => (
                <label key={p} style={{ marginRight: 14 }}>
                  <input type="checkbox" style={{ width: "auto" }} disabled={!isMain} checked={(r.permissions ?? []).includes(p)} onChange={() => toggle(r, p)} /> {p}
                </label>
              ))}
            </div>
          )}
          {i > 0 && isMain && <button className="btn sm" style={{ marginTop: 8 }} onClick={() => save(r)}>Save</button>}
        </div>
      ))}
    </main>
  );
}