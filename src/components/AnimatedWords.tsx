import type { CSSProperties } from "react";

/*
  Reveals text one word at a time: each word rises up from below, eases out,
  overshoots slightly (the bounce), then settles (the snap).

  Implemented as a pure CSS animation (see .word-rise in globals.css) rather
  than a JS spring/tween: CSS transform+opacity animations are composited by
  the browser and run entirely off the main thread, so the rise stays smooth
  even while the rest of the page is loading (videos, canvas, hydration). No
  client JS — words are inline-block so the transform never reflows the line,
  and the element reserves its full wrapped height from the first frame.

  Per-word --word-delay drives the stagger; reduced-motion is handled in CSS.

  Shared by the hero headline (as="h1") and the tagline (as="p").
*/
export default function AnimatedWords({
  as: Tag = "p",
  text,
  className,
  style,
  stagger = 0.08,
  delay = 0.15,
  duration = 1.1,
}: {
  as?: "h1" | "p";
  text: string;
  className?: string;
  style?: CSSProperties;
  /** Seconds between each word starting. */
  stagger?: number;
  /** Seconds before the first word starts. */
  delay?: number;
  /** Seconds for each word's rise. Higher = slower. */
  duration?: number;
}) {
  const words = text.split(" ");

  return (
    <Tag className={className} style={style}>
      {words.map((w, i) => (
        <span key={i}>
          <span
            className="word-rise"
            style={
              {
                "--word-delay": `${delay + i * stagger}s`,
                "--word-dur": `${duration}s`,
              } as CSSProperties
            }
          >
            {w}
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
