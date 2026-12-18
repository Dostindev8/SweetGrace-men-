import { test, expect } from "@playwright/test";

const SIZES = [
  [320, 568],
  [375, 812],
  [414, 896],
  [812, 375],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1920, 1080],
] as const;

for (const [width, height] of SIZES) {
  test(`intro cubre el primer pintado ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route("**/*.js", (r) => r.abort());
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const covered = await page.evaluate(
      () =>
        !!document
          .elementFromPoint(innerWidth / 2, innerHeight / 2)
          ?.closest(".sg-intro-overlay")
    );
    expect(covered).toBe(true);
  });

  test(`intro completo y salida limpia ${width}x${height}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.setViewportSize({ width, height });
    await page.goto("/");

    const overlay = page.locator(".sg-intro-overlay");
    await expect(overlay).toBeVisible();

    for (const sel of [
      ".sg-intro-logo",
      ".sg-intro-overlay .font-script",
      ".sg-intro-overlay [role=status]",
    ]) {
      await expect(page.locator(sel)).toBeInViewport({ ratio: 0.9 });
    }

    // Save screenshots for requested breakpoints
    if (
      (width === 375 && height === 812) ||
      (width === 768 && height === 1024) ||
      (width === 1280 && height === 800)
    ) {
      await page.screenshot({ path: `docs/screenshots/intro-${width}.png` });
    }

    await page.getByRole("button", { name: "Saltar" }).click();
    await expect(overlay).toHaveCount(0);

    // Strictly one h1 on the page
    await expect(page.locator("h1")).toHaveCount(1);

    await page.reload();
    await expect(page.locator(".sg-intro-overlay")).toBeHidden();
    await expect(page.locator(".animate-pulse")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
