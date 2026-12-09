"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const today = new Date().toISOString().slice(0, 10);
const nextMonth = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
function OfferTable({ rows, actions }: { rows: any[]; actions?: (o: any) => React.ReactNode }) {
  const C: Record<string,string> = { APPROVED:"#a3e4b8", PENDING:"#fff3cd", REJECTED:"#f8d7da" };
  if (!rows.length) return <p className="muted">No offers yet.</p>;
  return (
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead><tr><th>ID</th><th>Title</th><th>Code</th><th>Type</th><th>Value</th><th>Min order</th><th>Valid till</th><th>Status</th>{actions && <th>Actions</th>}</tr></thead>
        <tbody>{rows.map((o) => (
          <tr key={o.id}>
            <td>#{o.id}</td><td><b>{o.title}</b></td><td>{o.code ?? "-"}</td><td>{o.type}</td>
            <td>{String(o.value)}</td><td>{o.minOrder != null ? "\u20B9" + o.minOrder : "-"}</td>
            <td>{o.validTo ? new Date(o.validTo).toLocaleDateString("en-IN") : "-"}</td>
            <td><span className="badge" style={{ background: C[o.approvalStatus] ?? "#e5e7ee" }}>{o.approvalStatus}</span>{o.isActive === false ? " (retired)" : ""}</td>
            {actions && <td>{actions(o)}</td>}
          </tr>))}</tbody>
      </table>
    </div>
  );
}

export default function AdminOffersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [f, setF] = useState<any>({ title: "", code: "", type: "PERCENTAGE", value: "", minOrder: "", from: today, to: nextMonth });
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };

  async function load() { try { const r = (await api.get("/admin/offers")).data; setRows(Array.isArray(r) ? r : r?.items ?? []); } catch (e) { err(e); } }
  useEffect(() => { load(); }, []);

  async function create() {
    const b: any = { title: f.title.trim(), type: f.type.trim(), value: Number(f.value), validFrom: new Date(f.from + "T00:00:00.000Z").toISOString(), validTo: new Date(f.to + "T23:59:59.000Z").toISOString() };
    if (f.code.trim()) b.code = f.code.trim();
    if (f.minOrder) b.minOrder = Number(f.minOrder);
    try { await api.post("/admin/offers", b); setBad(false); setMsg("Offer created"); setF({ ...f, title: "", code: "", value: "", minOrder: "" }); load(); } catch (e) { err(e); }
  }
  async function act(id: number, a: string) { try { await api.patch("/admin/offers/" + id + "/" + a, {}); setBad(false); setMsg("Offer #" + id + ": " + a + " done"); load(); } catch (e) { err(e); } }

  return (
    <main>
      <h1>Offers</h1>
      <p className="muted">Create platform-wide offers and approve vendor offers.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card">
        <b>New platform offer</b><br />
        <input placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input placeholder="Code (e.g. WELCOME10)" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} />
        <input placeholder="Type (PERCENTAGE / FLAT / BOGO)" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} />
        <input placeholder="Value" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
        <input placeholder="Min order" value={f.minOrder} onChange={(e) => setF({ ...f, minOrder: e.target.value })} />
        From <input type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} />
        To <input type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} />
        <button className="btn" onClick={create}>Create</button>
      </div>
      <OfferTable rows={rows} actions={(o) => (<>
        {o.approvalStatus !== "APPROVED" && <button onClick={() => act(o.id, "approve")}>Approve</button>}
        {o.approvalStatus === "PENDING" && <button onClick={() => act(o.id, "reject")}>Reject</button>}
        {o.approvalStatus === "APPROVED" && o.isActive !== false && <button onClick={() => act(o.id, "retire")}>Retire</button>}
      </>)} />
    </main>
  );
}