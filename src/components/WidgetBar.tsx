import Navigation from "./Navigation";
import ThemeToggle from "./ThemeToggle";
import SpotifyWidget from "./SpotifyWidget";
import ScrollProgress from "./ScrollProgress";

/*
  Responsive control bar.

  Desktop (sm+): a vertical, icon-first tool rail pinned 10px off the left edge
  and vertically centered; page content is pushed right to clear it.

  Mobile (< sm): the "vibe" flips to the deployed-site layout — a horizontal bar
  pinned to the top (Spotify left, nav, theme toggle right); page content is
  pushed down instead of right (see layout.tsx). The scroll indicator and the
  dividers are dropped on mobile to keep the top bar uncluttered, and Spotify
  hides on the narrowest phones so nav + theme always fit.

  The same children reflow via responsive classes, so there's a single instance
  of each widget (one Spotify poll, etc.) across both layouts.
*/
export default function WidgetBar() {
  return (
    <div className="fixed z-[80] max-sm:inset-x-0 max-sm:top-0 max-sm:flex max-sm:justify-center max-sm:px-3 max-sm:pt-3 sm:left-2.5 sm:top-5 sm:bottom-5">
      <div className="flex items-center rounded-full bg-module shadow-[var(--shadow-raised)] max-sm:w-full max-sm:max-w-[560px] max-sm:justify-between max-sm:gap-3 max-sm:px-5 max-sm:py-2 sm:h-full sm:flex-col sm:justify-between sm:gap-4 sm:px-3.5 sm:py-7">
        <div className="max-[419px]:hidden">
          <SpotifyWidget />
        </div>
        <span aria-hidden="true" className="h-px w-6 bg-border max-sm:hidden" />
        <Navigation />
        <span aria-hidden="true" className="h-px w-6 bg-border max-sm:hidden" />
        <ThemeToggle />
        <span aria-hidden="true" className="h-px w-6 bg-border max-sm:hidden" />
        <div className="max-sm:hidden">
          <ScrollProgress />
        </div>
      </div>
    </div>
  );
}
