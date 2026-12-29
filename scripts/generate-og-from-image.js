import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const WIDTH = 1200;
const HEIGHT = 630;
const SQUARE_SIZE = 800;

async function generateOgImages() {
  const publicDir = path.resolve('public');
  const sourcePath = path.join(publicDir, 'assets', 'aistudio', '1798401978842_c9dde1f9.jpg');

  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Attached Open Graph image not found: ${sourcePath}`);
  }

  console.log('Generating Open Graph assets from attached IFD image...');

  // 1. Primary 1200x630 baseline sRGB 4:2:0 JPEG (maximum WhatsApp / Meta / Vercel compatibility)
  const ogJpgBuf = await sharp(sourcePath)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .toColorspace('srgb')
    .jpeg({ quality: 86, mozjpeg: false, progressive: false, chromaSubsampling: '4:2:0' })
    .toBuffer();

  const ogPngBuf = await sharp(sourcePath)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .toColorspace('srgb')
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  const landscapeNames = ['og-image', 'og-edtech', 'logoog'];
  for (const base of landscapeNames) {
    fs.writeFileSync(path.join(publicDir, `${base}.jpg`), ogJpgBuf);
    fs.writeFileSync(path.join(publicDir, `${base}.png`), ogPngBuf);
  }

  // 2. Square 800x800 assets preserving the entire attached banner without clipping logo or text
  const squareBackdrop = await sharp(sourcePath)
    .resize(SQUARE_SIZE, SQUARE_SIZE, { fit: 'cover', position: 'center' })
    .blur(26)
    .modulate({ brightness: 0.42, saturation: 0.9 })
    .toBuffer();

  const foregroundBanner = await sharp(sourcePath)
    .resize({ width: SQUARE_SIZE, withoutEnlargement: false })
    .toBuffer();
  const fgMeta = await sharp(foregroundBanner).metadata();
  const fgTop = Math.round((SQUARE_SIZE - (fgMeta.height || 420)) / 2);

  const squareAccent = Buffer.from(`<svg width="${SQUARE_SIZE}" height="${SQUARE_SIZE}" viewBox="0 0 ${SQUARE_SIZE} ${SQUARE_SIZE}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#2E5B1A" />
    <rect x="200" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#F2D200" />
    <rect x="400" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#E63928" />
    <rect x="600" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#B3781E" />
  </svg>`);

  const squareComposed = sharp(squareBackdrop).composite([
    { input: foregroundBanner, top: fgTop, left: 0 },
    { input: squareAccent, top: 0, left: 0 },
  ]);

  const sqJpgBuf = await squareComposed
    .clone()
    .toColorspace('srgb')
    .jpeg({ quality: 86, mozjpeg: false, progressive: false, chromaSubsampling: '4:2:0' })
    .toBuffer();

  const sqPngBuf = await squareComposed
    .clone()
    .toColorspace('srgb')
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  fs.writeFileSync(path.join(publicDir, 'og-square.jpg'), sqJpgBuf);
  fs.writeFileSync(path.join(publicDir, 'og-square.png'), sqPngBuf);

  const allFiles = [
    'og-image.jpg',
    'og-image.png',
    'og-edtech.jpg',
    'og-edtech.png',
    'logoog.jpg',
    'logoog.png',
    'og-square.jpg',
    'og-square.png',
  ];

  const distDir = path.resolve('dist');
  if (fs.existsSync(distDir)) {
    for (const file of allFiles) {
      fs.copyFileSync(path.join(publicDir, file), path.join(distDir, file));
    }
    console.log('Copied generated OG assets to dist/');
  }

  for (const file of allFiles) {
    const full = path.join(publicDir, file);
    const meta = await sharp(full).metadata();
    const kb = (fs.statSync(full).size / 1024).toFixed(1);
    console.log(
      `✔ public/${file}: ${meta.width}x${meta.height} (${meta.format}, ${meta.space}, ch:${meta.channels}, sub:${meta.chromaSubsampling || 'n/a'}, prog:${Boolean(meta.isProgressive)}, ${kb} KB)`
    );
  }
}

generateOgImages().catch((err) => {
  console.error(err);
  process.exit(1);
});
