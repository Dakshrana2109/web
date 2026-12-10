"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/shared/api/client";

const css = `
.mu-head{background:linear-gradient(135deg,#e23744,#ff8a5c);color:#fff;border-radius:18px;padding:26px;margin-bottom:16px}
.mu-head h1{margin:0 0 4px}.mu-head p{margin:2px 0;opacity:.92}
.mu-tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.mu-tags span{background:rgba(255,255,255,.22);padding:4px 12px;border-radius:999px;font-size:13px;font-weight:600}
.mu-pills{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:12px}
.mu-pill{white-space:nowrap;padding:8px 16px;border-radius:999px;border:1px solid #e0e3ea;background:#fff;cursor:pointer;font-weight:600;font-size:14px;color:#444}
.mu-pill.on{background:#e23744;color:#fff;border-color:#e23744}
.mu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-bottom:80px}
.mu-dish{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 10px rgba(20,25,50,.07);display:flex;transition:.18s}
.mu-dish:hover{transform:translateY(-3px);box-shadow:0 8px 22px rgba(20,25,50,.14)}
.mu-img{width:100px;min-height:100px;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:800;color:#fff;background:linear-gradient(135deg,#e23744,#ff8a5c);flex-shrink:0}
.mu-img img{width:100%;height:100%;object-fit:cover}
.mu-body{padding:14px;flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:8px}
.mu-body h3{margin:0;font-size:16px}
.mu-price{font-weight:800;color:#e23744;font-size:17px}
.mu-bar{position:fixed;left:0;right:0;bottom:0;background:#fff;box-shadow:0 -4px 18px rgba(0,0,0,.12);padding:12px 3vw;display:flex;justify-content:space-between;align-items:center;z-index:20;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}
@media(max-width:760px){.mu-head{padding:18px}.mu-img{width:84px}}
`;

export default function OutletMenuPage() {
  const { id } = useParams<{ id: string }>();
  const [menu, setMenu] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState("all");
  const [added, setAdded] = useState<Record<number, number>>({});
  const R = "\u20B9";

  useEffect(() => {
    api.get(`/customer/outlets/${id}/menu`)
      .then((r) => setMenu(r.data))
      .catch((e) => setMsg(JSON.stringify(e?.response?.data ?? e.message)));
  }, [id]);

  const [sel, setSel] = useState<Record<number, string[]>>({});
  const [variantSel, setVariantSel] = useState<Record<number, string>>({});
  async function add(dishId: number) {
    try {
      const cart = await api.post("/customer/carts", { outletId: Number(id) });
      await api.post(`/customer/carts/${cart.data.id}/items`, { dishId, quantity: 1, ...((sel[dishId] ?? []).length ? { addOns: sel[dishId] } : {}) });
      setAdded((a) => ({ ...a, [dishId]: (a[dishId] ?? 0) + 1 }));
      setMsg("");
    } catch (e: any) {
      setMsg(e?.response?.data?.message ?? e.message);
    }
  }

  if (!menu) return <main>{msg ? <div className="msg err">{msg}</div> : "Loading..."}</main>;

  const o = menu.outlet;
  const cats: any[] = menu.categories ?? [];
  const shown = cats.filter((c) => tab === "all" || String(c.id) === tab);
  const count = Object.values(added).reduce((a, b) => a + b, 0);

  return (
    <main>
      <style>{css}</style>
      <div className="mu-head">
        <h1>{o.name}</h1>
        <p>{o.address}</p>
        <div className="mu-tags">
          {o.cuisine && <span>{o.cuisine}</span>}
          {o.openTime && <span>{o.openTime} - {o.closeTime}</span>}
          <span>{o.isOpen ? "Open now" : "Closed"}</span>
        </div>
      </div>
      {msg && <div className="msg err">{msg}</div>}

      <div className="mu-pills">
        <button className={"mu-pill" + (tab === "all" ? " on" : "")} onClick={() => setTab("all")}>All</button>
        {cats.map((c) => (
          <button key={c.id} className={"mu-pill" + (tab === String(c.id) ? " on" : "")} onClick={() => setTab(String(c.id))}>{c.name}</button>
        ))}
      </div>

      {shown.map((c) => (
        <section key={c.id}>
          <h2>{c.name}</h2>
          <div className="mu-grid">
            {c.dishes.map((d: any) => (
              <div key={d.id} className="mu-dish">
                <div className="mu-img">{d.imageUrl ? <img src={d.imageUrl} alt="" /> : String(d.name).charAt(0).toUpperCase()}</div>
                <div className="mu-body">
                  <div>
                    <h3>{d.name}</h3>
                    {d.description && <div className="muted">{d.description}</div>}

                    {Array.isArray(d.variants) && d.variants.length > 0 && (
                      <div style={{ marginTop: 6 }}>
                        <select
                          value={variantSel[d.id] ?? ""}
                          onChange={(e) =>
                            setVariantSel({ ...variantSel, [d.id]: e.target.value })
                          }
                        >
                          <option value="">Choose variant</option>
                          {d.variants.map((v:any) => (
                            <option key={v.name} value={v.name}>
                              {v.name} (?{v.price})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {Array.isArray(d.addOns) && d.addOns.length > 0 && (
                      <div style={{ marginTop: 6 }}>
                        {d.addOns.map((a: any) => (
                          <label key={a.name} style={{ display: "block", fontSize: 13 }}>
                            <input type="checkbox" style={{ width: "auto", marginRight: 6 }} checked={(sel[d.id] ?? []).includes(a.name)}
                              onChange={() => { const cur = sel[d.id] ?? []; setSel({ ...sel, [d.id]: cur.includes(a.name) ? cur.filter((x) => x !== a.name) : [...cur, a.name] }); }} />
                            {a.name} (+{"\u20B9"}{String(a.price)})
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="row" style={{ flexWrap: "nowrap" }}>
                    <span className="mu-price">{R}{String(d.price)}</span>
                    <button className="btn sm" onClick={() => add(d.id)}>{added[d.id] ? `Added (${added[d.id]})` : "Add"}</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {count > 0 && (
        <div className="mu-bar">
          <b>{count} item{count > 1 ? "s" : ""} added</b>
          <Link href="/customer/cart" className="btn">View cart</Link>
        </div>
      )}
    </main>
  );
}

