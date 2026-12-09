"use client";
import { useState } from "react";
import { api } from "@/shared/api/client";

const css = `
*{box-sizing:border-box}
body{margin:0;font-family:Inter,system-ui,Segoe UI,Arial,sans-serif}
.rg{min-height:100vh;display:flex}
.rg .left{flex:1;background:linear-gradient(135deg,#e23744,#ff8a5c);color:#fff;display:flex;flex-direction:column;justify-content:center;padding:60px}
.rg .left h1{font-size:42px;margin:0 0 12px}
.rg .left p{font-size:18px;opacity:.92;max-width:420px}
.rg .right{flex:1;display:flex;align-items:center;justify-content:center;background:#f4f5f8;padding:24px}
.rg .box{width:100%;max-width:400px;background:#fff;border-radius:18px;padding:30px;box-shadow:0 10px 40px rgba(20,25,50,.12)}
.rg h2{margin:0 0 4px;font-size:26px}
.rg .sub{color:#7b8090;margin:0 0 14px;font-size:14px}
.rg label{display:block;font-size:13px;font-weight:600;color:#444;margin:10px 0 4px}
.rg input{width:100%;padding:11px;border:1px solid #d5d8e0;border-radius:10px;font-size:15px;outline:none}
.rg input:focus{border-color:#e23744;box-shadow:0 0 0 3px rgba(226,55,68,.15)}
.rg .tabs{display:flex;gap:8px;margin-bottom:6px}
.rg .tabs button{flex:1;padding:10px;border:1px solid #e23744;background:#fff;color:#e23744;border-radius:10px;font-weight:700;cursor:pointer}
.rg .tabs button.on{background:#e23744;color:#fff}
.rg .go{width:100%;margin-top:16px;padding:13px;background:#e23744;color:#fff;border:0;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer}
.rg .go:hover{background:#c92d3a}
.rg .err{margin-top:12px;padding:10px;border-radius:10px;background:#fdecea;color:#b3261e;font-size:14px}
.rg .ok{margin-top:12px;padding:10px;border-radius:10px;background:#e7f6ec;color:#146c2e;font-size:14px}
.rg .alt{margin-top:14px;text-align:center;font-size:14px}
.rg .alt a{color:#e23744;font-weight:700;text-decoration:none}
@media(max-width:760px){.rg .left{display:none}}
`;

export default function RegisterPage() {
  const [role, setRole] = useState<"CUSTOMER" | "VENDOR">("CUSTOMER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [business, setBusiness] = useState("");
  const [msg, setMsg] = useState("");
  const [good, setGood] = useState(false);

  async function submit() {
    setGood(false);
    if (!name.trim() || !email.trim() || password.length < 8) { setMsg("Enter name, email and a password of at least 8 characters"); return; }
    if (role === "VENDOR" && !business.trim()) { setMsg("Enter your business name"); return; }
    const body: any = { name: name.trim(), email: email.trim(), password, role };
    if (phone.trim()) body.phone = phone.trim();
    if (role === "VENDOR") body.businessName = business.trim();
    try {
      await api.post("/auth/register", body);
      setGood(true);
      setMsg(role === "VENDOR" ? "Registered. Your account needs admin approval. Redirecting to login..." : "Account created. Redirecting to login...");
      setTimeout(() => { window.location.href = "/login"; }, 1800);
    } catch (e: any) {
      const m = e?.response?.data?.message;
      setMsg(Array.isArray(m) ? m.join(", ") : m ?? "Registration failed");
    }
  }

  return (
    <div className="rg">
      <style>{css}</style>
      <div className="left">
        <h1>Join Restaurant Platform</h1>
        <p>Order food from nearby outlets, or list your restaurant and start receiving orders.</p>
      </div>
      <div className="right">
        <div className="box">
          <h2>Create account</h2>
          <p className="sub">Choose how you want to use the platform</p>
          <div className="tabs">
            <button type="button" className={role === "CUSTOMER" ? "on" : ""} onClick={() => setRole("CUSTOMER")}>Customer</button>
            <button type="button" className={role === "VENDOR" ? "on" : ""} onClick={() => setRole("VENDOR")}>Vendor</button>
          </div>
          <label>Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
          <label>Phone (optional)</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          {role === "VENDOR" && (<><label>Business name</label><input value={business} onChange={(e) => setBusiness(e.target.value)} /></>)}
          <label>Password (min 8 characters)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
          <button className="go" onClick={submit}>Create account</button>
          {msg && <div className={good ? "ok" : "err"}>{msg}</div>}
          <div className="alt">Already have an account? <a href="/login">Login</a></div>
        </div>
      </div>
    </div>
  );
}