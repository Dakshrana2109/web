"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/shared/api/client";

const css = `
.mn-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:18px}
.mn-stat{background:#fff;border-radius:14px;padding:16px;box-shadow:0 2px 10px rgba(20,25,50,.07)}
.mn-stat b{display:block;font-size:28px;color:#e23744}
.mn-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.mn-bar input,.mn-bar select{margin:0}
.mn-search{flex:1;min-width:200px}
.mn-pills{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:14px}
.mn-pill{white-space:nowrap;padding:8px 16px;border-radius:999px;border:1px solid #e0e3ea;background:#fff;cursor:pointer;font-weight:600;font-size:14px;color:#444}
.mn-pill.on{background:#e23744;color:#fff;border-color:#e23744}
.mn-add{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px}
.mn-add .card{margin:0}
.mn-add .f{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.mn-add .f input,.mn-add .f select{flex:1;min-width:120px;margin:0}
.mn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px}
.mn-dish{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 10px rgba(20,25,50,.07);transition:.18s;display:flex;flex-direction:column}
.mn-dish:hover{transform:translateY(-3px);box-shadow:0 8px 22px rgba(20,25,50,.14)}
.mn-dish.off{opacity:.6}
.mn-img{height:110px;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:800;color:#fff;background:linear-gradient(135deg,#e23744,#ff8a5c)}
.mn-body{padding:14px;flex:1}
.mn-body h3{margin:0 0 4px;font-size:17px}
.mn-price{font-size:18px;font-weight:800;color:#e23744}
.mn-foot{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-top:1px solid #f0f1f5}
.mn-cat{font-size:12px;color:#7b8090}
.sw{position:relative;width:44px;height:24px;display:inline-block}
.sw input{opacity:0;width:0;height:0}
.sw span{position:absolute;inset:0;background:#cfd3dc;border-radius:999px;cursor:pointer;transition:.2s}
.sw span::before{content:"";position:absolute;width:18px;height:18px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}
.sw input:checked+span{background:#2eb872}
.sw input:checked+span::before{transform:translateX(20px)}
.mn-del{background:none;border:0;color:#b3261e;cursor:pointer;font-weight:600}
@media(max-width:760px){.mn-stats{grid-template-columns:1fr 1fr 1fr}.mn-stat b{font-size:22px}.mn-add{grid-template-columns:1fr}}
`;

export default function VendorMenuPage() {
  const [outlets, setOutlets] = useState<any[]>([]);
  const [oid, setOid] = useState("1");
  const [cats, setCats] = useState<any[]>([]);
  const [dishes, setDishes] = useState<any[]>([]);
  const [active, setActive] = useState<string>("all");
  const [q, setQ] = useState("");
  const [catName, setCatName] = useState("");
  const [dName, setDName] = useState("");
  const [dPrice, setDPrice] = useState("");
  const [dDesc, setDDesc] = useState("");
  const [dImg, setDImg] = useState("");
  const [dAdd, setDAdd] = useState("");
  const [dVariants, setDVariants] = useState("");
  const [dCat, setDCat] = useState("");
  const [editingImage, setEditingImage] = useState<number | null>(null);
  const [editImageUrl, setEditImageUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  const err = (e: any) => { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); };
  const ok = (m: string) => { setBad(false); setMsg(m); };

  useEffect(() => {
    api.get("/vendor/outlets").then((r) => {
      const l = Array.isArray(r.data) ? r.data : r.data?.items ?? [];
      setOutlets(l);
      if (l[0]) setOid(String(l[0].id));
    }).catch(() => {});
  }, []);

  async function load() {
    try {
      const c = (await api.get(`/vendor/outlets/${oid}/categories`)).data;
      const d = (await api.get(`/vendor/outlets/${oid}/dishes`)).data;
      setCats(c); setDishes(d);
      if (!c.some((x: any) => String(x.id) === dCat)) setDCat(c[0] ? String(c[0].id) : "");
    } catch (e) { err(e); }
  }
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const c = (await api.get(`/vendor/outlets/${oid}/categories`)).data;
        const d = (await api.get(`/vendor/outlets/${oid}/dishes`)).data;
        if (dead) return;
        setCats(c); setDishes(d);
        setDCat((p) => (c.some((x: any) => String(x.id) === p) ? p : c[0] ? String(c[0].id) : ""));
      } catch (e) { if (!dead) err(e); }
    })();
    return () => { dead = true; };
  }, [oid]);

  async function addCat() {
    if (!catName.trim()) return;
    try { await api.post(`/vendor/outlets/${oid}/categories`, { name: catName.trim() }); setCatName(""); ok("Category added"); load(); } catch (e) { err(e); }
  }
  async function addDish() {
    if (!dName.trim() || !dPrice || !dCat) { setBad(true); setMsg("Enter dish name, price and pick a category"); return; }
    try {
      const body: any = { name: dName.trim(), price: Number(dPrice), categoryId: Number(dCat) };
      if (dDesc.trim()) body.description = dDesc.trim();
      if (dImg.trim()) body.imageUrl = dImg.trim();
      const vars = dVariants.split(",").map((s) => s.trim()).filter(Boolean).map((s) => { const [n, p] = s.split(":"); return { name: n.trim(), price: Number(p) || 0 }; });

      const ao = dAdd.split(",").map((s) => s.trim()).filter(Boolean).map((s) => { const [n, p] = s.split(":"); return { name: n.trim(), price: Number(p) || 0 }; });

      if (vars.length) body.variants = vars;
      if (ao.length) body.addOns = ao;
      await api.post(`/vendor/outlets/${oid}/dishes`, body);
      setDName(""); setDPrice(""); setDDesc(""); setDVariants(""); setDAdd(""); ok("Dish added"); load();
    } catch (e) { err(e); }
  }
  async function saveImage(d: any) {
    try {
      await api.patch(`/vendor/outlets/${oid}/dishes/${d.id}`, {
        imageUrl: editImageUrl.trim() || null
      });
      setEditingImage(null);
      setEditImageUrl("");
      ok("Dish image updated");
      load();
    } catch (e) { err(e); }
  }

  async function toggle(d: any) {
    try { await api.patch(`/vendor/outlets/${oid}/dishes/${d.id}`, { isAvailable: !d.isAvailable }); load(); } catch (e) { err(e); }
  }
  async function del(d: any) {
    if (!window.confirm(`Delete ${d.name}?`)) return;
    try { await api.delete(`/vendor/outlets/${oid}/dishes/${d.id}`); ok("Dish deleted"); load(); } catch (e) { err(e); }
  }

  const catName_ = (id: number) => cats.find((c) => c.id === id)?.name ?? "";
  const shown = useMemo(
    () => dishes.filter((d) => (active === "all" || String(d.categoryId) === active) && d.name.toLowerCase().includes(q.toLowerCase())),
    [dishes, active, q]
  );
  const available = dishes.filter((d) => d.isAvailable).length;

  return (
    <main>
      <style>{css}</style>
      <div className="row">
        <h1>Menu Management</h1>
        {outlets.length > 0 ? (
          <select value={oid} onChange={(e) => setOid(e.target.value)}>
            {outlets.map((o) => <option key={o.id} value={o.id}>{o.name} (#{o.id})</option>)}
          </select>
        ) : (
          <span>Outlet # <input size={5} value={oid} onChange={(e) => setOid(e.target.value)} /></span>
        )}
      </div>

      <div className="mn-stats">
        <div className="mn-stat"><b>{cats.length}</b><span className="muted">Categories</span></div>
        <div className="mn-stat"><b>{dishes.length}</b><span className="muted">Dishes</span></div>
        <div className="mn-stat"><b>{available}</b><span className="muted">Available</span></div>
      </div>

      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}

      <div className="mn-add">
        <div className="card">
          <b>New category</b>
          <div className="f">
            <input placeholder="e.g. Starters" value={catName} onChange={(e) => setCatName(e.target.value)} />
            <button className="btn" onClick={addCat}>Add</button>
          </div>
        </div>
        <div className="card">
          <b>New dish</b>
          <div className="f">
            <select value={dCat} onChange={(e) => setDCat(e.target.value)}>
              <option value="">Category</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input placeholder="Dish name" value={dName} onChange={(e) => setDName(e.target.value)} />
            <input placeholder={"Price (\u20B9)"} value={dPrice} onChange={(e) => setDPrice(e.target.value)} />
            <input placeholder="Description (optional)" value={dDesc} onChange={(e) => setDDesc(e.target.value)} />
            <input placeholder="Image URL (optional)" value={dImg} onChange={(e) => setDImg(e.target.value)} />
            <input placeholder="Variants e.g. Small:199, Medium:299, Large:399" value={dVariants} onChange={(e) => setDVariants(e.target.value)} />
            <input placeholder="Add-ons e.g. Extra cheese:20, Dip:10" value={dAdd} onChange={(e) => setDAdd(e.target.value)} />
            <button className="btn" onClick={addDish}>Add dish</button>
          </div>
        </div>
      </div>

      <div className="mn-bar">
        <input className="mn-search" placeholder="Search dishes..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mn-pills">
        <button className={"mn-pill" + (active === "all" ? " on" : "")} onClick={() => setActive("all")}>All</button>
        {cats.map((c) => (
          <button key={c.id} className={"mn-pill" + (active === String(c.id) ? " on" : "")} onClick={() => setActive(String(c.id))}>{c.name}</button>
        ))}
      </div>

      {shown.length === 0 && <p className="muted">No dishes found.</p>}
      <div className="mn-grid">
        {shown.map((d) => (
          <div key={d.id} className={"mn-dish" + (d.isAvailable ? "" : " off")}>
            <div className="mn-img">{d.imageUrl ? <img src={d.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : d.name.charAt(0).toUpperCase()}</div>
            <div className="mn-body">
              <div className="mn-cat">{catName_(d.categoryId)}</div>
              <h3>{d.name}</h3>
              {d.description && <div className="muted">{d.description}</div>}
              <div className="mn-price">{"\u20B9"}{String(d.price)}</div>
            </div>
            {editingImage === d.id ? (
              <div style={{ padding: "0 14px 12px" }}>
                <input
                  placeholder="Paste image URL"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  style={{ width: "100%", marginBottom: 8 }}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn" onClick={() => saveImage(d)}>Save image</button>
                  <button className="btn" onClick={() => { setEditingImage(null); setEditImageUrl(""); }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ padding: "0 14px 12px" }}>
                <button className="btn" onClick={() => { setEditingImage(d.id); setEditImageUrl(d.imageUrl ?? ""); }}>Edit image</button>
              </div>
            )}
            <div className="mn-foot">
              <label className="sw" title={d.isAvailable ? "Available" : "Hidden"}>
                <input type="checkbox" checked={!!d.isAvailable} onChange={() => toggle(d)} />
                <span />
              </label>
              <span className="muted">{d.isAvailable ? "Available" : "Hidden"}</span>
              <button className="mn-del" onClick={() => del(d)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}



