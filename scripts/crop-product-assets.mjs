/**
 * Crop Sweet Grace product photos using a fixed grid on the product sheet.
 * Writes PNG + WebP into public/images/productos/.
 */
import sharp from "sharp";
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "images", "productos");
const SHEET = path.join(ROOT, "source", "hoja-productos-v2-con-platos.jpg");
const HERO_SRC = path.join(ROOT, "public", "images", "hero", "hero-cheesecake-fresa.png");

fs.mkdirSync(OUT, { recursive: true });

/** Known layout for hoja-productos-v2 (973×1024) */
const CROPS = [
  // Row of 4 cheesecakes (y ~360–545)
  { name: "cheesecake-tradicional", left: 10, top: 350, width: 235, height: 200 },
  { name: "cheesecake-oreo", left: 250, top: 350, width: 235, height: 200 },
  { name: "cheesecake-peanut-butter", left: 490, top: 350, width: 235, height: 200 },
  { name: "cheesecake-pecan-pie", left: 730, top: 350, width: 235, height: 200 },
  // Row of desserts (exact boxes from content detection)
  { name: "brownies", left: 8, top: 553, width: 249, height: 193 },
  { name: "fondant-chocolate", left: 264, top: 567, width: 234, height: 181 },
  { name: "lemon-pie", left: 507, top: 567, width: 214, height: 186 },
  { name: "quesillo", left: 731, top: 569, width: 238, height: 187 },
  // Whole flan for promo banner
  { name: "flan", left: 235, top: 760, width: 520, height: 250 },
];

async function saveTransparentCrop({ name, left, top, width, height }) {
  const { data, info } = await sharp(SHEET)
    .extract({ left, top, width, height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    if (data[i] >= 247 && data[i + 1] >= 247 && data[i + 2] >= 247) {
      data[i + 3] = 0;
    }
  }

  // Trim empty transparent edges
  const pngBuffer = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 8 })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const pngPath = path.join(OUT, `${name}.png`);
  const webpPath = path.join(OUT, `${name}.webp`);
  await sharp(pngBuffer).toFile(pngPath);
  await sharp(pngBuffer).webp({ quality: 88, alphaQuality: 92 }).toFile(webpPath);

  return {
    name,
    pngKb: Math.round(fs.statSync(pngPath).size / 1024),
    webpKb: Math.round(fs.statSync(webpPath).size / 1024),
  };
}

async function prepareHero() {
  const outPng = path.join(OUT, "hero-cheesecake-fresa.png");
  const outWebp = path.join(OUT, "hero-cheesecake-fresa.webp");
  await sharp(HERO_SRC)
    .resize(900, 900, { fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(outPng);
  await sharp(HERO_SRC)
    .resize(900, 900, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(outWebp);
  await sharp(HERO_SRC)
    .webp({ quality: 88 })
    .toFile(path.join(ROOT, "public", "images", "hero", "hero-cheesecake-fresa.webp"));
  return {
    name: "hero-cheesecake-fresa",
    pngKb: Math.round(fs.statSync(outPng).size / 1024),
    webpKb: Math.round(fs.statSync(outWebp).size / 1024),
  };
}

async function main() {
  const meta = await sharp(SHEET).metadata();
  console.log(`Sheet ${meta.width}x${meta.height}`);

  const results = [await prepareHero()];
  for (const crop of CROPS) {
    results.push(await saveTransparentCrop(crop));
  }

  const bg = path.join(ROOT, "public", "images", "backgrounds", "manchas-pastel.png");
  if (fs.existsSync(bg)) {
    await sharp(bg)
      .webp({ quality: 82 })
      .toFile(path.join(ROOT, "public", "images", "backgrounds", "manchas-pastel.webp"));
  }

  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
