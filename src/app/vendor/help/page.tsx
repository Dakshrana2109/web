"use client";
import { useMemo, useState } from "react";
import Link from "next/link";

const FAQ: [string, string, string][] = [
  ["Orders", "How do I accept and update an order?", "Open Orders. Click Mark accepted, then preparing, ready, out for delivery and delivered. The customer sees each step live."],
  ["Orders", "Can I reject an order?", "Yes. On a new (placed) order, click Reject. The customer is notified on their tracking page."],
  ["Menu", "How do I add or hide a dish?", "Open Menu. Add a category first, then add dishes. Use the switch on a dish card to hide it from customers."],
  ["Menu", "Why is my dish not visible to customers?", "The dish must be switched to Available, and your outlet must be approved, open and active."],
  ["Payments", "How is my commission calculated?", "The platform keeps a percentage of your gross sales. Open Earnings to see gross, commission and net."],
  ["Payments", "When do I get paid?", "Admin generates payroll batches. Once a batch is marked paid, it appears in your Payout history."],
  ["Reviews", "How do I reply to a review?", "Open Reviews and click Reply under the customer's rating."],
  ["Account", "Why can't customers see my outlet?", "Your vendor account and outlet must both be approved by admin."],
];
const TABS = ["All", "Orders", "Menu", "Payments", "Reviews", "Account"];
const LINKS = [
  ["/vendor/orders", "Manage orders", "Update status live"],
  ["/vendor/menu", "Edit menu", "Dishes and categories"],
  ["/vendor/earnings", "View earnings", "Sales and payouts"],
  ["/vendor/reviews", "Read reviews", "Reply to customers"],
];

const css = `
.hp-hero{background:linear-gradient(135deg,#e23744,#ff8a5c);color:#fff;border-radius:18px;padding:34px;margin-bottom:20px}
.hp-hero h1{margin:0 0 6px;font-size:34px}.hp-hero p{margin:0 0 16px;opacity:.92}
.hp-hero input{width:100%;max-width:520px;padding:14px 16px;border:0;border-radius:12px;font-size:16px;margin:0}
.hp-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:8px}
.hp-links a{background:#fff;border-radius:14px;padding:16px;text-decoration:none;color:inherit;box-shadow:0 2px 10px rgba(20,25,50,.07);border-left:4px solid #e23744;transition:.18s}
.hp-links a:hover{transform:translateY(-3px);box-shadow:0 8px 22px rgba(20,25,50,.14)}
.hp-links b{display:block}
.hp-main{display:grid;grid-template-columns:2fr 1fr;gap:20px;align-items:start}
.hp-tabs{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px}
.hp-tab{white-space:nowrap;padding:8px 16px;border-radius:999px;border:1px solid #e0e3ea;background:#fff;cursor:pointer;font-weight:600;font-size:14px;color:#444}
.hp-tab.on{background:#e23744;color:#fff;border-color:#e23744}
.hp-q{background:#fff;border-radius:14px;padding:16px;margin:10px 0;box-shadow:0 2px 10px rgba(20,25,50,.07);cursor:pointer}
.hp-q .t{display:flex;justify-content:space-between;gap:12px;font-weight:700}
.hp-q .t i{font-style:normal;color:#e23744;font-size:20px;line-height:1}
.hp-q .a{margin:10px 0 0;color:#5b6070;line-height:1.6}
.hp-tag{font-size:11px;font-weight:700;color:#e23744;text-transform:uppercase;letter-spacing:.5px}
.hp-side .card{margin-top:0}
.hp-side textarea{width:100%;min-height:90px;padding:10px;border:1px solid #d5d8e0;border-radius:10px;font-family:inherit;font-size:14px;margin:6px 0;outline:none}
.hp-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#2eb872;margin-right:6px}
@media(max-width:900px){.hp-main{grid-template-columns:1fr}.hp-hero{padding:22px}.hp-hero h1{font-size:24px}}
`;

export default function VendorHelpPage() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("All");
  const [open, setOpen] = useState<number | null>(0);
  const [subj, setSubj] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState("");

  const list = useMemo(
    () => FAQ.filter(([c, a, b]) => (tab === "All" || c === tab) && (a + b).toLowerCase().includes(q.toLowerCase())),
    [q, tab]
  );

  function send() {
    if (!subj.trim() || !body.trim()) { setSent("Please fill in both fields."); return; }
    setSent("Message sent. Support will reply within 24 hours.");
    setSubj(""); setBody("");
  }

  return (
    <main>
      <style>{css}</style>
      <div className="hp-hero">
        <h1>How can we help?</h1>
        <p>Search answers or jump straight to what you need.</p>
        <input placeholder="Search help articles..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="hp-links">
        {LINKS.map(([h, t, d]) => (
          <Link key={h} href={h}><b>{t}</b><span className="muted">{d}</span></Link>
        ))}
      </div>

      <div className="hp-main">
        <div>
          <h2>Frequently asked questions</h2>
          <div className="hp-tabs">
            {TABS.map((t) => (
              <button key={t} className={"hp-tab" + (tab === t ? " on" : "")} onClick={() => { setTab(t); setOpen(null); }}>{t}</button>
            ))}
          </div>
          {list.length === 0 && <p className="muted">No articles match your search.</p>}
          {list.map(([c, a, b], i) => (
            <div key={a} className="hp-q" onClick={() => setOpen(open === i ? null : i)}>
              <div className="hp-tag">{c}</div>
              <div className="t"><span>{a}</span><i>{open === i ? "\u2212" : "+"}</i></div>
              {open === i && <p className="a">{b}</p>}
            </div>
          ))}
        </div>

        <div className="hp-side">
          <div className="card">
            <b><span className="hp-dot" />Support is online</b>
            <p className="muted">Mon to Sat, 10am to 8pm</p>
            <p style={{ margin: "4px 0" }}>support@restaurant.com</p>
            <p style={{ margin: "4px 0" }}>+91 90000 00000</p>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <b>Contact support</b>
            <input style={{ width: "100%" }} placeholder="Subject" value={subj} onChange={(e) => setSubj(e.target.value)} />
            <textarea placeholder="Describe your issue" value={body} onChange={(e) => setBody(e.target.value)} />
            <button className="btn" onClick={send}>Send message</button>
            {sent && <div className="msg" style={{ marginTop: 10 }}>{sent}</div>}
          </div>
        </div>
      </div>
    </main>
  );
}