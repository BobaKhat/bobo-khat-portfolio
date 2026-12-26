"use client";

import { useEffect, useRef } from "react";

/*
  Scroll progress rail, vertical rail edition. The fill is driven by a CSS
  scroll-driven animation (animation-timeline: scroll()) where supported — zero
  JS per scroll frame, composited on transform (see .scroll-progress-fill-v in
  globals.css). JS only updates the % label, rAF-throttled, and drives the
  fill's transform as a fallback where scroll-timeline isn't supported.

  It sits bare inside the rail capsule (a recessed well, no boxed container of
  its own) so it reads as the scroll indicator floating in the strip rather
  than a separate card.
*/
export default function ScrollProgress() {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Where scroll-timeline is supported, the CSS animation drives the fill with
    // zero main-thread work — nothing to do here. Only the fallback needs JS.
    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline: scroll()");
    if (supportsScrollTimeline) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const value = scrollable > 0 ? window.scrollY / scrollable : 0;
      const clamped = Math.min(1, Math.max(0, value));
      if (fillRef.current)
        fillRef.current.style.transform = `scaleY(${clamped})`;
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
    // Nested neomorphic rail, mirroring the theme-switch container's 3 layers:
    // a raised outer plate → a recessed inner well (darkest) → the raised
    // accent fill — each catching light differently.
    <div className="grid place-items-center rounded-full bg-module p-[3px] shadow-[var(--shadow-raised-sm)]">
      <div className="h-20 w-2.5 overflow-hidden rounded-full bg-surface shadow-[var(--shadow-recessed-sm)]">
        <div
          ref={fillRef}
          className="scroll-progress-fill-v h-full w-full bg-accent"
        />
      </div>
    </div>
  );
}
