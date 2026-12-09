"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/shared/api/client";

const items = [
  ["/admin/vendors", "Vendors", "Approve vendors and applications"],
  ["/admin/outlets", "Outlets", "Approve, suspend and activate outlets"],
  ["/admin/offers", "Offers", "Create and approve offers"],
  ["/admin/complaints", "Complaints", "Review and resolve customer complaints"],
  ["/admin/payroll", "Payroll", "View and generate payroll"],
  ["/admin/settings", "Settings", "Commission, fees and feature switches"],
];

const list = (r: any) => (Array.isArray(r?.data) ? r.data : r?.data?.items ?? []);
const count = (a: any[], k: string, v: string) => a.filter((x) => x[k] === v).length;

function Bars({ title, data }: { title: string; data: [string, number, string][] }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (
    <div className="card">
      <b>{title}</b>
      {data.map(([l, n, c]) => (
        <div key={l} style={{ margin: "10px 0" }}>
          <div className="row" style={{ marginBottom: 4 }}><span className="muted">{l}</span><b>{n}</b></div>
          <div style={{ background: "#eef0f4", borderRadius: 999, height: 10 }}>
            <div style={{ width: (n / max) * 100 + "%", background: c, height: 10, borderRadius: 999, transition: ".4s" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const [s, setS] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const get = (u: string) => api.get(u).then(list).catch(() => []);
      const [v, o, c, p] = await Promise.all([get("/admin/vendors"), get("/admin/outlets"), get("/admin/complaints"), get("/admin/payroll/vendors")]);
      const gross = p.reduce((a: number, x: any) => a + Number(x.gross || 0), 0);
      const comm = p.reduce((a: number, x: any) => a + Number(x.commission || 0), 0);
      const st = await api.get("/admin/stats").then((r) => r.data).catch(() => ({ orders: 0, customers: 0 }));
      setS({ v, o, c, gross, comm, st });
    })();
  }, []);

  const R = "\u20B9";
  const cards: [string, string, string][] = s ? [
    ["Active vendors", String(count(s.v, "approvalStatus", "APPROVED")), "#1a7f4b"],
    ["Pending vendors", String(count(s.v, "approvalStatus", "PENDING")), "#b8860b"],
    ["Live outlets", String(count(s.o, "approvalStatus", "APPROVED")), "#1a7f4b"],
    ["Open complaints", String(s.c.filter((x: any) => x.status !== "RESOLVED").length), "#b3261e"],
    ["Revenue (gross)", R + s.gross.toLocaleString("en-IN"), "#e23744"],
    ["Commission earned", R + s.comm.toLocaleString("en-IN"), "#1f2330"],
    ["Total orders", String(s.st?.orders ?? 0), "#1f2330"],
    ["Customers", String(s.st?.customers ?? 0), "#1f2330"],
  ] : [];

  return (
    <main>
      <div className="hero"><h1>Admin Dashboard</h1><p>Platform overview at a glance.</p></div>
      {!s && <p className="muted">Loading stats...</p>}
      {s && (
        <>
          <div className="grid">
            {cards.map(([t, v, c]) => (
              <div key={t} className="card"><div className="muted">{t}</div><h2 style={{ margin: "8px 0 0", fontSize: 30, color: c }}>{v}</h2></div>
            ))}
          </div>
          <div className="grid" style={{ marginTop: 16 }}>
            <Bars title="Vendors by status" data={[["Approved", count(s.v, "approvalStatus", "APPROVED"), "#2eb872"], ["Pending", count(s.v, "approvalStatus", "PENDING"), "#f5a623"], ["Rejected", count(s.v, "approvalStatus", "REJECTED"), "#e23744"]]} />
            <Bars title="Complaint volume" data={[["Open", count(s.c, "status", "OPEN"), "#f5a623"], ["Escalated", count(s.c, "status", "ESCALATED"), "#e23744"], ["Resolved", count(s.c, "status", "RESOLVED"), "#2eb872"]]} />
          </div>
        </>
      )}
      <h2>Manage</h2>
      <div className="grid">
        {items.map(([h, t, d]) => (
          <Link key={h} href={h} className="card"><h3 style={{ margin: 0 }}>{t}</h3><p className="muted">{d}</p></Link>
        ))}
      </div>
    </main>
  );
}