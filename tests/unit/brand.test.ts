import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE } from "@/data/site";

const ROOT = process.cwd();
const SCAN_DIRS = ["src", "tests", "e2e", "docs"];
const SCAN_FILES = ["README.md", ".env.example", "IMAGENES.md", "GUIA-DUEÑA.md"];
const TEXT_EXT = /\.(ts|tsx|md|json|css|mjs|yml|yaml|txt|example)$/;

// Se construyen en tiempo de ejecución para que este archivo no se auto-detecte.
const OLD_E164 = ["1829", "755", "7737"].join("");
const OLD_DISPLAY = ["755", "7737"].join("-");
const OLD_TITLE = ["Endulza", "tus"].join(" ");

function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", "screenshots"].includes(entry.name)) continue;
      walk(full, out);
    } else if (TEXT_EXT.test(entry.name) && !entry.name.startsWith("lighthouse")) {
      out.push(full);
    }
  }
  return out;
}

function allFiles(): string[] {
  const files = SCAN_DIRS.flatMap((d) => walk(path.join(ROOT, d)));
  for (const f of SCAN_FILES) {
    const full = path.join(ROOT, f);
    if (fs.existsSync(full)) files.push(full);
  }
  return files;
}

describe("Marca y contacto", () => {
  it("el único WhatsApp es +1 829-548-6906", () => {
    expect(SITE.whatsappE164).toBe("18295486906");
    expect(SITE.whatsappDisplay).toBe("+1 (829) 548-6906");
  });

  it("no queda el número anterior ni el título anterior en el repo", () => {
    const offenders: string[] = [];
    for (const file of allFiles()) {
      const text = fs.readFileSync(file, "utf8");
      if (text.includes(OLD_E164) || text.includes(OLD_DISPLAY) || text.includes(OLD_TITLE)) {
        offenders.push(path.relative(ROOT, file));
      }
    }
    expect(offenders).toEqual([]);
  });
});
