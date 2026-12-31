/**
 * Procedural 16x16 Base-Tile Pixel Art Generator (RGBA PNG)
 * Menghasilkan aset pixel art kampung Indonesia tanpa anti-aliasing:
 * - Outline konsisten #2b2623 (1px native)
 * - Palet hangat Nusantara (terakota, rumput hangat, kayu jati, dinding krem, aksen emas/merah-putih)
 * - Metadata standar (w_tiles, h_tiles, anchor_y) disimpan di mods/house/assets.manifest.json
 *
 * Pure Node.js (menggunakan zlib bawaan — tanpa dependency eksternal).
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");
const OUT_HOUSE = path.join(ROOT, "mods", "house");
const OUT_KOS = path.join(ROOT, "mods", "kos");
const OUT_FURN = path.join(ROOT, "mods", "furniture");
const OUT_PLANTS = path.join(ROOT, "mods", "plants");

[OUT_HOUSE, OUT_KOS, OUT_FURN, OUT_PLANTS].forEach((d) => fs.mkdirSync(d, { recursive: true }));

// Palet warna hangat Kampung Nusantara
const P = {
  out: "#2b2623", // Outline gelap seragam 1px
  white: "#f8f4ec",
  cream: "#efe2c8",
  creamDk: "#d4bfa0",
  roof: "#b84a39",
  roofHi: "#d6634d",
  roofDk: "#822f24",
  roofBlue: "#36648b",
  roofBlueHi: "#5186b0",
  wood: "#8b5a34",
  woodHi: "#b0794a",
  woodDk: "#5c3920",
  thatch: "#c79a4b",
  thatchHi: "#e0b868",
  thatchDk: "#8f6a2e",
  stone: "#8e9196",
  stoneHi: "#b4b8bd",
  stoneDk: "#5c5f63",
  glass: "#7cc8e8",
  glassHi: "#c2eeff",
  glow: "#fde047",
  gold: "#f5b82e",
  goldHi: "#ffe67a",
  goldDk: "#b37c12",
  grass: "#5d9c59",
  grassHi: "#7ec468",
  grassDk: "#3d6e3a",
  leaf: "#3b8c52",
  leafHi: "#5eb86c",
  leafDk: "#245934",
  red: "#d9382e",
  redHi: "#f0655b",
  redDk: "#94211a",
  blue: "#3b82f6",
  blueHi: "#7ab3ff",
  blueDk: "#1e4d9c",
  teal: "#2aa89c",
  tealHi: "#64d8cd",
  pink: "#e06c9f",
  pinkHi: "#f5a0c4",
  purple: "#7c5cbf",
  black: "#30323a",
  gray: "#6b7280",
  grayHi: "#9ca3af",
  water: "#2d9cdb",
  waterHi: "#7cd1f9"
};

function hexToRgba(hex) {
  if (!hex) return [0, 0, 0, 0];
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255;
  return [r, g, b, a];
}

// CRC32 table for PNG encoding
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

class PixelCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.buf = Buffer.alloc(w * h * 4, 0); // RGBA transparent
  }
  set(x, y, hex) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const [r, g, b, a] = hexToRgba(hex);
    const i = (y * this.w + x) * 4;
    this.buf[i] = r;
    this.buf[i + 1] = g;
    this.buf[i + 2] = b;
    this.buf[i + 3] = a;
  }
  getAlpha(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.buf[(y * this.w + x) * 4 + 3];
  }
  rect(x, y, w, h, hex) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) this.set(x + dx, y + dy, hex);
    }
  }
  box(x, y, w, h, fill, border = P.out) {
    this.rect(x, y, w, h, fill);
    for (let dx = 0; dx < w; dx++) {
      this.set(x + dx, y, border);
      this.set(x + dx, y + h - 1, border);
    }
    for (let dy = 0; dy < h; dy++) {
      this.set(x, y + dy, border);
      this.set(x + w - 1, y + dy, border);
    }
  }
  ellipse(cx, cy, rx, ry, hex) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, hex);
      }
    }
  }
  line(x0, y0, x1, y1, hex) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.set(x0, y0, hex);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  roofTri(cx, topY, halfW, h, fill, hi, dk) {
    for (let row = 0; row < h; row++) {
      const span = Math.round((row / Math.max(1, h - 1)) * halfW);
      const y = topY + row;
      for (let x = cx - span; x <= cx + span; x++) {
        if (x === cx - span || x === cx + span || row === h - 1) this.set(x, y, P.out);
        else if (row % 3 === 1) this.set(x, y, dk);
        else if (x < cx) this.set(x, y, hi);
        else this.set(x, y, fill);
      }
    }
    this.set(cx, topY, P.out);
  }
  roofTrap(cx, topY, topHW, botHW, h, fill, hi, dk) {
    for (let row = 0; row < h; row++) {
      const t = row / Math.max(1, h - 1);
      const span = Math.round(topHW + (botHW - topHW) * t);
      const y = topY + row;
      for (let x = cx - span; x <= cx + span; x++) {
        if (row === 0 || row === h - 1 || x === cx - span || x === cx + span) this.set(x, y, P.out);
        else if (row % 3 === 0) this.set(x, y, dk);
        else if (row < 3 || x < cx - 2) this.set(x, y, hi);
        else this.set(x, y, fill);
      }
    }
  }
  autoOutline(hex = P.out) {
    const toPaint = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.getAlpha(x, y) !== 0) continue;
        if (
          this.getAlpha(x - 1, y) > 0 ||
          this.getAlpha(x + 1, y) > 0 ||
          this.getAlpha(x, y - 1) > 0 ||
          this.getAlpha(x, y + 1) > 0
        ) {
          toPaint.push([x, y]);
        }
      }
    }
    toPaint.forEach(([x, y]) => this.set(x, y, hex));
  }
  savePng(filePath) {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.w, 0);
    ihdr.writeUInt32BE(this.h, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

    const raw = Buffer.alloc((this.w * 4 + 1) * this.h);
    for (let y = 0; y < this.h; y++) {
      raw[y * (this.w * 4 + 1)] = 0; // filter none
      this.buf.copy(raw, y * (this.w * 4 + 1) + 1, y * this.w * 4, (y + 1) * this.w * 4);
    }
    const idat = zlib.deflateSync(raw, { level: 9 });
    const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    const png = Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]);
    fs.writeFileSync(filePath, png);
  }
}

const manifest = {
  baseTile: 16,
  outlineColor: P.out,
  house: {},
  kos: {},
  furniture: {},
  plants: {}
};

function register(group, id, absPath, c, anchorY = 1) {
  c.savePng(absPath);
  const rel = path.relative(ROOT, absPath).replace(/\\/g, "/");
  manifest[group][id] = {
    file: rel,
    width: c.w,
    height: c.h,
    w_tiles: c.w / 16,
    h_tiles: c.h / 16,
    anchor_y: anchorY
  };
}

// ==================== 1. BANGUNAN RUMAH (7 TIER) ====================
function drawDoor(c, x, y, w = 6, h = 9) {
  c.box(x, y, w, h, P.wood);
  c.rect(x + 1, y + 1, w - 2, h - 2, P.woodHi);
  c.set(x + w - 2, y + Math.floor(h / 2), P.goldHi);
}
function drawWindow(c, x, y, w = 6, h = 5, lit = true) {
  c.box(x, y, w, h, lit ? P.glow : P.glass);
  if (lit) c.rect(x + 1, y + 1, w - 2, 1, P.white);
  else c.set(x + 1, y + 1, P.glassHi);
}

// 0: Tenda Terpal (32x32)
{
  const c = new PixelCanvas(32, 32);
  c.rect(4, 26, 24, 3, P.grassDk);
  c.roofTri(16, 10, 12, 17, P.blue, P.blueHi, P.blueDk);
  c.rect(13, 18, 6, 9, P.out);
  c.rect(14, 19, 4, 8, P.woodDk);
  c.line(4, 26, 2, 28, P.woodDk);
  c.line(28, 26, 30, 28, P.woodDk);
  register("house", "0", path.join(OUT_HOUSE, "house_0.png"), c);
}
// 1: Gubuk Kayu Cozy (32x32)
{
  const c = new PixelCanvas(32, 32);
  c.box(6, 15, 20, 14, P.wood);
  for (let y = 17; y < 28; y += 3) c.line(7, y, 25, y, P.woodDk);
  drawDoor(c, 13, 19, 6, 10);
  drawWindow(c, 8, 18, 4, 4, true);
  drawWindow(c, 20, 18, 4, 4, true);
  c.roofTrap(16, 6, 7, 13, 10, P.thatch, P.thatchHi, P.thatchDk);
  register("house", "1", path.join(OUT_HOUSE, "house_1.png"), c);
}
// 2: Rumah Bata Sederhana (48x32)
{
  const c = new PixelCanvas(48, 32);
  c.box(6, 14, 36, 16, P.cream);
  c.rect(6, 24, 36, 6, P.creamDk);
  drawDoor(c, 21, 19, 6, 11);
  drawWindow(c, 10, 18, 7, 6, true);
  drawWindow(c, 31, 18, 7, 6, true);
  c.roofTrap(24, 4, 12, 20, 11, P.roof, P.roofHi, P.roofDk);
  c.rect(5, 28, 38, 2, P.stoneDk);
  register("house", "2", path.join(OUT_HOUSE, "house_2.png"), c);
}
// 3: Rumah Minimalis Modern (48x48)
{
  const c = new PixelCanvas(48, 48);
  c.box(5, 22, 38, 22, P.white);
  c.rect(5, 36, 38, 8, P.creamDk);
  c.rect(5, 22, 12, 22, P.stoneHi);
  c.rect(17, 22, 1, 22, P.out);
  drawDoor(c, 21, 31, 7, 13);
  drawWindow(c, 8, 26, 6, 9, false);
  drawWindow(c, 31, 26, 9, 9, true);
  // Atap limasan modern
  c.roofTrap(24, 10, 11, 21, 13, P.roofBlue, P.roofBlueHi, P.blueDk);
  // Kanopi teras
  c.box(18, 29, 13, 3, P.wood);
  c.rect(5, 42, 38, 3, P.stone);
  register("house", "3", path.join(OUT_HOUSE, "house_3.png"), c);
}
// 4: Rumah 2 Lantai Balkon (64x48)
{
  const c = new PixelCanvas(64, 48);
  c.box(8, 26, 48, 19, P.cream);
  c.box(12, 12, 40, 15, P.white);
  // Balkon
  c.box(10, 23, 44, 4, P.woodHi);
  for (let x = 12; x <= 52; x += 4) c.rect(x, 22, 1, 3, P.woodDk);
  // Jendela lantai 2
  drawWindow(c, 16, 15, 7, 6, true);
  drawWindow(c, 28, 15, 8, 6, false);
  drawWindow(c, 41, 15, 7, 6, true);
  // Pintu & jendela lantai 1
  drawDoor(c, 28, 33, 8, 12);
  drawWindow(c, 13, 31, 10, 7, true);
  drawWindow(c, 41, 31, 10, 7, true);
  c.roofTrap(32, 2, 14, 24, 11, P.roof, P.roofHi, P.roofDk);
  c.rect(6, 43, 52, 3, P.stoneDk);
  register("house", "4", path.join(OUT_HOUSE, "house_4.png"), c);
}
// 5: Vila Sungai Tropis (64x48)
{
  const c = new PixelCanvas(64, 48);
  // Kolam mini samping
  c.box(2, 34, 14, 10, P.water);
  c.rect(4, 36, 10, 2, P.waterHi);
  // Bangunan utama kayu jati + putih
  c.box(14, 22, 44, 22, P.white);
  c.rect(14, 22, 44, 4, P.wood);
  c.box(18, 10, 36, 13, P.cream);
  c.roofTrap(36, 2, 10, 21, 9, P.roof, P.roofHi, P.roofDk);
  c.roofTrap(36, 19, 18, 25, 4, P.thatch, P.thatchHi, P.thatchDk);
  drawWindow(c, 22, 13, 8, 6, true);
  drawWindow(c, 42, 13, 8, 6, true);
  drawDoor(c, 32, 31, 8, 13);
  drawWindow(c, 19, 29, 9, 8, false);
  drawWindow(c, 44, 29, 9, 8, true);
  // Pilar kayu
  c.rect(16, 23, 2, 21, P.woodDk);
  c.rect(54, 23, 2, 21, P.woodDk);
  register("house", "5", path.join(OUT_HOUSE, "house_5.png"), c);
}
// 6: Istana Nusantara (64x64)
{
  const c = new PixelCanvas(64, 64);
  // Sayap kiri & kanan
  c.box(4, 30, 16, 28, P.cream);
  c.box(44, 30, 16, 28, P.cream);
  c.roofTrap(12, 22, 4, 10, 9, P.roof, P.roofHi, P.roofDk);
  c.roofTrap(52, 22, 4, 10, 9, P.roof, P.roofHi, P.roofDk);
  // Gedung utama tengah
  c.box(18, 22, 28, 36, P.white);
  c.rect(18, 40, 28, 3, P.gold);
  c.rect(18, 22, 28, 3, P.gold);
  c.roofTrap(32, 10, 8, 18, 13, P.roof, P.roofHi, P.roofDk);
  // Kubah/mustaka emas
  c.rect(31, 4, 2, 6, P.goldHi);
  c.ellipse(32, 8, 3, 2, P.gold);
  // Gerbang & jendela megah
  c.box(26, 44, 12, 14, P.goldDk);
  c.rect(28, 46, 8, 12, P.wood);
  drawWindow(c, 22, 28, 6, 8, true);
  drawWindow(c, 36, 28, 6, 8, true);
  drawWindow(c, 8, 36, 8, 8, true);
  drawWindow(c, 48, 36, 8, 8, true);
  // Bendera Merah Putih di kiri
  c.rect(2, 16, 1, 42, P.stoneHi);
  c.box(3, 16, 8, 3, P.red);
  c.box(3, 19, 8, 3, P.white);
  c.rect(2, 57, 60, 4, P.stoneDk);
  register("house", "6", path.join(OUT_HOUSE, "house_6.png"), c);
}

// ==================== 2. BANGUNAN KOS (7 TIER) ====================
// 0: Lahan Kosong / Pondasi (32x32)
{
  const c = new PixelCanvas(32, 32);
  c.box(4, 18, 24, 10, P.stone);
  c.rect(6, 20, 20, 6, P.grass);
  c.box(10, 12, 4, 10, P.red);
  c.box(18, 14, 6, 8, P.redDk);
  register("kos", "0", path.join(OUT_KOS, "kos_0.png"), c);
}
// 1: Kos 2 Kamar (32x32)
{
  const c = new PixelCanvas(32, 32);
  c.box(4, 13, 24, 16, P.cream);
  c.roofTrap(16, 5, 9, 14, 9, P.roof, P.roofHi, P.roofDk);
  drawDoor(c, 7, 19, 6, 10);
  drawDoor(c, 19, 19, 6, 10);
  drawWindow(c, 14, 16, 4, 4, true);
  register("kos", "1", path.join(OUT_KOS, "kos_1.png"), c);
}
// 2: Kos 4 Kamar (48x32)
{
  const c = new PixelCanvas(48, 32);
  c.box(4, 13, 40, 17, P.cream);
  c.roofTrap(24, 4, 16, 22, 10, P.teal, P.tealHi, P.grassDk);
  for (let i = 0; i < 4; i++) {
    drawDoor(c, 7 + i * 9, 20, 6, 10);
    drawWindow(c, 8 + i * 9, 15, 4, 3, i % 2 === 0);
  }
  register("kos", "2", path.join(OUT_KOS, "kos_2.png"), c);
}
// 3: Kos 6 Kamar WiFi (48x48)
{
  const c = new PixelCanvas(48, 48);
  c.box(4, 16, 40, 28, P.white);
  c.rect(4, 29, 40, 3, P.teal);
  c.roofTrap(24, 6, 15, 22, 11, P.roofBlue, P.roofBlueHi, P.blueDk);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 3; i++) {
      drawDoor(c, 8 + i * 12, 20 + r * 14, 5, 9);
      drawWindow(c, 14 + i * 12, 20 + r * 14, 4, 5, true);
    }
  }
  // Papan "KOS" kecil
  c.box(17, 14, 14, 4, P.gold);
  register("kos", "3", path.join(OUT_KOS, "kos_3.png"), c);
}
// 4: Kos 10 Kamar 2 Lantai (64x48)
{
  const c = new PixelCanvas(64, 48);
  c.box(4, 14, 56, 31, P.cream);
  c.rect(4, 29, 56, 3, P.wood);
  c.roofTrap(32, 4, 22, 30, 11, P.roof, P.roofHi, P.roofDk);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 5; i++) {
      drawDoor(c, 7 + i * 10, 19 + r * 15, 4, 10);
      drawWindow(c, 12 + i * 10, 19 + r * 15, 3, 5, (r + i) % 2 === 0);
    }
  }
  register("kos", "4", path.join(OUT_KOS, "kos_4.png"), c);
}
// 5: Kos Eksklusif AC (64x48)
{
  const c = new PixelCanvas(64, 48);
  c.box(4, 12, 56, 33, P.white);
  c.rect(4, 12, 56, 3, P.gold);
  c.rect(4, 27, 56, 3, P.roofBlue);
  c.roofTrap(32, 3, 24, 30, 10, P.roofBlue, P.roofBlueHi, P.blueDk);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 5; i++) {
      drawWindow(c, 7 + i * 10, 16 + r * 15, 6, 7, true);
      // Unit AC mini
      c.box(7 + i * 10, 23 + r * 15, 4, 2, P.stoneHi);
    }
  }
  drawDoor(c, 28, 36, 8, 9);
  register("kos", "5", path.join(OUT_KOS, "kos_5.png"), c);
}
// 6: Apartemen Mini Nusantara (64x64)
{
  const c = new PixelCanvas(64, 64);
  c.box(8, 10, 48, 50, P.white);
  c.rect(8, 10, 48, 4, P.teal);
  c.rect(8, 26, 48, 2, P.gold);
  c.rect(8, 42, 48, 2, P.gold);
  // Rooftop taman
  c.rect(12, 6, 40, 4, P.stoneHi);
  c.ellipse(20, 6, 4, 3, P.leafHi);
  c.ellipse(44, 6, 4, 3, P.leafHi);
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 5; i++) {
      drawWindow(c, 12 + i * 8, 16 + r * 15, 6, 7, (r + i) % 3 !== 0);
    }
  }
  // Lobi kaca
  c.box(24, 49, 16, 11, P.glass);
  c.rect(31, 49, 2, 11, P.out);
  register("kos", "6", path.join(OUT_KOS, "kos_6.png"), c);
}

// ==================== 3. PERABOTAN (31 ITEM, 16x16 NATIVE) ====================
function furn(id, drawFn) {
  const c = new PixelCanvas(16, 16);
  drawFn(c);
  c.autoOutline(P.out);
  register("furniture", id, path.join(OUT_FURN, `${id}.png`), c);
}

furn("tikar", (c) => {
  c.rect(2, 6, 12, 7, P.thatch);
  for (let x = 2; x < 14; x += 2) c.line(x, 6, x, 12, P.thatchHi);
  c.rect(2, 6, 12, 1, P.red);
  c.rect(2, 12, 12, 1, P.red);
});
furn("karpet_bulu", (c) => {
  c.ellipse(8, 9, 6, 4, P.pinkHi);
  c.ellipse(8, 9, 4, 2, P.white);
});
furn("meja_kayu", (c) => {
  c.rect(2, 5, 12, 4, P.woodHi);
  c.rect(2, 8, 12, 1, P.wood);
  c.rect(3, 9, 2, 5, P.woodDk);
  c.rect(11, 9, 2, 5, P.woodDk);
});
furn("sofa_kain", (c) => {
  c.rect(2, 5, 12, 5, P.teal);
  c.rect(1, 8, 14, 5, P.tealHi);
  c.rect(2, 12, 12, 1, P.woodDk);
  c.rect(1, 7, 2, 5, P.teal);
  c.rect(13, 7, 2, 5, P.teal);
});
furn("kipas_angin", (c) => {
  c.ellipse(8, 5, 4, 4, P.glass);
  c.set(8, 5, P.blue);
  c.line(8, 3, 8, 7, P.white);
  c.line(6, 5, 10, 5, P.white);
  c.rect(7, 9, 2, 4, P.stoneHi);
  c.rect(5, 13, 6, 2, P.blueDk);
});
furn("tv_tabung", (c) => {
  c.rect(3, 4, 10, 8, P.stoneDk);
  c.rect(4, 5, 7, 6, P.glass);
  c.set(5, 6, P.glassHi);
  c.set(12, 6, P.red);
  c.rect(5, 12, 6, 2, P.wood);
  c.line(6, 4, 4, 1, P.stoneHi);
  c.line(10, 4, 12, 1, P.stoneHi);
});
furn("tv_oled", (c) => {
  c.rect(1, 3, 14, 9, P.black);
  c.rect(2, 4, 12, 7, P.blue);
  c.rect(3, 5, 6, 2, P.glassHi);
  c.rect(7, 12, 2, 2, P.gray);
  c.rect(5, 13, 6, 1, P.grayHi);
});
furn("lampu_gantung", (c) => {
  c.rect(7, 1, 2, 4, P.woodDk);
  c.ellipse(8, 7, 4, 3, P.gold);
  c.rect(6, 8, 4, 3, P.glow);
  c.rect(7, 11, 2, 1, P.white);
});
furn("ac_split", (c) => {
  c.rect(2, 5, 12, 5, P.white);
  c.rect(3, 8, 10, 1, P.stone);
  c.set(12, 6, P.tealHi);
  c.set(4, 11, P.glassHi);
  c.set(8, 12, P.glassHi);
  c.set(11, 11, P.glassHi);
});
furn("kasur_kapuk", (c) => {
  c.rect(2, 6, 12, 7, P.white);
  c.rect(2, 4, 12, 3, P.wood);
  c.rect(3, 6, 4, 3, P.pinkHi);
  c.rect(7, 8, 7, 5, P.blueHi);
});
furn("kasur_king", (c) => {
  c.rect(1, 3, 14, 4, P.woodDk);
  c.rect(1, 6, 14, 8, P.white);
  c.rect(2, 6, 5, 3, P.goldHi);
  c.rect(9, 6, 5, 3, P.goldHi);
  c.rect(2, 9, 12, 4, P.purple);
});
furn("lemari_jati", (c) => {
  c.rect(3, 2, 10, 12, P.wood);
  c.rect(4, 3, 3, 10, P.woodHi);
  c.rect(9, 3, 3, 10, P.woodHi);
  c.set(7, 8, P.goldHi);
  c.set(8, 8, P.goldHi);
});
furn("meja_belajar", (c) => {
  c.rect(2, 6, 12, 3, P.woodHi);
  c.rect(3, 9, 2, 5, P.woodDk);
  c.rect(11, 9, 2, 5, P.woodDk);
  c.rect(4, 3, 4, 3, P.red);
  c.rect(9, 4, 3, 2, P.white);
});
furn("pc_gaming", (c) => {
  c.rect(2, 3, 8, 6, P.black);
  c.rect(3, 4, 6, 4, P.tealHi);
  c.rect(11, 4, 3, 6, P.black);
  c.rect(12, 5, 1, 4, P.pink);
  c.rect(2, 10, 12, 2, P.woodDk);
  c.rect(3, 11, 6, 1, P.purple);
});
furn("cermin_estetik", (c) => {
  c.ellipse(8, 7, 4, 5, P.gold);
  c.ellipse(8, 7, 3, 4, P.glass);
  c.line(6, 5, 8, 3, P.white);
  c.rect(5, 12, 6, 2, P.wood);
});
furn("kompor_gas", (c) => {
  c.rect(2, 6, 12, 6, P.stoneHi);
  c.ellipse(5, 8, 2, 1, P.black);
  c.ellipse(11, 8, 2, 1, P.black);
  c.set(5, 7, P.blueHi);
  c.set(11, 7, P.blueHi);
  c.set(5, 11, P.red);
  c.set(11, 11, P.red);
});
furn("dispenser", (c) => {
  c.ellipse(8, 4, 3, 3, P.waterHi);
  c.rect(5, 7, 6, 7, P.white);
  c.set(7, 9, P.red);
  c.set(9, 9, P.blue);
});
furn("kulkas_2p", (c) => {
  c.rect(4, 2, 8, 12, P.white);
  c.rect(4, 6, 8, 1, P.stone);
  c.rect(10, 3, 1, 2, P.stoneDk);
  c.rect(10, 8, 1, 3, P.stoneDk);
  c.rect(5, 3, 2, 2, P.glassHi);
});
furn("microwave", (c) => {
  c.rect(2, 5, 12, 7, P.stoneHi);
  c.rect(3, 6, 7, 5, P.black);
  c.rect(4, 7, 4, 2, P.glow);
  c.set(12, 7, P.red);
  c.set(12, 9, P.teal);
});
furn("rice_cooker", (c) => {
  c.ellipse(8, 9, 4, 4, P.white);
  c.rect(5, 7, 6, 2, P.pinkHi);
  c.set(8, 10, P.red);
  c.rect(7, 4, 2, 2, P.stone);
});
furn("mesin_kopi", (c) => {
  c.rect(4, 3, 8, 10, P.woodDk);
  c.rect(5, 4, 6, 3, P.stoneHi);
  c.rect(6, 9, 4, 3, P.white);
  c.set(7, 7, P.wood);
});
furn("pot_bunga", (c) => {
  c.rect(5, 9, 6, 5, P.roof);
  c.rect(4, 8, 8, 2, P.roofHi);
  c.ellipse(8, 6, 3, 2, P.leaf);
  c.ellipse(6, 4, 2, 2, P.pinkHi);
  c.ellipse(10, 4, 2, 2, P.goldHi);
});
furn("rak_buku", (c) => {
  c.rect(3, 2, 10, 12, P.wood);
  c.rect(4, 3, 8, 3, P.woodDk);
  c.rect(4, 7, 8, 3, P.woodDk);
  c.rect(4, 4, 2, 2, P.red); c.rect(6, 3, 2, 3, P.blue); c.rect(9, 4, 2, 2, P.gold);
  c.rect(4, 8, 2, 2, P.teal); c.rect(7, 7, 2, 3, P.pink); c.rect(10, 8, 2, 2, P.leafHi);
});
furn("akuarium_mini", (c) => {
  c.rect(2, 4, 12, 8, P.glass);
  c.rect(3, 5, 10, 6, P.water);
  c.rect(2, 12, 12, 2, P.woodDk);
  c.set(6, 8, P.goldHi); c.set(7, 8, P.red);
  c.set(10, 7, P.white);
});
furn("ayunan_taman", (c) => {
  c.line(2, 13, 4, 3, P.wood);
  c.line(14, 13, 12, 3, P.wood);
  c.rect(3, 2, 10, 2, P.woodHi);
  c.line(6, 4, 6, 10, P.cream);
  c.line(10, 4, 10, 10, P.cream);
  c.rect(5, 10, 6, 2, P.roofHi);
});
furn("gazebo_bambu", (c) => {
  c.rect(3, 8, 2, 6, P.wood);
  c.rect(11, 8, 2, 6, P.wood);
  c.rect(2, 11, 12, 2, P.thatch);
  c.roofTrap(8, 3, 3, 7, 6, P.thatch, P.thatchHi, P.thatchDk);
});
furn("kolam_koi", (c) => {
  c.ellipse(8, 9, 6, 4, P.stone);
  c.ellipse(8, 9, 5, 3, P.water);
  c.set(6, 8, P.red); c.set(7, 8, P.white);
  c.set(10, 10, P.goldHi);
  c.set(5, 10, P.leafHi);
});
furn("piano_klasik", (c) => {
  c.rect(2, 4, 12, 6, P.black);
  c.rect(2, 9, 12, 3, P.white);
  for (let x = 3; x < 13; x += 2) c.set(x, 9, P.black);
  c.rect(3, 12, 2, 2, P.black);
  c.rect(11, 12, 2, 2, P.black);
});
furn("panel_surya", (c) => {
  c.rect(2, 4, 12, 7, P.blueDk);
  c.rect(3, 5, 10, 5, P.blue);
  c.line(6, 5, 6, 9, P.glassHi);
  c.line(10, 5, 10, 9, P.glassHi);
  c.line(3, 7, 12, 7, P.glassHi);
  c.rect(7, 11, 2, 3, P.stone);
});
furn("home_theater", (c) => {
  c.rect(4, 3, 8, 6, P.black);
  c.rect(5, 4, 6, 4, P.purple);
  c.rect(1, 5, 2, 7, P.gray);
  c.rect(13, 5, 2, 7, P.gray);
  c.rect(5, 10, 6, 3, P.redDk);
});
furn("patung_emas", (c) => {
  c.rect(4, 11, 8, 3, P.stoneDk);
  c.ellipse(8, 7, 4, 3, P.gold);
  c.rect(5, 5, 3, 2, P.goldHi);
  c.rect(11, 6, 2, 3, P.goldDk);
});

// ==================== 4. TANAMAN & PROP KAMPUNG ====================
{
  const c = new PixelCanvas(16, 32);
  c.rect(7, 14, 2, 16, P.leafDk);
  c.ellipse(5, 12, 4, 2, P.leafHi);
  c.ellipse(11, 12, 4, 2, P.leaf);
  c.ellipse(4, 9, 4, 2, P.leaf);
  c.ellipse(12, 9, 4, 2, P.leafHi);
  c.ellipse(8, 6, 3, 3, P.leafHi);
  c.rect(8, 15, 2, 4, P.gold);
  c.autoOutline(P.out);
  register("plants", "pohon_pisang", path.join(OUT_PLANTS, "pohon_pisang.png"), c);
}
{
  const c = new PixelCanvas(16, 32);
  [4, 8, 12].forEach((x, i) => {
    c.rect(x, 6 + i * 2, 2, 24 - i * 2, i % 2 === 0 ? P.leafHi : P.leaf);
    for (let y = 10; y < 28; y += 5) c.rect(x, y, 2, 1, P.leafDk);
  });
  c.ellipse(8, 7, 6, 4, P.leafHi);
  c.ellipse(6, 5, 4, 3, P.leaf);
  c.autoOutline(P.out);
  register("plants", "bambu", path.join(OUT_PLANTS, "bambu.png"), c);
}
{
  const c = new PixelCanvas(16, 32);
  c.rect(7, 10, 2, 20, P.stoneDk);
  c.box(5, 6, 6, 5, P.glow);
  c.rect(6, 7, 4, 3, P.white);
  c.rect(4, 5, 8, 2, P.black);
  c.autoOutline(P.out);
  register("plants", "lampu_jalan", path.join(OUT_PLANTS, "lampu_jalan.png"), c);
}
{
  const c = new PixelCanvas(32, 32);
  // Gapura Merah-Putih khas 17 Agustus / Kampung Indonesia!
  c.box(4, 8, 5, 22, P.white);
  c.box(23, 8, 5, 22, P.white);
  c.rect(4, 8, 5, 6, P.red);
  c.rect(23, 8, 5, 6, P.red);
  c.box(2, 4, 28, 6, P.red);
  c.rect(4, 6, 24, 2, P.white);
  register("plants", "gapura", path.join(OUT_PLANTS, "gapura.png"), c);
}

fs.writeFileSync(path.join(OUT_HOUSE, "assets.manifest.json"), JSON.stringify(manifest, null, 2));
console.log("PIXEL_ART_DONE:", {
  house: Object.keys(manifest.house).length,
  kos: Object.keys(manifest.kos).length,
  furniture: Object.keys(manifest.furniture).length,
  plants: Object.keys(manifest.plants).length
});
