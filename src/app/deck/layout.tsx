import type { Metadata } from "next";

// Print-only portfolio deck. Kept out of search indexing; it's linked from
// nowhere in the nav or sitemap.
export const metadata: Metadata = {
  title: "Portfolio Deck · Bobo Khat",
  robots: { index: false, follow: false },
};

export default function DeckLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
