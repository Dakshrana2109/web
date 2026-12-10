"use client";

import { useState } from "react";
import { api } from "@/shared/api/client";

const css = `
*{box-sizing:border-box}
body{margin:0;font-family:Inter,system-ui,Segoe UI,Arial,sans-serif}
.lg{min-height:100vh;display:flex}
.lg .left{flex:1;background:linear-gradient(135deg,#e23744,#ff8a5c);color:#fff;display:flex;flex-direction:column;justify-content:center;padding:60px}
.lg .left h1{font-size:44px;margin:0 0 12px}
.lg .left p{font-size:18px;opacity:.92;max-width:420px}
.lg .right{flex:1;display:flex;align-items:center;justify-content:center;background:#ffffff;padding:24px}
.lg .box{width:100%;max-width:380px;background:#fff;border-radius:18px;padding:32px;box-shadow:0 16px 45px rgba(120,45,45,.13);border:1px solid rgba(226,55,68,.08)}
.lg h2{margin:0 0 4px;font-size:26px;color:#1f2330}
.lg .sub{color:#7b8090;margin:0 0 20px;font-size:14px}
.lg label{display:block;font-size:13px;font-weight:600;color:#444;margin:12px 0 4px}
.lg input{width:100%;padding:12px;border:1px solid #d5d8e0;border-radius:10px;font-size:15px;outline:none}
.lg input:focus{border-color:#e23744;box-shadow:0 0 0 3px rgba(226,55,68,.15)}
.lg .pw{position:relative}
.lg .pw button{position:absolute;right:8px;top:6px;background:none;border:0;color:#e23744;font-weight:600;cursor:pointer;padding:6px}
.lg .go{width:100%;margin-top:18px;padding:13px;background:#e23744;color:#fff;border:0;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer}
.lg .go:hover{background:#c92d3a}
.lg .err{margin-top:12px;padding:10px;border-radius:10px;background:#fdecea;color:#b3261e;font-size:14px}
.lg .demo{margin-top:20px;border-top:1px solid #eee;padding-top:14px;font-size:12px;color:#7b8090}
.lg .demo div{display:flex;gap:8px;margin-top:8px}
.lg .demo button{flex:1;padding:8px;border:1px solid #e23744;background:#fff;color:#e23744;border-radius:8px;font-weight:600;cursor:pointer}
.lg .demo button:hover{background:#ffe9eb}
@media(max-width:760px){.lg .left{display:none}}
`;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);

  async function login() {
    try {
      const res = await api.post("/auth/login", { email, password });

      sessionStorage.setItem("accessToken", res.data.accessToken);
      sessionStorage.setItem("refreshToken", res.data.refreshToken);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));

      const role = res.data.user.role;

      if (role === "ADMIN") {
        window.location.href = "/admin";
        return;
      }
      if (role === "VENDOR") {
        window.location.href = "/vendor";
        return;
      }
      window.location.href = "/customer";
    } catch (error) {
      console.error(error);
      setMessage("Login failed. Check your email and password.");
    }
  }

  function fill(e: string, p: string) {
    setEmail(e);
    setPassword(p);
    setMessage("");
  }

  return (
    <div className="lg">
      <style>{css}</style>
      <div className="left">
        <h1>🍽 Restaurant Platform</h1>
        <p>Order from nearby outlets, track your delivery live, and manage your restaurant in one place.</p>
      </div>
      <div className="right">
        <div className="box">
          <h2>Welcome back</h2>
          <p className="sub">Sign in to continue</p>

          <label>Email</label>
          <input
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <div className="pw">
            <input
              type={show ? "text" : "password"}
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
            />
            <button type="button" onClick={() => setShow(!show)}>
              {show ? "Hide" : "Show"}
            </button>
          </div>

          <button className="go" onClick={login}>Login</button>
          <div style={{ marginTop: 10, textAlign: "center", fontSize: 14 }}><a href="/forgot" style={{ color: "#e23744" }}>Forgot password?</a></div>
          <div style={{ marginTop: 14, textAlign: "center", fontSize: 14 }}>New here? <a href="/register" style={{ color: "#e23744", fontWeight: 700, textDecoration: "none" }}>Create account</a></div>
          {message && <div className="err">{message}</div>}

          <div className="demo">
            Demo accounts (click to fill)
            <div>
              <button type="button" onClick={() => fill("demo.customer@test.com", "Customer@123")}>Customer</button>
              <button type="button" onClick={() => fill("vendor1@test.com", "Vendor@123")}>Vendor</button>
              <button type="button" onClick={() => fill("admin@restaurant.com", "Admin@123")}>Admin</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}