import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Product Advertisement · Bobo Khat",
  description: "Concept product ad campaign",
  path: "/lab/product-advertisement",
});

const slides = [1, 2, 3, 4, 5, 6].map(
  (n) => `/images/lab/product-ad/phone-${n}.png`
);

export default function ProductAdvertisementPage() {
  return (
    <main className="mx-auto w-full max-w-[1800px] flex-1 px-5 pt-20 sm:px-8 sm:pt-[84px]">
      <div className="py-8">
        <Link
          href="/#lab"
          className="text-xs text-text-secondary transition-colors hover:text-accent"
        >
          ← Back to home
        </Link>
      </div>

      <header className="pb-8">
        <h1 className="t-heading text-3xl text-text-primary md:text-4xl">
          Product Advertisement
        </h1>
        <p className="t-subtitle mt-2 text-base text-text-secondary">
          Concept ad campaign
        </p>
        <p className="t-eyebrow mt-4 text-text-secondary">Made with Illustrator</p>
      </header>

      {/* Flush stack — no cards, no gaps; slides sit directly on top of one
          another (0px between). */}
      <div className="mx-auto max-w-[1265px] pb-16">
        {slides.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={`Product advertisement slide ${i + 1}`}
            className="block w-full"
            // All lazy: an eager first slide made React Float hoist a
            // <link rel="preload" as="image"> for the raw 4.29 MB phone-1.png
            // onto the HOMEPAGE (which prefetches this route), defeating the
            // homepage's next/image optimization (perf review P2-7).
            loading="lazy"
          />
        ))}
      </div>
    </main>
  );
}
