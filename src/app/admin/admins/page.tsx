"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

export default function AdminsPage() {
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [rows, setRows] = useState<any[]>([]);
  const [me, setMe] = useState<string>("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };

  async function load() { try { setRows((await api.get("/auth/admins")).data); } catch (e) { err(e); } }
  useEffect(() => {
    try { setMe(JSON.parse(localStorage.getItem("user") || "{}").email ?? ""); } catch {}
    load();
  }, []);

  const mainEmail = rows[0]?.email;
  const isMain = !!me && me === mainEmail;

  async function create() {
    if (!f.name.trim() || !f.email.trim() || f.password.length < 8) { setBad(true); setMsg("Enter name, email and a password of at least 8 characters"); return; }
    try {
      await api.post("/auth/admins", { name: f.name.trim(), email: f.email.trim(), password: f.password });
      setBad(false); setMsg("Admin account created"); setF({ name: "", email: "", password: "" }); load();
    } catch (e) { err(e); }
  }

  return (
    <main style={{ maxWidth: 720 }}>
      <h1>Admin accounts</h1>
      <p className="muted">The main admin ({mainEmail ?? "..."}) controls who else is an admin.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      {isMain ? (
        <div className="card">
          <b>Create admin</b><br />
          <input style={{ width: "100%" }} placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input style={{ width: "100%" }} placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input style={{ width: "100%" }} type="password" placeholder="Password (min 8 characters)" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          <button className="btn" style={{ marginTop: 8 }} onClick={create}>Create admin</button>
        </div>
      ) : (
        <div className="msg err">Only the main admin can create admin accounts.</div>
      )}
      <h2>All admins</h2>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}><td>#{r.id}</td><td>{r.name}</td><td>{r.email}</td><td>{i === 0 ? "Main admin" : "Admin"}</td></tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}