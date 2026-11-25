// Genera el logo y los íconos de la PWA a partir de un único dibujo SVG.
// Uso: npm run icons
//
// El dibujo es una recreación vectorial del logo del prototipo (Diseño/).
// Si se exporta el logo original desde Figma, reemplazar MARK por ese SVG
// y volver a ejecutar el script.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const NAVY = "#1c355e";

// Dibujo en una caja de 512 × 512.
const MARK = `
  <defs>
    <radialGradient id="front" cx="0.42" cy="0.38" r="0.7">
      <stop offset="0" stop-color="#c4e2f8"/>
      <stop offset="1" stop-color="#8fc0ea"/>
    </radialGradient>
    <linearGradient id="back" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3f82cc"/>
      <stop offset="1" stop-color="#2a63ad"/>
    </linearGradient>
  </defs>
  <!-- Burbuja de atrás (izquierda) -->
  <path d="M 79 356 A 158 152 0 1 1 146 401 L 50 432 Z" fill="url(#back)" stroke="${NAVY}" stroke-width="13" stroke-linejoin="round"/>
  <!-- Burbuja de adelante (derecha) -->
  <path d="M 362 412 A 185 178 0 1 1 431 371 L 458 446 Z" fill="url(#front)" stroke="${NAVY}" stroke-width="13" stroke-linejoin="round"/>
  <!-- Letra U: halo blanco, contorno y relleno -->
  <g fill="none" stroke-linecap="round">
    <path d="M 210 196 V 292 A 50 50 0 0 0 310 292 V 196" stroke="#ffffff" stroke-width="92"/>
    <path d="M 210 196 V 292 A 50 50 0 0 0 310 292 V 196" stroke="${NAVY}" stroke-width="78"/>
    <path d="M 210 196 V 292 A 50 50 0 0 0 310 292 V 196" stroke="#2f6db5" stroke-width="64"/>
    <path d="M 192 204 V 290" stroke="#4d8fd6" stroke-width="10" opacity="0.45"/>
  </g>
  <!-- Birrete -->
  <path d="M 168 158 L 250 152 L 250 186 Q 209 202 168 188 Z" fill="#16223a"/>
  <path d="M 112 150 L 208 112 L 290 140 L 196 180 Z" fill="#1f2d48" stroke="#33466e" stroke-width="4" stroke-linejoin="round"/>
  <path d="M 200 145 L 142 160 L 140 206" fill="none" stroke="#e8a83c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="131" y="200" width="18" height="30" rx="6" fill="#e8a83c"/>
  <ellipse cx="200" cy="145" rx="9" ry="6" fill="#e8a83c"/>
`;

const TILE_BG = "#f4f8fd";

// Logo del splash: rectángulo redondeado algo más ancho que alto, como en el prototipo.
const logoTile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 584 512" role="img" aria-label="UniTutor">
  <rect width="584" height="512" rx="96" fill="${TILE_BG}"/>
  <g transform="translate(36 0)">${MARK}</g>
</svg>`;

// Favicon: cuadrado redondeado.
const iconTile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="${TILE_BG}"/>
  <g transform="translate(26 26) scale(0.9)">${MARK}</g>
</svg>`;

// Ícono "maskable": fondo completo y dibujo dentro de la zona segura (80 %).
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${TILE_BG}"/>
  <g transform="translate(66 66) scale(0.742)">${MARK}</g>
</svg>`;

// Ícono de Apple: fondo completo (iOS redondea las esquinas).
const apple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${TILE_BG}"/>
  <g transform="translate(38 38) scale(0.85)">${MARK}</g>
</svg>`;

async function write(path, data) {
  const full = join(root, path);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, data);
  console.log("✔", path);
}

const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

await write("public/brand/logo.svg", logoTile);
await write("src/app/icon.svg", iconTile);
await write("public/icons/icon-192.png", await png(iconTile, 192));
await write("public/icons/icon-512.png", await png(iconTile, 512));
await write("public/icons/icon-maskable-512.png", await png(maskable, 512));
await write("src/app/apple-icon.png", await png(apple, 180));
