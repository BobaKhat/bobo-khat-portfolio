import type { Metadata } from "next";
import { MotionConfig } from "motion/react";
import "./globals.css";
import ConditionalWidgetBar from "@/components/ConditionalWidgetBar";
import CustomCursor from "@/components/CustomCursor";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL("https://bobokhat.com"),
  ...pageMetadata({
    title: "Bobo Khat is a Product Designer and Builder",
    description: "I design digital things people can feel.",
  }),
};

// Blocking script: apply the persisted / preferred theme before first paint
// so there is no flash of the wrong theme.
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

// Decide, before hydration, whether the boot splash will play (homepage only,
// not under reduced motion). Entrance animations read this (via useBootGate) to
// hold until the splash hands off, so they pop in on top instead of behind it.
const bootScript = `
(function () {
  try {
    window.__bootIntro = location.pathname === '/' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { window.__bootIntro = false; }

  // Guarantee the splash plays on EVERY landing on the homepage, including when
  // the page is restored from the back/forward (bfcache) history — in that case
  // React never re-mounts, so BootIntro would be skipped. 'pageshow' with
  // persisted=true marks a bfcache restore; force a fresh load so the splash
  // replays. This listener lives in the inline script so it survives after
  // BootIntro unmounts. Scoped to the homepage so other pages keep bfcache.
  try {
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && location.pathname === '/') window.location.reload();
    });
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      {/* Clearance for the fixed WidgetBar. iPad + mobile (< xl): a top bar, so
          push content down (pt). Desktop (xl+): the left rail, so push content
          right (pl, pinned to the rail's exact right edge: 10px offset + 80px
          capsule). */}
      <body className="min-h-screen flex flex-col antialiased pt-24 xl:pt-0 xl:pl-[102px]">
        {/* reducedMotion="user" makes every Framer Motion component respect the
            OS "reduce motion" preference (disables transforms, keeps opacity). */}
        <MotionConfig reducedMotion="user">
          <CustomCursor />
          <ConditionalWidgetBar />
          {children}
        </MotionConfig>
      </body>
    </html>
  );
}
