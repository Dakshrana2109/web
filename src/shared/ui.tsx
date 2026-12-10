"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeLoader, { applyTheme } from "@/shared/theme";
import RoleGuard from "@/shared/guard";

const css = `
*{box-sizing:border-box}
body{margin:0;background:#f4f5f8;font-family:Inter,system-ui,Segoe UI,Arial,sans-serif;color:#1f2330}
h1{font-size:30px;margin:8px 0 16px}
.nav{position:sticky;top:0;z-index:10;display:flex;gap:6px;align-items:center;background:linear-gradient(90deg,#e23744,#ff6a4d);padding:12px 28px;box-shadow:0 2px 12px rgba(226,55,68,.35)}
.nav .brand{font-size:20px;font-weight:800;color:#fff;margin-right:auto;letter-spacing:.3px}
.nav a{color:#fff;text-decoration:none;font-weight:600;padding:8px 14px;border-radius:999px;opacity:.9}
.nav a:hover{background:rgba(255,255,255,.2)}
.nav a.on{background:#fff;color:#e23744;opacity:1}
.wrap{width:100%;max-width:1500px;margin:28px auto;padding:0 3vw}
.hero{background:linear-gradient(135deg,#e23744,#ff8a5c);color:#fff;border-radius:18px;padding:34px;margin-bottom:22px}
.hero h1{margin:0 0 6px;font-size:34px}.hero p{margin:0;opacity:.92}
.card{background:#fff;border-radius:14px;padding:18px;margin:12px 0;box-shadow:0 2px 10px rgba(20,25,50,.07);transition:.18s}
a.card{display:block;text-decoration:none;color:inherit}
a.card:hover,.grid .card:hover{transform:translateY(-3px);box-shadow:0 8px 22px rgba(20,25,50,.14)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.grid .card{margin:0}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;background:#e23744;color:#fff;border:0;border-radius:10px;padding:10px 18px;cursor:pointer;font-weight:700;font-size:14px;text-decoration:none;transition:.15s}
.btn:hover{background:#c92d3a;transform:translateY(-1px)}
.btn.sm{padding:4px 11px;border-radius:8px}
.btn.ghost{background:#fff;color:#e23744}
.btn.ghost:hover{background:#ffe9eb}
input{padding:10px 12px;border:1px solid #d5d8e0;border-radius:10px;margin:3px;font-size:14px;outline:none}
input:focus{border-color:#e23744;box-shadow:0 0 0 3px rgba(226,55,68,.15)}
.muted{color:#7b8090;font-size:14px;margin:4px 0}
.msg{padding:12px 14px;border-radius:10px;background:#e7f6ec;color:#146c2e;margin:10px 0;font-weight:500}
.err{background:#fdecea;color:#b3261e}
.badge{padding:5px 12px;border-radius:999px;font-size:12px;font-weight:700;background:#e5e7ee}
.PLACED{background:#fff3cd}.ACCEPTED{background:#cfe2ff}.PREPARING{background:#e2d9f3}.READY{background:#d1e7dd}.OUT_FOR_DELIVERY{background:#ffe5d0}.DELIVERED{background:#a3e4b8}.REJECTED,.CANCELLED{background:#f8d7da}
.track{display:flex;width:100%;margin-top:16px}
.step{flex:1;text-align:center;position:relative;font-size:11px;color:#9aa0b0;text-transform:capitalize}
.step::before{content:"";position:absolute;top:7px;left:-50%;width:100%;height:3px;background:#e0e3ea}
.step:first-child::before{display:none}
.step i{display:block;width:17px;height:17px;border-radius:50%;background:#e0e3ea;margin:0 auto 6px;position:relative;z-index:1}
.step.on{color:#1f2330}.step.on::before,.step.on i{background:#e23744}
.step.cur i{box-shadow:0 0 0 5px rgba(226,55,68,.25)}
.step.cur{font-weight:700}
@media(min-width:1200px){.grid{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}.hero{padding:44px}.hero h1{font-size:40px}}
@media(max-width:900px){.nav{padding:10px 14px;flex-wrap:wrap;gap:4px}.nav .brand{width:100%;margin:0 0 4px;font-size:18px}.nav a{padding:6px 11px;font-size:14px}}
@media(max-width:760px){
h1{font-size:24px}
.wrap{margin:16px auto;padding:0 12px}
.hero{padding:22px;border-radius:14px}.hero h1{font-size:24px}
.card{padding:14px}
.row{flex-direction:column;align-items:stretch}
.row .btn{text-align:center}
input{width:100%;margin:4px 0}
.wrap table{display:block;overflow-x:auto;white-space:nowrap}
.step{font-size:9px}
.grid{grid-template-columns:1fr}
}
`;

export function Tracker({ status }: { status: string }) {
  const S = ["PLACED", "ACCEPTED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED"];
  const i = S.indexOf(status);
  if (i < 0) return <span className={`badge ${status}`}>{status}</span>;
  return (
    <div className="track">
      {S.map((s, n) => (
        <div key={s} className={"step" + (n <= i ? " on" : "") + (n === i ? " cur" : "")}>
          <i />
          <span>{s.replace(/_/g, " ").toLowerCase()}</span>
        </div>
      ))}
    </div>
  );
}

export function Shell({ links, children }: { links: string[][]; children: React.ReactNode }) {
  const path = usePathname();
  const [th, setTh] = useState("light");
  useEffect(() => { try { setTh(localStorage.getItem("theme") || "light"); } catch {} }, []);
  function logout() {
    try { localStorage.clear(); sessionStorage.clear(); } catch {}
    window.location.href = "/login";
  }
  return (
    <>
      <style>{css}</style>
      <ThemeLoader />
      <nav className="nav">
        <span className="brand">Restaurant Platform</span>
        {links.map(([h, t]) => (
          <Link key={h} href={h} className={path === h ? "on" : ""}>{t}</Link>
        ))}
        <select value={th} onChange={(e) => { setTh(e.target.value); applyTheme(e.target.value); }} style={{ padding: "4px 8px", borderRadius: 8, border: 0 }}>
          <option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option>
        </select>
        <button className="btn ghost sm" onClick={logout}>Logout</button>
      </nav>
      <RoleGuard><div className="wrap">{children}</div></RoleGuard>
    </>
  );
}