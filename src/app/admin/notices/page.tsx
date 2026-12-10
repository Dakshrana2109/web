"use client";
import { useState } from "react";
import { api } from "@/shared/api/client";

export default function NoticesPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  async function send() {
    if (!title.trim() || !body.trim()) { setBad(true); setMsg("Enter a title and a message"); return; }
    try {
      const r = (await api.post("/admin/notices", { title: title.trim(), body: body.trim() })).data;
      setBad(false); setMsg("Notice sent to " + r.sent + " customers"); setTitle(""); setBody("");
    } catch (e: any) { setBad(true); setMsg(e?.response?.data?.message ?? e.message); }
  }
  return (
    <main style={{ maxWidth: 640 }}>
      <h1>Send notice</h1>
      <p className="muted">Every customer sees this on their Notices page.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card">
        <input style={{ width: "100%" }} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea style={{ width: "100%", minHeight: 100, padding: 10, borderRadius: 10, border: "1px solid #d5d8e0", margin: "6px 0" }} placeholder="Message" value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="btn" onClick={send}>Send to all customers</button>
      </div>
    </main>
  );
}