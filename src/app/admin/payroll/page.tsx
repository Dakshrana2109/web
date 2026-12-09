"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";
import { DataTable } from "@/shared/table";

const today = new Date().toISOString().slice(0, 10);
const monthAgo = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);

export default function PayrollPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [start, setStart] = useState(monthAgo);
  const [end, setEnd] = useState(today);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  async function load() {
    try {
      setVendors((await api.get("/admin/payroll/vendors")).data);
      setBatches((await api.get("/admin/payroll/batches")).data);
    } catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  useEffect(() => { load(); }, []);

  async function generate() {
    try {
      await api.post("/admin/payroll/batches", {
        periodStart: new Date(start + "T00:00:00.000Z").toISOString(),
        periodEnd: new Date(end + "T23:59:59.000Z").toISOString(),
      });
      setBad(false); setMsg("Payroll batch generated"); load();
    } catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  async function step(id: number, what: string) {
    try { await api.patch(`/admin/payroll/batches/${id}/${what}`, {}); setBad(false); setMsg(`Batch #${id}: ${what} done`); load(); }
    catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  return (
    <main>
      <h1>Payroll</h1>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card">
        <b>Generate payroll batch</b><br />
        From <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        To <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        <button className="btn" onClick={generate}>Generate</button>
      </div>
      <h2>Vendor Summary</h2>
      <DataTable rows={vendors} />
      <h2>Batches</h2>
      <DataTable rows={batches} actions={(b) => (
        <>
          {b.status === "PENDING" && <button onClick={() => step(b.id, "process")}>Process</button>}
          {b.status !== "PAID" && <button onClick={() => step(b.id, "pay")}>Mark paid</button>}
        </>
      )} />
    </main>
  );
}