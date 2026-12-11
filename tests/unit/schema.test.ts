import { describe, expect, it } from "vitest";
import { createOrderFormSchema } from "@/lib/schema";

describe("validación de formulario de pedido", () => {
  const fixedToday = new Date(2026, 11, 11); // 2026-12-11
  const schema = createOrderFormSchema(fixedToday);

  it("acepta un pedido válido para Recoger", () => {
    const result = schema.safeParse({
      name: "Ana García",
      deliveryType: "Recoger",
      address: "",
      desiredDate: "2026-12-15",
      notes: "Para la tarde",
    });
    expect(result.success).toBe(true);
  });

  it("exige dirección cuando Delivery está seleccionado", () => {
    const result = schema.safeParse({
      name: "Ana García",
      deliveryType: "Delivery",
      address: "   ",
      desiredDate: "2026-12-15",
      notes: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("address"))).toBe(true);
      expect(result.error.issues[0]?.message).toContain("dirección");
    }
  });

  it("rechaza fechas pasadas con mensaje en español", () => {
    const result = schema.safeParse({
      name: "Ana García",
      deliveryType: "Recoger",
      address: "",
      desiredDate: "2026-12-10",
      notes: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "La fecha deseada no puede ser anterior a hoy."
      );
    }
  });

  it("exige nombre no vacío", () => {
    const result = schema.safeParse({
      name: "",
      deliveryType: "Recoger",
      address: "",
      desiredDate: "2026-12-11",
      notes: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Ingresa tu nombre.");
    }
  });
});
