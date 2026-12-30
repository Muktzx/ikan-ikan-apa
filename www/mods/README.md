# Panduan Modding — Cozy Virtual Aquarium

Folder `mods/` ini dibuat supaya kamu bisa memodifikasi **semuanya**:
- Gambar ikan kustom (PNG / WebP / GIF / SVG transparan)
- Tampilan akuarium (warna air, pasir, sinar cahaya, gambar background, tanaman, gelembung)
- Dekorasi dasar tangki (kerang mutiara, karang, helm selam, kapal karam, atau gambarmu sendiri)
- Item & karakter (pelet makanan, koin, berlian, siput kolektor)
- Interaksi (kecepatan ikan, radius hover koin, jumlah makanan per klik, kecepatan tumbuh, dll.)
- Suara (efek makan, koin, berlian, beli ikan, tumbuh besar, klik air, musik latar)

## Cara 1: Paling Mudah (Langsung dari Dalam Game)
1. Buka game di browser.
2. Klik tombol **Mod Studio** (ikon kuas/kunci pas di pojok kanan atas).
3. Di tab **Ikan**, klik **+ Upload Ikan Baru** lalu pilih gambar dari komputermu (mis. `ikan-ku.png`), atur nama, harga, arah hadap, kecepatan, dan ukuran.
4. Di tab **Tampilan**, ubah warna air, background, sinar cahaya, tanaman, & gelembung.
5. Di tab **Interaksi**, atur mode ambil koin (hover/klik/auto), jumlah pelet per klik, kecepatan tumbuh, kecepatan siput, dll.
6. Di tab **Suara**, upload file `.mp3`/`.ogg`/`.wav` untuk masing-masing efek suara atau musik latar.
7. Semua mod yang kamu upload otomatis tersimpan di browser (**IndexedDB**) sehingga tetap ada saat kamu refresh!
8. Kamu juga bisa klik **Export mod.config.json** untuk menyimpan konfigurasimu, atau **Import Folder mods/** untuk memuat banyak file sekaligus.

## Cara 2: Edit Folder `mods/` Secara Langsung
Struktur folder:
- `mods/fish/` — Taruh gambar ikanmu di sini (disarankan PNG transparan, menghadap kanan atau kiri).
- `mods/decorations/` — Taruh gambar dekorasi dasar tangki di sini.
- `mods/backgrounds/` — Taruh gambar background akuarium di sini.
- `mods/items/` — Taruh gambar custom untuk `coin.png`, `diamond.png`, `food.png`, `snail.png`.
- `mods/sounds/` — Taruh file audio `.mp3` / `.ogg` / `.wav` di sini.
- `mods/mod.config.js` — File konfigurasi utama (bekerja **langsung saat buka `index.html` lewat `file://`** tanpa perlu server!).
- `mods/mod.config.json` — Versi JSON untuk dimuat otomatis saat memakai server lokal.

### Contoh Menambah Ikan di `mods/mod.config.js`
1. Copy gambarmu ke `mods/fish/ikan-emas-ku.png`
2. Tambahkan entri di array `fishSpecies`:
```js
{
  id: "ikan-emas-ku",
  name: "Ikan Emas Ku",
  price: 120,
  description: "Ikan kustom buatan sendiri!",
  image: "mods/fish/ikan-emas-ku.png",
  facing: "right", // "right" atau "left" sesuai arah hadap gambar asli
  speed: 62,
  baseSize: 48,
  coinValue: 25,
  diamondChance: 0.2,
  dropInterval: 11,
  foodNeededMedium: 2,
  foodNeededLarge: 5
}
```
3. Refresh browser. Ikanmu langsung muncul di **Toko** dan bisa langsung dibeli/dimunculkan!

### Tips
- Agar gambar ikan tidak terbalik saat berenang, pastikan properti `facing` sesuai arah hadap gambar aslimu (`"right"` atau `"left"`).
- Jika kamu menambahkan file lewat server lokal (mis. VS Code Live Server atau `python -m http.server`), kamu juga bisa mengubah `mods/mod.config.json`.
- Untuk reset semua mod yang tersimpan di browser ke default folder `mods/`, klik **Reset ke Default** di dalam Mod Studio.
