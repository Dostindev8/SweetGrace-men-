import { test, expect } from "@playwright/test";

async function dismissIntro(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    window.sessionStorage.setItem("sweetgrace-intro-seen-v5", "1");
  });
}

test.describe("Sweet Grace — Flujos E2E", () => {
  test("Móvil (375×812): flujo completo 4 pasos (agregar → carrito 50% → datos → resumen → banco → factura → WhatsApp)", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await dismissIntro(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    // Bank accounts MUST NOT appear in the initial DOM before checkout step 3
    const initialBody = await page.textContent("body");
    expect(initialBody).not.toContain("730144417");
    expect(initialBody).not.toContain("06216020055");
    expect(initialBody).not.toContain("9606715002");

    const hasHorizontalScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasHorizontalScroll).toBe(false);

    await page.screenshot({
      path: "docs/screenshots/mobile-375.png",
      fullPage: true,
    });

    // Add Cheesecake Oreo Media docena ×3
    await page.getByRole("tab", { name: "Cheesecakes" }).click();
    const oreoCard = page.getByTestId("product-card-cheesecake-oreo");
    await expect(oreoCard).toBeVisible();
    await oreoCard.getByRole("radio", { name: /Media docena/i }).click();

    const addBtn = oreoCard.getByRole("button", { name: /Agregar/i });
    await addBtn.click();
    await addBtn.click();
    await addBtn.click();

    await expect(page.getByTestId("header-cart-count")).toHaveText("3");

    // Open cart and verify live 50% deposit breakdown
    await page.getByRole("button", { name: /Abrir carrito/i }).click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$ 2,700.00");
    await expect(page.getByTestId("cart-deposit-amount")).toHaveText("RD$ 1,350.00");

    // Start 4-step checkout
    await page.getByTestId("start-checkout-btn").click();
    await expect(page.getByTestId("checkout-step-1")).toBeVisible();

    await page.getByLabel(/Nombre completo/i).fill("María López");
    await page.getByLabel(/Teléfono/i).fill("(809) 555-1234");
    await page.screenshot({ path: "docs/screenshots/checkout-step1-375.png" });
    await page.getByTestId("checkout-next-2").click();

    // Step 2: Summary & 50% policy
    await expect(page.getByTestId("checkout-step-2")).toBeVisible();
    await expect(page.getByTestId("summary-deposit")).toHaveText("RD$ 1,350.00");
    await expect(page.getByTestId("summary-balance")).toHaveText("RD$ 1,350.00");
    await expect(page.getByTestId("checkout-next-3")).toBeDisabled();
    await page.getByTestId("summary-confirm-checkbox").check();
    await page.screenshot({ path: "docs/screenshots/checkout-step2-375.png" });
    await page.getByTestId("checkout-next-3").click();

    // Step 3: Bank selection
    await expect(page.getByTestId("checkout-step-3")).toBeVisible();
    await expect(page.getByText("730144417")).toBeVisible();
    await expect(page.getByText("06216020055")).toBeVisible();
    await expect(page.getByText("9606715002")).toBeVisible();
    await page.getByTestId("bank-card-bhd").getByRole("radio").click();
    await page.screenshot({ path: "docs/screenshots/checkout-step3-375.png" });
    await page.getByTestId("checkout-generate-invoice").click();

    // Step 4: Invoice & WhatsApp link
    await expect(page.getByTestId("checkout-step-4")).toBeVisible();
    const orderNum = await page.getByTestId("invoice-order-number").textContent();
    expect(orderNum).toMatch(/^SG-\d{8}-[A-Z0-9]{4}$/);
    await page.screenshot({ path: "docs/screenshots/checkout-step4-375.png" });

    const waHref = await page.getByTestId("whatsapp-order-link").getAttribute("href");
    expect(waHref).toBeTruthy();
    expect(waHref!.startsWith("https://wa.me/18295486906?text=")).toBe(true);
    const decoded = decodeURIComponent(waHref!.split("?text=")[1] ?? "");
    expect(decoded).toContain(orderNum!);
    expect(decoded).toContain("María López");
    expect(decoded).toContain("Depósito 50%: RD$ 1,350.00");
    expect(decoded).toContain("Retiro en local: favor enviarme la ubicación por este medio");
    expect(decoded).toContain("Banco BHD");
    expect(decoded).toContain("06216020055");
    expect(decoded).toContain("Adjunto comprobante a continuación.");
    await expect(page.getByTestId("pickup-location-notice")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("Tablet (768) y Desktop (1280): capturas + carrito + búsqueda con acentos", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await dismissIntro(page);
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    await page.screenshot({
      path: "docs/screenshots/tablet-768.png",
      fullPage: true,
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({
      path: "docs/screenshots/desktop-1280.png",
      fullPage: true,
    });

    // Accent-insensitive search
    await page.getByLabel(/Buscar postre por nombre/i).fill("flán");
    await expect(page.getByTestId("product-card-maple-flan")).toBeVisible();
    await page.getByLabel(/Buscar postre por nombre/i).fill("");

    await page.getByRole("tab", { name: "Brownies" }).click();
    const browniesCard = page.getByTestId("product-card-brownies");
    await expect(browniesCard).toBeVisible();
    await browniesCard.getByRole("radio", { name: /Media docena/i }).click();
    await browniesCard.getByRole("button", { name: /Agregar/i }).click();

    await page.getByRole("button", { name: /Abrir carrito/i }).click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$ 600.00");

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    expect(consoleErrors).toEqual([]);
  });

  test("Modal de reseñas: abre desde footer, mismo destino para 1★ y 5★, cierra con Esc", async ({
    page,
  }) => {
    await dismissIntro(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.getByTestId("footer-review-btn").click();
    const dialog = page.getByRole("dialog", { name: /Califica nuestro servicio/i });
    await expect(dialog).toBeVisible();

    const link = page.getByTestId("google-review-link");
    const href5 = await link.getAttribute("href");
    await page.getByRole("radio", { name: /1 estrella/i }).click();
    const href1 = await link.getAttribute("href");
    expect(href1).toBe(href5);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("Carrito flotante: abrir, cerrar, reabrir, checkout y volver", async ({
    page,
  }) => {
    await dismissIntro(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.getByRole("tab", { name: "Brownies" }).click();
    const browniesCard = page.getByTestId("product-card-brownies");
    await browniesCard.getByRole("radio", { name: /Media docena/i }).click();
    await browniesCard.getByRole("button", { name: /Agregar/i }).click();

    const fab = page.getByTestId("cart-fab");
    await expect(fab).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 640));
    const scrollBefore = await page.evaluate(() => window.scrollY);

    await fab.click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tu carrito" })).toBeVisible();

    await page.getByRole("button", { name: "Cerrar carrito" }).click();
    await expect(drawer).toBeHidden();
    await page.waitForFunction(
      (expected) => Math.abs(window.scrollY - expected) < 8,
      scrollBefore
    );
    const scrollAfterClose = await page.evaluate(() => window.scrollY);
    expect(Math.abs(scrollAfterClose - scrollBefore)).toBeLessThan(8);

    await fab.click();
    await expect(drawer).toBeVisible();
    await page.getByTestId("start-checkout-btn").click();
    await expect(page.getByTestId("checkout-step-1")).toBeVisible();
    await page.getByRole("button", { name: /Volver/i }).click();
    await expect(page.getByRole("heading", { name: "Tu carrito" })).toBeVisible();
    await page.getByRole("button", { name: "Seguir comprando" }).click();
    await expect(drawer).toBeHidden();
    await expect(fab).toBeVisible();
  });

  test("Delivery suma RD$300 y lo retira al volver a Retiro", async ({ page }) => {
    await dismissIntro(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.getByRole("tab", { name: "Cheesecakes" }).click();
    const oreoCard = page.getByTestId("product-card-cheesecake-oreo");
    await oreoCard.getByRole("radio", { name: /Media docena/i }).click();
    await oreoCard.getByRole("button", { name: /Agregar/i }).click();
    await oreoCard.getByRole("button", { name: /Agregar/i }).click();
    await oreoCard.getByRole("button", { name: /Agregar/i }).click();

    await page.getByRole("button", { name: /Abrir carrito/i }).click();
    await page.getByTestId("start-checkout-btn").click();
    await page.getByLabel(/Nombre completo/i).fill("María López");
    await page.getByLabel(/Teléfono/i).fill("(809) 555-1234");
    await page.getByTestId("checkout-step-1").getByText("Delivery", { exact: true }).click();
    await expect(page.getByTestId("checkout-sticky-total")).toHaveText("RD$ 3,000.00");
    await page.getByLabel(/Dirección de entrega/i).fill("Calle Duarte 12, Santo Domingo");
    await page.getByTestId("checkout-next-2").click();
    await expect(page.getByTestId("checkout-step-2")).toBeVisible();
    await expect(page.getByText("Cargo de delivery", { exact: true })).toBeVisible();
    await expect(page.getByTestId("summary-deposit")).toHaveText("RD$ 1,500.00");

    await page.getByRole("button", { name: "Editar" }).click();
    await page.getByTestId("checkout-step-1").getByText("Retiro en local", { exact: true }).click();
    await expect(page.getByTestId("checkout-sticky-total")).toHaveText("RD$ 2,700.00");
  });

  test("Sin scroll horizontal en breakpoints de producción", async ({ page }) => {
    const widths = [320, 360, 375, 390, 414, 768, 1024, 1280, 1536];
    await dismissIntro(page);

    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `overflow at ${width}px`).toBe(false);
    }

    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto("/");
    const landscapeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(landscapeOverflow, "overflow at landscape 844x390").toBe(false);
  });
});
