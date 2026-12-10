"use client";
import { Shell } from "@/shared/ui";
export default function L({ children }: { children: React.ReactNode }) {
  return (
    <Shell links={[["/customer","Home"],["/customer/outlets","Outlets"],["/customer/cart","Cart"],["/customer/orders","Orders"],["/customer/notices","Notices"],["/customer/complaints","Help"],["/customer/profile","Profile"]]}>
      {children}
    </Shell>
  );
}