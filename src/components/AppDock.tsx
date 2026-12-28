"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SPRING } from "@/lib/motion";

interface AppItem {
  id: string;
  name: string;
  img: string;
  color: string;
  /** Solid tile background painted edge-to-edge behind the artwork (the geometry
      rounds the corners, so this avoids any transparent-corner rim). Use the
      sentinel "instagram" for the IG radial gradient. Defaults to `color`. */
  faceBg?: string;
  /** Fraction of the tile the source art is drawn at (centered). Keeps the mark
      on the flat face, clear of the beveled edge, so nothing looks clipped.
      Defaults to 0.82. PNG tiles ignore this (drawn full-bleed). */
  faceInset?: number;
}

const apps: AppItem[] = [
  { id: "claude", name: "Claude", img: "/icons/claude.svg", color: "#D97757", faceBg: "#D97757", faceInset: 0.74 },
  { id: "spotify", name: "Spotify", img: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%231ED760" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>`, color: "#1ED760", faceBg: "#000000", faceInset: 0.74 },
  { id: "linkedin", name: "LinkedIn", img: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="%230A66C2"/><path transform="translate(100,100) scale(0.7)" d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" fill="%23fff"/></svg>`, color: "#0A66C2", faceBg: "#0A66C2", faceInset: 0.82 },
  { id: "chatgpt", name: "ChatGPT", img: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%23ffffff" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>`, color: "#10A37F", faceBg: "#000000", faceInset: 0.6 },
  { id: "cinema4d", name: "Cinema 4D", img: "/icons/cinema4d.png", color: "#4A6CF7", faceBg: "#14161f" },
  { id: "blender", name: "Blender", img: "/icons/blender.webp", color: "#F5792A", faceBg: "#0f0f0f", faceInset: 0.72 },
  { id: "figma", name: "Figma", img: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><g transform="translate(68,38)"><path d="M60,0H30A30,30,0,0,0,30,60H60Z" fill="%23FF4B1F"/><path d="M60,0H90A30,30,0,0,1,90,60H60Z" fill="%23FF8A75"/><path d="M60,60H30A30,30,0,0,0,30,120H60Z" fill="%23B45FFF"/><circle cx="90" cy="90" r="30" fill="%2325D4FF"/><path d="M30,120H60V150A30,30,0,0,1,0,150V150A30,30,0,0,1,30,120Z" fill="%230FE89B"/></g></svg>`, color: "#A259FF", faceBg: "#0f0f0f", faceInset: 0.72 },
  { id: "instagram", name: "Instagram", img: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><radialGradient id="ig" cx="0.3" cy="1" r="1.1"><stop offset="0" stop-color="%23FEDA75"/><stop offset="0.28" stop-color="%23FA7E1E"/><stop offset="0.55" stop-color="%23D62976"/><stop offset="0.78" stop-color="%23962FBF"/><stop offset="1" stop-color="%234F5BD5"/></radialGradient></defs><rect width="256" height="256" rx="56" fill="url(%23ig)"/><g transform="translate(53,53) scale(6.25)" fill="%23fff"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></g></svg>`, color: "#D62976", faceBg: "instagram", faceInset: 0.84 },
  { id: "airbnb", name: "Airbnb", img: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.4" fill="%23FF385C"/><path fill="%23ffffff" transform="translate(3.12 3.12) scale(0.74)" d="M12.001 18.275c-1.353-1.697-2.148-3.184-2.413-4.457-.263-1.027-.16-1.848.291-2.465.477-.71 1.188-1.056 2.121-1.056s1.643.345 2.12 1.063c.446.61.558 1.432.286 2.465-.291 1.298-1.085 2.785-2.412 4.458zm9.601 1.14c-.185 1.246-1.034 2.28-2.2 2.783-2.253.98-4.483-.583-6.392-2.704 3.157-3.951 3.74-7.028 2.385-9.018-.795-1.14-1.933-1.695-3.394-1.695-2.944 0-4.563 2.49-3.927 5.382.37 1.565 1.352 3.343 2.917 5.332-.98 1.085-1.91 1.856-2.732 2.333-.636.344-1.245.558-1.828.609-2.679.399-4.778-2.2-3.825-4.88.132-.345.395-.98.845-1.961l.025-.053c1.464-3.178 3.242-6.79 5.285-10.795l.053-.132.58-1.116c.45-.822.635-1.19 1.351-1.643.346-.21.77-.315 1.246-.315.954 0 1.698.558 2.016 1.007.158.239.345.557.582.953l.558 1.089.08.159c2.041 4.004 3.821 7.608 5.279 10.794l.026.025.533 1.22.318.764c.243.613.294 1.222.213 1.858zm1.22-2.39c-.186-.583-.505-1.271-.9-2.094v-.03c-1.889-4.006-3.642-7.608-5.307-10.844l-.111-.163C15.317 1.461 14.468 0 12.001 0c-2.44 0-3.476 1.695-4.535 3.898l-.081.16c-1.669 3.236-3.421 6.843-5.303 10.847v.053l-.559 1.22c-.21.504-.317.768-.345.847C-.172 20.74 2.611 24 5.98 24c.027 0 .132 0 .265-.027h.372c1.75-.213 3.554-1.325 5.384-3.317 1.829 1.989 3.635 3.104 5.382 3.317h.372c.133.027.239.027.265.027 3.37.003 6.152-3.261 4.802-6.975z"/></svg>`, color: "#FF385C", faceBg: "#FF385C", faceInset: 0.72 },
];

// Each icon is 45px wide with 15px gaps. As the viewport narrows the fixed-width
// dock would overflow, so drop icons from the end one at a time — keeping the
// first (most-relevant) apps. Index-aligned with `apps`; blank = always visible.
const DOCK_HIDE_AT = [
  "", // Claude
  "", // Spotify
  "", // LinkedIn
  "max-[360px]:hidden", // ChatGPT
  "max-[420px]:hidden", // Cinema 4D
  "max-[480px]:hidden", // Blender
  "max-[540px]:hidden", // Figma
  "max-[600px]:hidden", // Instagram
  "max-[660px]:hidden", // Airbnb
];

const ICON = 45; // css px per key (matches the slot size)

// ───────────────────────────────────────────────────────────────────────────
// Texture baking — rasterize each logo to a square canvas so it can face a key.
// viewBox-only SVGs have no intrinsic size and rasterize to nothing, so we force
// a width/height onto the root before loading them as an <img>.
// ───────────────────────────────────────────────────────────────────────────
const TEX = 512;

function svgSourceOf(img: string): string | null {
  if (img.startsWith("data:image/svg+xml,")) {
    return decodeURIComponent(img.slice("data:image/svg+xml,".length));
  }
  return null; // file url — fetched below
}

function sizedSvgDataUri(svgText: string): string {
  // Inject width/height on the root <svg> so it rasterizes at TEX px.
  const withSize = svgText.replace(
    /<svg([^>]*?)>/,
    (m, attrs) =>
      /\bwidth=/.test(attrs)
        ? `<svg${attrs}>`
        : `<svg${attrs} width="${TEX}" height="${TEX}">`
  );
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(withSize);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}

// Instagram's bottom-left radial brand gradient, painted edge-to-edge.
function paintInstagram(ctx: CanvasRenderingContext2D) {
  const g = ctx.createRadialGradient(
    TEX * 0.3, TEX, 0,
    TEX * 0.3, TEX, TEX * 1.1
  );
  g.addColorStop(0, "#FEDA75");
  g.addColorStop(0.28, "#FA7E1E");
  g.addColorStop(0.55, "#D62976");
  g.addColorStop(0.78, "#962FBF");
  g.addColorStop(1, "#4F5BD5");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TEX, TEX);
}

async function bakeFaceTexture(app: AppItem): Promise<THREE.CanvasTexture> {
  // Resolve the SVG/PNG source into an <img> at TEX resolution.
  let img: HTMLImageElement;
  const inline = svgSourceOf(app.img);
  const isPng = app.img.endsWith(".png");
  if (inline) {
    img = await loadImage(sizedSvgDataUri(inline));
  } else if (app.img.endsWith(".svg")) {
    const txt = await fetch(app.img).then((r) => r.text());
    img = await loadImage(sizedSvgDataUri(txt));
  } else {
    img = await loadImage(app.img);
  }

  const c = document.createElement("canvas");
  c.width = TEX;
  c.height = TEX;
  const ctx = c.getContext("2d")!;

  // 1. Solid tile, edge-to-edge — the key geometry rounds the corners, so there
  //    is no transparent-corner rim and nothing for the bevel to clip.
  if (app.faceBg === "instagram") {
    paintInstagram(ctx);
  } else {
    ctx.fillStyle = app.faceBg ?? app.color;
    ctx.fillRect(0, 0, TEX, TEX);
  }

  // 2. The artwork. PNG tiles are full-bleed; everything else is drawn inset so
  //    the mark stays on the flat face, clear of the beveled edge. Inset art is
  //    contain-fit (aspect preserved) so non-square marks don't stretch.
  if (isPng) {
    ctx.drawImage(img, 0, 0, TEX, TEX);
  } else {
    const box = TEX * (app.faceInset ?? 0.82);
    const iw = img.naturalWidth || img.width || TEX;
    const ih = img.naturalHeight || img.height || TEX;
    const scale = Math.min(box / iw, box / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, (TEX - dw) / 2, (TEX - dh) / 2, dw, dh);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ───────────────────────────────────────────────────────────────────────────
// Geometry — a rounded-rect prism with a soft bevel. The bevel is what catches
// the key light and reads as the neomorphic edge.
// ───────────────────────────────────────────────────────────────────────────
function roundedTileShape(size: number, radius: number): THREE.Shape {
  const h = size / 2;
  const r = Math.min(radius, h);
  const s = new THREE.Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

function buildKeyGeometry(size: number): THREE.ExtrudeGeometry {
  const depth = size * 0.24;
  // A bigger, rounder bevel is the single biggest "injection-molded plastic"
  // tell — it gives the edge a fat radius that smears the environment reflection
  // into a soft highlight instead of a hard CSS-looking corner.
  const bevel = size * 0.06;
  const shape = roundedTileShape(size, size * 0.24);
  const half = size / 2;
  const uvGen: THREE.UVGenerator = {
    generateTopUV(_g, v, a, b, c) {
      const map = (i: number) =>
        new THREE.Vector2((v[i * 3] + half) / size, (v[i * 3 + 1] + half) / size);
      return [map(a), map(b), map(c)];
    },
    generateSideWallUV() {
      // Walls use the solid side material (no map) — uvs are irrelevant.
      const z = new THREE.Vector2(0, 0);
      return [z, z.clone(), z.clone(), z.clone()];
    },
  };
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 12, // smooth, high-poly rounded edge
    curveSegments: 24, // smooth corners
    UVGenerator: uvGen,
  });
  geo.translate(0, 0, -(depth + bevel * 2) / 2); // center in Z so tilt pivots on center
  geo.computeVertexNormals();
  return geo;
}

function darken(hex: string, f: number): THREE.Color {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return c;
}

// Radial glow sprite texture (white → transparent), reused for every icon halo.
function makeGlowTexture(): THREE.CanvasTexture {
  const S = 128;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Springs matching lib/motion, integrated per frame. `snappy` drives the clicky
// hover magnify/tilt; `enter` is the weightier mount "pop" (shared with the
// reveal-card entrance) used for the staggered appear-in.
type SpringCfg = { stiffness: number; damping: number; mass: number };
const SNAP: SpringCfg = SPRING.snappy;
// Entrance "pop": deliberately under-damped (ratio ≈ 0.43) so each key grows up
// from nothing, overshoots past full size, and settles back — a real pop, not a
// cross-fade. (SPRING.enter is too damped to read as a pop on a scale channel.)
const POP: SpringCfg = { stiffness: 240, damping: 13, mass: 1 };
function stepSpring(
  x: number,
  v: number,
  target: number,
  dt: number,
  s: SpringCfg = SNAP
) {
  const a = (-s.stiffness * (x - target) - s.damping * v) / s.mass;
  const nv = v + a * dt;
  const nx = x + nv * dt;
  return [nx, nv] as const;
}

// Entrance stagger between keys, in ms — a touch more than staggerItem's 0.07s so
// the left-to-right wave of keys popping in is clearly readable.
const APPEAR_STAGGER = 95;

interface KeyState {
  mesh: THREE.Mesh;
  glow: THREE.Sprite;
  baseX: number;
  baseY: number;
  size: number;
  // animated + velocities
  lift: number;
  liftV: number;
  tx: number; // tilt about X
  txV: number;
  ty: number; // tilt about Y
  tyV: number;
  targetLift: number;
  targetTx: number;
  targetTy: number;
  // Entrance: 0 = hidden (sunk + scaled to nothing), 1 = settled. Springs up
  // with a per-key stagger once the dock card does its key-release reveal.
  appear: number;
  appearV: number;
  appearTarget: number;
  appearDelay: number; // ms after the reveal before this key starts rising
}

function Dock3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    // Non-null-typed alias so TS keeps the type inside the nested closures below.
    const canvas: HTMLCanvasElement = canvasRef.current;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return; // leave the static DOM icons visible

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        premultipliedAlpha: false,
      });
    } catch {
      return; // no WebGL → DOM fallback stays
    }

    // Lighter on phones/tablets (coarse pointer): WebGL + env + shadows is heavy,
    // so cap the pixel ratio lower there.
    const isTouch =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Filmic tone mapping is what separates a "rendered" look from a flat WebGL
    // one. Neutral (Khronos PBR Neutral) is the product-viz choice — it rolls
    // off highlights like film but preserves brand hue/saturation.
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();

    // Image-based lighting — a soft studio room baked to a PMREM probe. This is
    // the big realism lever: the clearcoat reflects the room's light/shadow
    // gradients (real reflections + ambient fill) instead of a single flat spec,
    // which is exactly what sells an Octane/Redshift studio-render look.
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    // Dim the IBL so the reflections stay as crisp highlights on the coat while
    // the saturated brand color underneath reads through (full-strength env
    // washes the faces pastel).
    scene.environmentIntensity = 0.58;

    const camera = new THREE.PerspectiveCamera(26, 1, 1, 4000);

    // The env map does most of the fill; one bright key light from the top-left
    // (matching the --shadow-raised highlight) adds the hot specular + casts the
    // soft contact shadow. Ambient is tiny — just lifts the deepest shadow.
    const ambient = new THREE.AmbientLight(0xffffff, 0.16);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.castShadow = true;
    key.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
    key.shadow.radius = 9;
    key.shadow.blurSamples = 20;
    key.shadow.bias = -0.0015;
    key.shadow.normalBias = 0.5;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe6ff, 0.35);
    scene.add(fill);

    // Floor plane that only catches shadows — transparent elsewhere so the DOM
    // well shows through, giving each key a soft neomorphic drop shadow.
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.26 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), shadowMat);
    floor.receiveShadow = true;
    floor.position.z = -ICON * 0.28;
    scene.add(floor);

    const geometry = buildKeyGeometry(ICON);
    const glowTex = makeGlowTexture();

    const readTheme = () =>
      document.documentElement.getAttribute("data-theme") === "dark";

    const keys: (KeyState | null)[] = apps.map(() => null);
    const sideMats: THREE.MeshStandardMaterial[] = [];
    let disposed = false;

    // The keys start hidden and spring in when the dock card does its key-release
    // reveal (the container push-up) — see the MutationObserver below. Decoupled
    // from texture-load timing: if the card already revealed when textures finish,
    // the entrance still plays (with its stagger intact).
    let appearing = false;
    let appearStart = 0;
    let keysReady = false;
    let appearPending = false;
    function startAppear() {
      if (appearing) return;
      if (!keysReady) {
        appearPending = true; // play as soon as the keys exist
        return;
      }
      appearing = true;
      appearStart = -1; // sentinel: the stagger clock starts on the first rendered
      //                   frame (below), NOT now — otherwise a jank frame between
      //                   the reveal and the first paint eats the leading keys'
      //                   delays and they all snap in together.
      requestRender();
    }
    // Sync the keys' entrance to the dock CARD's key-release reveal — the moment the
    // neomorphic container "pushes up" (same reveal the rail + case-study cards use,
    // driven by useKeyReleaseReveal flipping data-revealed). So the icons pop in as
    // the container rises, not on a separate/later scroll line. Decoupled from
    // texture timing via keysReady/appearPending (startAppear no-ops until keys exist).
    const revealCard = canvas.closest(".reveal-card") as HTMLElement | null;
    const revealObs = revealCard
      ? new MutationObserver(() => {
          if (revealCard.dataset.revealed === "true") {
            startAppear();
            revealObs?.disconnect();
          }
        })
      : null;
    if (revealCard) {
      revealObs!.observe(revealCard, {
        attributes: true,
        attributeFilter: ["data-revealed"],
      });
    }

    // Build all keys once the face textures are baked.
    Promise.all(apps.map(bakeFaceTexture)).then((textures) => {
      if (disposed) return;
      apps.forEach((app, i) => {
        // Glossy enamel: a colored base under a full clearcoat. The coat is what
        // catches the env reflections + the key highlight = "wet", polished,
        // injection-molded plastic.
        const faceMat = new THREE.MeshPhysicalMaterial({
          map: textures[i],
          roughness: 0.4,
          metalness: 0.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.09, // tight, sharp highlight streak (not a wash)
          envMapIntensity: 0.75,
          ior: 1.5,
          reflectivity: 0.5,
          sheen: 0.28,
          sheenRoughness: 0.6,
          sheenColor: new THREE.Color(0xffffff),
        });
        const sideBase =
          app.faceBg && app.faceBg.startsWith("#") ? app.faceBg : app.color;
        const sideMat = new THREE.MeshPhysicalMaterial({
          color: darken(sideBase, 0.78),
          roughness: 0.5,
          metalness: 0.0,
          clearcoat: 0.85,
          clearcoatRoughness: 0.22,
          envMapIntensity: 1.0,
        });
        sideMats.push(sideMat);
        const mesh = new THREE.Mesh(geometry, [faceMat, sideMat]);
        mesh.castShadow = true;
        mesh.visible = false;
        scene.add(mesh);

        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: new THREE.Color(app.color),
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            depthTest: false,
          })
        );
        glow.scale.set(ICON * 2.2, ICON * 2.2, 1);
        glow.visible = false;
        scene.add(glow);

        keys[i] = {
          mesh,
          glow,
          baseX: 0,
          baseY: 0,
          size: ICON,
          lift: 0,
          liftV: 0,
          tx: 0,
          txV: 0,
          ty: 0,
          tyV: 0,
          targetLift: 0,
          targetTx: 0,
          targetTy: 0,
          appear: 0,
          appearV: 0,
          appearTarget: 0,
          appearDelay: i * APPEAR_STAGGER,
        };
      });
      layout();
      setReady(true);
      keysReady = true;
      // If the card already revealed (push-up happened) before textures finished —
      // fast scroll, or revealPending set — play the entrance now with the stagger.
      if (appearPending || revealCard?.dataset.revealed === "true" || !revealCard) {
        appearing = true;
        appearStart = -1; // clock starts on the first rendered frame (see startAppear)
      }
      requestRender();
    });

    // ── Layout: size + place the canvas with ABSOLUTE positioning inside the
    // relative row container, and map each slot's center (via scroll-independent
    // offsetLeft/Top, not getBoundingClientRect) into world space. Because the
    // canvas is in normal document flow it scrolls WITH the page — no per-scroll
    // repositioning, which is what made the keys lag/detach from the well on
    // mobile momentum scroll. Headroom above the row lets the lifted keys show.
    let cw = 0;
    let ch = 0;
    // Headroom around the row so a fully-hovered END icon (lift + 1.1 scale + tilt
    // toward the cursor + pop-toward-camera + the ~99px glow sprite) isn't clipped
    // by the canvas edge. 18px was far too tight — the first/last keys overran it.
    const padX = 48;
    const padTop = 54;
    const padBot = 20;
    function layout() {
      const container = slotRefs.current[0]?.parentElement;
      if (!container) return;

      cw = container.offsetWidth + padX * 2;
      ch = container.offsetHeight + padTop + padBot;
      canvas.style.position = "absolute";
      canvas.style.left = `${-padX}px`;
      canvas.style.top = `${-padTop}px`;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      renderer.setSize(cw, ch, false);

      // Perspective camera sized so world units == css px at the z=0 plane.
      const fovRad = (camera.fov * Math.PI) / 180;
      const dist = ch / 2 / Math.tan(fovRad / 2);
      camera.aspect = cw / ch;
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      // Light positions relative to the row (top-left key light).
      key.position.set(-cw * 0.4, ch * 0.6, dist * 0.9);
      key.target.position.set(0, 0, 0);
      scene.add(key.target);
      const sc = key.shadow.camera as THREE.OrthographicCamera;
      sc.left = -cw / 2 - 40;
      sc.right = cw / 2 + 40;
      sc.top = ch / 2 + 40;
      sc.bottom = -ch / 2 - 40;
      sc.near = 1;
      sc.far = dist * 3;
      sc.updateProjectionMatrix();
      fill.position.set(cw * 0.4, -ch * 0.5, dist * 0.8);

      slotRefs.current.forEach((s, i) => {
        const k = keys[i];
        if (!k) return;
        // offsetWidth 0 => the slot is display:none (dropped by DOCK_HIDE_AT).
        if (!s || s.offsetWidth === 0) {
          k.mesh.visible = false;
          k.glow.visible = false;
          return;
        }
        k.mesh.visible = true;
        // slot center in container coords -> canvas-local px -> world px (+Y up).
        const localX = s.offsetLeft + s.offsetWidth / 2 + padX;
        const localY = s.offsetTop + s.offsetHeight / 2 + padTop;
        k.baseX = localX - cw / 2;
        k.baseY = -(localY - ch / 2);
        k.size = s.offsetWidth;
      });
    }

    // ── Pointer → lift via raycast ──
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let pointerInside = false;

    // Raycast at a client point and lift+tilt the hit key (clear the rest). On a
    // touchscreen there's no cursor to track/drag, so a TAP (pointerdown) does the
    // lift and lifting ends on release; on a mouse it's driven by hover.
    function liftAt(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);
      const meshes = keys.filter((k) => k && k.mesh.visible).map((k) => k!.mesh);
      const hit = ray.intersectObjects(meshes, false)[0];
      keys.forEach((k) => {
        if (!k) return;
        if (hit && k.mesh === hit.object) {
          const local = k.mesh.worldToLocal(hit.point.clone());
          const nx = THREE.MathUtils.clamp(local.x / (k.size / 2), -1, 1);
          const ny = THREE.MathUtils.clamp(local.y / (k.size / 2), -1, 1);
          k.targetLift = 1;
          k.targetTy = nx * 0.33; // rotate about Y toward horizontal pointer
          k.targetTx = -ny * 0.33; // rotate about X toward vertical pointer
        } else {
          k.targetLift = 0;
          k.targetTx = 0;
          k.targetTy = 0;
        }
      });
      // While an icon is lifted, float the canvas ABOVE the section's arrow button
      // (z-[4]) so an end icon (Airbnb) reads in front of it; at rest drop BELOW it
      // so the arrow stays clickable.
      canvas.style.zIndex = hit ? "5" : "3";
      requestRender();
      return !!hit;
    }
    function releaseAll() {
      keys.forEach((k) => {
        if (!k) return;
        k.targetLift = 0;
        k.targetTx = 0;
        k.targetTy = 0;
      });
      canvas.style.zIndex = "3"; // drop below the arrow → arrow clickable again
      requestRender();
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType === "touch") return; // touch uses tap, not move (keeps scroll)
      pointerInside = true;
      liftAt(e.clientX, e.clientY);
    }
    function onPointerLeave(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      pointerInside = false;
      releaseAll();
    }
    // Touch tap = a one-shot "jump": the key pops up on tap and auto-settles a beat
    // later, so even a quick tap shows the full up-and-down (not a half-rise cut off
    // by pointerup). Not preventing default keeps the page scrollable.
    let tapTimer = 0;
    function onPointerDown(e: PointerEvent) {
      if (e.pointerType !== "touch") return;
      window.clearTimeout(tapTimer);
      if (liftAt(e.clientX, e.clientY)) {
        tapTimer = window.setTimeout(releaseAll, 230);
      }
    }
    function onPointerCancel(e: PointerEvent) {
      if (e.pointerType !== "touch") return; // scroll stole the gesture → drop now
      window.clearTimeout(tapTimer);
      releaseAll();
    }
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointercancel", onPointerCancel);

    // ── Render loop with idle-stop ──
    let raf = 0;
    let running = false;
    let last = performance.now();
    const EPS = 0.0008;

    function requestRender() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function frame(now: number) {
      let frameDt = (now - last) / 1000;
      last = now;
      if (frameDt > 0.1) frameDt = 0.1; // ignore huge gaps (tab was backgrounded)
      // Start the entrance clock on this first frame (not when the trigger fired),
      // so a jank frame between the reveal and first paint can't swallow the
      // leading keys' stagger. Also keep this frame's step small so the first keys
      // don't fast-forward through the pop.
      if (appearing && appearStart < 0) {
        appearStart = now;
        frameDt = Math.min(frameDt, 1 / 60);
      }
      // Integrate the springs in small fixed sub-steps so they're frame-rate
      // independent and don't numerically over-damp — this is what lets the pop
      // actually GROW from zero + overshoot instead of snapping in one big step.
      const steps = Math.max(1, Math.ceil(frameDt / (1 / 120)));
      const h = frameDt / steps;
      let active = false;

      keys.forEach((k) => {
        if (!k) return;
        // Release this key's entrance once its staggered delay elapses — before the
        // visibility guard, so a key that isn't laid out yet still gets its target
        // set and plays once it becomes visible.
        if (appearing && now - appearStart >= k.appearDelay) k.appearTarget = 1;
        if (!k.mesh.visible) return;

        for (let st = 0; st < steps; st++) {
          [k.lift, k.liftV] = stepSpring(k.lift, k.liftV, k.targetLift, h);
          [k.tx, k.txV] = stepSpring(k.tx, k.txV, k.targetTx, h);
          [k.ty, k.tyV] = stepSpring(k.ty, k.tyV, k.targetTy, h);
          [k.appear, k.appearV] = stepSpring(k.appear, k.appearV, k.appearTarget, h, POP);
        }

        const appear = Math.max(0, k.appear);
        const lift = k.lift;
        const liftPx = lift * ICON * 0.58; // ~26px at full lift
        const popZ = lift * ICON * 0.5;
        // Entrance rises a little on the elevation axis as it scales up (scale is
        // the star of the pop; the rise just reinforces it).
        const sink = (1 - appear) * ICON * 0.35;
        const s = (1 + lift * 0.1) * appear;
        k.mesh.position.set(k.baseX, k.baseY + liftPx - sink, popZ);
        k.mesh.scale.setScalar(s);
        k.mesh.rotation.set(k.tx, k.ty, 0);

        const gm = k.glow.material as THREE.SpriteMaterial;
        const go = Math.max(0, lift) * appear * 0.6;
        gm.opacity = go;
        k.glow.visible = go > 0.005;
        k.glow.position.set(k.baseX, k.baseY + liftPx - sink, popZ - ICON * 0.3);

        if (
          Math.abs(k.lift - k.targetLift) > EPS ||
          Math.abs(k.liftV) > EPS ||
          Math.abs(k.tx - k.targetTx) > EPS ||
          Math.abs(k.ty - k.targetTy) > EPS ||
          Math.abs(k.txV) > EPS ||
          Math.abs(k.tyV) > EPS ||
          Math.abs(k.appear - k.appearTarget) > EPS ||
          Math.abs(k.appearV) > EPS
        ) {
          active = true;
        }
      });

      // Keep spinning the loop while the staggered entrance is still rolling out
      // (later keys' delays may not have elapsed yet even if current ones settled).
      if (appearing && keys.some((k) => k && k.appearTarget < 1)) active = true;

      renderer.render(scene, camera);

      if (active || pointerInside) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false; // settle — stop burning frames until next interaction
      }
    }

    // ── Reactivity: resize / theme. No scroll listener needed — the canvas is in
    // document flow (absolute) and scrolls with the page on its own.
    const ro = new ResizeObserver(() => {
      layout();
      requestRender();
    });
    const slotParent = slotRefs.current[0]?.parentElement;
    if (slotParent) ro.observe(slotParent);
    const onResize = () => {
      layout();
      requestRender();
    };
    window.addEventListener("resize", onResize);

    const themeObs = new MutationObserver(() => {
      // side tint uses brand color, so nothing to re-tint, but re-render in case
      // ambient/fill ever key off theme in future tuning.
      requestRender();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(tapTimer);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      themeObs.disconnect();
      revealObs?.disconnect();
      geometry.dispose();
      glowTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      keys.forEach((k) => {
        if (!k) return;
        (k.mesh.material as THREE.Material[]).forEach((m) => {
          const mm = m as THREE.MeshStandardMaterial;
          mm.map?.dispose();
          mm.dispose();
        });
        (k.glow.material as THREE.SpriteMaterial).dispose();
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ position: "relative", display: "flex", gap: 15, alignItems: "center" }}>
      {/* DOM slots: define layout + responsive hide-at + serve as the fallback
          (and the geometry measurement source for the 3D scene). */}
      {apps.map((app, i) => (
        <div
          key={app.id}
          ref={(el) => {
            slotRefs.current[i] = el;
          }}
          className={DOCK_HIDE_AT[i] ?? ""}
          style={{ width: ICON, height: ICON, position: "relative" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={app.name}
            src={app.img}
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{
              width: ICON,
              height: ICON,
              borderRadius: 10,
              objectFit: "contain",
              pointerEvents: "none",
              boxShadow: "var(--shadow-raised-sm)",
              opacity: ready ? 0 : 1,
              transition: "opacity 0.25s ease",
            }}
          />
        </div>
      ))}
      {/* The 3D layer — absolutely positioned over the row (sized/placed in
          layout()), so it scrolls with the page. touch-action pan-y keeps vertical
          page scroll working when a finger lands on the canvas (taps still lift). */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          pointerEvents: ready ? "auto" : "none",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.25s ease",
          touchAction: "pan-y",
          zIndex: 3,
        }}
      />
    </div>
  );
}

export function AppDock() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        maxWidth: "100%",
        backgroundColor: "transparent",
        userSelect: "none",
        WebkitUserSelect: "none",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        padding: "24px 12px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            background: "var(--well)",
            borderRadius: 20,
            padding: 15,
            display: "flex",
            gap: 15,
            alignItems: "center",
            position: "relative",
            boxShadow: "var(--shadow-recessed)",
          }}
        >
          <Dock3D />
        </div>
      </div>
    </div>
  );
}
