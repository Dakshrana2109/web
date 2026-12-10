"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const R = "\u20B9";
const money = (v: any) => R + Number(v ?? 0).toLocaleString("en-IN");
const date = (v: any) => (v ? new Date(v).toLocaleDateString("en-IN") : "-");

export default function EarningsPage() {
  const [e, setE] = useState<any>(null);
  const [p, setP] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/vendor/earnings").then((r) => setE(r.data)).catch((x) => setMsg(JSON.stringify(x?.response?.data ?? x.message)));
    api.get("/vendor/payouts").then((r) => setP(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);

  const cards = e ? [
    ["Gross sales", money(e.gross), "#e23744"],
    ["Commission (" + e.commissionRate + "%)", "-" + money(e.commission), "#b3261e"],
    ["Net earnings", money(e.net), "#1a7f4b"],
    ["Delivered orders", String(e.deliveredOrders ?? 0), "#1f2330"],
    ["Already in payouts", money(e.inPayoutBatches), "#1f2330"],
  ] : [];

  return (
    <main>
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

      <h2>Payout history</h2>
      {p.length === 0 && <p className="muted">No payouts yet.</p>}
      {p.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table>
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