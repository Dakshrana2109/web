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
  const [loading, setLoading] = useState(false);

  async function load(la = lat, ln = lng) {
    setError("");
    setLoading(true);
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
      if (data.length === 0) setError("No outlets match your location and filters. Try changing your filters.");
    } catch (e: any) {
      setError(JSON.stringify(e?.response?.data ?? e.message));
    } finally {
      setLoading(false);
    }
  }

  function detect() {
    if (!navigator.geolocation) {
      setError("Location is not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const a = p.coords.latitude.toFixed(5);
        const b = p.coords.longitude.toFixed(5);
        setLat(a);
        setLng(b);
        load(a, b);
      },
      () => setError("Could not detect location. You can enter latitude and longitude manually.")
    );
  }

  function resetFilters() {
    setCuisine("");
    setMinRating("");
    setMaxDist("");
    setOpenNow(false);
    setHasOffers(false);
  }

  return (
    <main className="outlets-page">
      <section className="outlets-heading">
        <div>
          <span className="eyebrow">DISCOVER FOOD AROUND YOU</span>
          <h1>Find outlets near you</h1>
          <p>Explore restaurants, discover great food and order your favourites.</p>
        </div>
        <div className="heading-icon">🍽️</div>
      </section>

      <section className="location-panel">
        <div className="section-title">
          <div className="section-icon">📍</div>
          <div>
            <h2>Delivery location</h2>
            <p>Choose where you want your order delivered.</p>
          </div>
        </div>

        <div className="location-fields">
          <label>
            <span>Latitude</span>
            <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="Enter latitude" />
          </label>
          <label>
            <span>Longitude</span>
            <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="Enter longitude" />
          </label>
          <button type="button" className="location-btn" onClick={detect}>
            <span>◎</span> Use my location
          </button>
        </div>
      </section>

      <section className="filter-panel">
        <div className="filter-heading">
          <div className="section-title">
            <div className="section-icon">⌕</div>
            <div>
              <h2>Find your food</h2>
              <p>Choose your preferences to discover outlets.</p>
            </div>
          </div>
          <button type="button" className="reset-btn" onClick={resetFilters}>Reset filters</button>
        </div>

        <label className="cuisine-search">
          <span>⌕</span>
          <input
            placeholder="Search by cuisine or food type..."
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
          />
        </label>

        <div className="filters-grid">
          <label className="filter-field">
            <span>⭐ Minimum rating</span>
            <select value={minRating} onChange={(e) => setMinRating(e.target.value)}>
              <option value="">Any rating</option>
              <option value="3">3+ stars</option>
              <option value="4">4+ stars</option>
            </select>
          </label>

          <label className="filter-field">
            <span>📍 Maximum distance</span>
            <select value={maxDist} onChange={(e) => setMaxDist(e.target.value)}>
              <option value="">Any distance</option>
              <option value="2">Within 2 km</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
            </select>
          </label>
        </div>

        <div className="quick-filters">
          <label className={openNow ? "quick-filter active" : "quick-filter"}>
            <input type="checkbox" checked={openNow} onChange={(e) => setOpenNow(e.target.checked)} />
            <span>●</span> Open now
          </label>
          <label className={hasOffers ? "quick-filter active" : "quick-filter"}>
            <input type="checkbox" checked={hasOffers} onChange={(e) => setHasOffers(e.target.checked)} />
            <span>％</span> Has offers
          </label>
        </div>

        <button type="button" className="search-btn" onClick={() => load()} disabled={loading}>
          {loading ? "Searching..." : "⌕  Search outlets"}
        </button>
      </section>

      {error && <div className="outlet-message">{error}</div>}

      <section className="results-section">
        <div className="results-heading">
          <div>
            <h2>Available outlets</h2>
            <p>Restaurants matching your preferences</p>
          </div>
          <span className="results-count">{outlets.length} found</span>
        </div>

        {outlets.length > 0 ? (
          <div className="outlets-grid">
            {outlets.map((o) => (
              <Link key={o.id} href={`/customer/outlets/${o.id}`} className="outlet-card">
                <div className="outlet-image">
                  {o.photos?.[0] ? (
                    <img src={o.photos[0]} alt={o.name} />
                  ) : (
                    <div className="image-placeholder">🍽️</div>
                  )}
                  {o.hasOffer && <span className="offer-tag">Offers available</span>}
                  {o.openNow === false && <span className="closed-tag">Closed now</span>}
                </div>
                <div className="outlet-info">
                  <h3>{o.name}</h3>
                  <p className="outlet-cuisine">{o.cuisine || "Restaurant"}{o.address ? ` · ${o.address}` : ""}</p>
                  <div className="outlet-meta">
                    {o.avgRating != null && Number(o.avgRating) > 0 && (
                      <span className="rating">★ {Number(o.avgRating).toFixed(1)}</span>
                    )}
                    {o.distanceKm != null && <span>📍 {Number(o.distanceKm).toFixed(1)} km</span>}
                    {o.openNow === true && <span className="open-status">Open</span>}
                  </div>
                  <div className="view-outlet">View outlet <span>→</span></div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          !error && (
            <div className="empty-outlets">
              <div>🍜</div>
              <h3>Hungry? Let's find something!</h3>
              <p>Set your location and search to see restaurants near you.</p>
            </div>
          )
        )}
      </section>

      <style jsx>{`
        .outlets-page { max-width: 1120px; margin: 0 auto; padding: 24px 16px 48px; color: #202124; }
        .outlets-heading { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 24px; }
        .eyebrow { color: #e23744; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; }
        .outlets-heading h1 { font-size: clamp(26px, 4vw, 34px); margin: 7px 0; font-weight: 800; }
        .outlets-heading p, .section-title p, .results-heading p { color: #777; margin: 0; font-size: 14px; }
        .heading-icon { width: 68px; height: 68px; border-radius: 20px; background: #fff0f0; display: grid; place-items: center; font-size: 32px; }
        .location-panel, .filter-panel { background: white; border: 1px solid #eee; border-radius: 16px; padding: 22px; margin-bottom: 18px; box-shadow: 0 3px 15px #00000008; }
        .section-title { display: flex; align-items: center; gap: 12px; }
        .section-icon { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: #fff0f0; color: #e23744; font-size: 23px; }
        .section-title h2, .results-heading h2 { font-size: 18px; margin: 0 0 4px; font-weight: 750; }
        .location-fields { display: grid; grid-template-columns: 1fr 1fr auto; align-items: end; gap: 14px; margin-top: 20px; }
        .location-fields label, .filter-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
        .location-fields label span, .filter-field > span { font-size: 12px; color: #666; font-weight: 650; }
        .location-fields input, .filter-field select { width: 100%; box-sizing: border-box; height: 44px; border: 1px solid #e5e5e5; border-radius: 9px; padding: 0 12px; background: #fff; color: #333; outline: none; }
        .location-fields input:focus, .filter-field select:focus, .cuisine-search:focus-within { border-color: #e23744; }
        .location-btn { height: 44px; padding: 0 17px; border: 1px solid #e23744; border-radius: 9px; color: #e23744; background: white; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .location-btn:hover, .reset-btn:hover { background: #fff2f2; }
        .filter-heading, .results-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .reset-btn { border: 0; background: transparent; color: #e23744; font-weight: 650; cursor: pointer; padding: 8px; }
        .cuisine-search { display: flex; align-items: center; gap: 10px; height: 48px; border: 1px solid #e5e5e5; border-radius: 10px; padding: 0 14px; margin-top: 20px; color: #999; font-size: 22px; }
        .cuisine-search input { width: 100%; border: 0; outline: none; font-size: 14px; background: transparent; color: #333; }
        .filters-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 18px; }
        .filter-field select { cursor: pointer; }
        .quick-filters { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0; }
        .quick-filter { display: inline-flex; align-items: center; gap: 7px; border: 1px solid #e7e7e7; padding: 9px 13px; border-radius: 30px; font-size: 13px; color: #555; cursor: pointer; }
        .quick-filter input { accent-color: #e23744; }
        .quick-filter > span { color: #e23744; }
        .quick-filter.active { border-color: #e23744; background: #fff2f2; color: #c92d3a; }
        .search-btn { width: 100%; height: 46px; border: 0; border-radius: 10px; background: #e23744; color: white; font-size: 15px; font-weight: 750; cursor: pointer; }
        .search-btn:hover { background: #c92d3a; }
        .search-btn:disabled { opacity: .65; cursor: wait; }
        .outlet-message { padding: 13px 15px; margin: 12px 0 20px; border-radius: 10px; background: #fff2f2; color: #b42332; font-size: 14px; overflow-wrap: anywhere; }
        .results-section { margin-top: 30px; }
        .results-count { background: #fff0f0; color: #d63240; padding: 7px 12px; border-radius: 20px; font-size: 12px; font-weight: 750; white-space: nowrap; }
        .outlets-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); gap: 18px; margin-top: 18px; }
        .outlet-card { display: block; text-decoration: none; color: inherit; background: white; border: 1px solid #eee; border-radius: 15px; overflow: hidden; transition: transform .18s ease, box-shadow .18s ease; }
        .outlet-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px #00000012; }
        .outlet-image { height: 165px; position: relative; background: #fff3ed; overflow: hidden; }
        .outlet-image img { width: 100%; height: 100%; object-fit: cover; }
        .image-placeholder { height: 100%; display: grid; place-items: center; font-size: 48px; }
        .offer-tag, .closed-tag { position: absolute; top: 11px; left: 11px; background: #16834a; color: white; padding: 6px 9px; border-radius: 6px; font-size: 11px; font-weight: 700; }
        .closed-tag { left: auto; right: 11px; background: #555; }
        .outlet-info { padding: 15px; }
        .outlet-info h3 { font-size: 17px; margin: 0 0 6px; font-weight: 750; }
        .outlet-cuisine { color: #777; font-size: 13px; margin: 0; line-height: 1.5; }
        .outlet-meta { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 13px; font-size: 12px; color: #666; }
        .rating { background: #16834a; color: white; border-radius: 5px; padding: 4px 7px; font-weight: 750; }
        .open-status { color: #16834a; font-weight: 700; }
        .view-outlet { display: flex; justify-content: space-between; border-top: 1px solid #f0f0f0; margin-top: 14px; padding-top: 12px; color: #e23744; font-size: 13px; font-weight: 750; }
        .empty-outlets { text-align: center; padding: 42px 16px; margin-top: 18px; border: 1px dashed #ddd; border-radius: 14px; background: #fff; }
        .empty-outlets > div { font-size: 40px; }
        .empty-outlets h3 { margin: 10px 0 6px; }
        .empty-outlets p { color: #777; font-size: 14px; margin: 0; }
        @media (max-width: 650px) {
          .outlets-page { padding: 18px 12px 36px; }
          .outlets-heading { align-items: flex-start; }
          .heading-icon { width: 52px; height: 52px; font-size: 25px; border-radius: 15px; }
          .location-panel, .filter-panel { padding: 16px; }
          .location-fields { grid-template-columns: 1fr 1fr; }
          .location-btn { grid-column: 1 / -1; width: 100%; }
          .filters-grid { grid-template-columns: 1fr; gap: 13px; }
          .outlets-grid { grid-template-columns: 1fr; }
          .outlet-image { height: 190px; }
        }
      `}</style>
    </main>
  );
}
