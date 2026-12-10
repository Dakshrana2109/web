"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/shared/api/client";

const R = "\u20B9";

export default function CartPage() {
  const [carts, setCarts] = useState<any[]>([]);
  const [offers, setOffers] = useState<Record<number, Record<number, { addOns: any[]; variants: any[] }>>>({});
  const [outletOpen, setOutletOpen] = useState<Record<number, boolean>>({});
  const [address, setAddress] = useState("Dadri, Uttar Pradesh");
  const [lat, setLat] = useState("28.6315");
  const [lng, setLng] = useState("77.2167");
  const [code, setCode] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [pick, setPick] = useState<string[]>([]);
  const [variantPick, setVariantPick] = useState<string>("");
  const [addingVariantsFor, setAddingVariantsFor] = useState<number | null>(null);
  const [newVariantPicks, setNewVariantPicks] = useState<Record<string, string[]>>({});
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };

  async function load() {
    try {
      const list = (await api.get("/customer/carts")).data;
      const full = (await Promise.all(list.map((c: any) => api.get(`/customer/carts/${c.id}`).then((r) => r.data))))
        .filter((c: any) => (c.items ?? []).length > 0);
      setCarts(full);
      const map: Record<number, Record<number, { addOns: any[]; variants: any[] }>> = {};
      const statusMap: Record<number, boolean> = {};
      for (const c of full) {
        if (map[c.outletId]) continue;
        try {
          const m = (await api.get(`/customer/outlets/${c.outletId}/menu`)).data;
          statusMap[c.outletId] = m.outlet?.isOpen === true || m.outlet?.openNow === true;
          const d: Record<number, { addOns: any[]; variants: any[] }> = {};
          (m.categories ?? []).forEach((cat: any) => (cat.dishes ?? []).forEach((x: any) => { d[x.id] = { addOns: Array.isArray(x.addOns) ? x.addOns : [], variants: Array.isArray(x.variants) ? x.variants : [] }; }));
          map[c.outletId] = d;
        } catch { map[c.outletId] = {}; statusMap[c.outletId] = false; }
      }
      setOffers(map);
      setOutletOpen(statusMap);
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

  function customise(i: any) {
    setEditing(i.itemId);
    setPick(i.addOns ?? []);
    setVariantPick(i.variant ?? "");
  }

  async function saveCustom(c: any, i: any) {
    try {
      await api.patch(`/customer/carts/${c.id}/items/${i.itemId}`, {
        variant: variantPick || null,
        addOns: pick,
      });
      setEditing(null);
      setBad(false);
      setMsg("Item updated");
      await load();
    } catch (e) {
      err(e);
    }
  }

  async function addSelectedVariants(c: any, i: any) {
    const selected = Object.entries(newVariantPicks);

    if (selected.length === 0) {
      setBad(true);
      setMsg("Select at least one variant");
      return;
    }

    try {
      for (const [variant, addOns] of selected) {
        await api.post(`/customer/carts/${c.id}/items`, {
          dishId: i.dishId,
          quantity: 1,
          variant,
          addOns
        });
      }

      setAddingVariantsFor(null);
      setNewVariantPicks({});
      setBad(false);
      setMsg("Selected variants added to cart");
      await load();
    } catch (e) {
      err(e);
      await load();
    }
  }

  async function offer(cartId: number) {
    try {
      await api.post(`/customer/carts/${cartId}/offer`, { code: code.trim() });
      setBad(false); setMsg("Offer applied"); load();
    } catch (e) { err(e); }
  }

  async function place(cartId: number) {
    const cart = carts.find((c: any) => c.id === cartId);
    if (!cart || outletOpen[cart.outletId] !== true) {
      setBad(true);
      setMsg("Outlet closed — ordering unavailable");
      return;
    }
    try {
      const res = await api.post("/customer/orders", { cartId, deliveryAddress: address, deliveryLat: Number(lat), deliveryLng: Number(lng) });
      window.location.href = res.data?.id ? "/customer/orders/" + res.data.id : "/customer/orders";
    } catch (e) { err(e); }
  }

  return (
    <main className="customer-cart-page">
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
          <div className="cart-content-grid">
          <div className="cart-items-column">
          {(c.items ?? []).map((i: any) => {
            const avail = offers[c.outletId]?.[i.dishId] ?? { addOns: [], variants: [] };
            return (
              <div key={i.itemId} style={{ margin: "14px 0", padding: 14, border: "1px solid #e5e7eb", borderRadius: 12, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }}>
                <div className="row">
                  <div>
                    <div><b style={{ fontSize: 16 }}>{i.name}</b>{i.variant && <span style={{ display: "inline-block", marginLeft: 8, padding: "3px 9px", borderRadius: 20, background: "#fff0f0", color: "#e23744", fontSize: 12, fontWeight: 600 }}>{i.variant}</span>}</div>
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
                {(avail.addOns.length > 0 || avail.variants.length > 0) && editing !== i.itemId && (
                  <button className="btn sm ghost" style={{ border: "1px solid #e23744", marginTop: 6 }} onClick={() => customise(i)}>Edit variant & add-ons</button>
                )}
                {editing === i.itemId && (
                  <div style={{ background: "#f4f5f8", borderRadius: 10, padding: 14, marginTop: 10 }}>
                    <b style={{ display: "block", marginBottom: 10 }}>Customise your item</b>
                    <p className="muted" style={{ fontSize: 12, margin: "0 0 12px" }}>Choose your preferred size and add-ons. Your price will update when you save.</p>
                    {avail.variants.length > 0 && (
                      <div style={{ marginBottom: 10 }}>
                        <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 5 }}>Choose size / variant</label>
                        <select
                          value={variantPick}
                          onChange={(e) => setVariantPick(e.target.value)}
                        >
                          <option value="">No variant</option>
                          {avail.variants.map((v: any) => (
                            <option key={v.name} value={v.name}>
                              {v.name} ({R}{String(v.price)})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {avail.addOns.map((a: any) => (
                      <label key={a.name} style={{ display: "block", fontSize: 14 }}>
                        <input type="checkbox" style={{ width: "auto", marginRight: 6 }} checked={pick.includes(a.name)}
                          onChange={() => setPick(pick.includes(a.name) ? pick.filter((x) => x !== a.name) : [...pick, a.name])} />
                        {a.name} (+{R}{String(a.price)})
                      </label>
                    ))}
                    <button className="btn sm" style={{ marginTop: 12 }} onClick={() => saveCustom(c, i)}>Save changes</button>{" "}
                    <button className="btn sm ghost" onClick={() => setEditing(null)}>Cancel</button>
                  </div>
                )}
                {avail.variants.length > 0 && editing !== i.itemId && (
                  <div style={{ marginTop: 10 }}>
                    <button
                      className="btn sm ghost"
                      onClick={() => {
                        setAddingVariantsFor(addingVariantsFor === i.itemId ? null : i.itemId);
                        setNewVariantPicks({});
                      }}
                    >
                      Add more sizes
                    </button>

                    {addingVariantsFor === i.itemId && (
                      <div style={{ background: "#f4f5f8", borderRadius: 10, padding: 14, marginTop: 10 }}>
                        <b>Select multiple sizes</b>

                        {avail.variants.map((v: any) => (
                          <div key={v.name} style={{ borderBottom: "1px solid #ddd", padding: "10px 0" }}>
                            <label style={{ display: "block", fontWeight: 600 }}>
                              <input
                                type="checkbox"
                                style={{ width: "auto", marginRight: 7 }}
                                checked={Object.prototype.hasOwnProperty.call(newVariantPicks, v.name)}
                                onChange={(e) => {
                                  setNewVariantPicks((current) => {
                                    const next = { ...current };
                                    if (e.target.checked) next[v.name] = [];
                                    else delete next[v.name];
                                    return next;
                                  });
                                }}
                              />
                              {v.name} ({R}{String(v.price)})
                            </label>

                            {Object.prototype.hasOwnProperty.call(newVariantPicks, v.name) && (
                              <div style={{ paddingLeft: 24, marginTop: 7 }}>
                                {avail.addOns.map((a: any) => (
                                  <label key={a.name} style={{ display: "block", fontSize: 13 }}>
                                    <input
                                      type="checkbox"
                                      style={{ width: "auto", marginRight: 6 }}
                                      checked={(newVariantPicks[v.name] ?? []).includes(a.name)}
                                      onChange={() => {
                                        setNewVariantPicks((current) => ({
                                          ...current,
                                          [v.name]: current[v.name].includes(a.name)
                                            ? current[v.name].filter((x) => x !== a.name)
                                            : [...current[v.name], a.name]
                                        }));
                                      }}
                                    />
                                    {a.name} (+{R}{String(a.price)})
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}

                        <button
                          className="btn sm"
                          style={{ marginTop: 12 }}
                          disabled={Object.keys(newVariantPicks).length === 0}
                          onClick={() => addSelectedVariants(c, i)}
                        >
                          Add selected sizes
                        </button>{" "}
                        <button
                          className="btn sm ghost"
                          onClick={() => {
                            setAddingVariantsFor(null);
                            setNewVariantPicks({});
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          </div>
          <div className="cart-summary-column">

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
            {outletOpen[c.outletId] !== true && <div className="msg err" style={{ marginTop: 10 }}>Outlet closed — ordering unavailable</div>}
            <button className="btn" disabled={outletOpen[c.outletId] !== true} style={outletOpen[c.outletId] !== true ? { backgroundColor: "#9ca3af", color: "#ffffff", cursor: "not-allowed", opacity: 1 } : {}} onClick={() => place(c.id)}>Place Order</button>
          </div>
          </div>
          </div>
        </section>
      ))}
    </main>
  );
}



