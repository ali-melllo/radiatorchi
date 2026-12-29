"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useLocale } from "next-intl";

type InstallEvent = Event & { prompt: () => Promise<void> };

/** Registers the service worker and offers installation when the browser allows it. */
export function Pwa() {
  const locale = useLocale();
  const [event, setEvent] = useState<InstallEvent | null>(null);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  if (!event) return null;
  return (
    <button type="button" onClick={() => { event.prompt(); setEvent(null); }} className="fixed start-4 bottom-24 z-40 flex items-center gap-2 rounded-full bg-panel px-4 py-3 text-sm font-bold text-panel-foreground shadow-xl animate-in slide-in-from-bottom-8 lg:bottom-6">
      <Download className="size-4" aria-hidden="true" />
      {locale === "fa" ? "نصب اپلیکیشن" : "Install app"}
    </button>
  );
}
