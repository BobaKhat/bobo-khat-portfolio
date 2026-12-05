// Screenshot every /deck slide at 1920x1080 for review. Usage:
//   node scripts/deck-shots.mjs <outDir>
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const URL = process.env.DECK_URL || "http://localhost:3000/deck";
const outDir = process.argv[2] || "deck-shots";
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(URL, { waitUntil: "networkidle", timeout: 120000 });
await page.evaluate(async () => {
  await Promise.all(
    Array.from(document.images).map((img) =>
      img.complete ? Promise.resolve() : img.decode().catch(() => {}),
    ),
  );
});
const slides = await page.$$(".slide");
let i = 0;
for (const slide of slides) {
  i += 1;
  const n = String(i).padStart(2, "0");
  await slide.screenshot({ path: `${outDir}/slide-${n}.png` });
}
await browser.close();
console.log(`Wrote ${i} slide screenshots to ${outDir}`);
