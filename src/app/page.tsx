import ProjectCard from "@/components/ProjectCard";
import MicroInteractions from "@/components/MicroInteractions";
import LabCard from "@/components/LabCard";
import MeetDesigner from "@/components/MeetDesigner";
import ChladniSection from "@/components/ChladniSection";
import FloatingCursors from "@/components/FloatingCursors";
import GroundRipple from "@/components/GroundRipple";
import BootIntro from "@/components/BootIntro";
import HeadingSelection from "@/components/HeadingSelection";
import AnimatedWords from "@/components/AnimatedWords";

// Content per CLAUDE.md build spec. Orion, MyShake, and Group Canvas use
// screen-recorded video on the homepage instead of static screenshots.
const primaryProjects = [
  {
    index: "01",
    title: "Mapped the abstract feel of music into a space DJs can build sets in",
    subtitle: "",
    tag: "Product Design · Spatial UI · 0 → 1 · Desktop",
    tagUnderTitle: true,
    href: "/work/orion",
    video: "/videos/orion-hero-v2.mp4",
    videoRadius: 22,
  },
  {
    index: "02",
    title: "Cut early warning setup in half for an earthquake app with 4M+ users",
    subtitle: "",
    tag: "Product Design · Usability Testing · Mobile",
    tagUnderTitle: true,
    href: "/work/myshake",
    video: "/videos/myshake.mp4",
    videoScale: 0.9775,
    videoRadius: 15,
    videoClipTop: 2,
  },
  {
    index: "03",
    title: "Designed group notes for GoodNotes that let students think alone first",
    subtitle: "",
    tag: "Product Design · 3rd Place Winner · Tablet",
    tagUnderTitle: true,
    href: "/work/group-canvas",
    video: "/videos/group-canvas-homepage.mp4",
    videoScale: 1,
    videoRadius: 10,
  },
];

const visualExperimentsPreview = [
  "/images/visual-experiments/ve-01.jpg",
  "/images/visual-experiments/ve-03.jpg",
  "/images/visual-experiments/ve-06.jpg",
  "/images/visual-experiments/ve-09.jpg",
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[1800px] flex-1 px-5 pb-5 sm:pl-8 sm:pr-2.5">
      {/* WebGL boot splash: a pixelated liquid refraction of the brand layer that
          resolves and crossfades into the page (landing page only). */}
      <BootIntro />
      {/* Design-tool dot grid behind everything (landing page only). */}
      <div aria-hidden="true" className="dot-grid pointer-events-none fixed inset-0 -z-10" />
      {/* Canvas that ripples the dot-grid when the Interaction cursor is clicked */}
      <GroundRipple />
      {/* HERO — centered intro, no card. First name, memoji, last name in a
          row, with the bio beneath. Sits directly on the surface. */}
      <section className="hero-section relative flex flex-col items-start pt-16 pb-16 text-left sm:pt-20 sm:pb-24 md:pt-24">
        <FloatingCursors />
        {/* Wrapper hugs the heading so the Design cursor's selection frame
            (shown on hover via :has()) snaps to the heading's box. */}
        <div className="relative z-10 w-fit">
          <AnimatedWords
            as="h1"
            className="t-display max-w-[25ch] text-[clamp(2.25rem,6.5vw,3.75rem)] text-text-primary"
            style={{ fontWeight: 500 }}
            text="Bobo Khat is a product designer and builder who tinkers with interaction to make software you want to touch"
            stagger={0.08}
            delay={1.0}
          />
          <HeadingSelection />
        </div>
        <div className="relative z-10 mt-5 max-w-3xl sm:mt-6">
          <AnimatedWords
            as="p"
            className="t-subtitle text-left text-base text-text-secondary sm:text-lg"
            text="prev @ MyShake (4M Users) – UX-First With Motion and Visual Experiments – UC Berkeley – B.A. Cognitive Science"
            stagger={0.07}
            delay={1.5}
          />
        </div>
      </section>

      {/* PRIMARY CASE STUDIES + THE LAB — all equal-size cells in one grid */}
      <section id="work" className="scroll-mt-24">
        {/*
          grid-flow-dense lets the tablet layout below work: when
          Microinteractions becomes full-width (col-span-2) at md, dense packing
          pulls Polaris up into the gap next to Group Canvas. At ≥1200px
          Microinteractions reverts to its row-span-2 column (no gaps, so dense
          is a no-op there and the desktop layout is unchanged).
        */}
        <div className="grid grid-cols-1 gap-5 sm:gap-7 md:grid-flow-row-dense md:grid-cols-2">
          {primaryProjects.map((p) => (
            <ProjectCard key={p.index} size="large" {...p} reveal />
          ))}

          {/* Tablet: own full-width row (avoids the row-span white space when
              the narrow case-study cards are too short). Desktop: row-span-2. */}
          <MicroInteractions className="md:max-[1199px]:col-span-2 min-[1200px]:row-span-2" />

          {/* Directly above the Lab cluster. Its own grid row (col-span-2
              from md up); hidden entirely on phones, see ChladniSection. */}
          <ChladniSection />

          <ProjectCard
            id="lab"
            index="04"
            title="Polaris"
            subtitle="Brand identity + landing page"
            href="https://polaris-landing.vercel.app"
            image="/images/lab/polaris-landing.jpg"
            hoverVideo="/videos/polaris-hover.mp4"
            size="large"
            reveal
          />

          <LabCard previews={visualExperimentsPreview} />

          <ProjectCard
            index="05"
            title="Product Advertisement"
            subtitle="Concept ad campaign"
            href="/lab/product-advertisement"
            image="/images/lab/product-ad/phone-1.png"
            size="large"
            reveal
          />

          {/* Tablet (md–1199): full-width row at the bottom. Desktop: sits
              beside Product Advertisement (default single cell). */}
          <MeetDesigner className="md:max-[1199px]:col-span-2" />
        </div>
      </section>
    </main>
  );
}
