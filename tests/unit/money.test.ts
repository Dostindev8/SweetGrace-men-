import { describe, expect, it } from "vitest";
import { formatMoney, parseMoney } from "@/lib/money";

describe("money utils", () => {
  it("formatea enteros a RD$ con coma y sin decimales", () => {
    expect(formatMoney(1200)).toBe("RD$1,200");
    expect(formatMoney(50)).toBe("RD$50");
    expect(formatMoney(0)).toBe("RD$0");
    expect(formatMoney(2200)).toBe("RD$2,200");
    expect(formatMoney(64300)).toBe("RD$64,300");
  });

  it("parsea montos válidos y devuelve null ante entradas inválidas", () => {
    expect(parseMoney("RD$1,200")).toBe(1200);
    expect(parseMoney("$800")).toBe(800);
    expect(parseMoney("350")).toBe(350);
    expect(parseMoney("RD$1,200.50")).toBeNull();
    expect(parseMoney("abc")).toBeNull();
  });
});
