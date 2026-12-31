/**
 * Halaman Baru: Rumah & Kos (Sistem Duit Kertas / Rupiah)
 * Duit Kertas (Rp) HANYA didapat dari:
 * 1. Menjual ikan peliharaan di Sungai Cozy
 * 2. Pendapatan sewa Kos
 */
window.AquariumHouse = (function () {
  const HOUSE_LANDS = [
    { id: 0, name: "Belum Punya Tanah", size: "—", price: 0, maxSlots: 2, bg: "#3b5249" },
    { id: 1, name: "Tanah Kavling Kecil", size: "6×10 m", price: 25000, maxSlots: 8, bg: "#4a7c59" },
    { id: 2, name: "Tanah Kavling Standar", size: "10×15 m", price: 95000, maxSlots: 15, bg: "#3f7d58" },
    { id: 3, name: "Pekarangan Luas", size: "15×20 m", price: 280000, maxSlots: 22, bg: "#2f7a53" },
    { id: 4, name: "Lahan Tepi Sungai", size: "20×30 m", price: 750000, maxSlots: 30, bg: "#276e4c" },
    { id: 5, name: "Estate Sultan Desa", size: "40×50 m", price: 2200000, maxSlots: 40, bg: "#1d5e43" }
  ];

  const HOUSE_BUILDINGS = [
    { id: 0, name: "Tenda Terpal", desc: "Sementara numpang berteduh dulu.", price: 0, icon: "⛺", comfort: 2 },
    { id: 1, name: "Gubuk Kayu Cozy", desc: "Sederhana tapi hangat dan nyaman.", price: 35000, icon: "🛖", comfort: 10 },
    { id: 2, name: "Rumah Bata Sederhana", desc: "Sudah beratap genteng & lantai keramik.", price: 120000, icon: "🏠", comfort: 25 },
    { id: 3, name: "Rumah Minimalis Modern", desc: "Estetik dengan jendela besar & teras.", price: 380000, icon: "🏡", comfort: 55 },
    { id: 4, name: "Rumah 2 Lantai Balkon", desc: "Ada balkon menghadap sungai desa!", price: 1100000, icon: "🏘️", comfort: 110 },
    { id: 5, name: "Vila Sungai Tropis", desc: "Vila liburan mewah bernuansa kayu jati.", price: 2800000, icon: "🏛️", comfort: 200 },
    { id: 6, name: "Istana Nusantara", desc: "Bangunan legendaris kebanggaan desa!", price: 7500000, icon: "🏰", comfort: 400 }
  ];

  const KOS_LANDS = [
    { id: 0, name: "Belum Punya Lahan Kos", size: "—", price: 0 },
    { id: 1, name: "Lahan Kos Gang Kecil", size: "8×12 m", price: 45000 },
    { id: 2, name: "Lahan Kos Pinggir Jalan", size: "12×18 m", price: 165000 },
    { id: 3, name: "Lahan Kos Strategis", size: "18×25 m", price: 480000 },
    { id: 4, name: "Komplek Lahan Kos", size: "30×40 m", price: 1400000 }
  ];

  const KOS_BUILDINGS = [
    { id: 0, name: "Belum Dibangun", rooms: 0, incomePerMin: 0, maxBank: 0, price: 0, icon: "🧱" },
    { id: 1, name: "Kos 2 Kamar Sederhana", rooms: 2, incomePerMin: 1800, maxBank: 54000, price: 65000, icon: "🚪" },
    { id: 2, name: "Kos 4 Kamar Rapi", rooms: 4, incomePerMin: 4800, maxBank: 160000, price: 195000, icon: "🏬" },
    { id: 3, name: "Kos 6 Kamar WiFi", rooms: 6, incomePerMin: 11000, maxBank: 420000, price: 520000, icon: "🏢" },
    { id: 4, name: "Kos 10 Kamar 2 Lantai", rooms: 10, incomePerMin: 24000, maxBank: 1100000, price: 1350000, icon: "🏨" },
    { id: 5, name: "Kos Eksklusif AC", rooms: 14, incomePerMin: 52000, maxBank: 2600000, price: 3200000, icon: "🏩" },
    { id: 6, name: "Apartemen Mini Nusantara", rooms: 20, incomePerMin: 120000, maxBank: 7200000, price: 8500000, icon: "🏙️" }
  ];

  const FURNITURE_CATALOG = [
    // Ruang Tamu
    { id: "tikar", name: "Tikar Pandan", cat: "Ruang Tamu", icon: "🧺", price: 4500, comfort: 2 },
    { id: "karpet_bulu", name: "Karpet Bulu Halus", cat: "Ruang Tamu", icon: "🧶", price: 18000, comfort: 5 },
    { id: "meja_kayu", name: "Meja Tamu Kayu", cat: "Ruang Tamu", icon: "🪵", price: 24000, comfort: 6 },
    { id: "sofa_kain", name: "Sofa Kain Nyaman", cat: "Ruang Tamu", icon: "🛋️", price: 55000, comfort: 14 },
    { id: "kipas_angin", name: "Kipas Angin Berdiri", cat: "Ruang Tamu", icon: "🌀", price: 28000, comfort: 7 },
    { id: "tv_tabung", name: "TV Retro Klasik", cat: "Ruang Tamu", icon: "📺", price: 42000, comfort: 10 },
    { id: "tv_oled", name: "Smart TV OLED 65\"", cat: "Ruang Tamu", icon: "🖥️", price: 220000, comfort: 32 },
    { id: "lampu_gantung", name: "Lampu Hias Gantung", cat: "Ruang Tamu", icon: "💡", price: 65000, comfort: 15 },
    { id: "ac_split", name: "AC Inverter Dingin", cat: "Ruang Tamu", icon: "❄️", price: 180000, comfort: 28 },
    // Kamar Tidur
    { id: "kasur_kapuk", name: "Kasur Kapuk Desa", cat: "Kamar Tidur", icon: "🛏️", price: 32000, comfort: 9 },
    { id: "kasur_king", name: "Kasur Springbed King", cat: "Kamar Tidur", icon: "🛌", price: 160000, comfort: 28 },
    { id: "lemari_jati", name: "Lemari Kayu Jati", cat: "Kamar Tidur", icon: "🚪", price: 78000, comfort: 16 },
    { id: "meja_belajar", name: "Meja Belajar Cozy", cat: "Kamar Tidur", icon: "🪑", price: 38000, comfort: 10 },
    { id: "pc_gaming", name: "Set PC Gaming RGB", cat: "Kamar Tidur", icon: "💻", price: 350000, comfort: 48 },
    { id: "cermin_estetik", name: "Cermin Berdiri Estetik", cat: "Kamar Tidur", icon: "🪞", price: 45000, comfort: 11 },
    // Dapur
    { id: "kompor_gas", name: "Kompor Gas 2 Tungku", cat: "Dapur", icon: "🔥", price: 34000, comfort: 9 },
    { id: "dispenser", name: "Dispenser Air Panas", cat: "Dapur", icon: "🚰", price: 29000, comfort: 7 },
    { id: "kulkas_2p", name: "Kulkas 2 Pintu", cat: "Dapur", icon: "🧊", price: 125000, comfort: 22 },
    { id: "microwave", name: "Microwave Modern", cat: "Dapur", icon: "🎛️", price: 88000, comfort: 16 },
    { id: "rice_cooker", name: "Rice Cooker Digital", cat: "Dapur", icon: "🍚", price: 26000, comfort: 6 },
    { id: "mesin_kopi", name: "Mesin Kopi Espresso", cat: "Dapur", icon: "☕", price: 145000, comfort: 24 },
    // Taman & Hiburan
    { id: "pot_bunga", name: "Pot Bunga Teras", cat: "Taman", icon: "🪴", price: 12000, comfort: 4 },
    { id: "rak_buku", name: "Rak Buku Mini", cat: "Taman", icon: "📚", price: 48000, comfort: 12 },
    { id: "akuarium_mini", name: "Akuarium Meja Mini", cat: "Taman", icon: "🐠", price: 135000, comfort: 25 },
    { id: "ayunan_taman", name: "Ayunan Kayu Taman", cat: "Taman", icon: "🛝", price: 175000, comfort: 29 },
    { id: "gazebo_bambu", name: "Gazebo Bambu Santai", cat: "Taman", icon: "⛩️", price: 420000, comfort: 60 },
    { id: "kolam_koi", name: "Kolam Koi Halaman", cat: "Taman", icon: "🪷", price: 620000, comfort: 85 },
    // Mewah
    { id: "piano_klasik", name: "Grand Piano Klasik", cat: "Mewah", icon: "🎹", price: 880000, comfort: 110 },
    { id: "panel_surya", name: "Panel Surya Atap", cat: "Mewah", icon: "☀️", price: 540000, comfort: 70 },
    { id: "home_theater", name: "Home Theater Bioskop", cat: "Mewah", icon: "🎬", price: 1250000, comfort: 150 },
    { id: "patung_emas", name: "Patung Ikan Emas", cat: "Mewah", icon: "🏆", price: 2400000, comfort: 280 }
  ];

  let activeTab = "rumah";
  let activeFurnCat = "Semua";

  // ==================== LIVE PROCEDURAL TOP-DOWN KAMPUNG CANVAS ====================
  const imgCache = new Map();
  let villageNpcs = [];
  let villageFloats = [];
  let villageParticles = [];
  let villageSpawnTimer = 0.4;
  let lastMapRect = { x: 0, y: 0, w: 1000, h: 500 };
  let gerobakX = -40;

  // Buffer pixel native 384x216 (24x13.5 tile dari grid dasar 16x16)
  const VW = 384;
  const VH = 216;
  let offCanvas = null;
  let offCtx = null;
  let staticMapCanvas = null;

  function ensureBuffers() {
    if (!offCanvas && typeof document !== "undefined") {
      offCanvas = document.createElement("canvas");
      offCanvas.width = VW;
      offCanvas.height = VH;
      offCtx = offCanvas.getContext("2d");
      offCtx.imageSmoothingEnabled = false;
    }
    if (!staticMapCanvas && typeof document !== "undefined") {
      staticMapCanvas = document.createElement("canvas");
      staticMapCanvas.width = VW;
      staticMapCanvas.height = VH;
      bakeStaticKampung(staticMapCanvas.getContext("2d"));
    }
  }

  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function pxRect(c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function pxBox(c, x, y, w, h, fill, out = "#2b2623") {
    pxRect(c, x, y, w, h, out);
    pxRect(c, x + 1, y + 1, w - 2, h - 2, fill);
  }

  function bakeStaticKampung(c) {
    c.imageSmoothingEnabled = false;

    // 1. Rumput bertekstur hangat (stippled grass)
    pxRect(c, 0, 0, VW, VH, "#5f9f4f");
    for (let y = 0; y < VH; y += 2) {
      for (let x = 0; x < VW; x += 2) {
        const r = hash2(x, y);
        if (r > 0.86) pxRect(c, x, y, 2, 1, "#74b95e");
        else if (r < 0.14) pxRect(c, x, y, 2, 1, "#4c8441");
        else if (r > 0.48 && r < 0.50 && y > 10 && y < 120) pxRect(c, x, y, 1, 1, "#fde047"); // bunga kecil
      }
    }

    // 2. Jalan Tanah Liat Horizontal + Cabang Vertikal (textured dirt road)
    function drawDirtRect(x0, y0, w, h) {
      pxRect(c, x0, y0, w, h, "#9c7046");
      pxRect(c, x0, y0, w, 1, "#6f4d2d");
      pxRect(c, x0, y0 + h - 1, w, 1, "#6f4d2d");
      for (let y = y0 + 1; y < y0 + h - 1; y += 2) {
        for (let x = x0; x < x0 + w; x += 2) {
          const r = hash2(x + 17, y + 31);
          if (r > 0.8) pxRect(c, x, y, 2, 1, "#b48658");
          else if (r < 0.18) pxRect(c, x, y, 1, 1, "#7c5534");
        }
      }
    }
    // Jalan tanah utama horizontal
    drawDirtRect(12, 82, 274, 26);
    // Cabang menuju kavling Rumah & Masjid
    drawDirtRect(118, 60, 22, 24);
    drawDirtRect(34, 58, 18, 26);
    // Cabang vertikal melewati Gapura menuju kavling Kos
    drawDirtRect(272, 16, 26, 114);
    // Penghubung kecil ke jalan aspal
    drawDirtRect(172, 106, 24, 24);
    drawDirtRect(272, 106, 26, 24);

    // 3. Trotoar & Jalan Aspal + Marka Putus-Putus + Zebra Cross
    pxRect(c, 0, 128, VW, 3, "#cfc9be");
    pxRect(c, 0, 131, VW, 24, "#40454d");
    pxRect(c, 0, 155, VW, 3, "#cfc9be");
    for (let y = 132; y < 154; y += 2) {
      for (let x = 0; x < VW; x += 4) {
        if (hash2(x + 5, y) > 0.82) pxRect(c, x, y, 1, 1, "#525863");
      }
    }
    // Marka putus-putus putih
    for (let x = 8; x < VW - 8; x += 20) {
      if (x > 168 && x < 200) continue;
      pxRect(c, x, 142, 10, 2, "#f1efe8");
    }
    // Zebra cross tengah
    for (let z = 0; z < 5; z++) {
      pxRect(c, 173, 132 + z * 5, 22, 3, "#f1efe8");
      pxRect(c, 173, 132 + z * 5, 22, 1, "#ffffff");
    }

    // 4. Sawah Hijau (kiri bawah) & Sawah Kuning Panen (tengah bawah)
    pxBox(c, 8, 166, 108, 44, "#4f7d43", "#36562e");
    pxBox(c, 122, 166, 114, 44, "#7f8f3f", "#4c5924");
    // Pematang sawah tanah liat
    pxRect(c, 116, 166, 6, 44, "#9c7046");
    pxRect(c, 8, 164, 228, 3, "#b48658");
    // Garis air sawah
    for (let y = 172; y < 208; y += 8) {
      pxRect(c, 10, y, 104, 2, "#548fa6");
      pxRect(c, 124, y, 110, 2, "#6c8c5e");
    }

    // 5. Kolam Ikan Biru (kanan bawah)
    pxBox(c, 260, 166, 112, 44, "#2d7fb3", "#5c4a38");
    pxRect(c, 262, 168, 108, 40, "#3894cc");
    pxRect(c, 264, 170, 104, 2, "#7bd3f6");
    // Tepi batu kolam
    for (let x = 260; x < 372; x += 8) {
      pxBox(c, x, 164, 6, 4, "#9ca3af", "#2b2623");
    }

    // 6. Masjid / Surau beratap limasan hijau bertingkat (kiri atas)
    pxBox(c, 14, 28, 52, 30, "#f3ebd6");
    pxRect(c, 15, 52, 50, 5, "#d8cbb0");
    // Pintu lengkung & jendela hijau
    pxBox(c, 34, 40, 12, 18, "#5d3a21");
    pxBox(c, 20, 36, 9, 12, "#2f6b48");
    pxBox(c, 51, 36, 9, 12, "#2f6b48");
    // Atap limasan 3 tingkat hijau
    pxBox(c, 10, 21, 60, 9, "#2d8a5b");
    pxRect(c, 11, 22, 58, 2, "#4ec082");
    pxBox(c, 18, 13, 44, 9, "#24734b");
    pxRect(c, 19, 14, 42, 2, "#4ec082");
    pxBox(c, 28, 6, 24, 8, "#1e613f");
    pxRect(c, 39, 1, 2, 5, "#f5b82e");
    pxRect(c, 38, 2, 4, 2, "#ffe67a");

    // 7. Warung Kelontong Nusantara (tengah kanan atas jalan tanah)
    pxBox(c, 206, 44, 52, 34, "#8b5a34");
    // Atap seng bergelombang
    pxBox(c, 202, 34, 60, 12, "#7f8c9a");
    for (let x = 204; x < 260; x += 4) pxRect(c, x, 35, 2, 10, "#9fb0c2");
    // Papan nama WARUNG merah
    pxBox(c, 208, 46, 48, 9, "#c9302c");
    c.fillStyle = "#fff8ec";
    c.font = "bold 7px monospace";
    c.textAlign = "center";
    c.fillText("WARUNG", 232, 53);
    // Etalase & jajanan warna-warni
    pxBox(c, 210, 56, 32, 13, "#3b2414");
    const snackCols = ["#fde047", "#f87171", "#4ade80", "#60a5fa", "#fb923c", "#f472b6"];
    for (let i = 0; i < 6; i++) {
      pxRect(c, 212 + i * 5, 58, 3, 5, snackCols[i]);
      pxRect(c, 212 + i * 5, 64, 3, 3, "#f8f4ec");
    }
    // Kulkas minuman kecil
    pxBox(c, 244, 56, 11, 16, "#7dd3fc");
    pxRect(c, 245, 57, 9, 4, "#e0f2fe");
    // Bangku kayu di depan warung
    pxBox(c, 208, 79, 34, 4, "#b0794a");
    pxRect(c, 211, 83, 2, 4, "#5c3920");
    pxRect(c, 237, 83, 2, 4, "#5c3920");

    // 8. Sumur Desa (batu & atap kayu kecil)
    pxBox(c, 168, 12, 22, 16, "#9ca3af");
    pxRect(c, 171, 15, 16, 10, "#2d8bbf");
    pxRect(c, 168, 6, 2, 10, "#5c3920");
    pxRect(c, 188, 6, 2, 10, "#5c3920");
    pxBox(c, 166, 3, 26, 4, "#b0794a");

    // 9. Gubuk Sawah bambu (bawah tengah)
    pxBox(c, 110, 186, 22, 18, "#8b5a34");
    pxRect(c, 112, 192, 18, 10, "#3b2414");
    pxBox(c, 106, 176, 30, 11, "#c79a4b");
    pxRect(c, 108, 178, 26, 2, "#e0b868");

    // 10. Gapura Merah-Putih (melintasi jalan vertikal ke Kos)
    for (let i = 0; i < 6; i++) {
      const stripe = i % 2 === 0 ? "#d9382e" : "#f8f4ec";
      pxBox(c, 268, 92 + i * 5, 6, 6, stripe);
      pxBox(c, 296, 92 + i * 5, 6, 6, stripe);
    }
    pxBox(c, 264, 86, 42, 7, "#d9382e");
    pxRect(c, 268, 88, 34, 3, "#f8f4ec");

    // 11. Pagar kayu kecil dekat sawah
    for (let x = 8; x < 48; x += 6) {
      pxBox(c, x, 158, 3, 8, "#b0794a");
    }
    pxRect(c, 8, 160, 42, 2, "#8b5a34");

    // 12. Tiang Lampu Jalan
    [82, 198, 332].forEach((lx) => {
      pxBox(c, lx, 108, 3, 24, "#4b5563");
      pxBox(c, lx - 3, 104, 9, 5, "#6b7280");
    });

    // 13. Rumpun Bambu dekat kolam
    for (let i = 0; i < 5; i++) {
      const bx = 340 + i * 5;
      const bh = 28 + (i % 2) * 8;
      pxBox(c, bx, 156 - bh, 3, bh, i % 2 === 0 ? "#5eb86c" : "#3b8c52");
      for (let by = 152 - bh; by < 154; by += 6) {
        pxRect(c, bx + 1, by, 1, 1, "#245934");
      }
    }
  }

  function drawSwayingPalm(c, x, y, time, phase) {
    const sway = Math.sin(time * 1.8 + phase) * 1.6;
    // Batang miring
    for (let i = 0; i < 26; i++) {
      const ox = Math.round(Math.sin(i * 0.08) * 3 + (i / 26) * sway * 0.3);
      pxRect(c, x + ox - 2, y - i, 4, 2, i % 4 < 2 ? "#7c4d2b" : "#9c6639");
    }
    const tx = Math.round(x + Math.sin(26 * 0.08) * 3 + sway);
    const ty = y - 27;
    // Daun melengkung
    const fronds = [
      [-12, 2], [-10, -4], [-4, -8], [4, -8], [10, -4], [12, 2]
    ];
    fronds.forEach(([fx, fy]) => {
      c.strokeStyle = "#2b2623";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(tx, ty);
      c.lineTo(tx + fx, ty + fy);
      c.stroke();
      c.strokeStyle = fy < 0 ? "#5eb86c" : "#3b8c52";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(tx, ty);
      c.lineTo(tx + fx, ty + fy);
      c.stroke();
    });
    pxRect(c, tx - 2, ty + 1, 2, 2, "#8b5a34");
    pxRect(c, tx + 1, ty + 1, 2, 2, "#8b5a34");
  }

  function loadSprite(src) {
    if (!src) return null;
    if (imgCache.has(src)) {
      const entry = imgCache.get(src);
      return entry.ok ? entry.img : null;
    }
    const img = new Image();
    const entry = { img, ok: false };
    imgCache.set(src, entry);
    img.onload = () => { entry.ok = true; };
    img.src = src;
    return null;
  }

  function setTab(tab) {
    activeTab = tab;
  }

  function collectKosNow(api) {
    const { gameState, saveProgress, updateHud, showToast, AudioSys, onEarnRupiah } = api;
    const h = ensureHouseState(gameState);
    const amt = Math.floor(h.kosBank || 0);
    if (amt <= 0) {
      showToast("Belum ada uang sewa kos yang siap diambil.");
      return 0;
    }
    h.kosBank -= amt;
    gameState.rupiah = (gameState.rupiah || 0) + amt;
    if (onEarnRupiah) onEarnRupiah(amt);
    if (AudioSys) AudioSys.play("diamond");
    showToast(`💵 Berhasil menarik ${formatRp(amt)} dari sewa Kos!`);
    if (updateHud) updateHud();
    if (saveProgress) saveProgress();
    return amt;
  }

  function spawnVillageNpc(charList) {
    const fallback = [
      { id: "pemuda_desa", name: "Pemuda Desa", image: "mods/characters/pemuda_desa.png", height: 54, facing: "right" },
      { id: "gadis_desa", name: "Gadis Desa", image: "mods/characters/gadis_desa.png", height: 52, facing: "right" },
      { id: "nenek_desa", name: "Nenek Desa", image: "mods/characters/nenek_desa.png", height: 54, facing: "right" },
      { id: "ayam", name: "Ayam", image: "mods/characters/ayam.png", height: 28, facing: "right", isAnimal: true }
    ];
    const pool = Array.isArray(charList) && charList.length > 0 ? charList : fallback;
    const ch = pool[Math.floor(Math.random() * pool.length)];
    const onAsphalt = Math.random() < 0.42;
    const fromLeft = Math.random() < 0.5;
    const ny = onAsphalt ? (139 + Math.random() * 11) : (92 + Math.random() * 12);
    const speed = ch.isAnimal ? (11 + Math.random() * 7) : (15 + Math.random() * 9);
    return {
      id: `vn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: ch.name || "Warga",
      image: ch.image || "",
      height: ch.height || 52,
      facing: ch.facing || "right",
      isAnimal: !!ch.isAnimal,
      x: fromLeft ? -14 : VW + 14,
      y: ny,
      dir: fromLeft ? 1 : -1,
      speed,
      phase: Math.random() * Math.PI * 2,
      pauseTimer: 0,
      chatText: "",
      chatTimer: 0
    };
  }

  function getVillageSlots() {
    return {
      house: { x: 122, y: 42, w: 66, h: 42 },
      kos: { x: 328, y: 42, w: 68, h: 44 },
      warung: { x: 232, y: 60, w: 54, h: 36 },
      masjid: { x: 40, y: 40, w: 56, h: 40 },
      sumur: { x: 179, y: 20, w: 24, h: 20 }
    };
  }

  function updateAndRenderVillage(ctx, width, height, dt, time, env) {
    ensureBuffers();
    const { gameState, mod, weather, timePhase } = env;
    const h = ensureHouseState(gameState);
    const bld = HOUSE_BUILDINGS[h.buildingLevel] || HOUSE_BUILDINGS[0];
    const kBld = KOS_BUILDINGS[h.kosBuildingLevel] || KOS_BUILDINGS[0];
    const slots = getVillageSlots();
    const isRain = ["hujan", "hujan_deras", "hujan_badai", "hujan_petir"].includes(weather);
    const isNight = timePhase === "malam" || timePhase === "tengah_malam";
    const isDusk = timePhase === "senja" || timePhase === "sore";

    // Salin peta kampung dasar
    offCtx.drawImage(staticMapCanvas, 0, 0);

    // ===== ELEMEN HIDUP DI PETA =====
    // 1. Padi bergoyang di sawah hijau & kuning
    const wind = Math.round(Math.sin(time * 2.2) * 1);
    for (let y = 170; y < 208; y += 8) {
      for (let x = 14; x < 112; x += 8) {
        pxRect(offCtx, x + wind, y, 2, 4, "#83d957");
        pxRect(offCtx, x, y + 3, 2, 2, "#3d7a36");
      }
      for (let x = 128; x < 232; x += 8) {
        pxRect(offCtx, x + wind, y, 2, 4, "#fde047");
        pxRect(offCtx, x, y + 3, 2, 2, "#b58d24");
      }
    }

    // 2. Riak air & ikan kecil berenang di kolam
    for (let i = 0; i < 6; i++) {
      const rx = 272 + ((i * 18 + Math.sin(time * 1.4 + i) * 6) % 86);
      const ry = 176 + (i % 3) * 11;
      pxRect(offCtx, rx, ry, 6, 1, "#a6e7ff");
    }
    const koiX = 274 + ((time * 14) % 82);
    pxRect(offCtx, koiX, 188 + Math.sin(time * 3) * 3, 4, 2, "#ff7b54");
    const koi2X = 356 - ((time * 10) % 80);
    pxRect(offCtx, koi2X, 198 + Math.cos(time * 2.6) * 2, 3, 2, "#fde047");

    // 3. Bendera Merah-Putih berkibar di samping Masjid
    pxRect(offCtx, 71, 20, 1, 32, "#e5e7eb");
    const fWave = Math.round(Math.sin(time * 5) * 1);
    pxRect(offCtx, 72, 20, 10, 3, "#d9382e");
    pxRect(offCtx, 72, 23 + fWave * 0, 10, 3, "#f8f4ec");
    pxRect(offCtx, 80, 20 + fWave, 2, 3, "#d9382e");
    pxRect(offCtx, 80, 23 + fWave, 2, 3, "#f8f4ec");

    // 4. Jemuran pakaian bergoyang
    pxRect(offCtx, 152, 46, 1, 14, "#5c3920");
    pxRect(offCtx, 186, 46, 1, 14, "#5c3920");
    pxRect(offCtx, 152, 48, 35, 1, "#d6d3d1");
    const lSway = Math.round(Math.sin(time * 2.8) * 1);
    pxBox(offCtx, 156 + lSway, 49, 6, 7, "#ef4444");
    pxBox(offCtx, 165 + lSway, 49, 6, 8, "#3b82f6");
    pxBox(offCtx, 174 + lSway, 49, 6, 6, "#fde047");

    // 5. Asap hangat kecil di dekat Warung
    for (let s = 0; s < 3; s++) {
      const p = (time * 0.6 + s * 0.33) % 1;
      pxRect(offCtx, 250 + Math.sin(time * 2 + s) * 2, 32 - p * 12, 3, 2, p < 0.5 ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.25)");
    }

    // 6. Gerobak Bakso lewat di jalan aspal
    gerobakX += dt * 16;
    if (gerobakX > VW + 30) gerobakX = -40;
    const gx = Math.round(gerobakX);
    pxBox(offCtx, gx, 134, 18, 12, "#3b82f6");
    pxRect(offCtx, gx + 1, 135, 16, 4, "#e0f2fe");
    pxBox(offCtx, gx - 2, 131, 22, 4, "#b0794a");
    pxRect(offCtx, gx + 2, 146, 4, 4, "#2b2623");
    pxRect(offCtx, gx + 12, 146, 4, 4, "#2b2623");
    pxRect(offCtx, gx + 4, 128 - Math.round((time * 8) % 6), 2, 2, "rgba(255,255,255,0.7)");

    // 7. KAVLING RUMAH PEMAIN (terintegrasi rapi dengan halaman & pagar!)
    const hl = slots.house;
    pxBox(offCtx, hl.x - 38, hl.y - 6, 76, 38, "#6dad57", "#8b5a34");
    const hImg = loadSprite(`mods/house/house_${h.buildingLevel}.png?v=1`);
    if (hImg) {
      const dh = h.buildingLevel >= 4 ? 46 : h.buildingLevel >= 2 ? 38 : 32;
      const dw = Math.round(dh * (hImg.naturalWidth / Math.max(1, hImg.naturalHeight)));
      offCtx.drawImage(hImg, Math.round(hl.x - dw / 2), Math.round(hl.y + 18 - dh), dw, dh);
    }
    // Perabotan yang dibeli ditaruh langsung di halaman rumah!
    h.ownedFurniture.slice(0, 8).forEach((fid, idx) => {
      const fi = loadSprite(`mods/furniture/${fid}.png?v=1`);
      if (!fi) return;
      const fx = hl.x - 32 + (idx % 4) * 18;
      const fy = hl.y + 18 + Math.floor(idx / 4) * 14;
      offCtx.drawImage(fi, fx, fy - 12, 14, 14);
    });

    // 8. KAVLING KOS PEMAIN (di sisi kanan dekat Gapura!)
    const kl = slots.kos;
    pxBox(offCtx, kl.x - 36, kl.y - 6, 72, 38, h.kosBuildingLevel > 0 ? "#669c5d" : "#78995a", h.kosBuildingLevel > 0 ? "#5c3920" : "#fde047");
    const kImg = loadSprite(`mods/kos/kos_${h.kosBuildingLevel}.png?v=1`);
    if (kImg) {
      const dh = h.kosBuildingLevel >= 4 ? 46 : h.kosBuildingLevel >= 1 ? 38 : 26;
      const dw = Math.round(dh * (kImg.naturalWidth / Math.max(1, kImg.naturalHeight)));
      offCtx.drawImage(kImg, Math.round(kl.x - dw / 2), Math.round(kl.y + 24 - dh), dw, dh);
    }

    // 9. Pohon Kelapa bergoyang di tepi sawah & kolam
    drawSwayingPalm(offCtx, 28, 174, time, 0.2);
    drawSwayingPalm(offCtx, 134, 174, time, 1.4);
    drawSwayingPalm(offCtx, 252, 172, time, 2.5);
    drawSwayingPalm(offCtx, 360, 186, time, 3.3);

    // 10. Lampu Jalan & Jendela menyala hangat saat senja/malam!
    if (isNight || isDusk) {
      [83, 199, 333].forEach((lx) => {
        pxRect(offCtx, lx - 2, 105, 6, 3, "#fde047");
        const lg = offCtx.createRadialGradient(lx, 108, 1, lx, 108, 22);
        lg.addColorStop(0, "rgba(253, 224, 71, 0.45)");
        lg.addColorStop(1, "rgba(253, 224, 71, 0)");
        offCtx.fillStyle = lg;
        offCtx.beginPath();
        offCtx.arc(lx, 108, 22, 0, Math.PI * 2);
        offCtx.fill();
      });
    }

    // 11. Spawn, Update & Y-Sort Warga/Hewan Desa (dari mod.characters game ikan!)
    villageSpawnTimer -= dt;
    if (villageSpawnTimer <= 0 && villageNpcs.length < 10) {
      villageNpcs.push(spawnVillageNpc(mod?.characters));
      villageSpawnTimer = 1.8 + Math.random() * 2.2;
    }
    const npcSpeedMult = isRain ? 1.35 : 1.0;
    for (let i = villageNpcs.length - 1; i >= 0; i--) {
      const npc = villageNpcs[i];
      if (npc.chatTimer > 0) npc.chatTimer = Math.max(0, npc.chatTimer - dt);
      if (npc.pauseTimer > 0) npc.pauseTimer -= dt;
      else {
        npc.x += npc.dir * npc.speed * npcSpeedMult * dt;
        npc.phase += dt * (npc.isAnimal ? 9 : 7) * npcSpeedMult;
        if (Math.random() < dt * 0.08 && npc.x > 30 && npc.x < VW - 30) {
          npc.pauseTimer = 1.6 + Math.random() * 1.8;
        }
      }
      if ((npc.dir > 0 && npc.x > VW + 18) || (npc.dir < 0 && npc.x < -18)) {
        villageNpcs.splice(i, 1);
      }
    }

    const sortedNpcs = [...villageNpcs].sort((a, b) => a.y - b.y);
    for (const npc of sortedNpcs) {
      const bob = npc.pauseTimer > 0 ? 0 : Math.abs(Math.sin(npc.phase)) * 1.5;
      const drawH = npc.isAnimal ? 14 : 24;
      const spr = loadSprite(npc.image);
      offCtx.fillStyle = "rgba(0,0,0,0.28)";
      offCtx.fillRect(Math.round(npc.x - 4), Math.round(npc.y - 1), 8, 2);
      offCtx.save();
      offCtx.translate(Math.round(npc.x), Math.round(npc.y - bob));
      const facesLeft = npc.facing === "left";
      const flip = npc.dir > 0 ? (facesLeft ? -1 : 1) : (facesLeft ? 1 : -1);
      offCtx.scale(flip, 1);
      if (spr) {
        const dw = Math.round(drawH * (spr.naturalWidth / Math.max(1, spr.naturalHeight)));
        offCtx.drawImage(spr, -dw / 2, -drawH, dw, drawH);
      } else {
        pxBox(offCtx, -4, -drawH, 8, drawH, "#fde68a");
      }
      offCtx.restore();
    }

    // Blit buffer pixel art 384x216 -> Full-screen #villageCanvas (CRISP NEAREST-NEIGHBOR!)
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#2b4d34";
    ctx.fillRect(0, 0, width, height);
    const scale = Math.max(width / VW, height / VH);
    const rw = VW * scale;
    const rh = VH * scale;
    const rx = (width - rw) * 0.5;
    const ry = (height - rh) * 0.5;
    lastMapRect = { x: rx, y: ry, w: rw, h: rh, scale };
    ctx.drawImage(offCanvas, rx, ry, rw, rh);

    // Filter suasana waktu (senja / malam)
    if (isDusk) {
      ctx.fillStyle = "rgba(249, 115, 22, 0.16)";
      ctx.fillRect(0, 0, width, height);
    } else if (isNight) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
      ctx.fillRect(0, 0, width, height);
    }

    // Hujan dinamis
    if (isRain) {
      ctx.save();
      ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 65; i++) {
        const px = ((i * 73 + time * 190) % (width + 40)) - 20;
        const py = ((i * 97 + time * 520) % (height + 40)) - 20;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 6, py + 16);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Label crisp di atas Rumah & Kos (UI overlay resolusi tinggi biar mudah dibaca)
    const toScreenX = (vx) => rx + vx * scale;
    const toScreenY = (vy) => ry + vy * scale;
    drawMapLabel(ctx, toScreenX(hl.x), toScreenY(hl.y - 16), `🏡 ${bld.name}`, "#fff3b0");
    drawMapLabel(
      ctx,
      toScreenX(kl.x),
      toScreenY(kl.y - 16),
      h.kosBuildingLevel > 0 ? `🏢 ${kBld.name}` : "🏗️ Lahan Kos",
      h.kosBuildingLevel > 0 ? "#86efac" : "#fde047"
    );

    // Badge ambil sewa Kos mengambang jika >= Rp 100
    if (h.kosBank >= 100) {
      const cx = toScreenX(kl.x);
      const cy = toScreenY(kl.y - 30) + Math.sin(time * 4.5) * 4;
      ctx.save();
      ctx.fillStyle = "rgba(21, 128, 61, 0.94)";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 48, cy - 14, 96, 28, 999);
      ctx.fill();
      ctx.stroke();
      ctx.font = "700 12px 'Segoe UI', sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`💵 ${formatRp(h.kosBank)}`, cx, cy);
      ctx.restore();
    }

    // Balon bicara warga
    for (const npc of sortedNpcs) {
      if (npc.chatTimer > 0 && npc.chatText) {
        const sx = toScreenX(npc.x);
        const sy = toScreenY(npc.y - (npc.isAnimal ? 18 : 28));
        ctx.save();
        ctx.font = "600 11px 'Segoe UI', sans-serif";
        const tw = ctx.measureText(npc.chatText).width + 14;
        ctx.fillStyle = "rgba(255,255,255,0.94)";
        ctx.strokeStyle = "#2b2623";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(sx - tw / 2, sy - 12, tw, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1f2937";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(npc.chatText, sx, sy - 2);
        ctx.restore();
      }
    }

    // Partikel & Floating Text
    for (let i = villageParticles.length - 1; i >= 0; i--) {
      const pt = villageParticles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) { villageParticles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (let i = villageFloats.length - 1; i >= 0; i--) {
      const ft = villageFloats[i];
      ft.life -= dt;
      ft.y -= dt * 34;
      if (ft.life <= 0) { villageFloats.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = "800 13px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawMapLabel(ctx, x, y, text, color) {
    ctx.save();
    ctx.font = "700 11px 'Segoe UI', sans-serif";
    const tw = ctx.measureText(text).width + 14;
    ctx.fillStyle = "rgba(8, 28, 42, 0.82)";
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, y - 10, tw, 20, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color || "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function handleVillageClick(sx, sy, api) {
    const { gameState, openHouseTab, AudioSys, showToast } = api;
    const h = ensureHouseState(gameState);
    const { x: rx, y: ry, scale = 1 } = lastMapRect;
    const vx = (sx - rx) / scale;
    const vy = (sy - ry) / scale;
    const slots = getVillageSlots();

    // 1. Klik badge ambil uang kos mengambang
    if (h.kosBank >= 100 && Math.abs(vx - slots.kos.x) < 32 && Math.abs(vy - (slots.kos.y - 30)) < 16) {
      const amt = collectKosNow(api);
      if (amt > 0) {
        villageFloats.push({ x: sx, y: sy - 10, text: `+${formatRp(amt)}`, color: "#86efac", life: 1.4, maxLife: 1.4 });
        for (let i = 0; i < 12; i++) {
          villageParticles.push({ x: sx, y: sy, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 50, size: 3.5, color: "#fde047", life: 0.7, maxLife: 0.7 });
        }
      }
      return true;
    }

    // 2. Klik warga/hewan desa
    for (let i = villageNpcs.length - 1; i >= 0; i--) {
      const npc = villageNpcs[i];
      if (Math.abs(vx - npc.x) < 12 && vy >= npc.y - 26 && vy <= npc.y + 4) {
        const lines = npc.isAnimal
          ? ["Kukuruyuk!", "Mbek~", "Meong~", "Guk!", "Moo~"]
          : ["Halo Juragan!", "Kampung makin ramai!", "Sawahnya subur ya!", "Kosnya laris manis!", "Sehat selalu ya!"];
        npc.chatText = lines[Math.floor(Math.random() * lines.length)];
        npc.chatTimer = 2.6;
        npc.pauseTimer = 2.2;
        if (AudioSys) AudioSys.play("pet");
        villageParticles.push({ x: sx, y: sy - 12, vx: (Math.random() - 0.5) * 28, vy: -36, size: 4, color: "#fb7185", life: 0.8, maxLife: 0.8 });
        showToast(`${npc.name}: "${npc.chatText}"`);
        return true;
      }
    }

    // 3. Klik Rumah Pemain -> buka tab Rumah
    if (Math.abs(vx - slots.house.x) < 40 && Math.abs(vy - (slots.house.y + 8)) < 28) {
      if (openHouseTab) openHouseTab("rumah");
      return true;
    }

    // 4. Klik Kos Pemain -> buka tab Kos
    if (Math.abs(vx - slots.kos.x) < 38 && Math.abs(vy - (slots.kos.y + 8)) < 28) {
      if (openHouseTab) openHouseTab("kos");
      return true;
    }

    // 5. Klik Warung / Sumur / Masjid untuk interaksi hidup
    if (Math.abs(vx - slots.warung.x) < 30 && Math.abs(vy - slots.warung.y) < 22) {
      if (AudioSys) AudioSys.play("pet");
      showToast("🏪 Warung Bu Siti: \"Selamat datang Juragan! Kopi & gorengan hangat ready!\"");
      return true;
    }
    if (Math.abs(vx - slots.masjid.x) < 28 && Math.abs(vy - slots.masjid.y) < 24) {
      showToast("🕌 Surau Kampung: Suasana adem & menenangkan.");
      return true;
    }
    if (Math.abs(vx - slots.sumur.x) < 16 && Math.abs(vy - slots.sumur.y) < 16) {
      if (AudioSys) AudioSys.play("feed");
      showToast("💧 Sumur Tua: Air jernih segar dari mata air desa!");
      return true;
    }

    return false;
  }

  function defaultHouseState() {
    return {
      landLevel: 0,
      buildingLevel: 0,
      kosLandLevel: 0,
      kosBuildingLevel: 0,
      kosBank: 0,
      ownedFurniture: []
    };
  }

  function ensureHouseState(gameState) {
    if (!gameState.house || typeof gameState.house !== "object") {
      gameState.house = defaultHouseState();
    }
    const h = gameState.house;
    if (typeof h.landLevel !== "number") h.landLevel = 0;
    if (typeof h.buildingLevel !== "number") h.buildingLevel = 0;
    if (typeof h.kosLandLevel !== "number") h.kosLandLevel = 0;
    if (typeof h.kosBuildingLevel !== "number") h.kosBuildingLevel = 0;
    if (typeof h.kosBank !== "number") h.kosBank = 0;
    if (!Array.isArray(h.ownedFurniture)) h.ownedFurniture = [];
    return h;
  }

  function formatRp(n) {
    return "Rp " + Math.floor(Math.max(0, n || 0)).toLocaleString("id-ID");
  }

  function getComfortScore(gameState) {
    const h = ensureHouseState(gameState);
    const b = HOUSE_BUILDINGS[h.buildingLevel] || HOUSE_BUILDINGS[0];
    const furnSum = h.ownedFurniture.reduce((sum, id) => {
      const f = FURNITURE_CATALOG.find((x) => x.id === id);
      return sum + (f ? f.comfort : 0);
    }, 0);
    return b.comfort + furnSum;
  }

  function getCurrentKosInfo(gameState) {
    const h = ensureHouseState(gameState);
    return KOS_BUILDINGS[h.kosBuildingLevel] || KOS_BUILDINGS[0];
  }

  function tickKosIncome(gameState, dtSeconds) {
    const h = ensureHouseState(gameState);
    const info = getCurrentKosInfo(gameState);
    if (info.incomePerMin <= 0) return;
    const gain = (info.incomePerMin / 60) * dtSeconds;
    h.kosBank = Math.min(info.maxBank, h.kosBank + gain);
  }

  function getMaxFurnSlots(gameState) {
    const h = ensureHouseState(gameState);
    const land = HOUSE_LANDS[h.landLevel] || HOUSE_LANDS[0];
    return land.maxSlots;
  }

  function render(container, api) {
    const { gameState, saveProgress, updateHud, showToast, AudioSys, onEarnRupiah } = api;
    const h = ensureHouseState(gameState);
    const land = HOUSE_LANDS[h.landLevel] || HOUSE_LANDS[0];
    const bld = HOUSE_BUILDINGS[h.buildingLevel] || HOUSE_BUILDINGS[0];
    const kLand = KOS_LANDS[h.kosLandLevel] || KOS_LANDS[0];
    const kBld = KOS_BUILDINGS[h.kosBuildingLevel] || KOS_BUILDINGS[0];
    const comfort = getComfortScore(gameState);

    container.innerHTML = "";

    // Tab Navigasi Kelola Desa (Rumah, Perabotan, Kos)
    const tabs = document.createElement("div");
    tabs.className = "house-tabs";
    [
      ["rumah", "🏡 Rumah & Tanah"],
      ["perabotan", `🛋️ Perabotan (${h.ownedFurniture.length}/${FURNITURE_CATALOG.length})`],
      ["kos", "🏢 Kos-Kosan"]
    ].forEach(([key, label]) => {
      const b = document.createElement("button");
      b.className = `tab ${activeTab === key ? "active" : ""}`;
      b.textContent = label;
      b.addEventListener("click", () => {
        activeTab = key;
        render(container, api);
      });
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    const body = document.createElement("div");
    body.className = "card-list";
    body.style.marginTop = "12px";

    if (activeTab === "rumah") {
      // Info Duit Kertas
      const note = document.createElement("div");
      note.className = "code-note";
      note.innerHTML = `💵 <b>Duit Kertas (Rupiah): ${formatRp(gameState.rupiah || 0)}</b><br/>Duit kertas <b>hanya</b> bisa didapat dari <b>menjual ikan</b> di toko sungai &amp; <b>sewa Kos-Kosan</b>.`;
      body.appendChild(note);

      // Beli / Upgrade Tanah Rumah
      const nextLand = HOUSE_LANDS[h.landLevel + 1];
      const landCard = document.createElement("div");
      landCard.className = "card card-col";
      landCard.innerHTML = `
        <div class="card-title">🟩 Tanah Rumah <span class="badge badge-gold">Lv.${h.landLevel}/${HOUSE_LANDS.length - 1}</span></div>
        <div class="card-desc">Saat ini: <b>${land.name}</b> (${land.size}) • Slot perabotan: <b>${h.ownedFurniture.length}/${land.maxSlots}</b></div>
        ${nextLand
          ? `<div class="card-desc" style="color:#86efac;margin-top:4px;">Berikutnya: <b>${nextLand.name}</b> (${nextLand.size}) — Slot perabotan naik ke <b>${nextLand.maxSlots}</b></div>
             <div class="btn-row"><button class="btn btn-primary" id="btnBuyLand" ${(gameState.rupiah || 0) >= nextLand.price ? "" : "disabled"}>💵 Beli ${formatRp(nextLand.price)}</button></div>`
          : `<div class="badge" style="margin-top:6px;">✅ Lahan Maksimal!</div>`
        }
      `;
      landCard.querySelector("#btnBuyLand")?.addEventListener("click", () => {
        if ((gameState.rupiah || 0) < nextLand.price) return;
        gameState.rupiah -= nextLand.price;
        h.landLevel += 1;
        AudioSys.play("buy");
        showToast(`Tanah rumah ditingkatkan ke ${nextLand.name}!`);
        updateHud();
        saveProgress();
        render(container, api);
      });
      body.appendChild(landCard);

      // Beli / Upgrade Bangunan Rumah
      const nextBld = HOUSE_BUILDINGS[h.buildingLevel + 1];
      const needLandForNext = nextBld && h.landLevel < Math.min(HOUSE_LANDS.length - 1, Math.ceil(nextBld.id / 1.4));
      const bldCard = document.createElement("div");
      bldCard.className = "card card-col";
      bldCard.innerHTML = `
        <div class="card-title">${bld.icon} Bangunan Rumah <span class="badge badge-gold">Lv.${h.buildingLevel}/${HOUSE_BUILDINGS.length - 1}</span></div>
        <div class="card-desc">Saat ini: <b>${bld.name}</b> — ${bld.desc}</div>
        ${nextBld
          ? `<div class="card-desc" style="color:#86efac;margin-top:4px;">Upgrade ke: <b>${nextBld.icon} ${nextBld.name}</b> (+${nextBld.comfort - bld.comfort} Kenyamanan)</div>
             ${needLandForNext ? `<div class="card-desc" style="color:#fda4af;">⚠️ Perluas Tanah Rumah minimal ke Lv.${Math.min(HOUSE_LANDS.length - 1, Math.ceil(nextBld.id / 1.4))} dulu!</div>` : ""}
             <div class="btn-row"><button class="btn btn-primary" id="btnBuyBld" ${!needLandForNext && (gameState.rupiah || 0) >= nextBld.price ? "" : "disabled"}>💵 Upgrade ${formatRp(nextBld.price)}</button></div>`
          : `<div class="badge" style="margin-top:6px;">👑 Istana Maksimal!</div>`
        }
      `;
      bldCard.querySelector("#btnBuyBld")?.addEventListener("click", () => {
        if ((gameState.rupiah || 0) < nextBld.price || needLandForNext) return;
        gameState.rupiah -= nextBld.price;
        h.buildingLevel += 1;
        AudioSys.play("gila_appear");
        showToast(`Rumah di-upgrade menjadi ${nextBld.name}!`);
        updateHud();
        saveProgress();
        render(container, api);
      });
      body.appendChild(bldCard);

    } else if (activeTab === "perabotan") {
      const slotFull = h.ownedFurniture.length >= land.maxSlots;
      const catRow = document.createElement("div");
      catRow.className = "catalog-filters";
      ["Semua", "Ruang Tamu", "Kamar Tidur", "Dapur", "Taman", "Mewah"].forEach((cat) => {
        const cb = document.createElement("button");
        cb.className = `catalog-filter-btn ${activeFurnCat === cat ? "active" : ""}`;
        cb.textContent = cat;
        cb.addEventListener("click", () => {
          activeFurnCat = cat;
          render(container, api);
        });
        catRow.appendChild(cb);
      });
      body.appendChild(catRow);

      const infoSlot = document.createElement("div");
      infoSlot.className = "card-desc";
      infoSlot.innerHTML = `Slot Perabotan: <b>${h.ownedFurniture.length} / ${land.maxSlots}</b> • Total Kenyamanan: <b>${comfort}</b> ${slotFull ? '<span style="color:#fda4af;">(Perluas tanah untuk tambah slot!)</span>' : ""}`;
      body.appendChild(infoSlot);

      const filtered = activeFurnCat === "Semua"
        ? FURNITURE_CATALOG
        : FURNITURE_CATALOG.filter((f) => f.cat === activeFurnCat);

      const grid = document.createElement("div");
      grid.className = "furn-grid";
      filtered.forEach((f) => {
        const owned = h.ownedFurniture.includes(f.id);
        const canBuy = !owned && !slotFull && (gameState.rupiah || 0) >= f.price;
        const card = document.createElement("div");
        card.className = `furn-card ${owned ? "owned" : ""}`;
        card.innerHTML = `
          <img class="pixel-sprite furn-sprite" src="mods/furniture/${f.id}.png?v=1" alt="${f.name}" />
          <div class="furn-name">${f.name}</div>
          <div class="furn-meta">${f.cat} • +${f.comfort} nyaman</div>
          <button class="btn btn-sm ${owned ? "" : "btn-primary"}" ${canBuy ? "" : "disabled"}>
            ${owned ? "✔ Terpasang" : formatRp(f.price)}
          </button>
        `;
        if (!owned) {
          card.querySelector("button").addEventListener("click", () => {
            if (slotFull) {
              showToast("Slot penuh! Perluas Tanah Rumah dulu.");
              return;
            }
            if ((gameState.rupiah || 0) < f.price) return;
            gameState.rupiah -= f.price;
            h.ownedFurniture.push(f.id);
            AudioSys.play("buy");
            showToast(`${f.icon} ${f.name} dipasang di rumah!`);
            updateHud();
            saveProgress();
            render(container, api);
          });
        }
        grid.appendChild(card);
      });
      body.appendChild(grid);

    } else if (activeTab === "kos") {
      // Bank Pendapatan Kos
      const bankPct = kBld.maxBank > 0 ? Math.min(100, Math.round((h.kosBank / kBld.maxBank) * 100)) : 0;
      const bankCard = document.createElement("div");
      bankCard.className = "card card-col";
      bankCard.style.borderColor = h.kosBank >= 100 ? "rgba(74,222,128,0.65)" : "rgba(176,238,255,0.2)";
      bankCard.innerHTML = `
        <div class="card-title">💵 Kas Pendapatan Kos</div>
        <div class="card-desc">Pendapatan otomatis: <b>${formatRp(kBld.incomePerMin)} / menit</b> • Terkumpul: <b style="color:#86efac;">${formatRp(h.kosBank)}</b> / ${formatRp(kBld.maxBank)}</div>
        <div class="rb-req-bar" style="margin-top:8px;"><div class="rb-req-fill" style="width:${bankPct}%;background:linear-gradient(90deg,#16a34a,#fde047);"></div></div>
        <div class="btn-row" style="margin-top:10px;">
          <button class="btn btn-primary" id="btnCollectKos" ${h.kosBank >= 100 ? "" : "disabled"}>💵 Ambil Uang Kos (${formatRp(h.kosBank)})</button>
        </div>
      `;
      bankCard.querySelector("#btnCollectKos")?.addEventListener("click", () => {
        const amt = Math.floor(h.kosBank);
        if (amt <= 0) return;
        h.kosBank -= amt;
        gameState.rupiah = (gameState.rupiah || 0) + amt;
        if (onEarnRupiah) onEarnRupiah(amt);
        AudioSys.play("diamond");
        showToast(`💵 Berhasil menarik ${formatRp(amt)} dari sewa Kos!`);
        updateHud();
        saveProgress();
        render(container, api);
      });
      body.appendChild(bankCard);

      // Beli / Upgrade Tanah Kos
      const nextKLand = KOS_LANDS[h.kosLandLevel + 1];
      const klCard = document.createElement("div");
      klCard.className = "card card-col";
      klCard.innerHTML = `
        <div class="card-title">🗺️ Tanah untuk Kos <span class="badge badge-gold">Lv.${h.kosLandLevel}/${KOS_LANDS.length - 1}</span></div>
        <div class="card-desc">Saat ini: <b>${kLand.name}</b> (${kLand.size})</div>
        ${nextKLand
          ? `<div class="card-desc" style="color:#86efac;margin-top:4px;">Berikutnya: <b>${nextKLand.name}</b> (${nextKLand.size})</div>
             <div class="btn-row"><button class="btn btn-primary" id="btnBuyKLand" ${(gameState.rupiah || 0) >= nextKLand.price ? "" : "disabled"}>💵 Beli ${formatRp(nextKLand.price)}</button></div>`
          : `<div class="badge" style="margin-top:6px;">✅ Lahan Kos Maksimal!</div>`
        }
      `;
      klCard.querySelector("#btnBuyKLand")?.addEventListener("click", () => {
        if ((gameState.rupiah || 0) < nextKLand.price) return;
        gameState.rupiah -= nextKLand.price;
        h.kosLandLevel += 1;
        AudioSys.play("buy");
        showToast(`Lahan kos diperluas ke ${nextKLand.name}!`);
        updateHud();
        saveProgress();
        render(container, api);
      });
      body.appendChild(klCard);

      // Bangun / Upgrade Gedung Kos
      const nextKBld = KOS_BUILDINGS[h.kosBuildingLevel + 1];
      const reqKLand = nextKBld ? Math.min(KOS_LANDS.length - 1, Math.max(1, Math.ceil(nextKBld.id / 1.5))) : 0;
      const needKLand = nextKBld && h.kosLandLevel < reqKLand;
      const kbCard = document.createElement("div");
      kbCard.className = "card card-col";
      kbCard.innerHTML = `
        <div class="card-title">${kBld.icon} Bangunan Kos <span class="badge badge-gold">Lv.${h.kosBuildingLevel}/${KOS_BUILDINGS.length - 1}</span></div>
        <div class="card-desc">Saat ini: <b>${kBld.name}</b> (${kBld.rooms} kamar • ${formatRp(kBld.incomePerMin)}/mnt)</div>
        ${nextKBld
          ? `<div class="card-desc" style="color:#86efac;margin-top:4px;">Upgrade ke: <b>${nextKBld.icon} ${nextKBld.name}</b> (${nextKBld.rooms} kamar • ${formatRp(nextKBld.incomePerMin)}/mnt)</div>
             ${needKLand ? `<div class="card-desc" style="color:#fda4af;">⚠️ Beli Lahan Kos minimal Lv.${reqKLand} dulu!</div>` : ""}
             <div class="btn-row"><button class="btn btn-primary" id="btnBuyKBld" ${!needKLand && (gameState.rupiah || 0) >= nextKBld.price ? "" : "disabled"}>💵 Bangun/Upgrade ${formatRp(nextKBld.price)}</button></div>`
          : `<div class="badge" style="margin-top:6px;">👑 Komplek Kos Maksimal!</div>`
        }
      `;
      kbCard.querySelector("#btnBuyKBld")?.addEventListener("click", () => {
        if ((gameState.rupiah || 0) < nextKBld.price || needKLand) return;
        gameState.rupiah -= nextKBld.price;
        h.kosBuildingLevel += 1;
        AudioSys.play("gila_appear");
        showToast(`Kos berhasil di-upgrade ke ${nextKBld.name}!`);
        updateHud();
        saveProgress();
        render(container, api);
      });
      body.appendChild(kbCard);
    }

    container.appendChild(body);
  }

  return {
    HOUSE_LANDS,
    HOUSE_BUILDINGS,
    KOS_LANDS,
    KOS_BUILDINGS,
    FURNITURE_CATALOG,
    defaultHouseState,
    ensureHouseState,
    formatRp,
    getComfortScore,
    getCurrentKosInfo,
    tickKosIncome,
    getMaxFurnSlots,
    render,
    setTab,
    collectKosNow,
    updateAndRenderVillage,
    handleVillageClick
  };
})();
