"use client";
const BADGE: Record<string, string> = {
  OPEN:"#fff3cd",PENDING:"#fff3cd",IN_PROGRESS:"#cfe2ff",ESCALATED:"#ffe5d0",
  RESOLVED:"#a3e4b8",PAID:"#a3e4b8",PROCESSED:"#cfe2ff",CLOSED:"#e5e7ee",
};
export function fmtMoney(k: string, v: any) {
  const isMoney = /gross|commission|net|amount|total|price|earn|payout|fee|revenue|sales/i.test(k) && !/rate|id$|count/i.test(k);
  if (isMoney && v !== null && v !== "" && !isNaN(Number(v))) return "\u20B9" + Number(v).toLocaleString("en-IN");
  return String(v ?? "-");
}
function cell(k: string, v: any) {
  if (v === null || v === undefined) return "-";
  if (/status/i.test(k)) return <span className="badge" style={{ background: BADGE[String(v)] ?? "#e5e7ee" }}>{String(v).replace(/_/g," ")}</span>;
  if (Array.isArray(v)) return <span className="muted">{v.length} items</span>;
  if (typeof v === "object") return <span className="muted">{JSON.stringify(v)}</span>;
  if (typeof v === "string" && /^\d{4}-\d\d-\d\dT/.test(v)) return new Date(v).toLocaleString();
  return fmtMoney(k, v);
}
export function DataTable({ rows, actions }: { rows: any[]; actions?: (r: any) => React.ReactNode }) {
  if (!rows || rows.length === 0) return <p className="muted">No records.</p>;
  const keys = Object.keys(rows[0]);
  return (
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead><tr>{keys.map((k) => <th key={k}>{k.replace(/([A-Z])/g," $1")}</th>)}{actions && <th>Actions</th>}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i}>
              {keys.map((k) => <td key={k}>{cell(k, r[k])}</td>)}
              {actions && <td>{actions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}