"use client";

import { useEffect, useState } from "react";
import { motion, type Variants } from "motion/react";
import Navigation from "./Navigation";
import ThemeToggle from "./ThemeToggle";
import SpotifyWidget from "./SpotifyWidget";
import ScrollProgress from "./ScrollProgress";
import { SPRING } from "@/lib/motion";
import { useBootGate } from "@/lib/useBootGate";

/*
  Responsive control bar.

  Desktop (xl+, ~1280px): a vertical, icon-first tool rail pinned 10px off the
  left edge and vertically centered; page content is pushed right to clear it.

  iPad + mobile (< xl): the "vibe" flips to the deployed-site layout — a
  horizontal bar pinned to the top (Spotify left, nav, theme toggle right); page
  content is pushed down instead of right (see layout.tsx). The scroll indicator
  and the dividers are dropped here to keep the top bar uncluttered, and Spotify
  hides on the narrowest phones so nav + theme always fit.

  Boot entrance (desktop, gated behind the splash via useBootGate): the capsule
  extends DOWN (scaleY from the top), then reveals its widgets top-to-bottom —
  Spotify, theme toggle, nav (which runs its own well-expand + icon pop), scroll.
  One variant tree: the capsule orchestrates with when:"beforeChildren" + stagger,
  and Navigation inherits the label (no self-gating). Mobile skips the extend.
*/
export default function WidgetBar() {
  const ready = useBootGate();

  // The bar pushes UP out of the surface using the SAME physics as the cards —
  // the shared `.reveal-card` system: armed = pressed (recessed shadow +
  // scale 0.985), revealed = pops to raised with the shadow crossfading
  // recessed → raised (a real shadow "rise"), from center. Driven by the boot
  // handoff instead of scroll. SSR/reduced-motion → straight to raised.
  const [revealed, setRevealed] = useState<"idle" | "false" | "true">("idle");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed("true");
      return;
    }
    setRevealed("false"); // arm pressed (client only — never on SSR)
  }, []);
  useEffect(() => {
    if (ready) setRevealed("true");
  }, [ready]);
  const dataRevealed = revealed === "idle" ? undefined : revealed;

  // Spotify is desktop-only: its "now playing" hover card can't work on touch,
  // so on mobile/iPad we don't render it at all — no mount, no /api/spotify poll.
  // (SSR default false → never mounts on mobile; appears on desktop after mount,
  // which is hidden anyway while the boot splash is up.)
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Framer here only orchestrates the CHILD stagger — it must not touch the
  // capsule's own transform (the reveal-card CSS owns the pop), so these
  // variants carry no visual props, only timing.
  const capsule: Variants = {
    hidden: {},
    show: { transition: { delayChildren: 0.22, staggerChildren: 0.07 } },
  };
  // Each widget springs up at its turn (keys are their own raised objects).
  const item: Variants = {
    hidden: { opacity: 0, scale: 0.6 },
    show: { opacity: 1, scale: 1, transition: SPRING.enter },
  };
  // The nav just fades in at its turn — its own well-expand + icon pop (inside
  // Navigation) carries the motion, so we don't double it with a scale here.
  const navWrap: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { duration: 0.2 } },
  };

  return (
    <div className="fixed z-[80] max-xl:inset-x-0 max-xl:top-0 max-xl:flex max-xl:justify-center max-xl:px-3 max-xl:pt-3 xl:left-2.5 xl:top-5 xl:bottom-5">
      <motion.div
        className="reveal-card flex items-center rounded-full bg-module max-xl:w-full max-xl:max-w-[560px] max-xl:justify-between max-xl:gap-3 max-xl:px-5 max-xl:py-2 xl:h-full xl:flex-col xl:justify-between xl:gap-4 xl:px-3.5 xl:py-7"
        data-revealed={dataRevealed}
        variants={capsule}
        initial="hidden"
        animate={ready ? "show" : "hidden"}
      >
        {isDesktop && (
          <>
            <motion.div variants={item}>
              <SpotifyWidget />
            </motion.div>
            <motion.span aria-hidden="true" variants={item} className="h-px w-6 bg-border" />
          </>
        )}
        <motion.div variants={item}>
          <ThemeToggle />
        </motion.div>
        <motion.span aria-hidden="true" variants={item} className="h-px w-6 bg-border max-xl:hidden" />
        <motion.div variants={navWrap}>
          <Navigation />
        </motion.div>
        <motion.span aria-hidden="true" variants={item} className="h-px w-6 bg-border max-xl:hidden" />
        <motion.div variants={item} className="max-xl:hidden">
          <ScrollProgress />
        </motion.div>
      </motion.div>
    </div>
  );
}
