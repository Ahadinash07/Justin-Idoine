import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/ahadinash/.gemini/antigravity/brain/a3cf356f-7f93-4c93-8b65-7890e5e750b7';
const OUT_DIR = path.resolve(process.cwd(), 'public/images');
const MAX_BYTES = 148 * 1024; // strictly under 150KB (153,600 bytes)

const IMAGE_TARGETS = [
  { prefix: 'hero_luxury_home_', out: 'hero-luxury-home.webp', width: 1600, height: 900 },
  { prefix: 'buy_luxury_interior_', out: 'buy-luxury-interior.webp', width: 1200, height: 800 },
  { prefix: 'sell_luxury_exterior_', out: 'sell-luxury-exterior.webp', width: 1200, height: 800 },
  { prefix: 'about_studio_', out: 'about-studio.webp', width: 1000, height: 1100 },
  { prefix: 'join_brokerage_', out: 'join-brokerage.webp', width: 1200, height: 800 },
  { prefix: 'property_1_colonial_', out: 'property-1.webp', width: 960, height: 640 },
  { prefix: 'property_2_contemporary_', out: 'property-2.webp', width: 960, height: 640 },
  { prefix: 'property_3_brownstone_', out: 'property-3.webp', width: 960, height: 640 },
  { prefix: 'property_4_penthouse_', out: 'property-4.webp', width: 960, height: 640 },
  { prefix: 'property_5_waterfront_', out: 'property-5.webp', width: 960, height: 640 },
  { prefix: 'property_6_kitchen_', out: 'property-6.webp', width: 960, height: 640 },
];

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const files = await fs.readdir(ARTIFACT_DIR);

  for (const target of IMAGE_TARGETS) {
    const match = files.find((f) => f.startsWith(target.prefix) && (f.endsWith('.jpg') || f.endsWith('.png')));
    if (!match) {
      throw new Error(`Missing source image for prefix ${target.prefix}`);
    }
    const srcPath = path.join(ARTIFACT_DIR, match);
    const destPath = path.join(OUT_DIR, target.out);

    let quality = 84;
    let width = target.width;
    let height = target.height;
    let buffer;

    while (quality >= 52) {
      buffer = await sharp(srcPath)
        .resize(width, height, { fit: 'cover', position: 'centre' })
        .webp({ quality, effort: 6, smartSubsample: true })
        .toBuffer();

      if (buffer.byteLength <= MAX_BYTES) break;
      quality -= 6;
      if (quality < 60 && width > 900) {
        width = Math.round(width * 0.85);
        height = Math.round(height * 0.85);
      }
    }

    await fs.writeFile(destPath, buffer);
    const kb = (buffer.byteLength / 1024).toFixed(1);
    console.log(`${target.out}: ${kb} KB (q=${quality}, ${width}x${height})`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
