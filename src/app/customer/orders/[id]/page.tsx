"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/shared/api/client";
import { Tracker } from "@/shared/ui";
import RateBox from "@/shared/rate";

const MIN: Record<string, number> = { PLACED: 35, ACCEPTED: 30, PREPARING: 25, READY: 15, OUT_FOR_DELIVERY: 10, DELIVERED: 0 };
const HEAD: Record<string, string> = {
  PLACED: "Waiting for the restaurant to accept",
  ACCEPTED: "Order accepted",
  PREPARING: "Your food is being prepared",
  READY: "Packed and waiting for the rider",
  OUT_FOR_DELIVERY: "Rider is on the way",
  DELIVERED: "Delivered. Enjoy your meal!",
  REJECTED: "Restaurant could not accept your order",
  CANCELLED: "Order cancelled",
};
const POP: Record<string, string> = {
  ACCEPTED: "Restaurant accepted your order",
  PREPARING: "Your food is being prepared",
  READY: "Your order is packed and ready",
  OUT_FOR_DELIVERY: "Rider picked up your order",
  DELIVERED: "Order delivered. Enjoy your meal!",
  REJECTED: "Order was rejected by the restaurant",
};

const css = `
.tk-toast{position:fixed;top:78px;left:50%;transform:translateX(-50%);background:#1f2330;color:#fff;padding:14px 22px;border-radius:14px;font-weight:700;z-index:50;box-shadow:0 10px 30px rgba(0,0,0,.3);animation:tkin .35s ease}
@keyframes tkin{from{opacity:0;transform:translate(-50%,-20px)}to{opacity:1;transform:translate(-50%,0)}}
.tk-top{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.tk-eta{text-align:right}.tk-eta b{font-size:34px;color:#e23744;display:block}
.tk-map{background:#eef1f6;border-radius:14px;overflow:hidden;margin-top:14px;display:flex;justify-content:center}
.tk-map svg{width:100%;max-width:640px;height:auto;max-height:230px;display:block}
.tk-top h1{font-size:26px}
.tk-toast{max-width:90vw;text-align:center}
@media(min-width:1200px){.tk-map svg{max-width:760px;max-height:260px}.tk-eta b{font-size:40px}}
@media(max-width:760px){
.tk-top{flex-direction:column;align-items:flex-start}
.tk-top h1{font-size:21px}
.tk-eta{text-align:left}.tk-eta b{font-size:28px}
.tk-map svg{max-height:170px}
.tk-toast{top:130px;padding:11px 16px;font-size:14px}
.tk-rider{flex-direction:row}
}
.tk-rider{display:flex;gap:14px;align-items:center}
.tk-av{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#e23744,#ff8a5c);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px}
@keyframes pulse{0%{r:8;opacity:1}100%{r:22;opacity:0}}
.tk-pulse{animation:pulse 1.4s infinite}
`;

const bez = (t: number) => {
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
  return { x: a * 50 + b * 300 + c * 550, y: a * 150 + b * 10 + c * 150 };
};

export default function TrackPage() {
  const { id } = useParams<{ id: string }>();
  const [o, setO] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [toast, setToast] = useState("");
  const [left, setLeft] = useState(0);
  const [prog, setProg] = useState(0);
  const prev = useRef<string | null>(null);
  const target = useRef(0);
  const st = useRef("");

  async function load() {
    try {
      const d = (await api.get(`/customer/orders/${id}`)).data;
      const s = d.status;
      if (prev.current === null) {
        target.current = Date.now() + (MIN[s] ?? 0) * 60000;
      } else if (prev.current !== s) {
        target.current = Date.now() + (MIN[s] ?? 0) * 60000;
        if (POP[s]) { setToast(POP[s]); setTimeout(() => setToast(""), 4500); }
        if (s === "OUT_FOR_DELIVERY") setProg(0.05);
      }
      prev.current = s; st.current = s;
      setO(d);
    } catch (e: any) { setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  useEffect(() => {
    load();
    const a = setInterval(load, 3000);
    const b = setInterval(() => {
      setLeft(Math.max(0, Math.round((target.current - Date.now()) / 1000)));
      if (st.current === "OUT_FOR_DELIVERY") setProg((p) => Math.min(0.95, p + 1 / 90));
      if (st.current === "DELIVERED") setProg(1);
    }, 1000);
    return () => { clearInterval(a); clearInterval(b); };
  }, [id]);

  if (!o) return <main>{msg ? <div className="msg err">{msg}</div> : "Loading..."}</main>;

  const s: string = o.status;
  const done = s === "DELIVERED" || s === "CANCELLED" || s === "REJECTED";
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, "0");
  const p = bez(s === "OUT_FOR_DELIVERY" || s === "DELIVERED" ? prog : 0);
  const items: any[] = o.items ?? o.orderItems ?? [];

  return (
    <main>
      <style>{css}</style>
      {toast && <div className="tk-toast">{toast}</div>}
      <p><Link href="/customer/orders">&larr; All orders</Link></p>
      {s === "DELIVERED" && <RateBox orderId={o.id} items={o.items ?? o.orderItems ?? []} />}
      {s === "CANCELLED" && <div className="card"><b>Refund status</b><p className="muted">{String(o.refundStatus ?? o.paymentStatus ?? "Refund initiated")}</p></div>}

      <div className="card">
        <div className="tk-top">
          <div>
            <div className="muted">Order #{o.id}{o.outlet?.name ? " from " + o.outlet.name : ""}</div>
            <h1 style={{ margin: "4px 0" }}>{HEAD[s] ?? s}</h1>
          </div>
          {!done && (
            <div className="tk-eta"><span className="muted">Arriving in</span><b>{mm}:{ss}</b></div>
          )}
        </div>
        {s !== "CANCELLED" && s !== "REJECTED" && <Tracker status={s} />}

        <div className="tk-map">
          <svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid meet">
            <path d="M50 150 Q300 10 550 150" fill="none" stroke="#c9cfdb" strokeWidth="4" strokeDasharray="8 8" />
            <path d={`M50 150 Q300 10 550 150`} fill="none" stroke="#e23744" strokeWidth="4" strokeDasharray="700" strokeDashoffset={700 - 700 * (s === "OUT_FOR_DELIVERY" || s === "DELIVERED" ? prog : 0)} />
            <circle cx="50" cy="150" r="12" fill="#1f2330" />
            <text x="50" y="185" fontSize="12" textAnchor="middle" fill="#555">Restaurant</text>
            <circle cx="550" cy="150" r="12" fill="#1a7f4b" />
            <text x="550" y="185" fontSize="12" textAnchor="middle" fill="#555">You</text>
            {(s === "OUT_FOR_DELIVERY" || s === "DELIVERED") && (
              <>
                <circle className="tk-pulse" cx={p.x} cy={p.y} r="8" fill="#e23744" />
                <circle cx={p.x} cy={p.y} r="9" fill="#e23744" stroke="#fff" strokeWidth="3" />
              </>
            )}
          </svg>
        </div>
      </div>

      {(s === "OUT_FOR_DELIVERY" || s === "DELIVERED") && (
        <div className="card tk-rider">
          <div className="tk-av">{(o.rider?.name ?? o.rider?.user?.name ?? "R").charAt(0).toUpperCase()}</div>
          <div>
            <b>{o.rider?.name ?? o.rider?.user?.name ?? "Your delivery partner"}</b>
            <div className="muted">{s === "DELIVERED" ? "Delivered your order" : "Has picked up your order and is heading to you"}</div>
          </div>
        </div>
      )}

      <div className="card">
        <b>Order summary</b>
        {items.map((i: any, n: number) => (
          <div key={i.id ?? n} className="row" style={{ margin: "6px 0" }}>
            <span>{i.dish?.name ?? i.name ?? i.dishName ?? "Item"} x {i.quantity}</span>
            {i.price != null && <span className="muted">{"\u20B9"}{String(i.price)}</span>}
          </div>
        ))}
        <div className="row" style={{ marginTop: 10 }}>
          <b>Total</b><b>{"\u20B9"}{String(o.total ?? "")}</b>
        </div>
        {o.deliveryAddress && <p className="muted">Delivering to: {o.deliveryAddress}</p>}
      </div>
    </main>
  );
}