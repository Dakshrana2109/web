import Link from "next/link";
const items = [
  ["/customer/outlets", " Browse Outlets", "Find restaurants that deliver to you"],
  ["/customer/cart", " My Cart", "Review items and place your order"],
  ["/customer/orders", " My Orders", "Track your order live"],
];
export default function CustomerPage() {
  return (
    <main>
      <div className="hero"><h1>Hungry? Order in minutes.</h1><p>Browse nearby outlets, build your cart and track delivery live.</p></div>
      <div className="grid">
        {items.map(([h, t, d]) => (
          <Link key={h} href={h} className="card"><h3 style={{ margin: 0 }}>{t}</h3><p className="muted">{d}</p></Link>
        ))}
      </div>
    </main>
  );
}