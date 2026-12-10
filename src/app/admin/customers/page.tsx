"use client";
import { Fragment, useEffect, useState } from "react";
import { api } from "@/shared/api/client";

export default function CustomersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const R = "\u20B9";

  useEffect(() => { api.get("/admin/customers").then((r) => setRows(r.data)).catch((e) => setMsg(JSON.stringify(e?.response?.data ?? e.message))); }, []);

  async function view(id: number) {
    if (open === id) { setOpen(null); return; }
    try { setOrders((await api.get(`/admin/customers/${id}/orders`)).data); setOpen(id); } catch (e: any) { setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  const shown = rows.filter((r) => (r.name + r.email).toLowerCase().includes(q.toLowerCase()));

  return (
    <main>
      <h1>Customers</h1>
      <p className="muted">Customer profiles and order history.</p>
      {msg && <div className="msg err">{msg}</div>}
      <input style={{ width: "100%", maxWidth: 400 }} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <Fragment key={r.id}>
                <tr key={r.id}>
                  <td>#{r.id}</td><td><b>{r.name}</b></td><td>{r.email}</td><td>{r.phone ?? "-"}</td>
                  <td>{r.orders}</td><td>{R}{Number(r.spent).toLocaleString("en-IN")}</td><td>{r.status}</td>
                  <td><button onClick={() => view(r.id)}>{open === r.id ? "Hide" : "Orders"}</button></td>
                </tr>
                {open === r.id && (
                  <tr key={r.id + "o"}><td colSpan={8}>
                    {orders.length === 0 ? <span className="muted">No orders.</span> : orders.map((o) => (
                      <div key={o.id} className="row" style={{ padding: "4px 0" }}>
                        <span>Order #{o.id} from {o.outlet?.name}</span>
                        <span className="muted">{new Date(o.placedAt).toLocaleString("en-IN")}</span>
                        <span>{R}{String(o.total)}</span>
                        <span className="badge">{o.status}</span>
                      </div>
                    ))}
                  </td></tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}