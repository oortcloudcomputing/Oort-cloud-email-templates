// Renders the brand logos (SVG, from the websites) to PNG for emails: Gmail and Outlook don't
// show SVG. 3x the size the emails show them at, on white (the emails are light only, see the
// head partials), so they stay sharp on high-density screens.
//
//   node scripts/render-logos.mjs   ->  brand/afiax-logo.png, brand/oortcloud-logo.png
//
// Host the PNGs at the URLs in emails/partials/*-header.mjml (each website's /brand/email/).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOGOS = [
  { out: 'afiax-logo.png', svg: '../afiax-website/public/brand/afiax-logo.svg', shown: 48 },
  { out: 'oortcloud-logo.png', svg: '../oortcloud-website/public/logo.svg', shown: 40 },
];

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
for (const { out, svg, shown } of LOGOS) {
  const HEIGHT = shown * 3; // keep in step with logo-height in sync-design-tokens.mjs
  const src = readFileSync(join(root, svg), 'utf8');
  const [, , w, h] = src.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const width = Math.round((HEIGHT * w) / h);
  await page.setViewportSize({ width, height: HEIGHT });
  await page.setContent(
    `<html><body style="margin:0;background:#fff">${src.replace('<svg ', `<svg width="${width}" height="${HEIGHT}" `)}</body></html>`,
  );
  await page.screenshot({ path: join(root, 'brand', out), clip: { x: 0, y: 0, width, height: HEIGHT } });
  console.log(`brand/${out}: ${width}x${HEIGHT} (shown at ${Math.round(width / 3)}x${shown})`);
}
await browser.close();
