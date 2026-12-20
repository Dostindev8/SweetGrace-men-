import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  ACCOUNT_HOLDER,
  BANK_ACCOUNTS,
  CEDULA,
  MIN_LEAD_DAYS,
} from "@/config/payment.config";
import { getGoogleReviewUrl } from "@/config/reviews.config";
import {
  formatDominicanPhoneDisplay,
  generateOrderNumber,
  maskDominicanPhoneInput,
  normalizeDominicanPhone,
  sanitizeText,
} from "@/lib/checkout";
import {
  createCheckoutStep1Schema,
  getMinDeliveryDateIso,
} from "@/lib/schema";
import {
  buildCheckoutOrderMessage,
  buildWhatsAppUrl,
  WHATSAPP_MAX_MESSAGE_LENGTH,
} from "@/lib/whatsapp";
import { BankPaymentCards } from "@/components/CheckoutStepper";

describe("checkout helpers & validation", () => {
  it("aplica máscara en vivo al teléfono dominicano", () => {
    expect(maskDominicanPhoneInput("8095551234")).toBe("(809) 555-1234");
    expect(maskDominicanPhoneInput("18297557737")).toBe("(829) 755-7737");
    expect(maskDominicanPhoneInput("849")).toBe("(849)");
  });

  it("normaliza teléfonos dominicanos válidos (809/829/849)", () => {
    expect(normalizeDominicanPhone("8095551234")).toBe("18095551234");
    expect(normalizeDominicanPhone("(829) 755-7737")).toBe("18297557737");
    expect(normalizeDominicanPhone("+1-849-222-3344")).toBe("18492223344");
    expect(normalizeDominicanPhone("1 809 111 2222")).toBe("18091112222");
    expect(formatDominicanPhoneDisplay("18297557737")).toBe("(829) 755-7737");
  });

  it("rechaza teléfonos inválidos o fuera de RD", () => {
    expect(normalizeDominicanPhone("8005551234")).toBeNull();
    expect(normalizeDominicanPhone("3055551234")).toBeNull();
    expect(normalizeDominicanPhone("80955512")).toBeNull();
    expect(normalizeDominicanPhone("28095551234")).toBeNull();
    expect(normalizeDominicanPhone("")).toBeNull();
  });

  it("genera número de pedido único con formato SG-AAAAMMDD-XXXX", () => {
    const fixedDate = new Date(2026, 11, 17);
    const seen = new Set<string>();
    for (let i = 0; i < 20; i += 1) {
      const num = generateOrderNumber(fixedDate);
      expect(num).toMatch(/^SG-20261217-[A-Z0-9]{4}$/);
      seen.add(num);
    }
    expect(seen.size).toBeGreaterThan(15);
  });

  it("sanitiza caracteres de control y recorta longitud máxima", () => {
    expect(sanitizeText("  Hola\u0000\nMundo  ", 20)).toBe("Hola Mundo");
    expect(sanitizeText("a".repeat(100), 10)).toHaveLength(10);
  });

  it("valida fecha mínima según MIN_LEAD_DAYS y dirección en Delivery", () => {
    const today = new Date(2026, 11, 17);
    expect(getMinDeliveryDateIso(2, today)).toBe("2026-12-19");

    const schema = createCheckoutStep1Schema(MIN_LEAD_DAYS, today);

    // Hoy -> rechazado
    const tooEarly = schema.safeParse({
      fullName: "María López",
      phone: "8095551234",
      email: "",
      deliveryDate: "2026-12-17",
      deliveryTime: "3:00 PM",
      deliveryMethod: "Retiro",
      address: "",
      notes: "",
    });
    expect(tooEarly.success).toBe(false);

    // Mañana -> rechazado (MIN_LEAD_DAYS = 2)
    const tomorrow = schema.safeParse({
      fullName: "María López",
      phone: "8095551234",
      email: "",
      deliveryDate: "2026-12-18",
      deliveryTime: "3:00 PM",
      deliveryMethod: "Retiro",
      address: "",
      notes: "",
    });
    expect(tomorrow.success).toBe(false);

    // Delivery sin dirección -> rechazado
    const noAddr = schema.safeParse({
      fullName: "María López",
      phone: "8095551234",
      email: "maria@example.com",
      deliveryDate: "2026-12-19",
      deliveryTime: "4:00 PM",
      deliveryMethod: "Delivery",
      address: "  ",
      notes: "",
    });
    expect(noAddr.success).toBe(false);

    // Válido
    const valid = schema.safeParse({
      fullName: "María López",
      phone: "(829) 555-1234",
      email: "maria@example.com",
      deliveryDate: "2026-12-19",
      deliveryTime: "4:00 PM",
      deliveryMethod: "Delivery",
      address: "Calle Los Locutores #55, Ensanche Quisqueya",
      notes: "Feliz cumpleaños 🎂",
    });
    expect(valid.success).toBe(true);
  });

  it("construye mensaje de WhatsApp con 50%, banco, acentos, emojis y caracteres reservados", () => {
    const bank = BANK_ACCOUNTS[0]!;
    const msg = buildCheckoutOrderMessage({
      orderNumber: "SG-20261217-ABCD",
      customer: {
        fullName: "José Núñez & Cía",
        phone: "18095551234",
        email: "",
        deliveryDate: "2026-12-20",
        deliveryTime: "2:00 PM",
        deliveryMethod: "Retiro",
        address: "",
        reference: "",
        notes: "¿Con cinta? #1 = ¡Sí! 🎂",
      },
      lines: [
        {
          quantity: 1,
          title: "Flán de Coco",
          variantLabel: "Entero",
          unitPriceCents: 150001,
          lineTotalCents: 150001,
        },
      ],
      bank,
    });

    expect(msg.length).toBeLessThanOrEqual(WHATSAPP_MAX_MESSAGE_LENGTH);
    expect(msg).toContain("SG-20261217-ABCD");
    expect(msg).toContain("José Núñez & Cía");
    expect(msg).toContain("Pedido Sweet Grace");
    expect(msg).toContain("RD$ 1,500.01");
    expect(msg).toContain("Depósito 50%: RD$ 750.01");
    expect(msg).toContain("Resto contra entrega: RD$ 750.00");
    expect(msg).toContain("Retiro en local: favor enviarme la ubicación por este medio");
    expect(msg).toContain(bank.name);
    expect(msg).toContain(bank.accountNumber);
    expect(msg).toContain(CEDULA);
    expect(msg).toContain("Adjunto comprobante a continuación.");
    expect(msg).not.toMatch(/@gmail\.com/i);

    const url = buildWhatsAppUrl(msg);
    expect(url.startsWith("https://wa.me/18297557737?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe(msg);
  });

  it("incluye cargo de delivery y dirección en el mensaje de WhatsApp", () => {
    const bank = BANK_ACCOUNTS[1]!;
    const msg = buildCheckoutOrderMessage({
      orderNumber: "SG-20261221-WXYZ",
      customer: {
        fullName: "María Rodríguez",
        phone: "18295551234",
        email: "",
        deliveryDate: "2026-12-21",
        deliveryTime: "3:00 PM",
        deliveryMethod: "Delivery",
        address: "Calle Duarte 12",
        reference: "Portón blanco",
        notes: "",
      },
      lines: [
        {
          quantity: 1,
          title: "Cheesecake Oreo",
          variantLabel: "Media docena",
          unitPriceCents: 90000,
          lineTotalCents: 90000,
        },
      ],
      bank,
    });

    expect(msg).toContain("Método: Delivery");
    expect(msg).toContain("Dirección: Calle Duarte 12");
    expect(msg).toContain("Referencia: Portón blanco");
    expect(msg).toContain("Cargo de delivery: RD$ 300.00");
    expect(msg).toContain("TOTAL: RD$ 1,200.00");
    expect(msg).toContain("Depósito 50%: RD$ 600.00");
    expect(msg).toContain("Resto contra entrega: RD$ 600.00");
    expect(msg).toContain("Banco BHD");
    expect(msg).not.toContain("Retiro en local: favor enviarme la ubicación por este medio");
  });

  it("mantiene el mismo destino de reseña en Google sin gating", () => {
    const url = getGoogleReviewUrl();
    expect(url).toMatch(/^https:\/\//);
    expect(getGoogleReviewUrl()).toBe(url);
  });

  it("paridad exacta entre la UI de cuentas bancarias y payment.config.ts", () => {
    render(
      <BankPaymentCards
        selectedBankId="popular"
        onSelectBank={vi.fn()}
        copiedKey={null}
        onCopy={vi.fn()}
      />
    );

    for (const bank of BANK_ACCOUNTS) {
      expect(screen.getByText(bank.name)).toBeInTheDocument();
      expect(screen.getByText(bank.accountNumber)).toBeInTheDocument();
    }
    expect(screen.getAllByText("Ahorros DOP")).toHaveLength(BANK_ACCOUNTS.length);
    expect(screen.getByTestId("payment-cedula")).toHaveTextContent(CEDULA);

    // Exact expected numbers from client card
    expect(screen.getByText("730144417")).toBeInTheDocument();
    expect(screen.getByText("06216020055")).toBeInTheDocument();
    expect(screen.getByText("9606715002")).toBeInTheDocument();
    expect(screen.getByText("00116600792")).toBeInTheDocument();

    if (!ACCOUNT_HOLDER) {
      expect(screen.queryByText(/Titular:/i)).not.toBeInTheDocument();
    }
  });
});
