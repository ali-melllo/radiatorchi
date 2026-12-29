"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { categories } from "@/data/categories";
import { STAGES } from "./car-stages";
import type { Locale } from "@/types";

const PAINTS = ["#f01420", "#1f6feb", "#ffb000", "#e9edf2"];

/** Signature moment: scrolling draws the car and walks through its systems. */
export function CarScan() {
  const locale = useLocale() as Locale;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const draw = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ progress: 0, drag: 0, paint: PAINTS[0]!, hop: 1 });
  const still = Boolean(useReducedMotion());
  const [i, setI] = useState(0);
  const [failed, setFailed] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    state.current.progress = v;
    setI(Math.round(v * (STAGES.length - 1)));
  });
  useEffect(() => {
    let off: (() => void) | undefined;
    let dead = false;
    // Three.js is loaded only when the home page mounts this section.
    import("./car-3d")
      .then(({ createCar }) => {
        if (dead || !canvas.current) return;
        state.current.progress = scrollYProgress.get();
        off = createCar(canvas.current, state.current, still);
      })
      .catch(() => setFailed(true));
    return () => {
      dead = true;
      off?.();
    };
  }, [still, scrollYProgress]);
  const id = STAGES[i]!.id;
  const cat = categories.find((c) => c.id === id)!;

  return (
    <section ref={ref} className="relative h-[520vh]">
      <div className="container-x sticky top-0 flex h-dvh flex-col justify-center gap-3 overflow-hidden pb-16 pt-16 lg:pb-0">
        <h2 className="text-center text-3xl font-black md:text-5xl">{locale === "fa" ? "خودرو را لایه‌به‌لایه ببینید" : "See your car, system by system"}</h2>
        {failed ? null : (
          <canvas
            ref={canvas}
            aria-hidden="true"
            className="h-[40dvh] min-h-48 w-full cursor-grab touch-pan-y text-foreground active:cursor-grabbing"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); state.current.hop = 1; }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && (state.current.drag += e.movementX * 0.008)}
          />
        )}
        <div className="flex justify-center gap-3" role="group" aria-label={locale === "fa" ? "رنگ خودرو" : "Car colour"}>
          {/* {PAINTS.map((color, n) => (
            <button key={color} type="button" aria-label={`${locale === "fa" ? "رنگ" : "Colour"} ${(n + 1).toLocaleString(locale)}`} onClick={() => { state.current.paint = color; state.current.hop = 1; }} style={{ background: color }} className="size-8 rounded-full shadow-md transition duration-300 hover:-translate-y-1 hover:scale-125 active:scale-90" />
          ))} */}
        </div>
        <div className="mx-auto h-36 w-full max-w-md text-center">
          <AnimatePresence mode="wait">
            <m.div key={id} initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -24, filter: "blur(8px)" }} transition={{ duration: 0.25 }}>
              <h3 className="text-2xl font-black">{cat.name[locale]}</h3>
              <p className="mt-2 text-sm text-muted">{cat.description[locale]}</p>
              <Link href={`/categories/${cat.slug[locale]}`} className="mt-3 inline-block rounded-full bg-brand px-5 py-2 text-sm font-bold text-on-brand">{locale === "fa" ? "مشاهده قطعات" : "View parts"}</Link>
            </m.div>
          </AnimatePresence>
        </div>
        <m.div className="mx-auto h-1 w-48 rounded-full bg-brand" style={{ scaleX: draw }} />
      </div>
    </section>
  );
}
