"use client";

import { useEffect, useState, type CSSProperties } from "react";

/*
  Now Playing widget, rail edition. Polls /api/spotify on mount and every 30s.

  In the rail it's icon-first: the album art (recessed, like a tiny screen).
  A playback timer was intentionally dropped — it only reads meaningfully while
  a track is actively playing, which is the rare case; the rest of the time
  (last-played / fallback / paused) it just sat at 0:00. Instead, when a track
  is genuinely live, small animated equalizer bars appear on the art as a
  "playing now" cue. All the detail (track, artist, status) lives in the hover
  card.
*/
type NowPlaying = {
  isPlaying: boolean;
  isCurrentlyPlaying?: boolean;
  /** The server-chosen "On repeat" fallback (Spotify unreachable / non-prod). */
  isFallback?: boolean;
  track?: string;
  artist?: string;
  albumArt?: string | null;
  /** Average color of the album cover as "r,g,b" (computed server-side). */
  albumColor?: string | null;
  trackUrl?: string | null;
};

const POLL_MS = 30_000;

const NoteGlyph = () => (
  <svg width="13" height="13" viewBox="0 0 10 10" aria-hidden="true">
    <path
      d="M8 1 3.5 2v4.2a1.6 1.6 0 1 0 1 1.5V3l2.5-.6v2.9a1.6 1.6 0 1 0 1 1.5V1Z"
      fill="currentColor"
    />
  </svg>
);

// Album colors come back as a muted "r,g,b", and covers skew dark — a raw wash
// reads muddy. Following Orion's zoomed-in song cards, lift the color so its
// brightest channel hits a vivid mid-high value; the hue then pops over the
// card surface (and the colored bloom) in both themes. Hue is preserved, and
// the value is clamped to 255. Returns the input unchanged if it can't parse.
const PUNCH_TARGET = 150;
function punchyRgb(rgb: string): string {
  const parts = rgb.split(",").map((n) => Number(n.trim()));
  if (parts.length !== 3 || parts.some(Number.isNaN)) return rgb;
  const max = Math.max(...parts);
  if (max === 0) return rgb;
  const f = PUNCH_TARGET / max;
  return parts.map((x) => Math.min(255, Math.round(x * f))).join(",");
}

export default function SpotifyWidget() {
  const [data, setData] = useState<NowPlaying>({ isPlaying: false });
  // True until the first /api/spotify response resolves — so we never flash the
  // idle state before we know what's playing.
  const [loading, setLoading] = useState(true);

  // Poll the API on mount + every 30s — but only while the tab is visible
  // (perf review P3-13). Polling stops when hidden and resumes with a fresh
  // fetch when it becomes visible again.
  useEffect(() => {
    let cancelled = false;
    let id: ReturnType<typeof setInterval> | undefined;

    async function load() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/spotify");
        const json = (await res.json()) as NowPlaying;
        if (cancelled) return;
        setData(json);
      } catch {
        // Network hiccup — keep the last good state on screen.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    function start() {
      load();
      clearInterval(id);
      id = setInterval(load, POLL_MS);
    }
    function stop() {
      clearInterval(id);
      id = undefined;
    }
    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const active = !loading && data.isPlaying;
  const isLive = active && (data.isCurrentlyPlaying ?? false);

  // Orion-style hover card (see the Orion app's fully-zoomed "song card").
  const cardTitle = active
    ? (data.track ?? "Playing")
    : loading
      ? "Spotify"
      : "Nothing playing";
  const cardArtist = active ? (data.artist ?? "") : "Spotify";
  const statusLabel = active
    ? isLive
      ? "Now playing"
      : data.isFallback
        ? "On repeat"
        : "Last played"
    : loading
      ? "Loading"
      : "Not playing";
  // Album-color treatment for the hover card (Orion-style), over the neomorphic
  // module surface. Falls back to neutral gray when no color is available; the
  // directional wash + colored bloom live in .song-card (globals.css), driven
  // by the --album-rgb var set below. Brightness-normalized so it pops.
  const albumRgb = punchyRgb((active && data.albumColor) || "128,128,128");

  return (
    <div className="group relative flex flex-col items-center max-xl:flex-row">
      {/*
        Hover element modeled on Orion's fully-zoomed-in "3rd level" song card:
        a rounded neomorphic container washed with the album's dominant color,
        showing album art, title + artist, and the playback status. Desktop
        only (hover), floats to the right of the rail.
      */}
      <div
        className="song-card pointer-events-none absolute left-[calc(100%+18px)] top-1/2 z-[95] hidden w-64 -translate-x-1.5 -translate-y-1/2 items-center gap-3 rounded-2xl bg-module px-3 py-2.5 opacity-0 transition duration-[var(--dur-fast)] ease-[var(--ease-standard)] group-hover:translate-x-0 group-hover:opacity-100 xl:flex"
        style={{ "--album-rgb": albumRgb } as CSSProperties}
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-well text-text-secondary">
          {active && data.albumArt ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.albumArt} alt="" className="h-full w-full object-cover" />
          ) : (
            <NoteGlyph />
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-sm font-semibold text-text-primary">
            {cardTitle}
          </span>
          {cardArtist && (
            <span className="truncate text-xs text-text-secondary">
              {cardArtist}
            </span>
          )}
        </div>
        <div className="ml-auto flex shrink-0 items-center">
          <span className="text-xs font-medium text-accent">{statusLabel}</span>
        </div>
      </div>

      {/* Album art + a live "equalizer" badge shown only while truly playing. */}
      <div className="relative" role="img" aria-label={statusLabel}>
        {/* Raised neomorphic plate with the cover pressed (recessed) into it,
            mirroring the raised-plate / recessed-screen layering used by the
            theme switch and playback controls elsewhere in the rail. */}
        <span
          aria-hidden="true"
          className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-module p-1.5 shadow-[var(--shadow-raised-sm)]"
        >
          <span className="relative grid h-full w-full place-items-center overflow-hidden rounded-[8px] bg-well text-text-secondary">
            {active && data.albumArt ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.albumArt}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <NoteGlyph />
            )}
            {/* Inset bevel — sinks the cover into the plate (the neomorphic
                "screen" recess), layered over the image. */}
            <span className="pointer-events-none absolute inset-0 rounded-[8px] shadow-[inset_2px_2px_5px_rgba(0,0,0,0.4),inset_-2px_-2px_4px_rgba(255,255,255,0.12)]" />
          </span>
        </span>
        {isLive && (
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-accent text-white shadow-[var(--shadow-raised-sm)]"
          >
            <span className="eq-bars">
              <span />
              <span />
              <span />
              <span />
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
