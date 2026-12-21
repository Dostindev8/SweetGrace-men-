import { test, expect, type Page } from "@playwright/test";

const OLD_NUMBER = ["1829", "755", "7737"].join("");
const OLD_TITLE = ["Endulza", "tus"].join(" ");

async function dismissIntro(page: Page) {
  await page.addInitScript(() => {
    window.sessionStorage.setItem("sweetgrace-intro-seen-v5", "1");
  });
}

test.describe("Sweet Grace — Catálogo completo", () => {
  test("27 productos visibles, todas las imágenes cargan (0 errores 4xx/5xx, consola limpia)", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const badResponses: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("response", (res) => {
      const url = res.url();
      if (res.status() >= 400 && /\/(images|_next\/image)/.test(url)) {
        badResponses.push(`${res.status()} ${url}`);
      }
    });

    await dismissIntro(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("tab", { name: /Todos/i }).click();

    const cards = page.locator('[data-testid^="product-card-"]');
    await expect(cards).toHaveCount(27);

    // Fuerza la carga de imágenes lazy recorriendo la página.
    const total = await cards.count();
    for (let i = 0; i < total; i++) {
      await cards.nth(i).scrollIntoViewIfNeeded();
    }
    await page.waitForLoadState("networkidle");

    const broken = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLImageElement>('[data-testid^="product-card-"] img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.currentSrc || img.src)
    );
    expect(broken).toEqual([]);
    expect(badResponses).toEqual([]);
    expect(consoleErrors).toEqual([]);

    for (const tab of ["Cheesecakes", "Otros Postres", "Flanes", "Brownies", "Bizcochos", "Galletas"]) {
      await page.getByRole("tab", { name: new RegExp(tab, "i") }).click();
      await expect(cards.first()).toBeVisible();
    }
  });

  test("Título 'Sweet Grace' en el hero; sin el título anterior ni el número anterior; sin recorte a 320 px", async ({
    page,
  }) => {
    await dismissIntro(page);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");

    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText("Sweet Grace");
    const box = await h1.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);

    // El texto de la tipografía script no debe desbordar horizontalmente.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);

    const html = await page.content();
    expect(html).not.toContain(OLD_TITLE);
    expect(html).not.toContain(OLD_NUMBER);
    // La frase decorativa fue retirada del home (hero, intro y footer).
    await expect(page.getByText("Postres hechos para endulzar momentos")).toHaveCount(0);
    expect(await page.locator("body").innerText()).not.toMatch(/endulzar momentos/i);
  });

  test("Caso A: agregar, cambiar cantidad, quitar, cerrar/reabrir carrito, 4 pasos y WhatsApp = factura", async ({
    page,
  }) => {
    await dismissIntro(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("tab", { name: /Todos/i }).click();

    const add = async (id: string, radio?: RegExp) => {
      const card = page.getByTestId(`product-card-${id}`);
      await card.scrollIntoViewIfNeeded();
      if (radio) await card.getByRole("radio", { name: radio }).click();
      await card.getByRole("button", { name: /Agregar/i }).click();
    };

    await add("polvorones-tradicionales");
    await add("copos-de-avena-con-cacao-nibs");
    await add("flan-coco", /Entero/i);
    await add("brownies", /Media docena/i); // se quitará después

    await page.getByRole("button", { name: /Abrir carrito/i }).click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$ 2,600.00");

    // Cambiar cantidad (+1 y -1) y quitar el brownie.
    await drawer.getByRole("button", { name: /Aumentar cantidad de Brownies/i }).click();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$ 3,200.00");
    await drawer.getByRole("button", { name: /Reducir cantidad de Brownies/i }).click();
    await drawer.getByRole("button", { name: /Eliminar Brownies/i }).click();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$ 2,000.00");

    // Cerrar y reabrir con Esc: el carrito persiste.
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await page.getByRole("button", { name: /Abrir carrito/i }).click();
    await expect(page.getByTestId("cart-total-amount")).toHaveText("RD$ 2,000.00");

    await page.getByTestId("start-checkout-btn").click();
    await page.getByLabel(/Nombre completo/i).fill("María López");
    await page.getByLabel(/Teléfono/i).fill("(829) 555-1234");
    await page.getByTestId("checkout-step-1").getByText("Delivery", { exact: true }).click();
    await page.getByLabel(/Dirección de entrega/i).fill("Calle Duarte 12, Santo Domingo");
    await expect(page.getByTestId("checkout-sticky-total")).toHaveText("RD$ 2,300.00");
    await page.getByTestId("checkout-next-2").click();

    await expect(page.getByTestId("summary-deposit")).toHaveText("RD$ 1,150.00");
    await expect(page.getByTestId("summary-balance")).toHaveText("RD$ 1,150.00");
    await page.getByTestId("summary-confirm-checkbox").check();
    await page.getByTestId("checkout-next-3").click();
    await page.getByTestId("bank-card-bhd").getByRole("radio").click();
    await page.getByTestId("checkout-generate-invoice").click();

    const step4 = page.getByTestId("checkout-step-4");
    await expect(step4).toBeVisible();
    const invoiceText = (await step4.textContent()) ?? "";
    const href = await page.getByTestId("whatsapp-order-link").getAttribute("href");
    expect(href!.startsWith("https://wa.me/18295486906?text=")).toBe(true);
    expect(href).toContain("%C3%AD"); // acentos codificados (María)
    const decoded = decodeURIComponent(href!.split("?text=")[1] ?? "");

    for (const line of [
      "Polvorones Tradicionales",
      "Copos de Avena con Cacao Nibs",
      "Flan Coco",
    ]) {
      expect(decoded).toContain(line);
      expect(invoiceText).toContain(line);
    }
    for (const amount of ["RD$ 2,300.00", "RD$ 1,150.00"]) {
      expect(decoded).toContain(amount);
      expect(invoiceText).toContain(amount);
    }
    expect(decoded).not.toContain("Brownies");
    expect(decoded).not.toContain(OLD_NUMBER);
  });
});
