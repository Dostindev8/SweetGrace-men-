/**
 * Capturas de estado (hero + menú completo) a 320/375/768/1280 en docs/screenshots/status-*.png.
 * Requiere el servidor en http://127.0.0.1:3000 (npm run start).
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const SIZES = [
  { w: 320, h: 640 },
  { w: 375, h: 812 },
  { w: 768, h: 1024 },
  { w: 1280, h: 800 },
];

const browser = await chromium.launch();
for (const { w, h } of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => sessionStorage.setItem("sweetgrace-intro-seen-v5", "1"));
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.screenshot({ path: `docs/screenshots/status-hero-${w}.png` });
  await page.getByRole("tab", { name: /Todos/i }).click();
  const cards = page.locator('[data-testid^="product-card-"]');
  const n = await cards.count();
  for (let i = 0; i < n; i++) await cards.nth(i).scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  await page.locator("#menu").screenshot({ path: `docs/screenshots/status-menu-${w}.png` });
  console.log(w, "cards:", n);
  await ctx.close();
}
await browser.close();
