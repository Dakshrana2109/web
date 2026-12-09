"use client";
import { Shell } from "@/shared/ui";
import ThemeLoader from "@/shared/theme";
export default function L({ children }: { children: React.ReactNode }) {
  return (
    <Shell links={[["/customer","Home"],["/customer/outlets","Outlets"],["/customer/cart","Cart"],["/customer/orders","Orders"],["/customer/complaints","Help"],["/customer/profile","Profile"]]}>
      <ThemeLoader />
      {children}
    </Shell>
  );
}