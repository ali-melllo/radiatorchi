"use client";

import { CarFront, House, MessageCircle, Package, CircleHelp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", key: "home", Icon: House },
  { href: "/products", key: "products", Icon: Package },
  { href: "/vehicles", key: "vehicles", Icon: CarFront },
  { href: "/contact", key: "contact", Icon: MessageCircle },
  { href: "/faq", key: "faq", Icon: CircleHelp },
] as const;

export function BottomNav() {
  const t = useTranslations("nav");
  const rtl = useLocale() === "fa";
  const path = usePathname();
  const index = items.findIndex((i) => (i.href === "/" ? path === "/" : path.startsWith(i.href)));
  const center = (Math.max(index, 0) + 0.5) * (100 / items.length);
  const x = `${rtl ? 100 - center : center}%`;

  return (
    <>
    <div aria-hidden="true" className="nav-blur pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 backdrop-blur-md lg:hidden" />
    <nav aria-label={t("main")} className="bottom-nav fixed inset-x-0 bottom-0 z-40 lg:hidden" style={{ "--x": index < 0 ? "-20%" : x } as React.CSSProperties}>
      <span aria-hidden="true" className="bottom-nav-bg absolute inset-0 bg-panel" />
      <span aria-hidden="true" className="bottom-nav-dot absolute -top-6 size-12 -translate-x-1/2"><span key={index} className="dot-jelly block size-full rounded-full bg-brand shadow-lg shadow-brand/40" /></span>
      <ul className="relative flex pb-[env(safe-area-inset-bottom)]">
        {items.map(({ href, key, Icon }, i) => (
          <li key={href} className="flex-1">
            <Link href={href} aria-current={i === index ? "page" : undefined} className="flex h-16 flex-col items-center justify-end gap-1 pb-2 text-[11px] text-panel-muted">
              <Icon aria-hidden="true" className={cn("size-5 transition-all duration-500 ease-[cubic-bezier(.34,1.8,.5,1)]", i === index && "-translate-y-6 scale-110 -rotate-6 text-on-brand")} />
              <span className={cn("transition-colors", i === index && "font-bold text-panel-foreground")}>{t(key)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
    </>
  );
}
