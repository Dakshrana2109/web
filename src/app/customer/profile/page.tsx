"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";
import { applyTheme } from "@/shared/theme";

const THEMES = [["light","Light"],["dark","Dark"],["system","System"]];

export default function ProfilePage() {
  const [p, setP] = useState<any>({ name: "", phone: "", avatarUrl: "", theme: "light" });
  const [addrs, setAddrs] = useState<any[]>([]);
  const [a, setA] = useState<any>({ label: "Home", line1: "", city: "", lat: "28.6315", lng: "77.2167" });
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };
  const ok = (m: string) => { setBad(false); setMsg(m); };

  async function load() {
    try {
      const d = (await api.get("/profile")).data;
      setP({ name: d.name ?? "", phone: d.phone ?? "", avatarUrl: d.avatarUrl ?? "", theme: d.theme ?? "light", email: d.email });
      setAddrs((await api.get("/customer/addresses")).data);
    } catch (e) { err(e); }
  }
  useEffect(() => { load(); }, []);

  async function save() {
    const b: any = { name: p.name, theme: p.theme };
    if (p.phone) b.phone = p.phone;
    if (p.avatarUrl) b.avatarUrl = p.avatarUrl;
    try { await api.patch("/profile", b); applyTheme(p.theme); ok("Profile saved"); } catch (e) { err(e); }
  }
  async function addAddr() {
    if (!a.line1.trim() || !a.city.trim()) { setBad(true); setMsg("Enter address line and city"); return; }
    try {
      await api.post("/customer/addresses", { label: a.label, line1: a.line1, city: a.city, lat: Number(a.lat), lng: Number(a.lng), isDefault: addrs.length === 0 });
      setA({ ...a, line1: "", city: "" }); ok("Address added"); load();
    } catch (e) { err(e); }
  }
  async function del(id: number) { try { await api.delete(`/customer/addresses/${id}`); load(); } catch (e) { err(e); } }
  async function def(id: number) { try { await api.patch(`/customer/addresses/${id}`, { isDefault: true }); load(); } catch (e) { err(e); } }

  return (
    <main>
      <h1>My Profile</h1>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card">
        <div className="row profile-main-row">
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#e23744,#ff8a5c)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, overflow: "hidden" }}>
            {p.avatarUrl ? <img src={p.avatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (p.name || "?").charAt(0).toUpperCase()}
          </div>
          <div className="profile-details" style={{ flex: 1, minWidth: 0 }}>
            <input style={{ width: "100%" }} placeholder="Name" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
            <input style={{ width: "100%" }} placeholder="Phone" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} />
            <input style={{ width: "100%" }} placeholder="Avatar image URL (optional)" value={p.avatarUrl} onChange={(e) => setP({ ...p, avatarUrl: e.target.value })} />
          </div>
        </div>
        <p className="muted">{p.email}</p>
        <b>Theme</b><br />
        {THEMES.map(([v, l]) => (
          <button key={v} className={"btn sm" + (p.theme === v ? "" : " ghost")} style={{ margin: 3, border: "1px solid #e23744" }} onClick={() => { setP({ ...p, theme: v }); applyTheme(v); }}>{l}</button>
        ))}
        <div style={{ marginTop: 12 }}><button className="btn" onClick={save}>Save profile</button></div>
      </div>

      <h2>Saved addresses</h2>
      {addrs.length === 0 && <p className="muted">No addresses yet.</p>}
      {addrs.map((x) => (
        <div key={x.id} className="card row">
          <div><b>{x.label}</b> {x.isDefault && <span className="badge" style={{ background: "#a3e4b8" }}>Default</span>}<div className="muted">{x.line1}, {x.city}</div></div>
          <div>
            {!x.isDefault && <button className="btn sm" onClick={() => def(x.id)}>Make default</button>}{" "}
            <button className="btn sm ghost" onClick={() => del(x.id)}>Delete</button>
          </div>
        </div>
      ))}
      <div className="card">
        <b>Add address</b><br />
        <input placeholder="Label" value={a.label} onChange={(e) => setA({ ...a, label: e.target.value })} />
        <input placeholder="Address line" value={a.line1} onChange={(e) => setA({ ...a, line1: e.target.value })} />
        <input placeholder="City" value={a.city} onChange={(e) => setA({ ...a, city: e.target.value })} />
        <input placeholder="Lat" value={a.lat} onChange={(e) => setA({ ...a, lat: e.target.value })} />
        <input placeholder="Lng" value={a.lng} onChange={(e) => setA({ ...a, lng: e.target.value })} />
        <button className="btn" onClick={addAddr}>Add</button>
      </div>
    </main>
  );
}