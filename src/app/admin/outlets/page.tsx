"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const COLOR: Record<string, string> = {
  APPROVED: "#a3e4b8", PENDING: "#fff3cd", REJECTED: "#f8d7da", SUSPENDED: "#ffe5d0",
};

export default function AdminOutletsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [filter, setFilter] = useState("");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  async function load() {
    try {
      const r = await api.get("/admin/outlets", { params: filter ? { status: filter } : {} });
      setRows(Array.isArray(r.data) ? r.data : r.data?.items ?? []);
    } catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }
  useEffect(() => { load(); }, [filter]);

  async function edit(o: any) {
    const name = window.prompt("Outlet name", o.name); if (!name) return;
    const address = window.prompt("Address", o.address ?? ""); if (!address) return;
    const r = window.prompt("Delivery radius (km)", String(o.deliveryRadiusKm ?? 5)); if (!r) return;
    try { await api.patch(`/admin/outlets/${o.id}`, { name, address, deliveryRadiusKm: Number(r) }); setBad(false); setMsg(`Outlet #${o.id} updated`); load(); }
    catch (e: any) { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); }
  }
  async function del(o: any) {
    if (!window.confirm(`Delete ${o.name}? This cannot be undone.`)) return;
    try { await api.delete(`/admin/outlets/${o.id}`); setBad(false); setMsg(`Outlet #${o.id} deleted`); load(); }
    catch (e: any) { setBad(true); setMsg(e?.response?.status === 500 ? "Cannot delete: this outlet has orders, menu or reviews linked to it. Use Deactivate instead." : (e?.response?.data?.message ?? e.message)); }
  }
  async function act(id: number, action: string) {
    try {
      await api.patch(`/admin/outlets/${id}/${action}`, {});
      setBad(false); setMsg(`Outlet #${id}: ${action} done`); load();
    } catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  return (
    <main>
      <div className="row">
        <h1>Outlets</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>
      <p className="muted">Approve, reject or suspend outlets and control whether they are active.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      {rows.length === 0 && <p className="muted">No outlets found.</p>}
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Cuisine</th><th>Address</th><th>Radius</th><th>Status</th><th>Active</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td><b>{o.name}</b></td>
                <td>{o.cuisine ?? "-"}</td>
                <td>{o.address ?? "-"}</td>
                <td>{o.deliveryRadiusKm != null ? `${o.deliveryRadiusKm} km` : "-"}</td>
                <td><span className="badge" style={{ background: COLOR[o.approvalStatus] ?? "#e5e7ee" }}>{o.approvalStatus}</span></td>
                <td>{o.isActive ? "Yes" : "No"}</td>
                <td>
                  {o.approvalStatus !== "APPROVED" && <button onClick={() => act(o.id, "approve")}>Approve</button>}
                  {o.approvalStatus === "PENDING" && <button onClick={() => act(o.id, "reject")}>Reject</button>}
                  {o.approvalStatus === "APPROVED" && <button onClick={() => act(o.id, "suspend")}>Suspend</button>}
                  {o.isActive
                    ? <button onClick={() => act(o.id, "deactivate")}>Deactivate</button>
                    : <button onClick={() => act(o.id, "activate")}>Activate</button>}
                  <button onClick={() => edit(o)}>Edit</button>
                  <button onClick={() => del(o)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}