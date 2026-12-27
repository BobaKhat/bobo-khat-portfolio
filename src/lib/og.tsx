import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Shared Open Graph / Twitter card renderer. Used by every opengraph-image /
// twitter-image route. Each card is built to read as a crop of the actual
// site: light surface + dotted grid, the hero's heavy Inter headline, and the
// site's neomorphic pills/panels — all pulled from globals.css tokens.

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ─── Site tokens (light mode, from globals.css :root) ───────────────────
const SURFACE = "#f6f6f5";
const MODULE = "#e4e4e6";
const INK = "#1a1a1a";
const MUTED = "#777777";
const ACCENT = "#e85d2c";

// --shadow-raised (light) — used on the project visual panel.
const SHADOW =
  "5px 5px 10px rgba(0,0,0,0.22), 14px 14px 28px rgba(0,0,0,0.08), -6px -6px 15px rgba(255,255,255,0.95), inset 2px 2px 3px rgba(255,255,255,1), inset -2px -2px 4px rgba(0,0,0,0.07)";

// ─── Dark tokens (from globals.css :root[data-theme="dark"]) — used by the home
//     card, which leads with the 3D app dock on the site's dark surface. ───────
const D_SURFACE = "#1a1a1a";
const D_MODULE = "#242424";
const D_INK = "#e8e6e3";
const D_MUTED = "#8c8c8c";
// --shadow-raised (dark) outer drop only (the inset bevel sits under the image).
const D_SHADOW =
  "8px 10px 28px rgba(0,0,0,0.6), -4px -4px 12px rgba(255,255,255,0.03)";
const D_DOT_TILE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='1.2' cy='1.2' r='1.2' fill='rgba(255,255,255,0.06)'/></svg>\")";

// .dot-grid — radial-gradient(rgba(0,0,0,0.07) 1px, transparent 1.5px) on a
// 24px grid, as a tiled SVG data URI (reliable in Satori).
const DOT_TILE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='1.2' cy='1.2' r='1.2' fill='rgba(0,0,0,0.07)'/></svg>\")";

async function fonts() {
  const [black, extraBold, medium] = await Promise.all([
    readFile(join(process.cwd(), "src/lib/fonts/Inter-Black.woff")),
    readFile(join(process.cwd(), "src/lib/fonts/Inter-ExtraBold.woff")),
    readFile(join(process.cwd(), "src/lib/fonts/Inter-Medium.woff")),
  ]);
  return [
    { name: "Inter", data: black, weight: 900 as const, style: "normal" as const },
    { name: "Inter", data: extraBold, weight: 800 as const, style: "normal" as const },
    { name: "Inter", data: medium, weight: 500 as const, style: "normal" as const },
  ];
}

// Read a /public image as a data URI (embeds at build time). null if missing.
async function publicImageDataUri(path: string): Promise<string | null> {
  try {
    const buf = await readFile(join(process.cwd(), "public", path));
    const ext = path.split(".").pop()?.toLowerCase();
    const mime =
      ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function Surface({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: SURFACE,
        backgroundImage: DOT_TILE,
        backgroundRepeat: "repeat",
        backgroundPosition: "center",
        fontFamily: "Inter",
      }}
    >
      {children}
    </div>
  );
}

export async function homeImage() {
  // The 3D app dock, pre-rendered from the live site (Satori can't run WebGL).
  const dock = await publicImageDataUri("og/dock.png");
  const DOCK_W = 940;
  const DOCK_H = Math.round((DOCK_W * 188) / 1160); // keep the capture's aspect

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          backgroundColor: D_SURFACE,
          backgroundImage: D_DOT_TILE,
          backgroundRepeat: "repeat",
          backgroundPosition: "center",
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 104,
            fontWeight: 900,
            color: D_INK,
            letterSpacing: "-0.045em",
            lineHeight: 1,
          }}
        >
          Bobo Khat
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 34,
            fontWeight: 500,
            color: D_MUTED,
            marginTop: 16,
          }}
        >
          {"Product Designer & Builder"}
        </div>

        {/* The hero: the glossy 3D app dock, floated like a raised card. */}
        {dock && (
          <div
            style={{
              display: "flex",
              marginTop: 54,
              width: DOCK_W,
              height: DOCK_H,
              borderRadius: 26,
              overflow: "hidden",
              backgroundColor: D_MODULE,
              boxShadow: D_SHADOW,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dock}
              width={DOCK_W}
              height={DOCK_H}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              alt=""
            />
          </div>
        )}

        <div
          style={{
            position: "absolute",
            bottom: 40,
            right: 54,
            display: "flex",
            fontSize: 26,
            fontWeight: 600,
            color: ACCENT,
          }}
        >
          bobokhat.com
        </div>
      </div>
    ),
    { ...size, fonts: await fonts() },
  );
}

export async function projectImage({
  title,
  subtitle,
  heroPath,
  fit = "cover",
  // When set, the visual panel is sized to this aspect ratio (w/h) and fitted
  // within the right-side box, so the whole image shows (use with fit:"contain").
  // Omit to keep the default tall panel (center-cropped cover).
  panelAspect,
}: {
  title: string;
  subtitle: string;
  heroPath?: string;
  fit?: "cover" | "contain";
  panelAspect?: number;
}) {
  const hero = heroPath ? await publicImageDataUri(heroPath) : null;

  // Panel geometry. Default: the tall portrait panel (Orion, Visual). With
  // panelAspect: fit a rectangle of that aspect into the right-side box,
  // right-aligned and vertically centred, so the full image is visible.
  const RIGHT_EDGE = 1148;
  const MAX_W = 560;
  const MAX_H = 510;
  const CENTER_Y = 315;
  let panelW = 500;
  let panelH = 510;
  let panelX = 644;
  let panelY = 60;
  if (panelAspect) {
    if (panelAspect >= MAX_W / MAX_H) {
      panelW = MAX_W;
      panelH = Math.round(MAX_W / panelAspect);
    } else {
      panelH = MAX_H;
      panelW = Math.round(MAX_H * panelAspect);
    }
    panelX = RIGHT_EDGE - panelW;
    panelY = Math.round(CENTER_Y - panelH / 2);
  }
  // Shrink the title just enough that its longest (unbreakable) word fits the
  // left column, so a long name like "Advertisement" can't overflow into the
  // panel. Short names keep the big 82px size. ~0.56em/char for Inter Black.
  const colText = (hero ? 600 : 1200) - 64 * 2;
  const longestWord = Math.max(...title.split(" ").map((w) => w.length));
  const titleSize = Math.min(82, Math.floor(colText / (longestWord * 0.56)));
  return new ImageResponse(
    (
      <Surface>
        {/* Left: project name (heavy, tight) + subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: hero ? 600 : 1200,
            padding: "72px 64px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              fontWeight: 900,
              color: INK,
              letterSpacing: "-0.04em",
              lineHeight: 0.95,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              fontWeight: 500,
              color: MUTED,
              marginTop: 22,
              lineHeight: 1.3,
            }}
          >
            {subtitle}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 56,
              left: 64,
              display: "flex",
              fontSize: 24,
              fontWeight: 500,
            }}
          >
            <span style={{ color: INK }}>Bobo Khat</span>
            <span style={{ color: MUTED, margin: "0 10px" }}>·</span>
            <span style={{ color: ACCENT }}>bobokhat.com</span>
          </div>
        </div>

        {/* Right: the visual inside a neomorphic panel, like the homepage cards */}
        {hero && (
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: panelX,
              top: panelY,
              width: panelW,
              height: panelH,
              padding: 18,
              borderRadius: 28,
              backgroundColor: MODULE,
              boxShadow: SHADOW,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hero}
              width={panelW - 36}
              height={panelH - 36}
              style={{ width: "100%", height: "100%", objectFit: fit, borderRadius: 16 }}
              alt=""
            />
          </div>
        )}
      </Surface>
    ),
    { ...size, fonts: await fonts() },
  );
}
