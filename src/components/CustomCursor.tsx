"use client";

import { useEffect, useRef } from "react";

/*
  Custom cursor: a small accent dot that tracks the pointer exactly, plus an
  outlined ring that eases along behind it and expands + fills when hovering
  anything interactive. The native cursor is hidden site-wide while this is
  active.

  Guards:
  - Only runs on fine-pointer / hover-capable devices (desktops). Touch devices
    keep their native behavior and never see the dot/ring (they stay opacity:0).
  - Respects prefers-reduced-motion: the ring snaps to the pointer instead of
    trailing, and the rAF loop never runs.
  - The rAF loop parks itself once the ring has settled, so it costs nothing
    while the pointer is still.
*/
const INTERACTIVE =
  'a, button, [role="button"], input, textarea, select, label, summary, [data-cursor="hover"]';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const root = document.documentElement;
    root.classList.add("custom-cursor-active");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let scale = 1;
    let hovered = false;
    let running = false;
    let raf = 0;

    const setRing = () => {
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
    };

    const loop = () => {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.2;
      ringY += dy * 0.2;
      const targetScale = hovered ? 1.615 : 1;
      scale += (targetScale - scale) * 0.2;
      setRing();
      // Park the loop once everything has settled.
      if (
        Math.abs(dx) < 0.1 &&
        Math.abs(dy) < 0.1 &&
        Math.abs(targetScale - scale) < 0.01
      ) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      if (reduce) {
        ringX = mouseX;
        ringY = mouseY;
        scale = hovered ? 1.615 : 1;
        setRing();
      } else {
        startLoop();
      }
      if (!root.classList.contains("cursor-visible"))
        root.classList.add("cursor-visible");
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const next = !!target?.closest?.(INTERACTIVE);
      if (next !== hovered) {
        hovered = next;
        ring.classList.toggle("is-hover", hovered);
        if (reduce) {
          scale = hovered ? 1.615 : 1;
          setRing();
        } else {
          startLoop();
        }
      }
    };

    const onLeave = () => root.classList.remove("cursor-visible");
    const onEnter = () => root.classList.add("cursor-visible");

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      root.classList.remove("custom-cursor-active", "cursor-visible");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
