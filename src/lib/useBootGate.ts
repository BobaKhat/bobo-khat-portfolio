"use client";

import { useEffect, useState } from "react";

/*
  Coordinates entrance animations with the WebGL boot splash (BootIntro). While
  the splash is playing it covers the viewport, so any entrance animation that
  fires on mount plays *behind* it and is never seen. Components call this hook
  and gate their `animate` on the result so they hold until the splash hands off.

  - window.__bootIntro is set synchronously by an inline script in layout.tsx
    (true only on the homepage, not under reduced motion). If false, there's no
    splash → ready immediately (normal entrance on every other page).
  - BootIntro dispatches `intro-done` (and sets window.__introDone) when it starts
    its crossfade-out or when it skips, releasing everyone. A timeout is a safety
    net in case that signal never arrives.
*/
type BootWindow = Window & { __bootIntro?: boolean; __introDone?: boolean };

export function useBootGate(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const w = window as BootWindow;
    if (!w.__bootIntro || w.__introDone) {
      setReady(true);
      return;
    }
    let fired = false;
    const release = () => {
      if (fired) return;
      fired = true;
      setReady(true);
    };
    window.addEventListener("intro-done", release);
    const fallback = window.setTimeout(release, 2600);
    return () => {
      window.removeEventListener("intro-done", release);
      clearTimeout(fallback);
    };
  }, []);

  return ready;
}
