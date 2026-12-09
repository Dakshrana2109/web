"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const COLOR: Record<string, string> = {
  APPROVED: "#a3e4b8",
  PENDING: "#fff3cd",
  REJECTED: "#f8d7da",
  SUSPENDED: "#f8d7da",
};

export default function VendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await api.get("/admin/vendors");
      setVendors(res.data);
    } catch (e: any) {
      setBad(true);
      setMsg(JSON.stringify(e?.response?.data ?? e.message));
    }
  }

  async function act(id: number, action: string, body?: any) {
    try {
      await api.patch(`/admin/vendors/${id}/${action}`, body ?? {});
      setBad(false);
      setMsg(`Vendor #${id}: ${action} done`);
      load();
    } catch (e: any) {
      setBad(true);
      setMsg(JSON.stringify(e?.response?.data ?? e.message));
    }
  }

  function reject(id: number) {
    const reason = window.prompt("Reason for rejection?");
    if (reason && reason.trim()) act(id, "reject", { reason: reason.trim() });
  }

  return (
    <main>
      <h1>Vendors</h1>
      <p className="muted">Approve or reject vendor applications.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <table>
        <thead>
          <tr>
            <th>Business</th>
            <th>Owner</th>
            <th>Email</th>
            <th>Docs</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {vendors.map((v) => (
            <tr key={v.id}>
              <td><b>{v.businessName}</b></td>
              <td>{v.user?.name}</td>
              <td>{v.user?.email}</td>
              <td>
                {Array.isArray(v.documents) && v.documents.length > 0
                  ? v.documents.map((d: string, i: number) => (
                      <a key={i} href={d} target="_blank" rel="noreferrer">Doc {i + 1} </a>
                    ))
                  : "-"}
              </td>
              <td>
                <span className="badge" style={{ background: COLOR[v.approvalStatus] ?? "#e5e7ee" }}>
                  {v.approvalStatus}
                </span>
                {v.rejectionReason && <div className="muted">{v.rejectionReason}</div>}
              </td>
              <td>
                {v.approvalStatus === "PENDING" && (
                  <>
                    <button onClick={() => act(v.id, "approve")}>Approve</button>
                    <button onClick={() => reject(v.id)}>Reject</button>
                  </>
                )}
                {v.approvalStatus === "APPROVED" && (
                  <button onClick={() => window.confirm("Suspend this vendor?") && act(v.id, "suspend", { reason: "Suspended by admin" })}>
                    Suspend
                  </button>
                )}
                {v.approvalStatus === "SUSPENDED" && (
                  <button onClick={() => act(v.id, "unsuspend")}>Unsuspend</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}