/* eslint-disable @next/next/no-img-element */
import "./deck.css";

// Print-only portfolio deck. Fixed 1920x1080 slides exported to PDF. All links
// are absolute so they stay clickable from the exported file.

const SITE = "https://bobokhat.com";
const EMAIL = "williambkhat@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/bobo-khat";
const RESUME = `${SITE}/resume.pdf`;

const CURSORS = [
  { label: "Interaction", color: "#8b5cf6", left: 150, top: 470 },
  { label: "Design", color: "#ec4899", left: 1452, top: 250 },
  { label: "Visual", color: "#22c55e", left: 1512, top: 690 },
];

function Cursor({
  label,
  color,
  left,
  top,
}: {
  label: string;
  color: string;
  left: number;
  top: number;
}) {
  return (
    <div className="cursor" style={{ left, top, color }}>
      <svg width={64} height={68} viewBox="0 0 28 30" fill="none">
        <path
          d="M5 3.5 L5 22 L10.2 17.2 L13.6 24.6 L16.7 23.1 L13.1 15.9 L20.4 15.9 Z"
          fill={color}
          stroke="#fff"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </svg>
      <span className="pill" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

function Panel({
  src,
  cover,
  style,
}: {
  src: string;
  cover?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`panel pad ${cover ? "cover" : ""}`} style={style}>
      <img src={src} alt="" />
    </div>
  );
}

// Text-left / visual-right content slide (problem + key decisions).
function SplitSlide({
  eyebrow,
  title,
  lead,
  caption,
  img,
  cover,
}: {
  eyebrow: string;
  title?: string;
  lead?: string;
  caption?: string;
  img: string;
  cover?: boolean;
}) {
  return (
    <div className="slide">
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "stretch",
          gap: 84,
          padding: "104px 120px",
        }}
      >
        <div
          style={{
            width: 700,
            flex: "none",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div className="eyebrow" style={{ marginBottom: 34 }}>
            {eyebrow}
          </div>
          {title && (
            <div
              className="display"
              style={{ fontSize: 68, marginBottom: 30 }}
            >
              {title}
            </div>
          )}
          {lead && (
            <p className="lead" style={{ fontSize: 46, margin: 0 }}>
              {lead}
            </p>
          )}
          {caption && (
            <p
              className="body"
              style={{ fontSize: 34, margin: 0, maxWidth: "28ch" }}
            >
              {caption}
            </p>
          )}
        </div>
        <Panel
          src={img}
          cover={cover}
          style={{ flex: 1, alignSelf: "stretch" }}
        />
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span className="eyebrow" style={{ fontSize: 19 }}>
        {label}
      </span>
      <span style={{ fontSize: 29, fontWeight: 500, color: "var(--ink)" }}>
        {value}
      </span>
    </div>
  );
}

function TitleSlide({
  num,
  name,
  subtitle,
  role,
  tools,
  timeline,
  img,
  cover,
}: {
  num: string;
  name: string;
  subtitle: string;
  role: string;
  tools: string;
  timeline: string;
  img: string;
  cover?: boolean;
}) {
  return (
    <div className="slide">
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "stretch",
          gap: 84,
          padding: "104px 120px",
        }}
      >
        <div style={{ width: 760, flex: "none", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div className="eyebrow" style={{ marginBottom: 30 }}>
            Case study · <span className="num">{num}</span>
          </div>
          <div className="display" style={{ fontSize: 150 }}>
            {name}
          </div>
          <p
            className="body"
            style={{ fontSize: 38, color: "var(--ink)", margin: "26px 0 64px", maxWidth: "20ch", lineHeight: 1.25 }}
          >
            {subtitle}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
            <Meta label="Role" value={role} />
            <Meta label="Tools" value={tools} />
            <Meta label="Timeline" value={timeline} />
          </div>
        </div>
        <Panel src={img} cover={cover} style={{ flex: 1, alignSelf: "stretch" }} />
      </div>
    </div>
  );
}

function Stat({ big, cap, size = 110 }: { big: string; cap: string; size?: number }) {
  return (
    <div className="stat" style={{ display: "flex", flexDirection: "column" }}>
      <span className="big" style={{ fontSize: size }}>
        {big}
      </span>
      <span className="cap">{cap}</span>
    </div>
  );
}

export default function DeckPage() {
  return (
    <div className="deck-root">
      {/* ─── Cover ─────────────────────────────────────────────── */}
      <div className="slide">
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            className="display"
            style={{ fontSize: 176, textAlign: "center", letterSpacing: "-0.045em" }}
          >
            <div>Bobo Khat is a</div>
            <div>Product Designer</div>
            <div>and Builder</div>
          </div>
          {CURSORS.map((c) => (
            <Cursor key={c.label} {...c} />
          ))}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 40,
            padding: "0 0 72px",
            fontSize: 30,
            fontWeight: 600,
          }}
        >
          <a className="link" href={SITE}>
            bobokhat.com
          </a>
          <span style={{ color: "var(--muted)" }}>·</span>
          <a className="link" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <span style={{ color: "var(--muted)" }}>·</span>
          <a className="link" href={LINKEDIN}>
            LinkedIn
          </a>
        </div>
      </div>

      {/* ─── Orion ─────────────────────────────────────────────── */}
      <TitleSlide
        num="01"
        name="Orion"
        subtitle="Spatial music discovery map."
        role="Product Design · Interaction"
        tools="Figma, React, React Flow, Three.js, Claude Code"
        timeline="2026"
        img="/deck/orion-map.jpg"
        cover
      />
      <SplitSlide
        eyebrow="The problem"
        lead="Music tools organize by metadata: title, artist, date added. But we hear music as feeling. Orion maps a library in space, so proximity means similarity."
        img="/deck/orion-nodes.jpg"
        cover
      />
      <SplitSlide
        eyebrow="Decision · Legibility without fiction"
        title="Making the map legible"
        caption="150 house tracks collapsed into one blob. Histogram equalization gave crowded ranges room, without moving a single song off its true position."
        img="/deck/orion-equalized.jpg"
      />
      <SplitSlide
        eyebrow="Decision · Sets as routes"
        title="Building sets on the map"
        caption="Set building moved onto the map itself. Songs are places, the chain is the path. Google Maps for a DJ set."
        img="/deck/orion-routes.jpg"
        cover
      />
      <SplitSlide
        eyebrow="Decision · Decoration became identity"
        title="A visualizer that means something"
        caption="Rebuilt as a Chladni simulation driven by each song's features, so every track settles into its own figure."
        img="/deck/orion-chladni.jpg"
        cover
      />
      <div className="slide">
        <div
          style={{ flex: 1, display: "flex", alignItems: "center", gap: 84, padding: "104px 120px" }}
        >
          <div style={{ width: 760, flex: "none", display: "flex", flexDirection: "column" }}>
            <div className="eyebrow" style={{ marginBottom: 34 }}>
              Outcome
            </div>
            <p className="lead" style={{ fontSize: 54, margin: "0 0 50px" }}>
              Know what the product is for, and let that decide everything else.
            </p>
            <div style={{ display: "flex", gap: 72, marginBottom: 56 }}>
              <Stat big="0 → 1" cap="Designed and built solo, end to end." size={84} />
              <Stat big="Live" cap="Shipped and playable, no account needed." size={84} />
            </div>
            <div style={{ display: "flex", gap: 44, fontSize: 32 }}>
              <a className="link" href={`${SITE}/work/orion`}>
                Full case study →
              </a>
              <a className="link" href="https://orion.bobokhat.com/">
                Try the live demo →
              </a>
            </div>
          </div>
          <Panel src="/deck/orion-flow.jpg" cover style={{ flex: 1, alignSelf: "stretch" }} />
        </div>
      </div>

      {/* ─── MyShake ───────────────────────────────────────────── */}
      <TitleSlide
        num="02"
        name="MyShake"
        subtitle="From buried menus to one glanceable screen."
        role="Product Designer"
        tools="Figma"
        timeline="Jan 2024 – June 2026"
        img="/deck/myshake-dashboard.jpg"
      />
      <SplitSlide
        eyebrow="The problem"
        lead="Life-saving technology, but MyShake was losing users. Setting up an early warning took five steps from one buried entry point. Too complex for a safety app."
        img="/deck/myshake-old-alert.jpg"
      />
      <SplitSlide
        eyebrow="Decision · The reframe"
        title="Reassurance, not exploration"
        caption="Every earthquake app opens to a map. Research showed users wanted reassurance, so MyShake opens to a personal dashboard instead."
        img="/deck/myshake-map.jpg"
      />
      <SplitSlide
        eyebrow="Decision · The critical alert"
        title="Redesigning the core moment"
        caption="The alert is what matters most. The redesign adds a countdown, intensity level, and clear safety actions the original never showed."
        img="/deck/myshake-alert.jpg"
      />
      <SplitSlide
        eyebrow="Decision · Designed from testing"
        title="Surfacing pinned locations"
        caption="Round-one testing: users couldn't find pinned locations. I elevated it into a prominent banner, making its purpose immediately clear."
        img="/deck/myshake-pinned.jpg"
      />
      <div className="slide">
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "104px 120px" }}>
          <div className="eyebrow" style={{ marginBottom: 18 }}>
            Outcomes
          </div>
          <p className="lead" style={{ fontSize: 48, margin: "0 0 70px", maxWidth: "26ch" }}>
            Head-to-head against the old design, same users and tasks.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 56,
              flex: 1,
            }}
          >
            <Stat big="2.0→4.75" cap="Ease of use, old design vs. new." size={92} />
            <Stat big="41%" cap="Faster to set up early warning: 2:47 down to 1:38." />
            <Stat big="5→2" cap="Steps to enable early warning." />
            <Stat big="4.4M" cap="Users across CA, OR, and WA." />
          </div>
          <a className="link" href={`${SITE}/work/myshake`} style={{ fontSize: 32 }}>
            Full case study →
          </a>
        </div>
      </div>

      {/* ─── Group Canvas ──────────────────────────────────────── */}
      <TitleSlide
        num="03"
        name="Group Canvas"
        subtitle="Real-time collaboration, built into GoodNotes."
        role="Product Designer · UX Flows · Interaction"
        tools="Figma, FigJam, Figma Make"
        timeline="UC Berkeley designathon · 3rd place, continued solo"
        img="/deck/gc-hero.jpg"
      />
      <SplitSlide
        eyebrow="The problem"
        lead="GoodNotes is built for solo notes. To collaborate in class, students leave for Google Docs and chat: constant context switching, disconnected work, invisible contributions."
        img="/deck/gc-context.jpg"
      />
      <SplitSlide
        eyebrow="Decision · Private work, shared synthesis"
        title="Tabs, then one canvas"
        caption="Each student works in their own tab, then moves finished pieces onto the shared canvas. Synthesis stays intentional instead of chaotic."
        img="/deck/gc-canvas.jpg"
      />
      <SplitSlide
        eyebrow="Decision · Visibility, opt-in"
        title="Attribution without pressure"
        caption="Color-coded authorship, off by default. Visibility helps participation but adds pressure, so students turn it on only when it matters."
        img="/deck/gc-authorship.jpg"
      />
      <div className="slide">
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 84, padding: "104px 120px" }}>
          <div style={{ width: 760, flex: "none", display: "flex", flexDirection: "column" }}>
            <div className="eyebrow" style={{ marginBottom: 34 }}>
              Outcomes
            </div>
            <p className="lead" style={{ fontSize: 48, margin: "0 0 54px" }}>
              Design for how people actually collaborate, not how you think they should.
            </p>
            <div style={{ display: "flex", gap: 72, marginBottom: 50 }}>
              <Stat big="3rd" cap="Place at the GoodNotes-sponsored designathon." size={84} />
              <Stat big="25+" cap="Students and educators surveyed." size={84} />
            </div>
            <p className="body" style={{ fontSize: 30, margin: "0 0 40px", maxWidth: "34ch" }}>
              A GoodNotes researcher noted the peer-to-peer model, a deliberate contrast to their teacher-hierarchy product.
            </p>
            <a className="link" href={`${SITE}/work/group-canvas`} style={{ fontSize: 32 }}>
              Full case study →
            </a>
          </div>
          <Panel src="/deck/gc-affinity.jpg" style={{ flex: 1, alignSelf: "stretch" }} />
        </div>
      </div>

      {/* ─── More work ─────────────────────────────────────────── */}
      <div className="slide">
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "96px 120px" }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>
            More work
          </div>
          <p className="display" style={{ fontSize: 76, margin: "0 0 52px" }}>
            Brand, graphics, and interaction.
          </p>
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: 44,
            }}
          >
            {[
              { img: "/deck/polaris.jpg", name: "Polaris", desc: "Brand identity + landing page", href: "https://polaris-landing.vercel.app" },
              { img: "/deck/visual-experiments.jpg", name: "Visual Experiments", desc: "Graphic design + 3D renders", href: `${SITE}/lab/visual-experiments` },
              { img: "/deck/product-ad.jpg", name: "Product Advertisement", desc: "Concept ad campaign", href: `${SITE}/lab/product-advertisement` },
              { img: "/deck/moceanvault.jpg", name: "MoceanVault", desc: "18 interface microinteractions", href: "https://moceanvault.vercel.app/" },
            ].map((w) => (
              <a
                key={w.name}
                href={w.href}
                style={{ display: "flex", gap: 32, textDecoration: "none", color: "inherit", alignItems: "stretch" }}
              >
                <div className="panel pad cover" style={{ width: 460, flex: "none" }}>
                  <img src={w.img} alt="" />
                </div>
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: "-0.02em" }}>{w.name}</div>
                  <div className="body" style={{ fontSize: 28, marginTop: 10 }}>{w.desc}</div>
                  <div className="link" style={{ fontSize: 26, marginTop: 20 }}>View →</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Closing ───────────────────────────────────────────── */}
      <div className="slide">
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 120px",
          }}
        >
          <div className="eyebrow" style={{ marginBottom: 34 }}>
            Thanks for reading
          </div>
          <div className="display" style={{ fontSize: 128, marginBottom: 72 }}>
            Let&apos;s make something
            <br />
            people can feel.
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 26, fontSize: 40 }}>
            <a className="link" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <a className="link" href={SITE}>
              bobokhat.com
            </a>
            <a className="link" href={LINKEDIN}>
              linkedin.com/in/bobo-khat
            </a>
            <a className="link" href={RESUME}>
              Resume (PDF) →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
