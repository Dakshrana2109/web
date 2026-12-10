"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const R = "\u20B9";
const today = new Date().toISOString().slice(0, 10);
const nextMonth = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
const COLOR: Record<string, string> = { APPROVED: "#a3e4b8", PENDING: "#fff3cd", REJECTED: "#f8d7da" };

const css = `
.of-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.of-card{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 10px rgba(20,25,50,.07);display:flex;flex-direction:column;transition:.18s}
.of-card:hover{transform:translateY(-3px);box-shadow:0 8px 22px rgba(20,25,50,.14)}
.of-top{padding:16px 18px;color:#fff;background:linear-gradient(135deg,#e23744,#ff8a5c)}
.of-top b{font-size:26px;display:block}
.of-body{padding:14px 18px;flex:1}
.of-code{display:inline-block;border:2px dashed #e23744;color:#e23744;font-weight:800;padding:4px 12px;border-radius:8px;letter-spacing:1px;margin:6px 0}
.of-foot{display:flex;justify-content:space-between;align-items:center;padding:10px 18px;border-top:1px solid #f0f1f5}
.of-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end}
.of-form label{font-size:12px;font-weight:600;color:#666;display:block}
.of-form input,.of-form select{width:100%;margin:3px 0 0}
.of-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:16px}
.of-stat{background:#fff;border-radius:14px;padding:14px;box-shadow:0 2px 10px rgba(20,25,50,.07)}
.of-stat b{display:block;font-size:26px;color:#e23744}
.dark .of-card,.dark .of-stat{background:#1e212a;color:#e6e8ee}
@media(max-width:760px){.of-stats{grid-template-columns:1fr 1fr 1fr}.of-stat b{font-size:20px}}
`;

export default function VendorOffersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [outlets, setOutlets] = useState<any[]>([]);
  const [f, setF] = useState<any>({ outletId: "", title: "", code: "", type: "PERCENTAGE", value: "", minOrder: "", from: today, to: nextMonth });
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };
  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  async function load() { try { const r = (await api.get("/vendor/offers")).data; setRows(Array.isArray(r) ? r : r?.items ?? []); } catch (e) { err(e); } }
  useEffect(() => {
    load();
    api.get("/vendor/outlets").then((r) => { const l = Array.isArray(r.data) ? r.data : r.data?.items ?? []; setOutlets(l); if (l[0]) setF((p: any) => ({ ...p, outletId: String(l[0].id) })); }).catch(() => {});
  }, []);

  async function create() {
    if (!f.title.trim() || !f.value) { setBad(true); setMsg("Enter a title and a value"); return; }
    const b: any = { outletId: Number(f.outletId), title: f.title.trim(), type: f.type, value: Number(f.value), validFrom: new Date(f.from + "T00:00:00.000Z").toISOString(), validTo: new Date(f.to + "T23:59:59.000Z").toISOString() };
    if (f.code.trim()) b.code = f.code.trim().toUpperCase();
    if (f.minOrder) b.minOrder = Number(f.minOrder);
    try { await api.post("/vendor/offers", b); setBad(false); setMsg("Offer submitted for admin approval"); setF({ ...f, title: "", code: "", value: "", minOrder: "" }); load(); } catch (e) { err(e); }
  }

  const outletName = (id: any) => outlets.find((o) => o.id === id)?.name ?? (id ? "Outlet #" + id : "All outlets");
  const big = (o: any) => o.type === "PERCENTAGE" ? Number(o.value) + "% OFF" : o.type === "FLAT" ? R + Number(o.value) + " OFF" : "Buy 1 Get 1";
  const cnt = (s: string) => rows.filter((o) => o.approvalStatus === s).length;

  return (
    <main>
      <style>{css}</style>
      <h1>Offers</h1>
      <p className="muted">Create discounts for your outlets. New offers go live after admin approval.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}

      <div className="of-stats">
        <div className="of-stat"><b>{cnt("APPROVED")}</b><span className="muted">Live</span></div>
        <div className="of-stat"><b>{cnt("PENDING")}</b><span className="muted">Pending</span></div>
        <div className="of-stat"><b>{cnt("REJECTED")}</b><span className="muted">Rejected</span></div>
      </div>

      <div className="card">
        <b>Create offer</b>
        <div className="of-form" style={{ marginTop: 10 }}>
          <div><label>Outlet</label>
            <select value={f.outletId} onChange={(e) => set("outletId", e.target.value)}>
              {outlets.map((o) => <option key={o.id} value={o.id}>{o.name} (#{o.id})</option>)}
            </select></div>
          <div><label>Title</label><input placeholder="e.g. Weekend Special" value={f.title} onChange={(e) => set("title", e.target.value)} /></div>
          <div><label>Code (optional)</label><input placeholder="e.g. WEEKEND20" value={f.code} onChange={(e) => set("code", e.target.value)} /></div>
          <div><label>Type</label>
            <select value={f.type} onChange={(e) => set("type", e.target.value)}>
              <option value="PERCENTAGE">Percentage off</option><option value="FLAT">Flat amount off</option><option value="BOGO">Buy one get one</option>
            </select></div>
          <div><label>Value ({f.type === "PERCENTAGE" ? "%" : R})</label><input value={f.value} onChange={(e) => set("value", e.target.value)} /></div>
          <div><label>Min order ({R})</label><input value={f.minOrder} onChange={(e) => set("minOrder", e.target.value)} /></div>
          <div><label>Valid from</label><input type="date" value={f.from} onChange={(e) => set("from", e.target.value)} /></div>
          <div><label>Valid to</label><input type="date" value={f.to} onChange={(e) => set("to", e.target.value)} /></div>
          <div><button className="btn" onClick={create}>Submit offer</button></div>
        </div>
      </div>

      <h2>My offers</h2>
      {rows.length === 0 && <p className="muted">No offers yet.</p>}
      <div className="of-grid">
        {[...rows].sort((a, b) => b.id - a.id).map((o) => (
          <div key={o.id} className="of-card">
            <div className="of-top"><b>{big(o)}</b>{o.title}</div>
            <div className="of-body">
              {o.code && <div className="of-code">{o.code}</div>}
              <div className="muted">{outletName(o.outletId)}</div>
              {o.minOrder != null && Number(o.minOrder) > 0 && <div className="muted">Min order {R}{Number(o.minOrder)}</div>}
              <div className="muted">{new Date(o.validFrom).toLocaleDateString("en-IN")} to {new Date(o.validTo).toLocaleDateString("en-IN")}</div>
            </div>
            <div className="of-foot">
              <span className="badge" style={{ background: COLOR[o.approvalStatus] ?? "#e5e7ee" }}>{o.approvalStatus}</span>
              {o.isActive === false && <span className="muted">Retired</span>}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}