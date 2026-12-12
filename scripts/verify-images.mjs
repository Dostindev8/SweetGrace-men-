/**
 * Verifies every referenced product/hero/promo image exists and is non-empty.
 * Exit 0 on success; exit 1 with details on failure.
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");

const REQUIRED = [
  "/brand/logo.png",
  "/images/backgrounds/manchas-pastel.png",
  "/images/backgrounds/manchas-pastel.webp",
  "/images/hero/hero-cheesecake-fresa.png",
  "/images/hero/hero-cheesecake-fresa.webp",
  "/images/productos/hero-cheesecake-fresa.png",
  "/images/productos/hero-cheesecake-fresa.webp",
  "/images/productos/cheesecake-tradicional.png",
  "/images/productos/cheesecake-tradicional.webp",
  "/images/productos/cheesecake-oreo.png",
  "/images/productos/cheesecake-oreo.webp",
  "/images/productos/cheesecake-peanut-butter.png",
  "/images/productos/cheesecake-peanut-butter.webp",
  "/images/productos/cheesecake-pecan-pie.png",
  "/images/productos/cheesecake-pecan-pie.webp",
  "/images/productos/brownies.png",
  "/images/productos/brownies.webp",
  "/images/productos/fondant-chocolate.png",
  "/images/productos/fondant-chocolate.webp",
  "/images/productos/lemon-pie.png",
  "/images/productos/lemon-pie.webp",
  "/images/productos/quesillo.png",
  "/images/productos/quesillo.webp",
  "/images/productos/flan.png",
  "/images/productos/flan.webp",
  "/images/products/cheesecakes.svg",
  "/images/products/brownies-fondant.svg",
  "/images/products/otros-postres.svg",
  "/images/products/bizcochos.svg",
  "/images/products/flanes.svg",
  "/images/products/galletas.svg",
];

function existsNonEmpty(publicPath) {
  const abs = path.join(PUBLIC, publicPath.replace(/^\//, ""));
  if (!fs.existsSync(abs)) return { ok: false, reason: "MISSING", abs };
  const size = fs.statSync(abs).size;
  if (size <= 0) return { ok: false, reason: "EMPTY", abs };
  return { ok: true, reason: "OK", abs, size };
}

function main() {
  const failures = [];
  let okCount = 0;

  for (const p of REQUIRED) {
    const result = existsNonEmpty(p);
    if (!result.ok) failures.push({ path: p, reason: result.reason });
    else okCount += 1;
  }

  console.log(`Checked ${REQUIRED.length} image paths`);
  console.log(`OK: ${okCount}`);
  if (failures.length) {
    console.error("FAILURES:");
    for (const f of failures) console.error(` - ${f.path} [${f.reason}]`);
    process.exit(1);
  }

  console.log("All referenced images exist and are non-empty.");
  process.exit(0);
}

main();
