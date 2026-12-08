"use client";

import { useState } from "react";
import { api } from "@/shared/api/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function login() {
    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("accessToken", res.data.accessToken);

      localStorage.setItem("user", JSON.stringify(res.data.user));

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
    } catch (error) { console.error(error);
      setMessage("Login failed");
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: 320,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <h1>Login</h1>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={login}>
          Login
        </button>

        <div>{message}</div>
      </div>
    </main>
  );
}
