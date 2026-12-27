"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { clicky, staggerContainer, staggerItem } from "@/lib/motion";

// Next's Link, wrapped so it can take Framer Motion's gesture/variant props
// (used for the internal Gallery route — external links stay motion.a).
const MotionLink = motion.create(Link);

/*
  Icon-only navigation for the vertical rail. Each control is a square tap
  target that tints to the accent on hover; the label lives in the tooltip /
  aria-label rather than on screen, to keep the rail narrow.
*/
// Each icon is a raised "key" (bg-module + raised bevel) seated in the recessed
// divot below, mirroring Orion's toolbar: solid container → sunken well → keys.
// Presses in (recessed) on click.
// btn + btn-ghost = the shared chrome-button base + the "ghost" variant (icon
// tints accent on hover); see DESIGN_SYSTEM.md §6. The rest is layout/size only.
const iconClass =
  "btn btn-ghost rail-tip grid h-14 w-14 place-items-center rounded-xl max-xl:h-12 max-xl:w-12";

function ResumeIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-7 w-7 max-xl:h-7 max-xl:w-7" aria-hidden="true">
      {/* Sheet with a folded corner + text lines — a resume/CV document. */}
      <path
        d="M5 2.75h6L15 6.5V16.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-12.75a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M11 2.75V6.5h4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M6.75 10h5.5M6.75 12.75h5.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-7 w-7 max-xl:h-7 max-xl:w-7" aria-hidden="true">
      <path d="M4.98 3.5A1.75 1.75 0 1 1 3.23 5.25 1.75 1.75 0 0 1 4.98 3.5ZM3.5 7.5h3V17h-3V7.5Zm5 0h2.87v1.3h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.6V17h-3v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.23V17h-3V7.5Z" />
    </svg>
  );
}

function GmailIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-7 w-7 max-xl:h-7 max-xl:w-7" aria-hidden="true">
      <rect x="2.5" y="5" width="15" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 6l7 5 7-5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function LabIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-7 w-7 max-xl:h-7 max-xl:w-7" aria-hidden="true">
      {/* Erlenmeyer flask — "The Lab": neck, flared body, liquid line + bubbles. */}
      <path d="M8 2.75h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M8.5 3v4.4L4.6 14a1.4 1.4 0 0 0 1.2 2.1h8.4a1.4 1.4 0 0 0 1.2-2.1L11.5 7.4V3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7.1 11.6h5.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="9" cy="13.6" r="0.75" fill="currentColor" />
      <circle cx="11.3" cy="14.1" r="0.5" fill="currentColor" />
    </svg>
  );
}

const links = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/bobo-khat",
    icon: <LinkedInIcon />,
  },
  { label: "Email", href: "mailto:williambkhat@gmail.com", icon: <GmailIcon /> },
  { label: "Lab", href: "/lab/visual-experiments", icon: <LabIcon /> },
];

export default function Navigation() {
  // Entrance is orchestrated by the WidgetBar capsule (one variant tree): this
  // nav inherits the capsule's hidden/show label — no own initial/animate. When
  // its turn comes, the keys spring up into their wells (no stretch).
  return (
    <motion.nav
      className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-1 shadow-[var(--shadow-recessed-sm)] max-xl:flex-row"
      variants={staggerContainer}
    >
      {/* Resume opens the PDF in a new tab. Subpages carry their own
          "← Back to home" link, so the rail no longer needs a Home key. */}
      <motion.a
        href="/resume.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className={iconClass}
        aria-label="Resume"
        data-tip="Resume"
        variants={staggerItem}
        {...clicky}
      >
        <ResumeIcon />
      </motion.a>
      {links.map((item) => {
        const isHttp = item.href.startsWith("http");
        const isMail = item.href.startsWith("mailto:");
        // Internal routes (e.g. the Gallery) use next/link for same-tab client
        // nav; external/mailto stay plain anchors (external opens a new tab).
        if (isHttp || isMail) {
          return (
            <motion.a
              key={item.href}
              href={item.href}
              target={isHttp ? "_blank" : undefined}
              rel="noopener noreferrer"
              className={iconClass}
              aria-label={item.label}
              data-tip={item.label}
              variants={staggerItem}
              {...clicky}
            >
              {item.icon}
            </motion.a>
          );
        }
        return (
          <MotionLink
            key={item.href}
            href={item.href}
            className={iconClass}
            aria-label={item.label}
            data-tip={item.label}
            variants={staggerItem}
            {...clicky}
          >
            {item.icon}
          </MotionLink>
        );
      })}
    </motion.nav>
  );
}
