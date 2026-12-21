"use client";

import { RoutePulse } from "@/components/RoutePulse";
import { usePathname } from "next/navigation";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-arrival">
      <RoutePulse />
      <div className="page-content">{children}</div>
    </div>
  );
}
