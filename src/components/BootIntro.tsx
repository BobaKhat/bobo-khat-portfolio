"use client";

import { useEffect, useRef, useState } from "react";

/*
  Boot splash — a WebGL "powering on" intro (Apple-Intelligence feel) played once
  on the homepage load. It does NOT draw a line/sweep: it refracts a designed
  brand layer (surface + dot grid + the "Bobo Khat" wordmark, drawn to a texture)
  with an expanding ripple, a resolving pixelation ("pixels coming together"),
  an RGB chromatic split, and a wave-revealed edge glow. When the distortion
  settles, the whole canvas crossfades out to reveal the live page underneath.

  A web page can't refract the real screen (no backdrop texture in WebGL), so we
  refract a layer we control — see DESIGN_SYSTEM decision. Reduced motion or no
  WebGL → the splash is skipped entirely (the page just shows).

  Debug: set window.__bootFreeze = <seconds> in the console to pin the timeline
  to a single frame for inspection.
*/

const DPR_CAP = 2;
// Hand off right as the pulse clears (~0.95s), then crossfade the (now plain,
// dotted) scene into the page so everything pops in right after.
const DURATION = 1.0; // seconds until the crossfade-out + handoff
const FADE_MS = 450; // crossfade-out duration

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform vec2 u_origin;
uniform float u_time;
uniform float u_pixel;      // 0 blocky -> 1 sharp
uniform float u_intensity;  // glow intensity
uniform vec3 u_accent;      // brand accent, normalized rgb
uniform sampler2D u_tex;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float sdRoundBox(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  vec2 fuv = vec2(v_uv.x, 1.0 - v_uv.y);  // top-left origin
  vec2 p = fuv * u_res;

  // 1. The original punchy ripple — sweeps from the origin and fades by ~0.95s.
  vec2 v = p - u_origin;
  float d = length(v);
  vec2 n = v / max(d, 0.001);
  float front = u_time * length(u_res) / 0.85;
  float x = d - front;
  float width = 170.0;
  float env = exp(-(x * x) / (width * width));
  float decay = exp(-2.4 * u_time) * (1.0 - smoothstep(0.75, 0.95, u_time));
  float wave = sin(x * 0.020) * env * decay;
  vec2 offset = n * wave * 48.0;

  // 2. Pixelation that resolves over time (big blocks -> 1px).
  float block = mix(28.0, 1.0, u_pixel);
  vec2 basePix = (floor((p - offset) / block) + 0.5) * block;

  // 3. Refraction with RGB chromatic split (top-left sampling, no flip).
  vec3 scene;
  scene.r = texture2D(u_tex, (basePix - offset * 0.80) / u_res).r;
  scene.g = texture2D(u_tex, (basePix - offset * 1.00) / u_res).g;
  scene.b = texture2D(u_tex, (basePix - offset * 1.20) / u_res).b;

  // 4. Colour is ONLY the travelling wavefront's own soft accent light — a band
  //    that sweeps through and fades with the ripple. No edge/bezel glow, so the
  //    pulse never catches on the border; it just passes and disappears. A little
  //    noise gives the band organic brightness.
  // No colour pulse — the only effect is the refraction sweep (the dots bend +
  // chromatic-split as the wavefront passes), resolving to the plain dotted
  // surface. u_accent / u_intensity are intentionally unused now.
  vec3 col = scene;
  col += (hash(p + u_time) - 0.5) / 255.0; // dither to kill banding
  gl_FragColor = vec4(col, 1.0);
}`;

function smoothClamp(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/** Draw the designed brand layer (surface + dots + wordmark) to a 2D canvas. */
function paintScene(
  w: number,
  h: number,
  dpr: number,
  centerY = h / 2
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const css = getComputedStyle(document.documentElement);
  const surface = css.getPropertyValue("--surface").trim() || "#1a1a1a";
  const dot = css.getPropertyValue("--dot").trim() || "rgba(255,255,255,0.055)";
  const textColor = css.getPropertyValue("--text-primary").trim() || "#e8e6e3";

  // Surface
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, w, h);

  // Dot grid (matches .dot-grid: 24px spacing, centered)
  const sp = 24 * dpr;
  ctx.fillStyle = dot;
  const offX = (w / 2) % sp;
  const offY = (h / 2) % sp;
  for (let y = offY; y < h; y += sp) {
    for (let x = offX; x < w; x += sp) {
      ctx.beginPath();
      ctx.arc(x, y, 1 * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Wordmark — the name materializes: it refracts/distorts (and chromatic-splits)
  // as the wave passes, then resolves sharp before the crossfade into the page.
  const size = Math.round(Math.min(w, h * 1.4) * 0.12);
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 ${size}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif`;
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${-0.03 * size}px`;
  } catch {}
  ctx.fillText("Bobo Khat", w / 2, centerY);
  return c;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error("[BootIntro] shader:", gl.getShaderInfoLog(sh));
    return null;
  }
  return sh;
}

export default function BootIntro() {
  const [done, setDone] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Release gated entrance animations (the rail etc.) — see useBootGate.
    const signalDone = () => {
      (window as unknown as { __introDone?: boolean }).__introDone = true;
      window.dispatchEvent(new Event("intro-done"));
    };
    // Skip for reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      signalDone();
      setDone(true);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = (canvas.getContext("webgl", { premultipliedAlpha: false }) ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) {
      signalDone();
      setDone(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    let w = 0;
    let h = 0;
    let lastCenterY = -1;

    // Program
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      signalDone();
      setDone(true);
      return;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    // Fullscreen quad
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uOrigin = gl.getUniformLocation(prog, "u_origin");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uPixel = gl.getUniformLocation(prog, "u_pixel");
    const uIntensity = gl.getUniformLocation(prog, "u_intensity");
    const uAccent = gl.getUniformLocation(prog, "u_accent");

    // Brand accent as normalized rgb (theme-independent; --accent is the same in
    // both themes). Falls back to #E85D2C if the token can't be read.
    const accentRaw =
      getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() ||
      "232, 93, 44";
    const accent = accentRaw.split(",").map((n) => (parseFloat(n) || 0) / 255);
    const ar = accent[0] ?? 0.91;
    const ag = accent[1] ?? 0.36;
    const ab = accent[2] ?? 0.17;

    // visualViewport is the exact visible area on mobile and tracks the dynamic
    // Safari toolbars (window.innerHeight is unreliable mid-transition → gaps).
    const vv = window.visualViewport;
    const resize = () => {
      const vw = Math.round(vv?.width ?? window.innerWidth);
      const visibleH = vv?.height ?? window.innerHeight;
      const visibleTop = vv?.offsetTop ?? 0;
      // OVER-COVER vertically: take the largest viewport metric so the canvas
      // always extends past the bottom (behind the Safari toolbar — invisible),
      // never leaving a gap where page content peeks through. innerHeight/vh alone
      // came up short on iOS.
      const coverH = Math.max(
        window.innerHeight,
        window.screen?.height ?? 0,
        document.documentElement?.clientHeight ?? 0,
        visibleTop + visibleH
      );
      canvas.style.width = vw + "px";
      canvas.style.height = coverH + "px";
      const nw = Math.floor(vw * dpr);
      const nh = Math.floor(coverH * dpr);
      // Center the wordmark in the VISIBLE band (not the over-covered middle).
      const centerY = Math.round((visibleTop + visibleH / 2) * dpr);
      if (nw === w && nh === h && centerY === lastCenterY) return;
      w = nw;
      h = nh;
      lastCenterY = centerY;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      const scene = paintScene(w, h, dpr, centerY);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    };
    resize();
    requestAnimationFrame(resize); // re-measure once the viewport settles post-load
    window.addEventListener("resize", resize);
    vv?.addEventListener("resize", resize);
    vv?.addEventListener("scroll", resize);

    let raf = 0;
    let fading = false;
    const start = performance.now();
    // Debug: window.__bootFreeze (live) or localStorage "bootFreeze" (survives
    // reload) pins the timeline to one frame for inspection/tuning.
    const lsRaw = (() => {
      try {
        return window.localStorage.getItem("bootFreeze");
      } catch {
        return null;
      }
    })();
    const lsFreeze = lsRaw ? parseFloat(lsRaw) : NaN;

    const beginFade = () => {
      if (fading) return;
      fading = true;
      signalDone(); // hand off: gated entrances pop in as the splash fades
      canvas.style.transition = `opacity ${FADE_MS}ms ease-out`;
      canvas.style.opacity = "0";
      window.setTimeout(() => setDone(true), FADE_MS + 30);
    };

    const render = (now: number) => {
      const wf = (window as unknown as { __bootFreeze?: number }).__bootFreeze;
      const freeze =
        typeof wf === "number" ? wf : !isNaN(lsFreeze) ? lsFreeze : undefined;
      const t = freeze !== undefined ? freeze : (now - start) / 1000;

      gl.uniform2f(uRes, w, h);
      gl.uniform2f(uOrigin, w * 0.12, h * 0.1); // origin near top-left
      gl.uniform1f(uTime, t);
      gl.uniform1f(uPixel, smoothClamp(t / 0.9));
      gl.uniform1f(uIntensity, smoothClamp(t / 0.3));
      gl.uniform3f(uAccent, ar, ag, ab);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (freeze === undefined && t >= DURATION && !fading) beginFade();
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    // Let visitors skip it.
    const skip = () => beginFade();
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      vv?.removeEventListener("resize", resize);
      vv?.removeEventListener("scroll", resize);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
    };
  }, []);

  if (done) return null;

  // Base h-screen/w-screen covers the viewport before the effect's resize() runs;
  // resize() then sets an exact px size from innerWidth/innerHeight (inline style
  // wins), which is what actually drives coverage + centering.
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed left-0 top-0 z-[200] h-screen w-screen"
      style={{ pointerEvents: "none" }}
    />
  );
}
