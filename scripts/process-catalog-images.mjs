/**
 * Procesa las imágenes del catálogo completo (Sweet Grace).
 *
 *  - 18 fotos generadas (assets/originals/catalogo/*.jpg) -> 800x800 WebP (kebab-case)
 *  - Polvorones Tradicionales: recorte SOLO del plato desde el arte original
 *    (sin textos, sellos ni logos) y relleno a 1:1 con fondo difuminado del propio recorte.
 *
 * Uso: node scripts/process-catalog-images.mjs
 * Salida: public/images/productos/<id>.webp (+ .avif). Objetivo: < 150 KB cada una.
 */
import sharp from "sharp";
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "assets", "originals", "catalogo");
const OUT = path.join(ROOT, "public", "images", "productos");
const SIZE = 800;
const MAX_KB = 150;

fs.mkdirSync(OUT, { recursive: true });

const GENERATED = [
  "flan-tradicional-de-leche",
  "flan-chocolate",
  "flan-pumpkin",
  "flan-batata",
  "flan-coco",
  "maple-flan",
  "carrot-cake-tradicional",
  "carrot-cake-con-nueces",
  "carrot-cake-con-nueces-y-cream-cheese",
  "matilda-cake",
  "christmas-cherry-chocolate-cake",
  "rum-cake-borracho",
  "jalea-de-batata",
  "dulce-de-leche-cortada",
  "polvorones-rellenos-de-guayaba",
  "copos-de-avena-tradicionales",
  "copos-de-avena-con-nueces",
  "copos-de-avena-con-cacao-nibs",
];

async function writeVariants(pipeline, name) {
  const webpPath = path.join(OUT, `${name}.webp`);
  let q = 82;
  let buf = await pipeline.clone().webp({ quality: q }).toBuffer();
  while (buf.length > MAX_KB * 1024 && q > 50) {
    q -= 6;
    buf = await pipeline.clone().webp({ quality: q }).toBuffer();
  }
  fs.writeFileSync(webpPath, buf);
  // next/image sirve AVIF/WebP adaptativo desde este WebP maestro (ver next.config.ts -> images.formats).
  return {
    name,
    webpKb: Math.round(fs.statSync(webpPath).size / 1024),
    q,
  };
}

async function main() {
  const rows = [];

  for (const name of GENERATED) {
    const file = path.join(SRC, `${name}.jpg`);
    if (!fs.existsSync(file)) throw new Error(`Falta original: ${file}`);
    const pipeline = sharp(file).resize(SIZE, SIZE, { fit: "cover", position: "centre" });
    rows.push(await writeVariants(pipeline, name));
  }

  // Polvorones Tradicionales — recorte del plato del arte (1024x1024).
  // La referencia del brief (x 40–1210, y 590–1030 sobre 1254 px) equivale a ~ x 33–988, y 482–841
  // en 1024 px; verificado visualmente: se ajusta a y 500–975 para no cortar el plato ni incluir el rótulo.
  const art = path.join(SRC, "polvorones-tradicionales-arte.jpg");
  // Área del plato: x 6–1018, y 502–980 (sin rótulo "Tradicionales" ni logo). Para la tarjeta 1:1 se
  // usa el centro del plato (478x478), donde están las galletas partidas.
  const crop = { left: 130, top: 500, width: 764, height: 482 };
  const wide = await sharp(art)
    .extract(crop)
    .resize(SIZE, null, { kernel: "lanczos3" })
    .toBuffer();
  const wideH = (await sharp(wide).metadata()).height ?? 500;
  const pad = Math.floor((SIZE - wideH) / 2);
  // Relleno vertical: se replica el borde del propio recorte y se difumina (continuidad de color).
  const bg = await sharp(wide)
    .extend({ top: pad, bottom: SIZE - wideH - pad, extendWith: "copy" })
    .blur(24)
    .toBuffer();
  const feather = Buffer.from(
    `<svg width="${SIZE}" height="${wideH}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.12" stop-color="#fff" stop-opacity="1"/>` +
      `<stop offset="0.88" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>` +
      `</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
  );
  const fg = await sharp(wide)
    .ensureAlpha()
    .composite([{ input: feather, blend: "dest-in" }])
    .png()
    .toBuffer();
  const composed = sharp(bg).composite([{ input: fg, left: 0, top: pad }]);
  rows.push(await writeVariants(composed, "polvorones-tradicionales"));

  console.table(rows);
  const over = rows.filter((r) => r.webpKb > MAX_KB);
  if (over.length) {
    console.error("Superan 150 KB:", over.map((r) => r.name).join(", "));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
