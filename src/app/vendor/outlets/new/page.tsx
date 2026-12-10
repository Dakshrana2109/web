"use client";
import { useState } from "react";
import { api } from "@/shared/api/client";

export default function NewOutletPage() {
  const [f, setF] = useState<any>({ name: "", address: "", cuisine: "", lat: "28.6315", lng: "77.2167", deliveryRadiusKm: "5", openTime: "09:00", closeTime: "22:00", photos: "" });
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);
  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  async function submit() {
    if (!f.name.trim() || !f.address.trim() || !f.cuisine.trim()) { setBad(true); setMsg("Enter name, address and cuisine"); return; }
    const body: any = { name: f.name.trim(), address: f.address.trim(), cuisine: f.cuisine.trim(), lat: Number(f.lat), lng: Number(f.lng), deliveryRadiusKm: Number(f.deliveryRadiusKm), openTime: f.openTime, closeTime: f.closeTime };
    const ph = f.photos.split(",").map((s: string) => s.trim()).filter(Boolean);
    if (ph.length) body.photos = ph;
    try {
      await api.post("/vendor/outlets", body);
      setBad(false); setMsg("Outlet submitted. It stays inactive until admin approves it.");
      setTimeout(() => { window.location.href = "/vendor/outlets"; }, 1800);
    } catch (e: any) { const m = e?.response?.data?.message; setBad(true); setMsg(Array.isArray(m) ? m.join(", ") : m ?? e.message); }
  }

  const fld = (k: string, label: string, full = false) => (
    <div style={{ gridColumn: full ? "1/-1" : undefined }}>
      <label className="muted" style={{ display: "block" }}>{label}</label>
      <input style={{ width: "100%" }} value={f[k]} onChange={(e) => set(k, e.target.value)} />
    </div>
  );

  return (
    <main style={{ maxWidth: 720 }}>
      <h1>Add outlet</h1>
      <p className="muted">New outlets need admin approval before customers can see them.</p>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
        {fld("name", "Outlet name", true)}
        {fld("address", "Address", true)}
        {fld("cuisine", "Cuisine")}
        {fld("deliveryRadiusKm", "Delivery radius (km)")}
        {fld("lat", "Latitude")}
        {fld("lng", "Longitude")}
        {fld("openTime", "Opens (HH:MM)")}
        {fld("closeTime", "Closes (HH:MM)")}
        {fld("photos", "Photo URLs (comma separated, optional)", true)}
        <div style={{ gridColumn: "1/-1" }}><button className="btn" onClick={submit}>Submit outlet</button></div>
      </div>
    </main>
  );
}