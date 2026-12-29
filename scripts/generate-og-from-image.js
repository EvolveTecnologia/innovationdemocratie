import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const WIDTH = 1200;
const HEIGHT = 630;
const SQUARE_SIZE = 800;

async function buildLandscapeCard(bgPath, logoPath) {
  const background = await sharp(bgPath)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'right' })
    .modulate({ brightness: 0.96, saturation: 1.04 })
    .toBuffer();

  // Trim empty transparent margins so the logo sits flush with left typography
  const trimmedLogoBuf = await sharp(logoPath)
    .ensureAlpha()
    .trim()
    .toBuffer();

  const logoWidth = 468;
  const logoResized = await sharp(trimmedLogoBuf)
    .resize({ width: logoWidth, withoutEnlargement: false })
    .toBuffer();
  const logoMeta = await sharp(logoResized).metadata();
  const logoHeight = logoMeta.height || 160;

  const leftPad = 68;
  const logoTop = 104;
  const dividerY = logoTop + logoHeight + 36;
  const kickerY = dividerY + 38;
  const line1Y = kickerY + 46;
  const line2Y = line1Y + 40;
  const line3Y = line2Y + 40;
  const footerY = HEIGHT - 54;

  // Smooth left-side dark scrim keeping the right-side subjects vivid and legible
  const overlaySvg = Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="leftScrim" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#111311" stop-opacity="0.97" />
        <stop offset="36%" stop-color="#131613" stop-opacity="0.94" />
        <stop offset="53%" stop-color="#141814" stop-opacity="0.80" />
        <stop offset="70%" stop-color="#141814" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#141814" stop-opacity="0.06" />
      </linearGradient>
      <linearGradient id="bottomFade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#111311" stop-opacity="0.0" />
        <stop offset="75%" stop-color="#111311" stop-opacity="0.0" />
        <stop offset="100%" stop-color="#111311" stop-opacity="0.58" />
      </linearGradient>
      <linearGradient id="topGlow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#111311" stop-opacity="0.32" />
        <stop offset="22%" stop-color="#111311" stop-opacity="0.0" />
      </linearGradient>
    </defs>

    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#leftScrim)" />
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bottomFade)" />
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#topGlow)" />

    <!-- Subtle vertical frame hairline on outer left -->
    <rect x="0" y="0" width="8" height="${HEIGHT}" fill="#2E5B1A" />

    <!-- Accent divider below logo -->
    <rect x="${leftPad}" y="${dividerY}" width="72" height="4" rx="2" fill="#F2D200" />
    <rect x="${leftPad + 82}" y="${dividerY}" width="28" height="4" rx="2" fill="#E63928" />

    <!-- Editorial kicker -->
    <text
      x="${leftPad}"
      y="${kickerY}"
      font-family="Noto Sans, Liberation Sans, DejaVu Sans, sans-serif"
      font-size="16"
      font-weight="700"
      letter-spacing="2.6"
      fill="#F2D200"
    >RENOUVEAU DÉMOCRATIQUE EN AFRIQUE</text>

    <!-- Concise value proposition -->
    <text
      x="${leftPad}"
      y="${line1Y}"
      font-family="Noto Sans, Liberation Sans, DejaVu Sans, sans-serif"
      font-size="29"
      font-weight="700"
      fill="#FFFFFF"
    >Recherche ouverte, formations</text>
    <text
      x="${leftPad}"
      y="${line2Y}"
      font-family="Noto Sans, Liberation Sans, DejaVu Sans, sans-serif"
      font-size="29"
      font-weight="700"
      fill="#FFFFFF"
    >certifiantes, magazine et</text>
    <text
      x="${leftPad}"
      y="${line3Y}"
      font-family="Noto Sans, Liberation Sans, DejaVu Sans, sans-serif"
      font-size="29"
      font-weight="700"
      fill="#E6B878"
    >laboratoires citoyens.</text>

    <!-- Site URL footer row -->
    <g transform="translate(${leftPad}, ${footerY})">
      <circle cx="6" cy="-5" r="5" fill="#2E5B1A" stroke="#F2D200" stroke-width="1.5" />
      <text
        x="20"
        y="1"
        font-family="Noto Sans, Liberation Sans, DejaVu Sans, sans-serif"
        font-size="19"
        font-weight="700"
        letter-spacing="0.4"
        fill="#FFFFFF"
      >innovationdemocratie.org</text>
    </g>

    <!-- Official IFD bottom tricolor bar -->
    <rect x="0" y="${HEIGHT - 8}" width="300" height="8" fill="#2E5B1A" />
    <rect x="300" y="${HEIGHT - 8}" width="300" height="8" fill="#F2D200" />
    <rect x="600" y="${HEIGHT - 8}" width="300" height="8" fill="#E63928" />
    <rect x="900" y="${HEIGHT - 8}" width="300" height="8" fill="#B3781E" />
  </svg>`);

  return sharp(background)
    .composite([
      { input: overlaySvg, top: 0, left: 0 },
      { input: logoResized, top: logoTop, left: leftPad },
    ]);
}

async function buildSquareCard(bgPath, logoPath) {
  const background = await sharp(bgPath)
    .resize(SQUARE_SIZE, SQUARE_SIZE, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.9, saturation: 1.02 })
    .toBuffer();

  const trimmedLogoBuf = await sharp(logoPath)
    .ensureAlpha()
    .trim()
    .toBuffer();

  const logoWidth = 560;
  const logoResized = await sharp(trimmedLogoBuf)
    .resize({ width: logoWidth, withoutEnlargement: false })
    .toBuffer();
  const logoMeta = await sharp(logoResized).metadata();
  const logoHeight = logoMeta.height || 190;
  const logoLeft = Math.round((SQUARE_SIZE - logoWidth) / 2);
  const logoTop = Math.round((SQUARE_SIZE - logoHeight) / 2) - 48;

  const overlaySvg = Buffer.from(`<svg width="${SQUARE_SIZE}" height="${SQUARE_SIZE}" viewBox="0 0 ${SQUARE_SIZE} ${SQUARE_SIZE}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sqScrim" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#111311" stop-opacity="0.72" />
        <stop offset="50%" stop-color="#111311" stop-opacity="0.82" />
        <stop offset="100%" stop-color="#111311" stop-opacity="0.94" />
      </linearGradient>
    </defs>

    <rect width="${SQUARE_SIZE}" height="${SQUARE_SIZE}" fill="url(#sqScrim)" />

    <rect x="${(SQUARE_SIZE - 120) / 2}" y="${logoTop + logoHeight + 38}" width="80" height="4" rx="2" fill="#F2D200" />
    <rect x="${(SQUARE_SIZE - 120) / 2 + 90}" y="${logoTop + logoHeight + 38}" width="30" height="4" rx="2" fill="#E63928" />

    <text
      x="${SQUARE_SIZE / 2}"
      y="${logoTop + logoHeight + 84}"
      text-anchor="middle"
      font-family="Noto Sans, Liberation Sans, DejaVu Sans, sans-serif"
      font-size="18"
      font-weight="700"
      letter-spacing="2.8"
      fill="#F2D200"
    >RENOUVEAU DÉMOCRATIQUE</text>

    <text
      x="${SQUARE_SIZE / 2}"
      y="${logoTop + logoHeight + 124}"
      text-anchor="middle"
      font-family="Noto Sans, Liberation Sans, DejaVu Sans, sans-serif"
      font-size="23"
      font-weight="600"
      fill="#FFFFFF"
    >innovationdemocratie.org</text>

    <rect x="0" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#2E5B1A" />
    <rect x="200" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#F2D200" />
    <rect x="400" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#E63928" />
    <rect x="600" y="${SQUARE_SIZE - 10}" width="200" height="10" fill="#B3781E" />
  </svg>`);

  return sharp(background)
    .composite([
      { input: overlaySvg, top: 0, left: 0 },
      { input: logoResized, top: logoTop, left: logoLeft },
    ]);
}

async function generateOgImages() {
  const publicDir = path.resolve('public');
  const bgPath = path.join(publicDir, 'assets', 'ifd', 'hero4.webp');
  const logoPath = path.join(publicDir, 'ifd-logo-dark.png');

  if (!fs.existsSync(bgPath)) {
    throw new Error(`Background photo not found: ${bgPath}`);
  }
  if (!fs.existsSync(logoPath)) {
    throw new Error(`Logo asset not found: ${logoPath}`);
  }

  console.log('Generating Innovation Foundation for Democracy Open Graph assets...');

  const landscapePipeline = await buildLandscapeCard(bgPath, logoPath);
  const ogJpgBuf = await landscapePipeline
    .clone()
    .jpeg({ quality: 86, mozjpeg: false, progressive: false, chromaSubsampling: '4:2:0' })
    .toBuffer();
  const ogPngBuf = await landscapePipeline
    .clone()
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  const landscapeNames = ['og-image', 'og-edtech', 'logoog'];
  for (const base of landscapeNames) {
    fs.writeFileSync(path.join(publicDir, `${base}.jpg`), ogJpgBuf);
    fs.writeFileSync(path.join(publicDir, `${base}.png`), ogPngBuf);
  }

  const squarePipeline = await buildSquareCard(bgPath, logoPath);
  const sqJpgBuf = await squarePipeline
    .clone()
    .jpeg({ quality: 86, mozjpeg: false, progressive: false, chromaSubsampling: '4:2:0' })
    .toBuffer();
  const sqPngBuf = await squarePipeline
    .clone()
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10, dither: 0.6 })
    .toBuffer();

  fs.writeFileSync(path.join(publicDir, 'og-square.jpg'), sqJpgBuf);
  fs.writeFileSync(path.join(publicDir, 'og-square.png'), sqPngBuf);

  const distDir = path.resolve('dist');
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
  if (fs.existsSync(distDir)) {
    for (const file of allFiles) {
      fs.copyFileSync(path.join(publicDir, file), path.join(distDir, file));
    }
    console.log('Copied generated OG images to dist/');
  }

  for (const file of allFiles) {
    const full = path.join(publicDir, file);
    const meta = await sharp(full).metadata();
    const kb = (fs.statSync(full).size / 1024).toFixed(1);
    console.log(`✔ public/${file}: ${meta.width}x${meta.height} (${meta.format}, ${kb} KB)`);
  }
}

generateOgImages().catch((err) => {
  console.error(err);
  process.exit(1);
});
