"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const box: React.CSSProperties = { maxWidth: 400, margin: "80px auto", background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 10px 40px rgba(20,25,50,.12)", fontFamily: "system-ui" };
const inp: React.CSSProperties = { width: "100%", padding: 11, border: "1px solid #d5d8e0", borderRadius: 10, margin: "6px 0", fontSize: 15, boxSizing: "border-box" };
const btn: React.CSSProperties = { width: "100%", padding: 12, background: "#e23744", color: "#fff", border: 0, borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: "pointer", marginTop: 8 };

export default function ResetPage() {
  const [token, setToken] = useState("");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [good, setGood] = useState(false);
  useEffect(() => { setToken(new URLSearchParams(window.location.search).get("token") ?? ""); }, []);
  async function go() {
    if (pw.length < 8) { setGood(false); setMsg("Password must be at least 8 characters"); return; }
    try {
      const r = (await api.post("/auth/reset", { token, password: pw })).data;
      setGood(true); setMsg(r.message);
      setTimeout(() => { window.location.href = "/login"; }, 1800);
    } catch (e: any) { setGood(false); setMsg(e?.response?.data?.message ?? e.message); }
  }
  return (
    <div style={{ background: "#f4f5f8", minHeight: "100vh" }}>
      <div style={box}>
        <h2 style={{ margin: 0 }}>Set a new password</h2>
        <input style={inp} type="password" placeholder="New password (min 8 characters)" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button style={btn} onClick={go}>Update password</button>
        {msg && <p style={{ color: good ? "#146c2e" : "#b3261e" }}>{msg}</p>}
      </div>
    </div>
  );
}