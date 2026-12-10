"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function RoleGuard({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try {
      const token = sessionStorage.getItem("accessToken");
      const role = JSON.parse(sessionStorage.getItem("user") || "{}").role;
      const need = path.startsWith("/admin") ? "ADMIN" : path.startsWith("/vendor") ? "VENDOR" : path.startsWith("/customer") ? "CUSTOMER" : null;
      if (need && (!token || role !== need)) { window.location.replace("/login"); return; }
      setOk(true);
    } catch { window.location.replace("/login"); }
  }, [path]);
  return ok ? <>{children}</> : null;
}