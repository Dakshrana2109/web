import Link from "next/link";
export default function VendorPage() {
  return (
    <main>
      <div className="hero"><h1>Vendor Dashboard</h1><p>Manage orders, your menu and your earnings.</p></div>
      <div className="grid">
        <Link href="/vendor/orders" className="card"><h3 style={{ margin: 0 }}> Orders</h3><p className="muted">Accept and update order status</p></Link>
        <Link href="/vendor/menu" className="card"><h3 style={{ margin: 0 }}> Menu</h3><p className="muted">Add and manage dishes</p></Link>
        <Link href="/vendor/earnings" className="card"><h3 style={{ margin: 0 }}> Earnings</h3><p className="muted">Sales, commission and payouts</p></Link>
      </div>
    </main>
  );
}