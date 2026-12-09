"use client";
import { useEffect } from "react";

const css = `
body.dark{background:#14161c;color:#e6e8ee}
.dark .card,.dark .mu-dish,.dark .ot-card,.dark .hp-q,.dark .mn-dish,.dark table,.dark .mn-stat{background:#1e212a !important;color:#e6e8ee}
.dark input,.dark select,.dark textarea{background:#262a35;color:#e6e8ee;border-color:#3a3f4d}
.dark .muted{color:#9aa0b0}.dark td,.dark th{color:#e6e8ee}.dark .mu-pill,.dark .mn-pill{background:#1e212a;color:#e6e8ee;border-color:#3a3f4d}
.dark .mu-bar{background:#1e212a;color:#e6e8ee}
body.ocean .nav,body.ocean .hero,body.ocean .mu-head,body.ocean .mu-img{background:linear-gradient(90deg,#0077b6,#00b4d8)}
body.ocean .btn,body.ocean .mu-pill.on{background:#0077b6;border-color:#0077b6}
body.sunset .nav,body.sunset .hero,body.sunset .mu-head,body.sunset .mu-img{background:linear-gradient(90deg,#f12711,#f5af19)}
body.sunset .btn,body.sunset .mu-pill.on{background:#f12711;border-color:#f12711}
`;

export function applyTheme(t: string) {
  const b = document.body;
  b.classList.remove("dark", "ocean", "sunset");
  let x = t;
  if (t === "system") x = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  if (x === "dark") b.classList.add("dark");
  
  
  try { localStorage.setItem("theme", t); } catch {}
}

export default function ThemeLoader() {
  useEffect(() => { try { applyTheme(localStorage.getItem("theme") || "light"); } catch {} }, []);
  return <style>{css}</style>;
}