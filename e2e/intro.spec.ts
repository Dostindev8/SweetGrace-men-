import { test, expect } from "@playwright/test";

const SIZES = [
  [320, 568],
  [375, 812],
  [812, 375],
  [768, 1024],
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
    for (const sel of [
      ".sg-intro-logo",
      ".sg-intro-overlay h1",
      ".sg-intro-overlay [role=status]",
    ]) {
      await expect(page.locator(sel)).toBeInViewport({ ratio: 1 });
    }
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.locator(".sg-intro-overlay")).toHaveCount(0);
    await page.reload();
    await expect(page.locator(".sg-intro-overlay")).toBeHidden();
    await expect(page.locator(".animate-pulse")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
