"use client";

import { usePathname } from "@/i18n/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div key={usePathname()} className="page-enter">{children}</div>;
}
