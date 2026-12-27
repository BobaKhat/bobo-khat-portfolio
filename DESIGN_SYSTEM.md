# Design System & Interaction Patterns

The single source of truth for how this site looks and feels. New work conforms
to this; if something here is wrong or limiting, change the doc *and* the code
together — don't work around it with a one-off.

Legend: ✅ **Current** (already in the codebase) · 🟡 **Proposed** (agreed
direction, not yet implemented — see [Adoption plan](#adoption-plan)).

---

## 0. The golden rule

**Chrome uses tokens. One-off visuals are their own worlds. The boundary is
element-level, not component-level.**

- **Chrome** = the site's own furniture: the **icon rail**, **all text**, **all
  buttons** (including buttons inside cards *and* inside showcase sections),
  **all cards / containers**, widgets, toggles, links. This *must* use the tokens
  below — no raw hex, no one-off shadows, no copy-pasted spring values — and all
  share the same interaction feel (§6).
- **One-off visuals** = the *depicted content* inside a showcase: a recreation of
  another product's UI, or a generative/canvas visual. These legitimately carry
  their own colors and internal logic. Examples: the MyShake alert UI inside
  `MyShakeAlert`, the dock icons in `AppDock`, the chart in `NetworthChart`, the
  Orion search state in `SkeletonSearch`, the Chladni **canvas**, `LiquidBlob`.

The split is **per element, not per component.** A showcase component is usually a
chrome *frame* (card + container + buttons + labels) wrapping a one-off *visual*.

> **Worked example — `ChladniSection`:** the outer card, the recessed well, the
> plaque, the preset **buttons**, and all labels are **chrome** (tokens +
> interaction feel). Only the `<canvas>` plate itself is the one-off visual.

When in doubt: is this element the *frame/control* (chrome) or the *depicted
visual* (one-off)? Frames and controls are always chrome.

---

## 1. Color ✅

All colors are CSS custom properties defined in `src/app/globals.css`, theme-aware
via `:root` (light, default) and `:root[data-theme="dark"]`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--surface` | `#f6f6f5` | `#1a1a1a` | Page background |
| `--module` | `#e4e4e6` | `#242424` | Raised cards / keys |
| `--well` | `#eceae7` | `#1a1a1a` | Recessed insets / screens |
| `--accent` | `#e85d2c` | `#e85d2c` | Burnt orange — used sparingly |
| `--accent-rgb` | `232, 93, 44` | `232, 93, 44` | Accent as a triple, for `rgba(var(--accent-rgb), <a>)` glows/washes |
| `--text-primary` | `#1a1a1a` | `#e8e6e3` | Primary text / high-emphasis icons |
| `--text-secondary` | `#777777` | `#888888` | Secondary text / default icons |
| `--border` | `#d4d4d6` | `#333333` | Hairline dividers |
| `--spotlight` | `#ffffff` | `#000000` | Arrow-hover page wash |
| `--dot` | `rgba(0,0,0,.07)` | `rgba(255,255,255,.055)` | Dot-grid |
| `--scrollbar-thumb` | `#c4c4c6` | `#3a3a3a` | Scrollbar |

**Rules**
- Chrome colors come **only** from these tokens (Tailwind: `bg-surface`,
  `bg-module`, `text-text-primary`, `text-accent`, etc.).
- Any accent color with opacity uses `rgba(var(--accent-rgb), <a>)` — **never**
  spell out `232, 93, 44` again.
- Icons default to `text-text-secondary`; use `text-text-primary` for emphasis,
  `text-accent` for the selected/active state.

🟡 **Open question — one-off visual palettes.** The one-off *visuals* share
recurring untokenized "device" values (`#0a0a0a`, `#080808`, `#313131`, `#fff`)
and have drifted on success-green (`#35b64d` vs `rgba(52,211,153)`). *If* we want
them to feel like one family, introduce a small separate palette for the visuals.
Otherwise, leave each self-contained. (Decision pending.) Note: this concerns the
*visual content only* — any chrome frame/controls around a visual always use the
tokens above regardless.

---

## 2. Elevation / Neomorphism ✅

The strongest-systematized pillar. Everything raised or recessed uses a shadow
token (defined in `globals.css`, theme-matched). **Do not write raw `box-shadow`
in chrome.**

| Token | Meaning |
|---|---|
| `--shadow-raised` | Standard raised module/card |
| `--shadow-raised-sm` | Compact raised (widgets, keys, buttons) |
| `--shadow-raised-overshoot` | Momentary "lifted higher" (bounce peak) |
| `--shadow-recessed` | Sunken well (toggle track, deep insets) |
| `--shadow-recessed-sm` | Compact recess (pressed keys, small wells) |
| `--well-rim` | Faint inner rim, layered on recessed wells |

Tailwind usage: `shadow-[var(--shadow-raised-sm)]`, `active:shadow-[var(--shadow-recessed-sm)]`.

**Pattern:** solid container → recessed well → raised keys. A key presses *in*
(swaps raised → recessed) on `:active`.

**Dynamic exception:** album-color glows (`.song-card`) use
`rgba(var(--album-rgb), <a>)` set per-render — legitimately not a static token.

---

## 3. Radius

✅ **Scale** — most radii ride Tailwind's named scale; the large card radius is a token:

| Name | Value | Use |
|---|---|---|
| control | `rounded-xl` (12px) | Keys, buttons, small controls |
| module | `rounded-2xl` (16px) | Modules, wells, inner frames |
| card | `--radius-card` (24px) | Large feature cards **and** case-study media |
| pill | `rounded-full` | Pills, dots, switches |

✅ **`--radius-card` (24px)** is the single source for the large radius — applied to
the homepage cards (`ProjectCard` / `LabCard` / `ChladniSection` / `MeetDesigner` /
the MicroInteractions play card) and to **every case-study screenshot/video** across
`myshake` / `group-canvas` / `orion`. This resolved a real inconsistency: those media
were a mix of 12px / 8px / 22px / square; they now all match the cards via
`rounded-[var(--radius-card)]`. Use it that way for any new card/media.

Nested insets may use smaller arbitrary radii to match their parent minus padding.
The remaining scattered `[6px]/[8px]/[10px]/[20px]` live inside one-off visuals
(NetworthChart, AppDock well, demo internals) — exempt per the chrome/one-off rule.

---

## 4. Typography ✅

**One typeface: the OS system sans** (`--font-sans` → `-apple-system, SF Pro, …`;
SF Pro on macOS/iOS, Segoe/Arial elsewhere). Decision (2026-12-27): keep the system
font — no Inter, no monospace. The old misnamed `--font-mono` was removed and every
reference consolidated onto `--font-sans` (they were the identical stack, so no visual
change). Inter still appears only inside one-off visuals (MyShake/search demos) and the
OG image — not the site chrome.

Named style classes (in `@layer components` — they set family/weight/spacing/
line-height; **size is applied inline** per use, e.g. hero uses `clamp()`):

| Class | Weight | Role |
|---|---|---|
| `.t-display` | 800 | Hero / name |
| `.t-heading` | 600 | Section & card titles |
| `.t-lead` | 700 | Lead paragraphs |
| `.t-subtitle` | 500 | Body / descriptions |
| `.t-stat` | 700 | Numeric stats |
| `.t-eyebrow` | 600, uppercase, tracked | Labels / tags |

(All use `--font-sans` — the single typeface.)

**Rule:** reach for a `.t-*` class before setting font-family/weight inline.

---

## 5. Motion 🟡

**The gap:** spring values are copy-pasted per component (`AppDock`, `Navigation`
agree on `500/15/0.6`; `BookingButton` drifted to `400/18`). CSS durations are
mostly `300ms` with `150/200/500` outliers; two easing curves float around.

**Single source — `src/lib/motion.ts`** ✅ *(implemented)*:

```ts
// Springs (Framer Motion)
export const SPRING = {
  snappy: { type: "spring", stiffness: 500, damping: 15, mass: 0.6 },  // press / magnify (dock, rail, buttons)
  enter:  { type: "spring", stiffness: 300, damping: 20, mass: 0.85 }, // mount / entrance — a slower, weightier "pop"
  soft:   { type: "spring", stiffness: 400, damping: 18 },             // softer settle — larger controls (BookingButton)
} as const;

// CSS/tween timings
export const DURATION = { fast: 0.15, base: 0.3, slow: 0.5 } as const;
export const EASE = {
  standard:   [0.4, 0, 0.2, 1],   // most transitions
  expressive: [0.16, 1, 0.3, 1],  // decelerate / card reveals (Orion feel)
} as const;

// clicky  = { whileHover: scale 1.1, whileTap: scale 0.9, transition: SPRING.snappy }
// staggerContainer / staggerItem = the entrance pop-in (uses SPRING.enter)
```

**CSS mirror ✅** *(implemented)*: CSS-driven chrome transitions can't import the TS
tokens, so `globals.css :root` carries a mirror — keep the two in sync:

```css
--dur-fast: 150ms;  --dur-base: 300ms;  --dur-slow: 500ms;        /* ↔ DURATION */
--ease-standard:   cubic-bezier(0.4, 0, 0.2, 1);                  /* ↔ EASE.standard   */
--ease-expressive: cubic-bezier(0.16, 1, 0.3, 1);                 /* ↔ EASE.expressive */
--ease-lift:       cubic-bezier(0.34, 1.4, 0.64, 1);  /* hover-lift "pop" (overshoot) */
```

Use them via Tailwind arbitrary values, e.g.
`duration-[var(--dur-base)] ease-[var(--ease-standard)]`. True springs stay JS-only;
`--ease-lift` is the CSS stand-in for the hover "pop" on card/arrow lifts.

**Rules**
- Framer components import `SPRING.*` / `clicky` — no inline `stiffness`/`damping`.
- CSS transitions use the `--dur-*` / `--ease-*` vars (default `--dur-base` +
  `--ease-standard`); hover lifts use `--ease-lift`. No ad-hoc `duration-300 ease-out`.
- Entrance animations stagger ~0.07s (see `Navigation` rail).
- Re-tuning a spring means editing `motion.ts` (propagates everywhere) — **never**
  override it inline on one component. A genuinely different feel gets a *new named
  spring*, not an anonymous one-off.

**Reduced motion:** ✅ the app is wrapped in `<MotionConfig reducedMotion="user">`
(`layout.tsx`) so *all* Framer components respect the OS preference. CSS also
guards animations via `@media (prefers-reduced-motion)`.

---

## 6. Interaction states

### Buttons vs cards

A **button** is a discrete control (you press it). A **card** is a large target
(you click anywhere in it). They are *different components* with *different*
interactions — and that's correct, not an inconsistency:

- **Buttons** press + magnify (see below).
- **Cards** *lift* on hover (`-translate-y-1` + bigger shadow). A card may carry an
  arrow **badge** as a "go here" affordance (the badge nudges ↗) — the badge is
  decoration on the card, **not** a separately-pressable button.

> So the case-study "button" is really a **card** (whole card is the link; the
> corner arrow is its affordance). It correctly lifts rather than pressing.

### The two button variants ✅

Every discrete button = **`.btn` (shared base)** + **one variant**, and pairs with
motion's **`clicky`** (`whileHover` / `whileTap`). Variant signals hierarchy — this
is *why* the rail and the Chladni buttons hover differently, and it's intentional:

| Variant | Hover look | Use for | Example |
|---|---|---|---|
| **`.btn-ghost`** | content **tints accent**, surface unchanged | utility / icon controls | the icon rail |
| **`.btn-solid`** | **fills accent**, content white | actions / selectors | Chladni tone buttons |

Shared by **both** variants (from `.btn` + `clicky`): `bg-module` rest surface,
`shadow-raised-sm`, **press-in recess** on `:active` (`→ shadow-recessed-sm`),
hover-magnify + tap-press. `.btn-solid` also fills on `[aria-pressed="true"]`
(selected state).

The **card arrow badge** uses the `.btn-solid` *look* but is **group-triggered**
(fills when the card is hovered, at card timing) and adds the ↗ nudge — a card
affordance, not a standalone button.

**Rule:** a new button picks `ghost` or `solid` on purpose. Don't invent a third
hover treatment inline; if a new role needs one, add a named variant here.

✅ **Focus ring.** A shared accent ring is applied to every interactive element
via `a/button/[role=button]/[tabindex]:focus-visible` in `globals.css` — keyboard
focus is always visible, mouse clicks don't trigger it, and the outline follows
each element's radius. (Earlier only `.rail-tip:focus-visible` existed.) The rule:

```css
a:focus-visible,
button:focus-visible,
[role="button"]:focus-visible,
[tabindex]:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

---

## 7. Responsive ✅

Single structural breakpoint: **`xl` = 1280px.**

- **≥ 1280px (desktop):** vertical icon rail, pinned left, content pushed right
  (`xl:pl-[102px]`).
- **< 1280px (iPad + mobile):** horizontal top bar, content pushed down
  (`pt-20`). Tailwind `max-xl:` / `xl:` drive the swap.

Rail capsule width is pinned to its widest element (the 64px Spotify album plate);
keep rail controls ≤ 64px wide so the layout clearance holds.

---

## Adoption plan

Progress on the P1 refactors:

- ✅ **`src/lib/motion.ts`** created — `SPRING` / `DURATION` / `EASE`, the shared
  `clicky` interaction props, and `staggerContainer` / `staggerItem`.
- ✅ **`Navigation`** (the reference rail) migrated onto the shared module.
- ✅ **Shared "clicky" primitive applied** — the `clicky` props now drive the rail
  keys *and* the **Chladni preset buttons** (`motion.button` + `clicky`, plus an
  `:active` press-in recess in CSS). Same magnify + press everywhere.
- ✅ **Global `<MotionConfig reducedMotion="user">`** in `layout.tsx`; the local
  `useReducedMotion` in `Navigation` was removed.
- ✅ **`AppDock` and `BookingButton` migrated** onto `motion.ts` — the dock lift
  uses `SPRING.snappy`; BookingButton's softer feel became the named `SPRING.soft`
  (no more anonymous one-off springs).
- ✅ **Shared focus ring** — accent `:focus-visible` outline on all interactive
  elements, in `globals.css` (§6).

- ✅ **Every chrome button is clicky.** Audit confirmed: rail keys + Chladni
  buttons (done earlier) and the lightbox close now all use `clicky`. The theme
  toggle (bespoke switch), gallery image tiles (content thumbnails), text links
  (hover-accent + focus ring, not press), and cards (which *lift*, not press) are
  correctly outside the button rule. The lightbox close keeps overlay-context
  color (white on the dark backdrop) rather than the surface-based variants.

- ✅ **Card hover-lift on a spring feel.** The lift (`group-hover:-translate-y-1` on
  `ProjectCard` / `LabCard` / `ArrowGlyph`) now uses `--ease-lift` (overshoot) at
  `--dur-base`. Kept CSS — the `.reveal-card` reveal uses a `fill:none` transform
  animation precisely so the CSS lift keeps working; a Framer inline transform would
  fight it.
- ✅ **Stray CSS timings migrated.** Chrome transitions (both arrow badges, Spotlight
  overlay + caption, MicroInteractions cells + arrow, Spotify song-card) now use the
  `--dur-*` / `--ease-*` vars instead of ad-hoc `duration-300 ease-out` / `-200`.

- ✅ **`--radius-card` tokenized (24px)** and applied to the cards + every
  case-study screenshot/video — unifying a 12/8/22/square mix onto the card radius (§3).

- ✅ **Font decision made (§4):** keep the system sans — removed the misnamed
  `--font-mono`, consolidated onto `--font-sans`. No Inter/mono for the chrome.

Pending decisions (no code until decided):
- One-off visual palette (shared "device" colors) vs fully self-contained
  visuals (§1).
