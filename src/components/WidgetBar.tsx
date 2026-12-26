import Navigation from "./Navigation";
import ThemeToggle from "./ThemeToggle";
import SpotifyWidget from "./SpotifyWidget";
import ScrollProgress from "./ScrollProgress";

/*
  Responsive control bar.

  Desktop (xl+, ~1280px): a vertical, icon-first tool rail pinned 10px off the
  left edge and vertically centered; page content is pushed right to clear it.

  iPad + mobile (< xl): the "vibe" flips to the deployed-site layout — a
  horizontal bar pinned to the top (Spotify left, nav, theme toggle right); page
  content is pushed down instead of right (see layout.tsx). The scroll indicator
  and the dividers are dropped here to keep the top bar uncluttered, and Spotify
  hides on the narrowest phones so nav + theme always fit.

  The same children reflow via responsive classes, so there's a single instance
  of each widget (one Spotify poll, etc.) across both layouts.
*/
export default function WidgetBar() {
  return (
    <div className="fixed z-[80] max-xl:inset-x-0 max-xl:top-0 max-xl:flex max-xl:justify-center max-xl:px-3 max-xl:pt-3 xl:left-2.5 xl:top-5 xl:bottom-5">
      <div className="flex items-center rounded-full bg-module shadow-[var(--shadow-raised)] max-xl:w-full max-xl:max-w-[560px] max-xl:justify-between max-xl:gap-3 max-xl:px-5 max-xl:py-2 xl:h-full xl:flex-col xl:justify-between xl:gap-4 xl:px-3.5 xl:py-7">
        <div className="max-[419px]:hidden">
          <SpotifyWidget />
        </div>
        <span aria-hidden="true" className="h-px w-6 bg-border max-xl:hidden" />
        <ThemeToggle />
        <span aria-hidden="true" className="h-px w-6 bg-border max-xl:hidden" />
        <Navigation />
        <span aria-hidden="true" className="h-px w-6 bg-border max-xl:hidden" />
        <div className="max-xl:hidden">
          <ScrollProgress />
        </div>
      </div>
    </div>
  );
}
