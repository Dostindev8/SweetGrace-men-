import { describe, expect, it } from "vitest";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

describe("WhatsApp order builder", () => {
  it("genera la plantilla exacta para Recoger sin notas", () => {
    const message = buildOrderMessage(
      [
        { productId: "cheesecake-oreo", variantId: "media-docena", quantity: 3 },
        { productId: "polvorones-tradicionales", variantId: "docena", quantity: 1 },
      ],
      {
        name: "María López",
        deliveryType: "Recoger",
        address: "",
        desiredDate: "2026-12-20",
        notes: "",
      }
    );

    expect(message).toBe(
      [
        "🌸 *Nuevo pedido — Sweet Grace*",
        "",
        "👤 Cliente: María López",
        "📦 Entrega: Recoger",
        "📅 Fecha deseada: 20/12/2026",
        "",
        "🧁 *Pedido:*",
        "1. 3 × Cheesecake Oreo (Media docena) — RD$2,700",
        "2. 1 × Polvorones Tradicionales (Docena) — RD$350",
        "",
        "💰 *Total: RD$3,050*",
        "",
        "Gracias 💗",
      ].join("\n")
    );
  });

  it("incluye dirección y notas cuando aplica Delivery", () => {
    const message = buildOrderMessage(
      [{ productId: "maple-flan", variantId: "entero", quantity: 2 }],
      {
        name: "Carlos Peña",
        deliveryType: "Delivery",
        address: "Calle Principal #12",
        desiredDate: "2026-12-24",
        notes: "Sin cinta navideña, por favor",
      }
    );

    expect(message).toContain("📦 Entrega: Delivery");
    expect(message).toContain("📍 Dirección: Calle Principal #12");
    expect(message).toContain("📝 Notas: Sin cinta navideña, por favor");
    expect(message).toContain("💰 *Total: RD$2,400*");
  });

  it("construye URL oficial wa.me/18297557737 con acentos y emojis codificados", () => {
    const message = "🌸 Pedido de María — RD$1,200";
    const url = buildWhatsAppUrl(message);
    expect(url.startsWith("https://wa.me/18297557737?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe(message);
  });
});
