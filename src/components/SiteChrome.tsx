"use client";

import { usePathname } from "next/navigation";
import WidgetBar from "./WidgetBar";

/*
  Global chrome that depends on the route. The WidgetBar control rail is shown on
  the homepage (and anywhere else), but kept OUT of the case studies (/work/*),
  which read as their own standalone documents. When the rail is hidden we also
  drop its clearance padding so the centered case-study content isn't pushed
  off-center / left with an empty gap.

  usePathname resolves during SSR in the App Router, so this renders the correct
  output on the server — no flash of the rail on case-study loads.
*/
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isCaseStudy = pathname?.startsWith("/work/") ?? false;

  return (
    <>
      {!isCaseStudy && <WidgetBar />}
      {/* Clearance for the fixed WidgetBar (only when it's shown). < xl: top bar,
          push content down. xl+: left rail, push content right (10px + 80px). */}
      <div
        className={`flex flex-1 flex-col ${
          isCaseStudy ? "" : "pt-24 xl:pt-0 xl:pl-[102px]"
        }`}
      >
        {children}
      </div>
    </>
  );
}
