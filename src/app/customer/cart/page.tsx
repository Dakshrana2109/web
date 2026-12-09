"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/shared/api/client";

export default function CartPage() {
  const [carts, setCarts] = useState<any[]>([]);
  const [address, setAddress] = useState("Dadri, Uttar Pradesh");
  const [lat, setLat] = useState("28.6315");
  const [lng, setLng] = useState("77.2167");
  const [msg, setMsg] = useState("");
  const [code, setCode] = useState("");
  async function offer(cartId: number) {
    try { await api.post(`/customer/carts/${cartId}/offer`, { code: code.trim() }); setBad(false); setMsg("Offer applied"); load(); }
    catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  const [bad, setBad] = useState(false);

  async function load() {
    try {
      const list = await api.get("/customer/carts");
      const full = await Promise.all(
        list.data.map((c: any) => api.get(`/customer/carts/${c.id}`).then((r) => r.data))
      );
      setCarts(full.filter((c: any) => (c.items ?? []).length > 0));
    } catch (e: any) {
      setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message));
    }
  }
  useEffect(() => { load(); }, []);

  async function qty(cartId: number, itemId: number, quantity: number) {
    try {
      if (quantity < 1) await api.delete(`/customer/carts/${cartId}/items/${itemId}`);
      else await api.patch(`/customer/carts/${cartId}/items/${itemId}`, { quantity });
      load();
    } catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  async function place(cartId: number) {
    try {
      const res = await api.post("/customer/orders", {
        cartId, deliveryAddress: address,
        deliveryLat: Number(lat), deliveryLng: Number(lng),
      });
      window.location.href = res.data?.id ? "/customer/orders/" + res.data.id : "/customer/orders";
      load();
    } catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  return (
    <main>
      <h1>My Cart</h1>
      <div className="card">
        <b>Delivery</b><br />
        <input size={30} value={address} onChange={(e) => setAddress(e.target.value)} />
        <input size={8} value={lat} onChange={(e) => setLat(e.target.value)} />
        <input size={8} value={lng} onChange={(e) => setLng(e.target.value)} />
      </div>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg} <Link href="/customer/orders">View orders</Link></div>}
      {carts.length === 0 && <p className="muted">Your cart is empty. <Link href="/customer/outlets">Browse outlets</Link></p>}
      {carts.map((c) => (
        <section key={c.id} className="card">
          <h3 style={{ marginTop: 0 }}>Cart #{c.id}</h3>
          {(c.items ?? []).map((i: any, n: number) => (
            <div key={i.itemId ?? n} className="row" style={{ margin: "6px 0" }}>
              <span>{i.dish?.name ?? i.name ?? `Dish ${i.dishId}`}</span>
              <span>
                <button className="btn sm" onClick={() => qty(c.id, i.itemId, i.quantity - 1)}>-</button>
                {" "}{i.quantity}{" "}
                <button className="btn sm" onClick={() => qty(c.id, i.itemId, i.quantity + 1)}>+</button>
              </span>
            </div>
          ))}
          <div style={{ marginTop: 10 }}><input placeholder="Offer code" value={code} onChange={(e) => setCode(e.target.value)} /><button className="btn sm" onClick={() => offer(c.id)}>Apply</button></div>
          <div className="row" style={{ marginTop: 12 }}>
            <b>{c.total != null && `Total: ₹${String(c.total)}`}</b>
            <button className="btn" onClick={() => place(c.id)}>Place Order</button>
          </div>
        </section>
      ))}
    </main>
  );
}