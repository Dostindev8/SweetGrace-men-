import { describe, expect, it } from "vitest";
import {
  calculateDepositSplitCents,
  formatCents,
  formatMoney,
  parseMoney,
  pesosToCents,
} from "@/lib/money";

describe("money utils", () => {
  it("formatea montos a RD$ 1,234.00 usando Intl.NumberFormat es-DO", () => {
    expect(formatMoney(1200)).toBe("RD$ 1,200.00");
    expect(formatMoney(1234.5)).toBe("RD$ 1,234.50");
    expect(formatMoney(50)).toBe("RD$ 50.00");
    expect(formatMoney(0)).toBe("RD$ 0.00");
    expect(formatMoney(2200)).toBe("RD$ 2,200.00");
    expect(formatMoney(64300)).toBe("RD$ 64,300.00");
  });

  it("formatea centavos enteros correctamente", () => {
    expect(formatCents(123456)).toBe("RD$ 1,234.56");
    expect(formatCents(1)).toBe("RD$ 0.01");
    expect(formatCents(0)).toBe("RD$ 0.00");
    expect(formatCents(-500)).toBe("-RD$ 5.00");
  });

  it("convierte pesos a centavos enteros sin errores de punto flotante", () => {
    expect(pesosToCents(19.99)).toBe(1999);
    expect(pesosToCents(0.1 + 0.2)).toBe(30);
    expect(pesosToCents(Number.NaN)).toBe(0);
  });

  it("calcula el 50% de depósito redondeado hacia arriba y cuadra siempre con el saldo", () => {
    // Par
    expect(calculateDepositSplitCents(200000)).toEqual({
      totalCents: 200000,
      depositCents: 100000,
      balanceCents: 100000,
    });
    // Impar (centavos impares)
    const odd1 = calculateDepositSplitCents(101);
    expect(odd1).toEqual({ totalCents: 101, depositCents: 51, balanceCents: 50 });
    expect(odd1.depositCents + odd1.balanceCents).toBe(odd1.totalCents);

    const odd2 = calculateDepositSplitCents(1);
    expect(odd2).toEqual({ totalCents: 1, depositCents: 1, balanceCents: 0 });
    expect(odd2.depositCents + odd2.balanceCents).toBe(odd2.totalCents);

    // Total grande impar
    const large = calculateDepositSplitCents(99999999);
    expect(large.depositCents).toBe(50000000);
    expect(large.balanceCents).toBe(49999999);
    expect(large.depositCents + large.balanceCents).toBe(large.totalCents);

    // Cero y negativo
    expect(calculateDepositSplitCents(0)).toEqual({
      totalCents: 0,
      depositCents: 0,
      balanceCents: 0,
    });
    expect(calculateDepositSplitCents(-100)).toEqual({
      totalCents: 0,
      depositCents: 0,
      balanceCents: 0,
    });
  });

  it("parsea montos válidos y devuelve null ante entradas inválidas", () => {
    expect(parseMoney("RD$1,200")).toBe(1200);
    expect(parseMoney("$800")).toBe(800);
    expect(parseMoney("350")).toBe(350);
    expect(parseMoney("RD$1,200.50")).toBeNull();
    expect(parseMoney("abc")).toBeNull();
  });
});
