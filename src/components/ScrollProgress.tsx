"use client";

import { useEffect, useRef } from "react";

/*
  Scroll progress rail. The fill is driven by a CSS scroll-driven animation
  (animation-timeline: scroll()) where supported — zero JS per scroll frame,
  composited on transform (see .scroll-progress-fill in globals.css). JS only
  updates the % label, rAF-throttled to at most once per frame, and drives the
  fill's transform as a fallback on browsers without scroll-timeline support.
  (Perf review P1-5: the old version re-rendered React and transitioned a
  layout-triggering `width` on every scroll event.)
*/
export default function ScrollProgress() {
  const fillRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline: scroll()");

    let raf = 0;
    const update = () => {
      raf = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const value = scrollable > 0 ? window.scrollY / scrollable : 0;
      const clamped = Math.min(1, Math.max(0, value));
      if (textRef.current)
        textRef.current.textContent = `${Math.round(clamped * 100)}%`;
      // CSS handles the bar where supported; otherwise drive it here.
      if (!supportsScrollTimeline && fillRef.current)
        fillRef.current.style.transform = `scaleX(${clamped})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="flex w-full items-center gap-2">
      {/* Recessed rail — grows to fill the space beside the toggle */}
      <div className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-surface shadow-[var(--shadow-recessed-sm)]">
        <div ref={fillRef} className="scroll-progress-fill h-full w-full bg-accent" />
      </div>
      <span ref={textRef} className="text-[10px] tabular-nums text-text-secondary">
        0%
      </span>
    </div>
  );
}
