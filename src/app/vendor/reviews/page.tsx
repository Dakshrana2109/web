"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

export default function VendorReviewsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const err = (e: any) => setMsg(JSON.stringify(e?.response?.data ?? e.message));

  async function load() {
    try { const r = (await api.get("/vendor/reviews")).data; setRows(Array.isArray(r) ? r : r?.items ?? []); } catch (e) { err(e); }
  }
  useEffect(() => { load(); }, []);

  async function reply(id: number) {
    const r = window.prompt("Your reply:");
    if (!r || !r.trim()) return;
    try { await api.patch(`/vendor/reviews/${id}/reply`, { reply: r.trim() }); load(); } catch (e) { err(e); }
  }

  const avg = rows.length ? (rows.reduce((a, x) => a + Number(x.rating || 0), 0) / rows.length).toFixed(1) : "-";

  return (
    <main>
      <h1>Customer Reviews</h1>
      <div className="card"><span className="muted">Average rating</span><h2 style={{ margin: "6px 0 0", color: "#e23744" }}>{avg} {"\u2605"} <span className="muted">({rows.length} reviews)</span></h2></div>
      {msg && <div className="msg err">{msg}</div>}
      {rows.length === 0 && <p className="muted">No reviews yet.</p>}
      {rows.map((r) => (
        <div key={r.id} className="card">
          <div className="row">
            <b style={{ color: "#f5a623" }}>{"\u2605".repeat(Number(r.rating) || 0)}<span style={{ color: "#d5d8e0" }}>{"\u2605".repeat(5 - (Number(r.rating) || 0))}</span></b>
            {!r.reply && <button className="btn sm" onClick={() => reply(r.id)}>Reply</button>}
          </div>
          <p>{r.text ?? <span className="muted">No comment</span>}</p>
          {r.reply && <div style={{ background: "#f4f5f8", borderRadius: 10, padding: 10 }}><b>Your reply:</b> {r.reply}</div>}
        </div>
      ))}
    </main>
  );
}