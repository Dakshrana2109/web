"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const COLOR: Record<string, string> = { APPROVED: "#a3e4b8", PENDING: "#fff3cd", REJECTED: "#f8d7da", SUSPENDED: "#ffe5d0" };

const css = `
.ot-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px}
.ot-card{background:#fff;border-radius:16px;padding:20px;box-shadow:0 2px 10px rgba(20,25,50,.07)}
.ot-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
.ot-head h3{margin:0}
.ot-f{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ot-f label{font-size:12px;font-weight:600;color:#666;display:block}
.ot-f input{width:100%;margin:3px 0 0}
.ot-f .full{grid-column:1/-1}
.ot-sw{display:flex;align-items:center;gap:10px;margin:12px 0;font-weight:600}
.sw{position:relative;width:48px;height:26px;display:inline-block}
.sw input{opacity:0;width:0;height:0}
.sw span{position:absolute;inset:0;background:#cfd3dc;border-radius:999px;cursor:pointer;transition:.2s}
.sw span::before{content:"";position:absolute;width:20px;height:20px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}
.sw input:checked+span{background:#2eb872}
.sw input:checked+span::before{transform:translateX(22px)}
@media(max-width:760px){.ot-grid{grid-template-columns:1fr}.ot-f{grid-template-columns:1fr}}
`;

export default function VendorOutletsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  async function load() {
    try {
      const r = (await api.get("/vendor/outlets")).data;
      setRows(Array.isArray(r) ? r : r?.items ?? []);
    } catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  useEffect(() => { load(); }, []);

  const edit = (id: number, k: string, v: any) => setRows(rows.map((o) => (o.id === id ? { ...o, [k]: v } : o)));

  async function save(o: any) {
    const body: any = {
      name: o.name, address: o.address, cuisine: o.cuisine,
      openTime: o.openTime, closeTime: o.closeTime,
      deliveryRadiusKm: Number(o.deliveryRadiusKm), isOpen: !!o.isOpen,
    };
    try {
      await api.patch(`/vendor/outlets/${o.id}`, body);
      setBad(false); setMsg(`${o.name} saved`); load();
    } catch (e: any) {
      const m = e?.response?.data?.message;
      setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message);
    }
  }

  return (
    <main>
      <style>{css}</style>
      <div className="row"><h1>My Outlets</h1><a className="btn" href="/vendor/outlets/new">+ Add outlet</a></div>
      <p className="muted">Control whether customers can order, and keep your details up to date.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      {rows.length === 0 && <p className="muted">No outlets found.</p>}
      <div className="ot-grid">
        {rows.map((o) => (
          <div key={o.id} className="ot-card">
            <div className="ot-head">
              <h3>{o.name} <span className="muted">#{o.id}</span></h3>
              <span className="badge" style={{ background: COLOR[o.approvalStatus] ?? "#e5e7ee" }}>{o.approvalStatus}</span>
            </div>
            <div className="ot-sw">
              <label className="sw">
                <input type="checkbox" checked={!!o.isOpen} onChange={(e) => edit(o.id, "isOpen", e.target.checked)} />
                <span />
              </label>
              {o.isOpen ? "Open for orders" : "Closed"}
            </div>
            <div className="ot-f">
              <div className="full"><label>Name</label><input value={o.name ?? ""} onChange={(e) => edit(o.id, "name", e.target.value)} /></div>
              <div className="full"><label>Address</label><input value={o.address ?? ""} onChange={(e) => edit(o.id, "address", e.target.value)} /></div>
              <div><label>Cuisine</label><input value={o.cuisine ?? ""} onChange={(e) => edit(o.id, "cuisine", e.target.value)} /></div>
              <div><label>Delivery radius (km)</label><input value={o.deliveryRadiusKm ?? ""} onChange={(e) => edit(o.id, "deliveryRadiusKm", e.target.value)} /></div>
              <div><label>Opens (HH:MM)</label><input value={o.openTime ?? ""} onChange={(e) => edit(o.id, "openTime", e.target.value)} /></div>
              <div><label>Closes (HH:MM)</label><input value={o.closeTime ?? ""} onChange={(e) => edit(o.id, "closeTime", e.target.value)} /></div>
            </div>
            <button className="btn" style={{ marginTop: 14 }} onClick={() => save(o)}>Save changes</button>
          </div>
        ))}
      </div>
    </main>
  );
}