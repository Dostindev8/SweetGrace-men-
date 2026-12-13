import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";

const REQUIRED = [
  "public/images/brand/logo-sweet-grace.png",
  "public/images/brand/logo-sweet-grace.webp",
  "public/images/brand/logo-sweet-grace-512.png",
  "public/images/brand/logo-sweet-grace-256.png",
  "public/images/brand/logo-logic-code-spot.png",
  "public/images/brand/logo-logic-code-spot.webp",
  "public/images/brand/og-sweet-grace.jpg",
  "public/icons/favicon.ico",
  "public/icons/favicon-16.png",
  "public/icons/favicon-32.png",
  "public/icons/apple-touch-icon.png",
  "public/icons/icon-192.png",
  "public/icons/icon-512.png",
  "public/images/intro/intro-cheesecake-fresa.jpg",
  "public/images/intro/intro-cheesecake-fresa.webp",
  "public/images/intro/intro-kitchen.jpg",
  "public/images/intro/intro-kitchen.webp",
  "public/images/intro/intro-emblem.png",
  "public/images/intro/intro-emblem.webp",
  "public/images/productos/hero-cheesecake-fresa.webp",
  "public/images/productos/cheesecake-tradicional.webp",
  "public/images/productos/cheesecake-oreo.webp",
  "public/images/productos/cheesecake-peanut-butter.webp",
  "public/images/productos/cheesecake-pecan-pie.webp",
  "public/images/productos/brownies.webp",
  "public/images/productos/fondant-chocolate.webp",
  "public/images/productos/lemon-pie.webp",
  "public/images/productos/quesillo.webp",
  "public/images/productos/flan.webp",
];

let ok = 0;
let fail = 0;

for (const rel of REQUIRED) {
  const abs = resolve(process.cwd(), rel);
  if (!existsSync(abs)) {
    console.error(`MISSING: ${rel}`);
    fail += 1;
    continue;
  }
  const size = statSync(abs).size;
  if (size <= 0) {
    console.error(`EMPTY: ${rel}`);
    fail += 1;
    continue;
  }
  ok += 1;
}

console.log(`Checked ${REQUIRED.length} asset paths`);
console.log(`OK: ${ok}`);
if (fail > 0) {
  console.error(`FAIL: ${fail}`);
  process.exit(1);
}
console.log("All required assets exist and are non-empty.");
