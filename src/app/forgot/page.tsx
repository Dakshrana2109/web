"use client";
import { useState } from "react";
import { api } from "@/shared/api/client";

const box: React.CSSProperties = { maxWidth: 400, margin: "80px auto", background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 10px 40px rgba(20,25,50,.12)", fontFamily: "system-ui" };
const inp: React.CSSProperties = { width: "100%", padding: 11, border: "1px solid #d5d8e0", borderRadius: 10, margin: "6px 0", fontSize: 15, boxSizing: "border-box" };
const btn: React.CSSProperties = { width: "100%", padding: 12, background: "#e23744", color: "#fff", border: 0, borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: "pointer", marginTop: 8 };

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [link, setLink] = useState("");
  const [msg, setMsg] = useState("");
  async function go() {
    try {
      const r = (await api.post("/auth/forgot", { email: email.trim() })).data;
      setMsg(r.message);
      setLink(r.resetToken ? "/reset?token=" + r.resetToken : "");
    } catch (e: any) { setMsg(e?.response?.data?.message ?? e.message); }
  }
  return (
    <div style={{ background: "#f4f5f8", minHeight: "100vh" }}>
      <div style={box}>
        <h2 style={{ margin: 0 }}>Forgot password</h2>
        <p style={{ color: "#7b8090" }}>Enter your account email.</p>
        <input style={inp} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button style={btn} onClick={go}>Create reset link</button>
        {msg && <p style={{ color: "#146c2e" }}>{msg}</p>}
        {link && <p>Demo mode (no email server): <a href={link} style={{ color: "#e23744", fontWeight: 700 }}>Open reset page</a></p>}
        <p><a href="/login" style={{ color: "#e23744" }}>Back to login</a></p>
      </div>
    </div>
  );
}