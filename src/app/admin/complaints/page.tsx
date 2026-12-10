"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";
import { DataTable } from "@/shared/table";

export default function ComplaintsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  async function load() {
    try { setRows((await api.get("/admin/complaints")).data); }
    catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  useEffect(() => { load(); }, []);

  async function act(id: number, path: string, body: any = {}) {
    try {
      if (path === "messages") await api.post(`/admin/complaints/${id}/messages`, body);
      else await api.patch(`/admin/complaints/${id}/${path}`, body);
      setBad(false); setMsg(`Complaint #${id}: ${path} done`); load();
    } catch (e: any) { setBad(true); setMsg(e?.response?.data?.message ?? e.message); }
  }
  function reply(id: number) {
    const m = window.prompt("Reply to customer:");
    if (m && m.trim()) act(id, "messages", { message: m.trim() });
  }

  return (
    <main>
      <h1>Complaints</h1>
      <p className="muted">Reply, escalate or resolve customer complaints.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <DataTable rows={rows} actions={(r) => r.status === "RESOLVED" ? null : (
        <>
          <button onClick={() => reply(r.id)}>Reply</button>
          {r.status !== "ESCALATED" && <button onClick={() => act(r.id, "escalate")}>Escalate</button>}
          <button onClick={() => { let id = 0; try { id = JSON.parse(sessionStorage.getItem("user") || "{}").id; } catch {} act(r.id, "assign", { assigneeId: id }); }}>Assign to me</button>
          <button onClick={() => act(r.id, "resolve")}>Resolve</button>
        </>
      )} />
    </main>
  );
}