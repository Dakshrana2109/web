"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";
import { Tracker } from "@/shared/ui";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    try { setOrders((await api.get("/customer/orders")).data); }
    catch (e: any) { setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, []);

  async function cancel(id: number) {
    if (!window.confirm("Cancel this order?")) return;
    try { await api.post(`/customer/orders/${id}/cancel`, {}); setMsg(""); load(); }
    catch (e: any) { setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  async function reorder(id: number) {
    try { await api.post(`/customer/orders/${id}/reorder`, {}); window.location.href = "/customer/cart"; }
    catch (e: any) { setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  return (
    <main>
      <h1>My Orders</h1>
      <p className="muted">Live tracking, refreshes every 5 seconds.</p>
      {msg && <div className="msg err">{msg}</div>}
      {orders.length === 0 && !msg && <p className="muted">No orders yet.</p>}
      {[...orders].sort((a, b) => b.id - a.id).map((o) => (
        <div key={o.id} className="card">
          <div className="row">
            <a href={"/customer/orders/" + o.id} style={{ color: "inherit", textDecoration: "none" }}><b>Order #{o.id}</b> <span className="muted">(track)</span></a>
            <span className="muted">{o.total != null && "\u20B9" + String(o.total)}</span>
            <span>
              {o.status === "PLACED" && <button className="btn sm ghost" onClick={() => cancel(o.id)}>Cancel</button>}
              {(o.status === "DELIVERED" || o.status === "CANCELLED") && <button className="btn sm" onClick={() => reorder(o.id)}>Reorder</button>}
            </span>
          </div>
          <Tracker status={o.status} />
        </div>
      ))}
    </main>
  );
}