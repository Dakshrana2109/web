"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const R = "\u20B9";
const money = (v: any) => R + Number(v ?? 0).toLocaleString("en-IN");
const date = (v: any) => (v ? new Date(v).toLocaleDateString("en-IN") : "-");

const css = `
.er-tbl{width:100%;border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(20,25,50,.07)}
.er-tbl th{background:#fbe9eb;color:#c92d3a;text-align:left;padding:12px 14px;font-size:12px;text-transform:uppercase;letter-spacing:.4px;white-space:nowrap}
.er-tbl td{padding:12px 14px;border-top:1px solid #eef0f4;font-size:14px;white-space:nowrap}
.er-tbl tr:hover td{background:#fafbfd}
.er-bar{display:flex;height:16px;border-radius:999px;overflow:hidden;background:#eef0f4;margin:12px 0 8px}
.er-leg{display:flex;gap:18px;flex-wrap:wrap;font-size:13px}
.er-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.dark .er-tbl{background:#1e212a}
.dark .er-tbl td{border-color:#2f3340;color:#e6e8ee}
.dark .er-tbl th{background:#2a1d20}
`;

export default function EarningsPage() {
  const [e, setE] = useState<any>(null);
  const [p, setP] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/vendor/earnings").then((r) => setE(r.data)).catch((x) => setMsg(x?.response?.data?.message ?? x.message));
    api.get("/vendor/payouts").then((r) => setP(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);

  const gross = Number(e?.gross ?? 0);
  const comm = Number(e?.commission ?? 0);
  const net = Number(e?.net ?? 0);
  const pending = Math.max(0, net - Number(e?.inPayoutBatches ?? 0));
  const pc = (n: number) => (gross > 0 ? (n / gross) * 100 : 0) + "%";

  const cards: [string, string, string][] = e ? [
    ["Gross sales", money(gross), "#e23744"],
    ["Commission (" + e.commissionRate + "%)", "-" + money(comm), "#b3261e"],
    ["Net earnings", money(net), "#1a7f4b"],
    ["Delivered orders", String(e.deliveredOrders ?? 0), "#1f2330"],
    ["Paid out so far", money(e.inPayoutBatches), "#1f2330"],
    ["Pending payout", money(pending), "#b8860b"],
  ] : [];

  return (
    <main>
      <style>{css}</style>
      <h1>Earnings</h1>
      {msg && <div className="msg err">{msg}</div>}
      <div className="grid">
        {cards.map(([t, v, c]) => (
          <div key={t} className="card">
            <div className="muted">{t}</div>
            <h2 style={{ margin: "8px 0 0", fontSize: 30, color: c }}>{v}</h2>
          </div>
        ))}
      </div>

      {e && (
        <div className="card">
          <b>Where your sales go</b>
          <div className="er-bar">
            <div style={{ width: pc(net), background: "#2eb872" }} />
            <div style={{ width: pc(comm), background: "#e23744" }} />
          </div>
          <div className="er-leg">
            <span><i style={{ background: "#2eb872" }} />You keep {money(net)}</span>
            <span><i style={{ background: "#e23744" }} />Platform commission {money(comm)}</span>
          </div>
        </div>
      )}

      <h2>Payout history</h2>
      {p.length === 0 && <p className="muted">No payouts yet.</p>}
      {p.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table className="er-tbl">
            <thead><tr><th>Batch</th><th>Period</th><th>Gross</th><th>Commission</th><th>Deductions</th><th>Net</th><th>Status</th></tr></thead>
            <tbody>
              {p.map((x) => (
                <tr key={x.id}>
                  <td>#{x.batchId}</td>
                  <td>{date(x.batch?.periodStart)} - {date(x.batch?.periodEnd)}</td>
                  <td>{money(x.gross)}</td>
                  <td>{money(x.commission)}</td>
                  <td>{money(x.deductions)}</td>
                  <td><b>{money(x.net)}</b></td>
                  <td><span className="badge" style={{ background: x.batch?.status === "PAID" ? "#a3e4b8" : "#fff3cd" }}>{x.batch?.status ?? "-"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}