"use client";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

const NUM = [["commissionRate","Commission rate (%)"],["deliveryFee","Delivery fee (Rs)"],["riderSpeedKmh","Rider speed (km/h)"]];
const TIME = [["operatingOpen","Operating open (HH:MM)"],["operatingClose","Operating close (HH:MM)"]];
const BOOL = [["chatbotEnabled","Chatbot"],["reviewsEnabled","Reviews"],["offersEnabled","Offers"],["riderMapEnabled","Rider map"]];

export default function SettingsPage() {
  const [s, setS] = useState<any>({});
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  useEffect(() => {
    api.get("/admin/settings").then((r) => setS(r.data?.settings ?? r.data ?? {}))
      .catch((e) => { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); });
  }, []);

  async function save() {
    const body: any = {};
    NUM.forEach(([k]) => { if (s[k] !== undefined && s[k] !== "" && s[k] !== null) body[k] = Number(s[k]); });
    TIME.forEach(([k]) => { if (s[k]) body[k] = s[k]; });
    BOOL.forEach(([k]) => { if (s[k] !== undefined && s[k] !== null) body[k] = !!s[k]; });
    try { await api.patch("/admin/settings", body); setBad(false); setMsg("Settings saved"); }
    catch (e: any) { setBad(true); setMsg(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  return (
    <main>
      <h1>Platform Settings</h1>
      {msg && <div className={bad ? "msg err" : "msg"}>{msg}</div>}
      <div className="card">
        {[...NUM, ...TIME].map(([k, label]) => (
          <div key={k} className="row" style={{ margin: "6px 0" }}>
            <span>{label}</span>
            <input value={s[k] ?? ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} />
          </div>
        ))}
        {BOOL.map(([k, label]) => (
          <div key={k} className="row" style={{ margin: "10px 0" }}>
            <span>{label} enabled</span>
            <input type="checkbox" checked={!!s[k]} onChange={(e) => setS({ ...s, [k]: e.target.checked })} />
          </div>
        ))}
        <button className="btn" onClick={save}>Save settings</button>
      </div>
    </main>
  );
}