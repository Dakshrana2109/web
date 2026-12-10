"use client";
import { Shell } from "@/shared/ui";

const css = `
.wrap table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(20,25,50,.07);margin:12px 0}
.wrap th{background:#fbe9eb;color:#c92d3a;text-align:left;padding:12px;font-size:13px;text-transform:uppercase;letter-spacing:.4px}
.wrap td{padding:12px;border-top:1px solid #eef0f4;font-size:14px}
.wrap tr:hover td{background:#fafbfd}
.wrap button:not(.btn){background:#e23744;color:#fff;border:0;border-radius:8px;padding:7px 14px;cursor:pointer;font-weight:600;margin:2px}
.wrap button:not(.btn):hover{background:#c92d3a}
.wrap select,.wrap textarea{padding:9px 10px;border:1px solid #d5d8e0;border-radius:10px;font-size:14px;outline:none}
.wrap ul{line-height:2}
.wrap pre{background:#fff;padding:14px;border-radius:12px;overflow:auto}
`;

export default function L({ children }: { children: React.ReactNode }) {
  return (
    <Shell links={[["/admin","Dashboard"],["/admin/vendors","Vendors"],["/admin/outlets","Outlets"],["/admin/customers","Customers"],["/admin/offers","Offers"],["/admin/complaints","Complaints"],["/admin/payroll","Payroll"],["/admin/settings","Settings"],["/admin/admins","Admins"],["/admin/notices","Notices"],["/admin/audit","Audit"]]}>
      <style>{css}</style>
      {children}
    </Shell>
  );
}