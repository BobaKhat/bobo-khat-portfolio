import type { Transition, Variants } from "motion/react";

/*
  Shared motion system. One source of truth for how interactive chrome feels, so
  springs/timings aren't copy-pasted (and allowed to drift) per component. See
  DESIGN_SYSTEM.md §5–6.

  Reduced motion is handled globally by <MotionConfig reducedMotion="user"> in
  layout.tsx — individual components don't need their own useReducedMotion guard.
*/

/** Springs — the shared "feel" for interactive chrome. */
export const SPRING = {
  /** Press / magnify — dock, rail keys, buttons. The "clicky" spring. */
  snappy: { type: "spring", stiffness: 500, damping: 15, mass: 0.6 },
  /** Mount / entrance — slower, weightier "pop" (lower stiffness + more mass,
     damping kept underdamped so it still overshoots slightly). */
  enter: { type: "spring", stiffness: 300, damping: 20, mass: 0.85 },
  /** Softer, more damped settle — larger controls / toggles (e.g. BookingButton). */
  soft: { type: "spring", stiffness: 400, damping: 18 },
} as const satisfies Record<string, Transition>;

/** Tween timings (seconds), for CSS-like transitions. */
export const DURATION = { fast: 0.15, base: 0.3, slow: 0.5 } as const;

/** Easing curves. */
export const EASE = {
  standard: [0.4, 0, 0.2, 1],
  /** Decelerate / reveals (the Orion card feel). */
  expressive: [0.16, 1, 0.3, 1],
} as const satisfies Record<string, [number, number, number, number]>;

/**
 * The shared "clicky" interaction for any pressable chrome control — hover
 * magnify + tap press. Spread onto a motion element:
 *   <motion.button {...clicky}>…</motion.button>
 * Pair with the CSS press-in recess (active:shadow-recessed-sm) on the element
 * itself so the surface sinks as it scales.
 */
export const clicky = {
  whileHover: { scale: 1.1 },
  whileTap: { scale: 0.9 },
  transition: SPRING.snappy,
} as const;

/**
 * Staggered entrance for a group of controls — put `staggerContainer` on the
 * wrapper (with `initial="hidden" animate="show"`) and `staggerItem` on each
 * child. Each child springs in one-by-one.
 */
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
};
export const staggerItem: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  show: { opacity: 1, scale: 1, transition: SPRING.enter },
};
