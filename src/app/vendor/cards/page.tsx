"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

export default function MenuCardsPage() {
  const [outlets, setOutlets] = useState<any[]>([]);
  const [oid, setOid] = useState("");
  const [cards, setCards] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sel, setSel] = useState<number[]>([]);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };

  useEffect(() => {
    api.get("/vendor/outlets").then((r) => { const l = Array.isArray(r.data) ? r.data : r.data?.items ?? []; setOutlets(l); if (l[0]) setOid(String(l[0].id)); }).catch(err);
  }, []);

  async function load() {
    if (!oid) return;
    try {
      setCards((await api.get(`/vendor/outlets/${oid}/menu-cards`)).data);
      setCats((await api.get(`/vendor/outlets/${oid}/categories`)).data);
    } catch (e) { err(e); }
  }
  useEffect(() => { load(); }, [oid]);

  async function create() {
    if (!name.trim()) { setBad(true); setMsg("Enter a card name"); return; }
    const b: any = { name: name.trim(), categoryIds: sel };
    if (from) b.activeFrom = new Date(from).toISOString();
    if (to) b.activeTo = new Date(to).toISOString();
    try { await api.post(`/vendor/outlets/${oid}/menu-cards`, b); setName(""); setFrom(""); setTo(""); setSel([]); setBad(false); setMsg("Menu card created"); load(); } catch (e) { err(e); }
  }
  async function del(id: number) {
    if (!window.confirm("Delete this menu card?")) return;
    try { await api.delete(`/vendor/outlets/${oid}/menu-cards/${id}`); load(); } catch (e) { err(e); }
  }
  const toggle = (id: number) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const fmt = (v: any) => (v ? new Date(v).toLocaleString("en-IN") : "Always");

  return (
    <main>
      <div className="row">
        <h1>Menu Cards</h1>
        <select value={oid} onChange={(e) => setOid(e.target.value)}>
          {outlets.map((o) => <option key={o.id} value={o.id}>{o.name} (#{o.id})</option>)}
        </select>
      </div>
      <p className="muted">Group categories into a card for a time slot or event. While a card is active, customers see only its categories.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card">
        <b>New menu card</b><br />
        <input placeholder="e.g. Lunch Special" value={name} onChange={(e) => setName(e.target.value)} />
        From <input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
        To <input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
        <div style={{ margin: "10px 0" }}>
          <span className="muted">Categories: </span>
          {cats.length === 0 && <span className="muted">add categories in Menu first</span>}
          {cats.map((c) => (
            <label key={c.id} style={{ marginRight: 14 }}><input type="checkbox" style={{ width: "auto" }} checked={sel.includes(c.id)} onChange={() => toggle(c.id)} /> {c.name}</label>
          ))}
        </div>
        <button className="btn" onClick={create}>Create card</button>
      </div>
      {cards.length === 0 && <p className="muted">No menu cards yet.</p>}
      <div className="grid">
        {cards.map((c) => (
          <div key={c.id} className="card">
            <h3 style={{ margin: 0 }}>{c.name}</h3>
            <p className="muted">From: {fmt(c.activeFrom)}<br />To: {fmt(c.activeTo)}</p>
            <p className="muted">{(c.categories ?? []).length} categories{(c.categories ?? []).length ? ": " + c.categories.map((x: any) => x.name ?? "#" + x.id).join(", ") : ""}</p>
            <button className="btn sm ghost" onClick={() => del(c.id)}>Delete</button>
          </div>
        ))}
      </div>
    </main>
  );
}