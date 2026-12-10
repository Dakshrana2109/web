"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const COLOR: Record<string, string> = { OPEN: "#fff3cd", IN_PROGRESS: "#cfe2ff", ESCALATED: "#ffe5d0", RESOLVED: "#a3e4b8" };

export default function VendorSupportPage() {
  const [list, setList] = useState<any[]>([]);
  const [open, setOpen] = useState<any>(null);
  const [subject, setSubject] = useState("");
  const [desc, setDesc] = useState("");
  const [reply, setReply] = useState("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const err = (e: any) => { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); };

  async function load() { try { setList((await api.get("/vendor/support")).data); } catch (e) { err(e); } }
  async function view(id: number) { try { setOpen((await api.get(`/vendor/support/${id}`)).data); } catch (e) { err(e); } }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => { view(open.id); load(); }, 4000);
    return () => clearInterval(t);
  }, [open?.id]);

  async function create() {
    if (!subject.trim() || !desc.trim()) { setBad(true); setMsg("Enter a subject and describe the issue"); return; }
    try {
      const t = (await api.post("/vendor/support", { subject: subject.trim(), description: desc.trim() })).data;
      setSubject(""); setDesc(""); setBad(false); setMsg("Ticket sent to admin support"); await load(); setOpen(t);
    } catch (e) { err(e); }
  }
  async function send() {
    if (!reply.trim() || !open) return;
    try { setOpen((await api.post(`/vendor/support/${open.id}/messages`, { message: reply.trim() })).data); setReply(""); } catch (e) { err(e); }
  }

  return (
    <main>
      <h1>Support chat</h1>
      <p className="muted">Escalate an issue to admin support and chat until it is resolved.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card">
        <b>New ticket</b><br />
        <input style={{ width: "100%" }} placeholder="Subject (e.g. Payout looks wrong)" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <textarea style={{ width: "100%", minHeight: 80, padding: 10, borderRadius: 10, border: "1px solid #d5d8e0", margin: "6px 0" }} placeholder="Describe the issue" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <button className="btn" onClick={create}>Send to admin</button>
      </div>

      <h2>My tickets</h2>
      {list.length === 0 && <p className="muted">No tickets yet.</p>}
      {list.map((t) => (
        <div key={t.id} className="card">
          <div className="row">
            <b>#{t.id} {t.subject}</b>
            <span>
              <span className="badge" style={{ background: COLOR[t.status] ?? "#e5e7ee" }}>{String(t.status).replace(/_/g, " ")}</span>{" "}
              <button className="btn sm" onClick={() => (open?.id === t.id ? setOpen(null) : view(t.id))}>{open?.id === t.id ? "Close" : "Open chat"}</button>
            </span>
          </div>
          {open?.id === t.id && (
            <div style={{ marginTop: 12 }}>
              {(open.messages ?? []).map((m: any) => {
                const mine = m.sender === "vendor";
                return (
                  <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", margin: "6px 0" }}>
                    <div style={{ maxWidth: "75%", padding: "8px 12px", borderRadius: 12, background: mine ? "#e23744" : "#eef0f4", color: mine ? "#fff" : "#1f2330" }}>
                      <div style={{ fontSize: 11, opacity: 0.75 }}>{mine ? "You" : "Admin support"}</div>
                      {m.message}
                    </div>
                  </div>
                );
              })}
              {open.status !== "RESOLVED" ? (
                <div style={{ marginTop: 8 }}>
                  <input style={{ width: "70%" }} placeholder="Write a message" value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
                  <button className="btn sm" onClick={send}>Send</button>
                </div>
              ) : <div className="msg">This ticket has been resolved by admin support.</div>}
            </div>
          )}
        </div>
      ))}
    </main>
  );
}