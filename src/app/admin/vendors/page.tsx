"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

export default function VendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await api.get("/admin/vendors");
      setVendors(res.data);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Vendors</h1>

      <pre>
        {JSON.stringify(vendors, null, 2)}
      </pre>
    </main>
  );
}