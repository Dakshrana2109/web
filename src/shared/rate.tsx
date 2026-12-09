"use client";
import { useState } from "react";
import { api } from "@/shared/api/client";

function Stars({ v, set, size = 30, off }: { v: number; set: (n: number) => void; size?: number; off?: boolean }) {
  return (
    <span style={{ fontSize: size, cursor: off ? "default" : "pointer" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} onClick={() => !off && set(n)} style={{ color: n <= v ? "#f5a623" : "#d5d8e0" }}>{"\u2605"}</span>
      ))}
    </span>
  );
}

export default function RateBox({ orderId, items = [] }: { orderId: number; items?: any[] }) {
  const [stars, setStars] = useState(0);
  const [dish, setDish] = useState<Record<number, number>>({});
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const [done, setDone] = useState(false);

  const did = (i: any) => i.dishId ?? i.dish?.id;
  const nm = (i: any) => i.dish?.name ?? i.name ?? i.dishName ?? "Item";

  async function send() {
    if (!stars) { setBad(true); setMsg("Pick an overall star rating"); return; }
    try {
      const body: any = { targetType: "ORDER", rating: stars };
      if (text.trim()) body.text = text.trim();
      await api.post(`/customer/orders/${orderId}/reviews`, body);
      for (const i of items) {
        const d = did(i);
        if (d && dish[d]) await api.post(`/customer/orders/${orderId}/reviews`, { targetType: "DISH", dishId: d, rating: dish[d] });
      }
      setDone(true); setBad(false); setMsg("Thanks for your review!");
    } catch (e: any) {
      const m = e?.response?.data?.message;
      setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message);
    }
  }

  return (
    <div className="card">
      <b>Rate your order</b>
      <div style={{ margin: "6px 0" }}><Stars v={stars} set={setStars} off={done} /></div>
      {items.length > 0 && <div className="muted" style={{ margin: "8px 0 4px" }}>Rate each item</div>}
      {items.map((i, n) => {
        const d = did(i);
        return (
          <div key={d ?? n} className="row" style={{ margin: "4px 0" }}>
            <span>{nm(i)}</span>
            <Stars v={dish[d] ?? 0} set={(r) => setDish({ ...dish, [d]: r })} size={22} off={done} />
          </div>
        );
      })}
      {!done && (
        <>
          <input style={{ width: "100%", marginTop: 8 }} placeholder="Write a comment (optional)" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn" onClick={send}>Submit review</button>
        </>
      )}
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
    </div>
  );
}