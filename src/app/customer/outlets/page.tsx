"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/shared/api/client";

export default function CustomerOutletsPage() {
  const [lat, setLat] = useState("28.6315");
  const [lng, setLng] = useState("77.2167");
  const [cuisine, setCuisine] = useState("");
  const [minRating, setMinRating] = useState("");
  const [maxDist, setMaxDist] = useState("");
  const [openNow, setOpenNow] = useState(false);
  const [hasOffers, setHasOffers] = useState(false);
  const [outlets, setOutlets] = useState<any[]>([]);
  const [error, setError] = useState("");

  async function load(la = lat, ln = lng) {
    setError("");
    const params: any = { lat: la, lng: ln };
    if (cuisine.trim()) params.cuisine = cuisine.trim();
    if (minRating) params.minRating = minRating;
    if (maxDist) params.maxDistanceKm = maxDist;
    if (openNow) params.openNow = "true";
    if (hasOffers) params.hasOffers = "true";
    try {
      const res = await api.get("/customer/outlets", { params });
      const data = Array.isArray(res.data) ? res.data : res.data.items ?? [];
      setOutlets(data);
      if (data.length === 0) setError("No outlets match this location and filters.");
    } catch (e: any) { setError(JSON.stringify(e?.response?.data ?? e.message)); }
  }

  function detect() {
    if (!navigator.geolocation) { setError("Location is not supported in this browser"); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { const a = p.coords.latitude.toFixed(5), b = p.coords.longitude.toFixed(5); setLat(a); setLng(b); load(a, b); },
      () => setError("Could not detect location. Enter lat/lng manually.")
    );
  }

  return (
    <main>
      <h1>Outlets near you</h1>
      <div className="card">
        <b>Delivery location</b><br />
        Lat <input value={lat} onChange={(e) => setLat(e.target.value)} />
        Lng <input value={lng} onChange={(e) => setLng(e.target.value)} />
        <button className="btn ghost" style={{ border: "1px solid #e23744" }} onClick={detect}>Use my location</button>
        <hr style={{ border: 0, borderTop: "1px solid #eee", margin: "12px 0" }} />
        <b>Filters</b><br />
        <input placeholder="Cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)} />
        <select value={minRating} onChange={(e) => setMinRating(e.target.value)}>
          <option value="">Any rating</option><option value="3">3+ stars</option><option value="4">4+ stars</option>
        </select>
        <select value={maxDist} onChange={(e) => setMaxDist(e.target.value)}>
          <option value="">Any distance</option><option value="2">Within 2 km</option><option value="5">Within 5 km</option><option value="10">Within 10 km</option>
        </select>
        <label style={{ margin: "0 10px" }}><input type="checkbox" style={{ width: "auto" }} checked={openNow} onChange={(e) => setOpenNow(e.target.checked)} /> Open now</label>
        <label style={{ margin: "0 10px" }}><input type="checkbox" style={{ width: "auto" }} checked={hasOffers} onChange={(e) => setHasOffers(e.target.checked)} /> Has offers</label>
        <button className="btn" onClick={() => load()}>Search</button>
      </div>
      {error && <div className="msg err">{error}</div>}
      <div className="grid">
        {outlets.map((o) => (
          <Link key={o.id} href={`/customer/outlets/${o.id}`} className="card">
            {o.photos?.[0] && <img src={o.photos[0]} alt="" style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: 10, marginBottom: 8 }} />}
            <h3 style={{ margin: 0 }}>{o.name}</h3>
            <p className="muted">{o.cuisine} - {o.address}</p>
            <p className="muted">
              {o.distanceKm != null && `${Number(o.distanceKm).toFixed(1)} km`}
              {o.avgRating ? ` | Rating ${Number(o.avgRating).toFixed(1)}` : ""}
              {o.openNow === false ? " | Closed now" : ""}
              {o.hasOffer ? " | Offer available" : ""}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}