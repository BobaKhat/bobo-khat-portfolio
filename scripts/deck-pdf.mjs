// Export /deck to a print-perfect PDF: one 1920x1080 slide per page, with
// backgrounds and clickable links preserved. Usage: npm run deck:pdf
import { chromium } from "playwright";

const URL = process.env.DECK_URL || "http://localhost:3000/deck";
const OUT = "public/Bobo-Khat-Portfolio.pdf";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(URL, { waitUntil: "networkidle", timeout: 120000 });
// Make sure every slide image has decoded before printing.
await page.evaluate(async () => {
  const imgs = Array.from(document.images);
  await Promise.all(
    imgs.map((img) =>
      img.complete ? Promise.resolve() : img.decode().catch(() => {}),
    ),
  );
});
await page.pdf({
  path: OUT,
  width: "1920px",
  height: "1080px",
  printBackground: true,
  preferCSSPageSize: false,
});
await browser.close();
console.log(`Wrote ${OUT}`);
