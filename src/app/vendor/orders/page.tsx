"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";
import { Tracker } from "@/shared/ui";

const NEXT: Record<string, string[]> = {
  PLACED: ["ACCEPTED", "REJECTED"], ACCEPTED: ["PREPARING"], PREPARING: ["READY"],
  READY: ["OUT_FOR_DELIVERY"], OUT_FOR_DELIVERY: ["DELIVERED"],
};

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  async function load() {
    try { setOrders((await api.get("/vendor/orders")).data); }
    catch (e: any) { setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, []);
  async function setStatus(id: number, status: string) {
    try { await api.patch(`/vendor/orders/${id}/status`, { status }); load(); }
    catch (e: any) { setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  return (
    <main>
      <h1>Incoming Orders</h1>
      {msg && <div className="msg err">{msg}</div>}
      {orders.length === 0 && <p className="muted">No orders.</p>}
      {[...orders].sort((a, b) => b.id - a.id).map((o) => (
        <div key={o.id} className="card">
          <div className="row">
            <div><b>Order #{o.id}</b> <span className="muted">{o.total != null && `Rs ${String(o.total)}`}</span></div>
            <div>
              {(NEXT[o.status] ?? []).map((s) => (
                <button key={s} className="btn sm" style={{ marginLeft: 6 }} onClick={() => setStatus(o.id, s)}>
                  Mark {s.replace(/_/g, " ").toLowerCase()}
                </button>
              ))}
            </div>
          </div>
          <Tracker status={o.status} />
        </div>
      ))}
    </main>
  );
}