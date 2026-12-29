"use client";

import { useEffect, useRef, useState } from "react";
import { animate, m, useInView, useScroll } from "motion/react";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return <m.div aria-hidden="true" style={{ scaleX: scrollYProgress }} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-brand rtl:origin-right" />;
}

export function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <m.span className="inline-block" initial={{ opacity: 0, y: "0.6em", rotate: 6, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, rotate: 0, filter: "blur(0px)" }} transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.15 + i * 0.09 }}>{word}</m.span>{" "}
        </span>
      ))}
    </>
  );
}

export function Count({ to, locale }: { to: number; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const a = animate(0, to, { duration: 1.4, onUpdate: (v) => setN(Math.round(v)) });
    return () => a.stop();
  }, [seen, to]);
  return <span ref={ref}>{n.toLocaleString(locale)}</span>;
}
