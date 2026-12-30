/**
 * Menyalin seluruh aset game ke folder www/ untuk dibungkus menjadi
 * aplikasi native Android / iOS offline (Capacitor).
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "www");

const ITEMS = [
  "index.html",
  "manifest.json",
  "sw.js",
  "css",
  "js",
  "icons",
  "mods"
];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

if (fs.existsSync(outDir)) {
  fs.rmSync(outDir, { recursive: true, force: true });
}
fs.mkdirSync(outDir, { recursive: true });

for (const item of ITEMS) {
  const src = path.join(root, item);
  if (fs.existsSync(src)) {
    copyRecursive(src, path.join(outDir, item));
    console.log("COPIED:", item);
  }
}

console.log("BUILD_WWW_DONE ->", outDir);
