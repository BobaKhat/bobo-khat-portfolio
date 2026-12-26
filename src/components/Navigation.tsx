import Link from "next/link";

/*
  Icon-only navigation for the vertical rail. Each control is a square tap
  target that tints to the accent on hover; the label lives in the tooltip /
  aria-label rather than on screen, to keep the rail narrow.
*/
// Each icon is a raised "key" (bg-module + raised bevel) seated in the recessed
// divot below, mirroring Orion's toolbar: solid container → sunken well → keys.
// Presses in (recessed) on click.
const iconClass =
  "rail-tip grid h-12 w-12 place-items-center rounded-xl bg-module text-text-secondary shadow-[var(--shadow-raised-sm)] transition-[color,box-shadow] hover:text-accent active:shadow-[var(--shadow-recessed-sm)] max-sm:h-9 max-sm:w-9";

function HomeIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6 max-sm:h-5 max-sm:w-5" aria-hidden="true">
      <path
        d="M4 9 10 3.5 16 9V15.5a1 1 0 0 1-1 1h-2v-4H7v4H5a1 1 0 0 1-1-1V9Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-6 w-6 max-sm:h-5 max-sm:w-5" aria-hidden="true">
      <path d="M4.98 3.5A1.75 1.75 0 1 1 3.23 5.25 1.75 1.75 0 0 1 4.98 3.5ZM3.5 7.5h3V17h-3V7.5Zm5 0h2.87v1.3h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.6V17h-3v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.23V17h-3V7.5Z" />
    </svg>
  );
}

function GmailIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6 max-sm:h-5 max-sm:w-5" aria-hidden="true">
      <rect x="2.5" y="5" width="15" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 6l7 5 7-5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function GalleryIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6 max-sm:h-5 max-sm:w-5" aria-hidden="true">
      {/* Framed image: frame + sun + mountain range — the visual/3D/graphic gallery. */}
      <rect x="2.5" y="3.75" width="15" height="12.5" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="7" cy="8" r="1.35" fill="currentColor" />
      <path
        d="M3.5 15 8 10.2l3 3 2.3-2.3 3.2 3.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
  { label: "Gallery", href: "/lab/visual-experiments", icon: <GalleryIcon /> },
];

export default function Navigation() {
  return (
    <nav className="flex flex-col items-center gap-1 rounded-2xl bg-surface p-1 shadow-[var(--shadow-recessed-sm)] max-sm:flex-row">
      {/* Home stays an internal route so it navigates back from subpages. */}
      <Link href="/" className={iconClass} aria-label="Home" data-tip="Home">
        <HomeIcon />
      </Link>
      {links.map((item) => {
        const isHttp = item.href.startsWith("http");
        const isMail = item.href.startsWith("mailto:");
        // Internal routes (e.g. the Gallery) use next/link for same-tab client
        // nav; external/mailto stay plain anchors (external opens a new tab).
        if (isHttp || isMail) {
          return (
            <a
              key={item.href}
              href={item.href}
              target={isHttp ? "_blank" : undefined}
              rel="noopener noreferrer"
              className={iconClass}
              aria-label={item.label}
              data-tip={item.label}
            >
              {item.icon}
            </a>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            className={iconClass}
            aria-label={item.label}
            data-tip={item.label}
          >
            {item.icon}
          </Link>
        );
      })}
    </nav>
  );
}
