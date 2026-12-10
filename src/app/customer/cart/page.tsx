"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/shared/api/client";

const R = "\u20B9";

export default function CartPage() {
  const [carts, setCarts] = useState<any[]>([]);
  const [offers, setOffers] = useState<Record<number, Record<number, any[]>>>({});
  const [address, setAddress] = useState("Dadri, Uttar Pradesh");
  const [lat, setLat] = useState("28.6315");
  const [lng, setLng] = useState("77.2167");
  const [code, setCode] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [pick, setPick] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };

  async function load() {
    try {
      const list = (await api.get("/customer/carts")).data;
      const full = (await Promise.all(list.map((c: any) => api.get(`/customer/carts/${c.id}`).then((r) => r.data))))
        .filter((c: any) => (c.items ?? []).length > 0);
      setCarts(full);
      const map: Record<number, Record<number, any[]>> = {};
      for (const c of full) {
        if (map[c.outletId]) continue;
        try {
          const m = (await api.get(`/customer/outlets/${c.outletId}/menu`)).data;
          const d: Record<number, any[]> = {};
          (m.categories ?? []).forEach((cat: any) => (cat.dishes ?? []).forEach((x: any) => { d[x.id] = Array.isArray(x.addOns) ? x.addOns : []; }));
          map[c.outletId] = d;
        } catch { map[c.outletId] = {}; }
      }
      setOffers(map);
    } catch (e) { err(e); }
  }
  useEffect(() => { load(); }, []);

  async function qty(cartId: number, itemId: number, quantity: number) {
    try {
      if (quantity < 1) await api.delete(`/customer/carts/${cartId}/items/${itemId}`);
      else await api.patch(`/customer/carts/${cartId}/items/${itemId}`, { quantity });
      load();
    } catch (e) { err(e); }
  }

  function customise(i: any) { setEditing(i.itemId); setPick(i.addOns ?? []); }

  async function saveCustom(c: any, i: any) {
    try {
      await api.delete(`/customer/carts/${c.id}/items/${i.itemId}`);
      await api.post(`/customer/carts/${c.id}/items`, { dishId: i.dishId, quantity: i.quantity, ...(pick.length ? { addOns: pick } : {}) });
      setEditing(null); setBad(false); setMsg("Item updated"); load();
    } catch (e) { err(e); }
  }

  async function offer(cartId: number) {
    try {
      await api.post(`/customer/carts/${cartId}/offer`, { code: code.trim() });
      setBad(false); setMsg("Offer applied"); load();
    } catch (e) { err(e); }
  }

  async function place(cartId: number) {
    try {
      const res = await api.post("/customer/orders", { cartId, deliveryAddress: address, deliveryLat: Number(lat), deliveryLng: Number(lng) });
      window.location.href = res.data?.id ? "/customer/orders/" + res.data.id : "/customer/orders";
    } catch (e) { err(e); }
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
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      {carts.length === 0 && <p className="muted">Your cart is empty. <Link href="/customer/outlets">Browse outlets</Link></p>}
      {carts.map((c) => (
        <section key={c.id} className="card">
          <h3 style={{ marginTop: 0 }}>{c.outlet?.name ?? "Cart"} <span className="muted">#{c.id}</span></h3>
          {(c.items ?? []).map((i: any) => {
            const avail = offers[c.outletId]?.[i.dishId] ?? [];
            return (
              <div key={i.itemId} style={{ margin: "10px 0", paddingBottom: 10, borderBottom: "1px solid #eee" }}>
                <div className="row">
                  <div>
                    <b>{i.name}</b>
                    {(i.addOns ?? []).length > 0 && <div className="muted">+ {i.addOns.join(", ")}</div>}
                    <div className="muted">{R}{String(i.unitPrice)} each</div>
                  </div>
                  <span>
                    <button className="btn sm" onClick={() => qty(c.id, i.itemId, i.quantity - 1)}>-</button>
                    {" "}{i.quantity}{" "}
                    <button className="btn sm" onClick={() => qty(c.id, i.itemId, i.quantity + 1)}>+</button>
                    {" "}<b>{R}{String(i.lineTotal)}</b>
                  </span>
                </div>
                {avail.length > 0 && editing !== i.itemId && (
                  <button className="btn sm ghost" style={{ border: "1px solid #e23744", marginTop: 6 }} onClick={() => customise(i)}>Customise</button>
                )}
                {editing === i.itemId && (
                  <div style={{ background: "#f4f5f8", borderRadius: 10, padding: 10, marginTop: 8 }}>
                    {avail.map((a: any) => (
                      <label key={a.name} style={{ display: "block", fontSize: 14 }}>
                        <input type="checkbox" style={{ width: "auto", marginRight: 6 }} checked={pick.includes(a.name)}
                          onChange={() => setPick(pick.includes(a.name) ? pick.filter((x) => x !== a.name) : [...pick, a.name])} />
                        {a.name} (+{R}{String(a.price)})
                      </label>
                    ))}
                    <button className="btn sm" style={{ marginTop: 6 }} onClick={() => saveCustom(c, i)}>Save</button>{" "}
                    <button className="btn sm ghost" onClick={() => setEditing(null)}>Cancel</button>
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ marginTop: 12 }}>
            <div className="row"><span className="muted">Subtotal</span><span>{R}{String(c.subtotal)}</span></div>
            {Number(c.discount) > 0 && <div className="row"><span style={{ color: "#1a7f4b" }}>Discount{c.offerCode ? " (" + c.offerCode + ")" : ""}</span><span style={{ color: "#1a7f4b" }}>-{R}{String(c.discount)}</span></div>}
            {Number(c.deliveryFee) > 0 && <div className="row"><span className="muted">Delivery fee</span><span>{R}{String(c.deliveryFee)}</span></div>}
          </div>
          {c.offerMessage && <div className="msg err" style={{ marginTop: 8 }}>{c.offerCode}: {c.offerMessage}</div>}
          <div style={{ marginTop: 10 }}>
            <input placeholder="Offer code" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="btn sm" onClick={() => offer(c.id)}>Apply</button>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <b>Total: {R}{String(c.total)}</b>
            <button className="btn" onClick={() => place(c.id)}>Place Order</button>
          </div>
        </section>
      ))}
    </main>
  );
}