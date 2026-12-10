"use client";
import { Shell } from "@/shared/ui";
export default function L({ children }: { children: React.ReactNode }) {
  return <Shell links={[["/vendor","Dashboard"],["/vendor/orders","Orders"],["/vendor/menu","Menu"],["/vendor/outlets","Outlets"],["/vendor/cards","Cards"],["/vendor/offers","Offers"],["/vendor/reviews","Reviews"],["/vendor/earnings","Earnings"],["/vendor/support","Support"],["/vendor/help","Help"]]}>{children}</Shell>;
}