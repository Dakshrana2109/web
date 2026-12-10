"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const COLOR: Record<string, string> = { OPEN:"#fff3cd", IN_PROGRESS:"#cfe2ff", ESCALATED:"#ffe5d0", RESOLVED:"#a3e4b8" };

export default function ComplaintsPage() {
  const [list, setList] = useState<any[]>([]);
  const [subject, setSubject] = useState("");
  const [desc, setDesc] = useState("");
  const [orderId, setOrderId] = useState("");
  const [open, setOpen] = useState<any>(null);
  const [reply, setReply] = useState("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  const err = (e: any) => { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); };
  async function load() {
    try { setList((await api.get("/customer/complaints")).data); } catch (e) { err(e); }
  }
  useEffect(() => { load(); }, []);

  async function submit() {
    if (!subject.trim() || !desc.trim()) { setBad(true); setMsg("Enter a subject and description"); return; }
    const body: any = { subject: subject.trim(), description: desc.trim() };
    if (orderId) body.orderId = Number(orderId);
    try {
      await api.post("/customer/complaints", body);
      setSubject(""); setDesc(""); setOrderId(""); setBad(false); setMsg("Complaint submitted"); load();
    } catch (e) { err(e); }
  }
  async function view(id: number) {
    try { setOpen((await api.get(`/customer/complaints/${id}`)).data); } catch (e) { err(e); }
  }
  async function send() {
    if (!reply.trim() || !open) return;
    try {
      await api.post(`/customer/complaints/${open.id}/messages`, { message: reply.trim() });
      setReply(""); view(open.id);
    } catch (e) { err(e); }
  }

  return (
    <main>
      <h1>Help & Complaints</h1>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}

      <div className="card">
        <b>Raise a complaint</b><br />
        <input style={{ width: "100%" }} placeholder="Subject (e.g. Late delivery)" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <textarea style={{ width: "100%", minHeight: 80, padding: 10, borderRadius: 10, border: "1px solid #d5d8e0", margin: "3px 0" }} placeholder="Describe the issue" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <input placeholder="Order # (optional)" value={orderId} onChange={(e) => setOrderId(e.target.value)} />
        <button className="btn" onClick={submit}>Submit</button>
      </div>

      <h2>My complaints</h2>
      {list.length === 0 && <p className="muted">No complaints yet.</p>}
      {list.map((c) => (
        <div key={c.id} className="card">
          <div className="row">
            <div><b>#{c.id} {c.subject}</b>{c.orderId && <span className="muted"> (Order #{c.orderId})</span>}</div>
            <div>
              <span className="badge" style={{ background: COLOR[c.status] ?? "#e5e7ee" }}>{String(c.status).replace(/_/g, " ")}</span>{" "}
              <button className="btn sm" onClick={() => (open?.id === c.id ? setOpen(null) : view(c.id))}>{open?.id === c.id ? "Close" : "View"}</button>
            </div>
          </div>
          {open?.id === c.id && (
            <div style={{ marginTop: 12 }}>
              <p className="muted">{open.description}</p>
              {(open.messages ?? []).map((m: any, i: number) => (
                <div key={m.id ?? i} style={{ background: "#f4f5f8", borderRadius: 10, padding: 10, margin: "6px 0" }}>
                  <b>{m.senderRole ?? m.sender?.role ?? m.sender ?? ""}</b> {m.message}
                </div>
              ))}
              {open.status !== "RESOLVED" && (
                <div className="complaint-reply-row">
                  <input style={{ width: "70%" }} placeholder="Write a reply" value={reply} onChange={(e) => setReply(e.target.value)} />
                  <button className="btn sm" onClick={send}>Send</button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </main>
  );
}