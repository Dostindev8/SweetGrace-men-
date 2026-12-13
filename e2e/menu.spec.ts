import { test, expect } from "@playwright/test";

test.describe("Sweet Grace — Flujos E2E", () => {
  test("Móvil (375×812): Intro → Saltar → Cheesecakes → Oreo Media docena ×3 → Carrito → WhatsApp + sin scroll horizontal", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    // Intro: en Chromium/webdriver puede omitirse; si aparece, Entrar tras ~2s
    const enterButton = page.getByRole("button", { name: "Entrar" });
    const introVisible = await enterButton
      .waitFor({ state: "visible", timeout: 4000 })
      .then(() => true)
      .catch(() => false);
    if (introVisible) {
      await enterButton.click();
      await expect(enterButton).toBeHidden();
    }

    // Check no horizontal overflow at 375px
    const hasHorizontalScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalScroll).toBe(false);

    // Screenshot 375px
    await page.screenshot({
      path: "docs/screenshots/mobile-375.png",
      fullPage: true,
    });

    // Filter Cheesecakes
    await page.getByRole("tab", { name: "Cheesecakes" }).click();

    // Select Oreo card -> Media docena -> Add 3 times
    const oreoCard = page.getByTestId("product-card-cheesecake-oreo");
    await expect(oreoCard).toBeVisible();
    await oreoCard.getByRole("radio", { name: /Media docena/i }).click();

    const addBtn = oreoCard.getByRole("button", { name: "Agregar" });
    await addBtn.click();
    await addBtn.click();
    await addBtn.click();

    await expect(page.getByTestId("header-cart-count")).toHaveText("3");

    // Open cart drawer
    await page.getByRole("button", { name: /Abrir carrito/i }).click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$2,700");

    // Intercept window.open so Playwright doesn't navigate away
    await page.evaluate(() => {
      (window as unknown as { __openedUrls: string[] }).__openedUrls = [];
      window.open = ((url?: string | URL) => {
        (window as unknown as { __openedUrls: string[] }).__openedUrls.push(
          String(url ?? "")
        );
        return null;
      }) as typeof window.open;
    });

    // Fill order form (Recoger)
    await page.getByLabel(/Nombre completo/i).fill("María López");
    await page.getByRole("radio", { name: "Recoger" }).check();
    await page.getByTestId("submit-whatsapp-order").click();

    const openedUrls = await page.evaluate(
      () => (window as unknown as { __openedUrls: string[] }).__openedUrls
    );
    expect(openedUrls.length).toBe(1);
    const waUrl = openedUrls[0] ?? "";
    expect(waUrl.startsWith("https://wa.me/18297557737?text=")).toBe(true);

    const decoded = decodeURIComponent(waUrl.split("?text=")[1] ?? "");
    expect(decoded).toContain("María López");
    expect(decoded).toContain("Entrega: Recoger");
    expect(decoded).toContain("3 × Cheesecake Oreo (Media docena) — RD$2,700");
    expect(decoded).toContain("Total: RD$2,700");

    expect(consoleErrors).toEqual([]);
  });

  test("Desktop (1280×800): flujo completo con drawer lateral + capturas 768px y 1280px", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // Capture tablet 768px
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    const skipDesktop = page.getByRole("button", { name: "Entrar" });
    const deskIntro = await skipDesktop
      .waitFor({ state: "visible", timeout: 4000 })
      .then(() => true)
      .catch(() => false);
    if (deskIntro) {
      await skipDesktop.click();
      await expect(skipDesktop).toBeHidden();
    }
    await page.screenshot({
      path: "docs/screenshots/tablet-768.png",
      fullPage: true,
    });

    // Switch to Desktop 1280×800
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({
      path: "docs/screenshots/desktop-1280.png",
      fullPage: true,
    });

    // Filter Brownies (mockup-v2 tabs; Bizcochos sigue en catálogo vía lista)
    await page.getByRole("tab", { name: "Brownies" }).click();
    const browniesCard = page.getByTestId("product-card-brownies");
    await expect(browniesCard).toBeVisible();
    await browniesCard.getByRole("radio", { name: /Media docena/i }).click();
    await browniesCard.getByRole("button", { name: "Agregar" }).click();

    await page.getByRole("button", { name: /Abrir carrito/i }).click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$600");

    // Keyboard Escape closes drawer
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    expect(consoleErrors).toEqual([]);
  });

  test("Accesibilidad: navegación por teclado con Tab sin quedar atrapado", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const skip = page.getByRole("button", { name: "Entrar" });
    try {
      await skip.waitFor({ state: "visible", timeout: 4000 });
      await skip.click();
    } catch {
      // intro already skipped this session
    }

    const visited = new Set<string>();
    for (let i = 0; i < 15; i += 1) {
      await page.keyboard.press("Tab");
      const activeTag = await page.evaluate(() => {
        const el = document.activeElement;
        return el ? `${el.tagName}:${el.textContent?.trim().slice(0, 24)}` : "NONE";
      });
      visited.add(activeTag);
    }

    expect(visited.size).toBeGreaterThan(5);
  });

  test("Footer: logo abre modal de bienvenida y cierra con Esc", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: /bienvenida de Sweet Grace/i }).click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("¡Bienvenido a Sweet Grace!");
    await expect(dialog).toContainText("Estamos a tu orden");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("Sin scroll horizontal en breakpoints de producción", async ({ page }) => {
    const widths = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `overflow at ${width}px`).toBe(false);
    }
  });
});
