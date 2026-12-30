/**
 * Konfigurasi Mod Utama — Cozy Virtual Aquarium
 * Edit file ini untuk meng-mod tampilan, ikan, dekorasi, interaksi, dan suara.
 * File ini menggunakan window.AQUARIUM_MOD agar tetap berfungsi walau index.html
 * dibuka langsung lewat file:// tanpa local server.
 */
window.AQUARIUM_MOD = {
  meta: {
    name: "Cozy Default Aquarium",
    author: "Default",
    version: "1.0.0",
    description: "Tema bawah laut santai yang hangat dan menenangkan."
  },

  theme: {
    waterTopColor: "#26b6c9",
    waterMidColor: "#147999",
    waterBottomColor: "#0b3d5c",
    sandTopColor: "#f0d29c",
    sandBottomColor: "#c59859",
    rayColor: "rgba(255, 250, 214, 0.14)",
    rayCount: 6,
    raySpeed: 0.35,
    ambientOverlay: "rgba(7, 45, 68, 0.08)",
    backgroundImage: "mods/backgrounds/desa_darat.png",
    backgroundFit: "cover",
    backgroundOpacity: 1.0,
    plantCount: 14,
    plantSwaySpeed: 1.0,
    plantColors: ["#2d9e6b", "#1f7d59", "#4ec082", "#166b52"],
    bubbleSpawnRate: 1.0,
    bubbleSpeedMultiplier: 1.0,
    causticsEnabled: true
  },

  characters: [
    { id: "pemuda_desa", name: "Pemuda Desa", image: "mods/characters/pemuda_desa.png", height: 54, facing: "right" },
    { id: "gadis_desa", name: "Gadis Desa", image: "mods/characters/gadis_desa.png", height: 52, facing: "right" },
    { id: "kakek_desa", name: "Kakek Desa", image: "mods/characters/kakek_desa.png", height: 54, facing: "right" },
    { id: "nenek_desa", name: "Nenek Desa", image: "mods/characters/nenek_desa.png", height: 54, facing: "right" },
    { id: "pak_rt", name: "Pak RT", image: "mods/characters/pak_rt.png", height: 56, facing: "right" },
    { id: "pedagang_sayur", name: "Pedagang Sayur", image: "mods/characters/pedagang_sayur.png", height: 52, facing: "right" },
    { id: "ibu_desa", name: "Ibu-Ibu Desa", image: "mods/characters/ibu_desa.png", height: 52, facing: "right" },
    { id: "anak_desa", name: "Anak Desa", image: "mods/characters/anak_desa.png", height: 44, facing: "right" },
    { id: "nelayan", name: "Nelayan", image: "mods/characters/nelayan.png", height: 54, facing: "right" },
    { id: "penjual_makanan", name: "Penjual Makanan", image: "mods/characters/penjual_makanan.png", height: 54, facing: "right" },
    { id: "pemancing_biru", name: "Pemancing Cilik", image: "mods/characters/pemancing_biru.png", height: 48, facing: "right" },
    { id: "pekerja_helm", name: "Pekerja Desa", image: "mods/characters/pekerja_helm.png", height: 50, facing: "right" },
    { id: "anak_topi_merah", name: "Anak Topi Merah", image: "mods/characters/anak_topi_merah.png", height: 46, facing: "right" },
    { id: "pemuda_hoodie", name: "Pemuda Hoodie", image: "mods/characters/pemuda_hoodie.png", height: 52, facing: "right" },
    { id: "pak_tani", name: "Pak Tani", image: "mods/characters/pak_tani.png", height: 54, facing: "right" },
    { id: "ayam", name: "Ayam", image: "mods/characters/ayam.png", height: 26, facing: "right", isAnimal: true },
    { id: "kucing", name: "Kucing", image: "mods/characters/kucing.png", height: 26, facing: "right", isAnimal: true },
    { id: "anjing", name: "Anjing", image: "mods/characters/anjing.png", height: 28, facing: "right", isAnimal: true },
    { id: "sapi", name: "Sapi", image: "mods/characters/sapi.png", height: 34, facing: "right", isAnimal: true },
    { id: "kambing", name: "Kambing", image: "mods/characters/kambing.png", height: 32, facing: "right", isAnimal: true },
    { id: "bebek", name: "Bebek", image: "mods/characters/bebek.png", height: 24, facing: "right", isAnimal: true }
  ],

  interaction: {
    foodPerClick: 1,
    maxFood: 24,
    foodFallSpeed: 54,
    foodColor: "#b87439",
    coinCollectMode: "hover_and_click", // "hover_and_click" | "click_only" | "hover_only" | "auto"
    coinHoverRadius: 42,
    coinLifetime: 18,
    coinFallSpeed: 36,
    fishSpeedMultiplier: 1.0,
    fishSeekRadius: 340,
    dropIntervalMin: 18,
    dropIntervalMax: 32,
    diamondChance: 0.1,
    snailSpeed: 28,
    snailAutoCollectRadius: 58,
    rippleEnabled: true,
    heartParticleEnabled: true,
    clickToPetFish: true
  },

  items: {
    foodImage: "",    // Contoh: "mods/items/food.png"
    coinImage: "",    // Contoh: "mods/items/coin.png"
    diamondImage: "", // Contoh: "mods/items/diamond.png"
    snailImage: ""    // Contoh: "mods/items/snail.png"
  },

  sounds: {
    enabled: true,
    volume: 0.55,
    ambientEnabled: false,
    // Kosongkan string untuk memakai suara sintetis cozy bawaan Web Audio API.
    // Isi dengan path file di mods/sounds/ untuk menggantinya!
    feed: "",    // Contoh: "mods/sounds/feed.wav"
    eat: "",     // Contoh: "mods/sounds/eat.wav"
    coin: "",    // Contoh: "mods/sounds/coin.wav"
    diamond: "", // Contoh: "mods/sounds/diamond.wav"
    buy: "",     // Contoh: "mods/sounds/buy.wav"
    grow: "",    // Contoh: "mods/sounds/grow.wav"
    splash: "",  // Contoh: "mods/sounds/splash.wav"
    pet: "",     // Contoh: "mods/sounds/pet.wav"
    ambient: ""  // Contoh: "mods/sounds/underwater.mp3"
  },

  // Sistem ikan lewat acak & probabilitas rarity
  raritySystem: {
    enabled: true,
    spawnIntervalMin: 5,
    spawnIntervalMax: 12,
    maxVisitors: 4,
    announceMinRarity: "rare", // "common" | "rare" | "epic" | "legend" | "gila"
    tiers: {
      common: {
        label: "Common",
        weight: 72,
        color: "#cbd5e1",
        glow: "",
        rewardMult: 1
      },
      rare: {
        label: "Rare",
        weight: 21,
        color: "#4cc9f0",
        glow: "rgba(76, 201, 240, 0.45)",
        rewardMult: 1.5
      },
      epic: {
        label: "Epic",
        weight: 5,
        color: "#c77dff",
        glow: "rgba(199, 125, 255, 0.52)",
        rewardMult: 2.5
      },
      legend: {
        label: "Legendary",
        weight: 1.7,
        color: "#ffd166",
        glow: "rgba(255, 209, 102, 0.62)",
        rewardMult: 5
      },
      gila: {
        label: "Gila Kamuuu",
        weight: 0.3,
        color: "#ff4d94",
        glow: "rgba(255, 77, 148, 0.78)",
        rewardMult: 12
      }
    }
  },

  // Daftar spesies ikan Bahasa Indonesia (bisa ditambah/ganti gambar kustom di mods/fish/)
  fishSpecies: [
    // ===== 1. COMMON (Paling Banyak / Starter + Lokal) =====
    { id: "gupi_kuning", name: "Gupi Kuning", rarity: "common", price: 45, description: "Ikan dasar paling ramah di tangki.", image: "mods/fish/gupi_kuning.png?v=8", facing: "left", style: "guppy", speed: 62, baseSize: 38, coinValue: 14, diamondChance: 0.1, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 5, fallbackColors: { body: "#ffd166", fin: "#ff9f1c", belly: "#fff3c4", stripe: "#ff7f50", eye: "#16242d" } },
    { id: "tetra_neon", name: "Tetra Neon", rarity: "common", price: 55, description: "Berenang berkelompok kecil dengan garis biru menyala.", image: "mods/fish/tetra_neon.png?v=8", facing: "left", style: "neon", speed: 78, baseSize: 30, coinValue: 16, diamondChance: 0.15, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#2ee9ff", fin: "#b8f2ff", belly: "#e8fbff", stripe: "#ff3e6c", eye: "#0b2230" } },
    { id: "koki_oranye", name: "Koki Oranye", rarity: "common", price: 60, description: "Pipi gembul, gampang kenyang.", image: "mods/fish/koki_oranye.png?v=8", facing: "left", style: "koi", speed: 50, baseSize: 40, coinValue: 18, diamondChance: 0.12, dropInterval: 12, foodNeededMedium: 2, foodNeededLarge: 5, fallbackColors: { body: "#ff8c42", fin: "#ffb570", belly: "#fff1e0", stripe: "#ff5a1f", eye: "#16242d" } },
    { id: "danio_zebra", name: "Danio Zebra", rarity: "common", price: 50, description: "Lincah, lintas kiri-kanan cepat.", image: "mods/fish/danio_zebra.png?v=8", facing: "left", style: "neon", speed: 86, baseSize: 32, coinValue: 15, diamondChance: 0.12, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#e2e8f0", fin: "#93c5fd", belly: "#f8fafc", stripe: "#1e3a8a", eye: "#0f172a" } },
    { id: "plati_merah", name: "Plati Merah", rarity: "common", price: 50, description: "Warna cerah, cocok buat pengisi awal.", image: "mods/fish/plati_merah.png?v=8", facing: "left", style: "guppy", speed: 60, baseSize: 34, coinValue: 15, diamondChance: 0.11, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 5, fallbackColors: { body: "#ef4444", fin: "#fca5a5", belly: "#fee2e2", stripe: "#b91c1c", eye: "#16242d" } },
    { id: "sapuan_pasir", name: "Sapuan Pasir / Kori Pasir", rarity: "common", price: 65, description: "Sering menyusuri dasar tangki.", image: "mods/fish/sapuan_pasir.png?v=8", facing: "left", style: "guppy", speed: 46, baseSize: 36, coinValue: 17, diamondChance: 0.14, dropInterval: 12, foodNeededMedium: 2, foodNeededLarge: 5, fallbackColors: { body: "#d6b88e", fin: "#a68a64", belly: "#f5e6cf", stripe: "#7f5539", eye: "#16242d" } },
    { id: "moli_hitam", name: "Moli Hitam", rarity: "common", price: 55, description: "Siluet simpel, kontras dengan latar biru.", image: "mods/fish/moli_hitam.png?v=8", facing: "left", style: "guppy", speed: 58, baseSize: 34, coinValue: 16, diamondChance: 0.12, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 5, fallbackColors: { body: "#1f2937", fin: "#374151", belly: "#4b5563", stripe: "#111827", eye: "#f8fafc" } },
    { id: "ekor_pedang_hijau", name: "Ekor Pedang Hijau", rarity: "common", price: 65, description: "Buntut memanjang halus.", image: "mods/fish/ekor_pedang_hijau.png?v=8", facing: "left", style: "neon", speed: 70, baseSize: 34, coinValue: 18, diamondChance: 0.13, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 5, fallbackColors: { body: "#4ade80", fin: "#16a34a", belly: "#dcfce7", stripe: "#facc15", eye: "#16242d" } },
    { id: "minnow_kardinal", name: "Minnow Kardinal", rarity: "common", price: 48, description: "Ukuran mungil, hemat ruang.", image: "mods/fish/minnow_kardinal.png?v=8", facing: "left", style: "neon", speed: 74, baseSize: 28, coinValue: 14, diamondChance: 0.11, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#fb7185", fin: "#fde68a", belly: "#fff1f2", stripe: "#e11d48", eye: "#16242d" } },
    { id: "awan_putih", name: "Awan Putih", rarity: "common", price: 52, description: "Tenang, cocok buat background.", image: "mods/fish/awan_putih.png?v=8", facing: "left", style: "neon", speed: 54, baseSize: 30, coinValue: 15, diamondChance: 0.12, dropInterval: 12, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#f1f5f9", fin: "#f87171", belly: "#ffffff", stripe: "#cbd5e1", eye: "#1e293b" } },
    { id: "lele_kampung", name: "Lele Kampung", rarity: "common", price: 60, description: "Si kumis santai asli lokal yang tahan banting!", image: "mods/fish/lele_kampung.png?v=8", facing: "left", style: "guppy", speed: 48, baseSize: 40, coinValue: 18, diamondChance: 0.12, dropInterval: 12, foodNeededMedium: 2, foodNeededLarge: 5, fallbackColors: { body: "#475569", fin: "#334155", belly: "#cbd5e1", stripe: "#1e293b", eye: "#f8fafc" } },
    { id: "wader", name: "Wader", rarity: "common", price: 45, description: "Ikan sungai kecil gesit khas Nusantara.", image: "mods/fish/wader.png?v=8", facing: "left", style: "neon", speed: 82, baseSize: 27, coinValue: 14, diamondChance: 0.1, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#cbd5e1", fin: "#94a3b8", belly: "#f8fafc", stripe: "#38bdf8", eye: "#0f172a" } },

    // ===== 2. RARE (Lumayan / Mulai Berwarna + Lokal) =====
    { id: "cupang_halfmoon", name: "Cupang Setengah Bulan", rarity: "rare", price: 140, description: "Sirip mekar seperti kipas.", image: "mods/fish/cupang_halfmoon.png?v=8", facing: "left", style: "betta", speed: 48, baseSize: 38, coinValue: 30, diamondChance: 0.22, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#3b82f6", fin: "#f472b6", belly: "#bfdbfe", stripe: "#93c5fd", eye: "#16242d" } },
    { id: "bidadari_zebra", name: "Ikan Bidadari Zebra", rarity: "rare", price: 150, description: "Tubuh pipih tinggi, gerak elegan.", image: "mods/fish/bidadari_zebra.png?v=8", facing: "left", style: "angelfish", speed: 44, baseSize: 42, coinValue: 32, diamondChance: 0.24, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#f8fafc", fin: "#cbd5e1", belly: "#ffffff", stripe: "#0f172a", eye: "#16242d" } },
    { id: "diskus_biru", name: "Diskus Biru", rarity: "rare", price: 165, description: "Pola batik halus, tampak mahal.", image: "mods/fish/diskus_biru.png?v=8", facing: "left", style: "angelfish", speed: 42, baseSize: 42, coinValue: 34, diamondChance: 0.25, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#0284c7", fin: "#38bdf8", belly: "#bae6fd", stripe: "#e0f2fe", eye: "#ef4444" } },
    { id: "ramirezi_listrik", name: "Ramirezi Listrik", rarity: "rare", price: 145, description: "Kilau biru-kuning di area kepala.", image: "mods/fish/ramirezi_listrik.png?v=8", facing: "left", style: "neon", speed: 56, baseSize: 34, coinValue: 28, diamondChance: 0.22, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#06b6d4", fin: "#facc15", belly: "#cffafe", stripe: "#3b82f6", eye: "#ef4444" } },
    { id: "ranchu_koki", name: "Ranchu Koki", rarity: "rare", price: 155, description: "Tanpa sirip punggung, gaya berenang lucu.", image: "mods/fish/ranchu_koki.png?v=8", facing: "left", style: "koi", speed: 44, baseSize: 40, coinValue: 30, diamondChance: 0.2, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#fff7ed", fin: "#fdba74", belly: "#ffffff", stripe: "#ea580c", eye: "#16242d" } },
    { id: "kilifis_pelangi", name: "Kilifis Pelangi", rarity: "rare", price: 150, description: "Warna gradasi mencolok.", image: "mods/fish/kilifis_pelangi.png?v=8", facing: "left", style: "guppy", speed: 60, baseSize: 35, coinValue: 30, diamondChance: 0.24, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#f59e0b", fin: "#ec4899", belly: "#fef08a", stripe: "#22d3ee", eye: "#16242d" } },
    { id: "lele_kaca", name: "Lele Kaca", rarity: "rare", price: 135, description: "Tubuh transparan, cuma tulang & isi perut samar.", image: "mods/fish/lele_kaca.png?v=8", facing: "left", style: "neon", speed: 58, baseSize: 36, coinValue: 28, diamondChance: 0.22, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "rgba(226,232,240,0.48)", fin: "rgba(186,230,253,0.42)", belly: "rgba(248,250,252,0.5)", stripe: "rgba(255,255,255,0.85)", eye: "#0f172a" } },
    { id: "gurami_mutiara", name: "Gurami Mutiara", rarity: "rare", price: 160, description: "Bintik mutiara lembut.", image: "mods/fish/gurami_mutiara.png?v=8", facing: "left", style: "koi", speed: 48, baseSize: 40, coinValue: 32, diamondChance: 0.24, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#94a3b8", fin: "#f472b6", belly: "#fce7f3", stripe: "#e2e8f0", eye: "#16242d" } },
    { id: "loch_belang", name: "Loch Belang", rarity: "rare", price: 140, description: "Loreng tegas, suka sembunyi dekat karang.", image: "mods/fish/loch_belang.png?v=8", facing: "left", style: "clown", speed: 62, baseSize: 36, coinValue: 28, diamondChance: 0.2, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#fb923c", fin: "#f97316", belly: "#ffedd5", stripe: "#1e293b", eye: "#16242d" } },
    { id: "diskus_kardinal", name: "Diskus Kardinal", rarity: "rare", price: 170, description: "Varian hangat dari diskus.", image: "mods/fish/diskus_kardinal.png?v=8", facing: "left", style: "angelfish", speed: 42, baseSize: 42, coinValue: 34, diamondChance: 0.26, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#e11d48", fin: "#fb7185", belly: "#ffe4e6", stripe: "#38bdf8", eye: "#facc15" } },
    { id: "mujair", name: "Mujair", rarity: "rare", price: 130, description: "Legenda kolam Indonesia, kalem tapi berkarisma.", image: "mods/fish/mujair.png?v=8", facing: "left", style: "guppy", speed: 52, baseSize: 40, coinValue: 27, diamondChance: 0.2, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#64748b", fin: "#94a3b8", belly: "#e2e8f0", stripe: "#334155", eye: "#16242d" } },
    { id: "nila_pelangi", name: "Nila Pelangi", rarity: "rare", price: 150, description: "Nila lokal berkilau warna-warni di bawah cahaya!", image: "mods/fish/nila_pelangi.png?v=8", facing: "left", style: "guppy", speed: 54, baseSize: 42, coinValue: 31, diamondChance: 0.24, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#fb7185", fin: "#38bdf8", belly: "#fef08a", stripe: "#a78bfa", eye: "#16242d" } },

    // ===== 3. EPIC (Susah Muncul / Karakter Kuat) =====
    { id: "koi_kohaku_mini", name: "Koi Kohaku Mini", rarity: "epic", price: 280, description: "Pola putih-merah klasik versi tangki.", image: "mods/fish/koi_kohaku_mini.png?v=8", facing: "left", style: "koi", speed: 50, baseSize: 46, coinValue: 55, diamondChance: 0.38, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#fff8eb", fin: "#ffd9b3", belly: "#ffffff", stripe: "#e84a27", eye: "#16242d" } },
    { id: "oranda_singa", name: "Oranda Singa", rarity: "epic", price: 290, description: "Jambul kepala tebal, vibe kolektor.", image: "mods/fish/oranda_singa.png?v=8", facing: "left", style: "koi", speed: 44, baseSize: 46, coinValue: 56, diamondChance: 0.36, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#f8fafc", fin: "#fda4af", belly: "#ffffff", stripe: "#dc2626", eye: "#16242d" } },
    { id: "arwana_perak_kecil", name: "Arwana Perak Kecil", rarity: "epic", price: 320, description: "Meluncur anggun di lapisan atas.", image: "mods/fish/arwana_perak_kecil.png?v=8", facing: "left", style: "neon", speed: 64, baseSize: 52, coinValue: 62, diamondChance: 0.4, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#e2e8f0", fin: "#cbd5e1", belly: "#f8fafc", stripe: "#94a3b8", eye: "#0f172a" } },
    { id: "buntal_kacang", name: "Buntal Kacang", rarity: "epic", price: 270, description: "Mata bulat, sesekali menggembung saat kaget.", image: "mods/fish/buntal_kacang.png?v=8", facing: "left", style: "whale_chibi", speed: 48, baseSize: 38, coinValue: 52, diamondChance: 0.35, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#fde047", fin: "#fef08a", belly: "#fef9c3", stripe: "#713f12", eye: "#16242d" } },
    { id: "mandarin_terumbu", name: "Mandarin Terumbu", rarity: "epic", price: 300, description: "Corak warna-warni khas karang.", image: "mods/fish/mandarin_terumbu.png?v=8", facing: "left", style: "clown", speed: 52, baseSize: 40, coinValue: 58, diamondChance: 0.4, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#f97316", fin: "#22d3ee", belly: "#fef08a", stripe: "#1d4ed8", eye: "#16242d" } },
    { id: "koki_mata_balon", name: "Koki Mata Balon Hitam", rarity: "epic", price: 285, description: "Unik dan gampang dikenali.", image: "mods/fish/koki_mata_balon.png?v=8", facing: "left", style: "whale_chibi", speed: 42, baseSize: 42, coinValue: 54, diamondChance: 0.36, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 6, fallbackColors: { body: "#1e293b", fin: "#334155", belly: "#475569", stripe: "#0f172a", eye: "#f8fafc" } },
    { id: "pemicu_pikaso", name: "Pemicu Pikaso", rarity: "epic", price: 310, description: "Motif geometris tajam.", image: "mods/fish/pemicu_pikaso.png?v=8", facing: "left", style: "angelfish", speed: 56, baseSize: 44, coinValue: 60, diamondChance: 0.38, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#fef3c7", fin: "#facc15", belly: "#ffffff", stripe: "#0284c7", eye: "#16242d" } },
    { id: "idol_moor", name: "Idol Moor", rarity: "epic", price: 305, description: "Sirip punggung menjuntai panjang.", image: "mods/fish/idol_moor.png?v=8", facing: "left", style: "angelfish", speed: 50, baseSize: 46, coinValue: 58, diamondChance: 0.4, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#f8fafc", fin: "#facc15", belly: "#fef9c3", stripe: "#0f172a", eye: "#16242d" } },
    { id: "belut_hantu_hitam", name: "Belut Hantu Hitam", rarity: "epic", price: 315, description: "Gerak mundur-maju halus seperti hantu.", image: "mods/fish/belut_hantu_hitam.png?v=8", facing: "left", style: "leviathan", speed: 54, baseSize: 48, coinValue: 62, diamondChance: 0.42, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#1e1b4b", fin: "#6366f1", belly: "#312e81", stripe: "#f8fafc", eye: "#c4b5fd" } },

    // ===== 4. LEGENDARY (Sangat Susah, Tapi Masih Masuk Akal Muncul) =====
    { id: "arwana_emas", name: "Arwana Emas", rarity: "legend", price: 580, description: "Sisik emas metalik dengan jejak kilau tipis.", image: "mods/fish/arwana_emas.png?v=8", facing: "left", style: "leviathan", speed: 62, baseSize: 60, coinValue: 110, diamondChance: 0.56, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#f59e0b", fin: "#fde047", belly: "#fef9c3", stripe: "#b45309", eye: "#ef4444" } },
    { id: "koki_mata_langit", name: "Koki Mata Langit", rarity: "legend", price: 540, description: "Mata menengadah ke atas, aura mistis.", image: "mods/fish/koki_mata_langit.png?v=8", facing: "left", style: "whale_chibi", speed: 44, baseSize: 52, coinValue: 96, diamondChance: 0.54, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#fb923c", fin: "#fde68a", belly: "#fff7ed", stripe: "#c2410c", eye: "#38bdf8" } },
    { id: "sungkut_jurang", name: "Sungkut Jurang", rarity: "legend", price: 600, description: "Lampu pancing di dahi, menyala di air gelap.", image: "mods/fish/sungkut_jurang.png?v=8", facing: "left", style: "anglerfish", speed: 46, baseSize: 56, coinValue: 115, diamondChance: 0.58, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#1e293b", fin: "#4f46e5", belly: "#334155", stripe: "#67e8f9", eye: "#facc15" } },
    { id: "kapal_kristal", name: "Kapal-Kapalan Kristal", rarity: "legend", price: 560, description: "Hibrida insang berbulu semi-bening.", image: "mods/fish/kapal_kristal.png?v=8", facing: "left", style: "betta", speed: 50, baseSize: 52, coinValue: 105, diamondChance: 0.58, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "rgba(186,230,253,0.85)", fin: "#e0f2fe", belly: "#ffffff", stripe: "#38bdf8", eye: "#0284c7" } },
    { id: "koi_bayangan", name: "Koi Bayangan", rarity: "legend", price: 570, description: "Tubuh kabut abu-biru dengan garis neon.", image: "mods/fish/koi_bayangan.png?v=8", facing: "left", style: "koi", speed: 52, baseSize: 56, coinValue: 108, diamondChance: 0.55, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#334155", fin: "#64748b", belly: "#94a3b8", stripe: "#22d3ee", eye: "#67e8f9" } },
    { id: "pari_surya_mini", name: "Pari Surya Mini", rarity: "legend", price: 590, description: "Mengepakkan sayap lebar pelan.", image: "mods/fish/pari_surya_mini.png?v=8", facing: "left", style: "angelfish", speed: 44, baseSize: 60, coinValue: 112, diamondChance: 0.6, dropInterval: 13, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#0369a1", fin: "#facc15", belly: "#e0f2fe", stripe: "#38bdf8", eye: "#fef08a" } },
    { id: "barakuda_obsidian", name: "Barakuda Obsidian", rarity: "legend", price: 610, description: "Ramping gelap dengan kilatan ungu.", image: "mods/fish/barakuda_obsidian.png?v=8", facing: "left", style: "neon", speed: 82, baseSize: 58, coinValue: 118, diamondChance: 0.58, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#18181b", fin: "#9333ea", belly: "#3f3f46", stripe: "#c084fc", eye: "#f472b6" } },
    { id: "cupang_galaksi", name: "Cupang Galaksi", rarity: "legend", price: 620, description: "Ekor menyerupai gugusan bintang.", image: "mods/fish/cupang_galaksi.png?v=8", facing: "left", style: "betta", speed: 50, baseSize: 54, coinValue: 120, diamondChance: 0.62, dropInterval: 12, foodNeededMedium: 3, foodNeededLarge: 7, fallbackColors: { body: "#4c1d95", fin: "#ec4899", belly: "#7c3aed", stripe: "#fde047", eye: "#f8fafc" } },

    // ===== 5A. RATE GILA — MITOLOGI NUSANTARA & DUNIA =====
    { id: "gila_naga_samudra", name: "Koi Nyi Roro / Naga Samudra", rarity: "gila", entranceAnimation: "naga_samudra", price: 1800, description: "Mitologi: Kilat menyambar permukaan & kabut biru berputar saat naga melingkar masuk!", image: "mods/fish/gila_naga_samudra.png?v=8", facing: "left", style: "leviathan", speed: 52, baseSize: 94, coinValue: 300, diamondChance: 0.92, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#059669", fin: "#fbbf24", belly: "#d1fae5", stripe: "#34d399", eye: "#fef08a" } },
    { id: "gila_lewiatan_tuna", name: "Lewiatan Tuna", rarity: "gila", entranceAnimation: "lewiatan_tuna", price: 1700, description: "Mitologi: Layar bergetar & pusaran air menyedot gelembung dari kabut bawah!", image: "mods/fish/gila_lewiatan_tuna.png?v=8", facing: "left", style: "leviathan", speed: 56, baseSize: 98, coinValue: 280, diamondChance: 0.9, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#1d4ed8", fin: "#60a5fa", belly: "#dbeafe", stripe: "#93c5fd", eye: "#fde047" } },
    { id: "gila_putri_cahaya", name: "Putri Sirip Cahaya", rarity: "gila", entranceAnimation: "putri_cahaya", price: 1750, description: "Mitologi: Tirai cahaya vertikal turun, riak melingkar, & lonceng lembut berbunyi.", image: "mods/fish/gila_putri_cahaya.png?v=8", facing: "left", style: "betta", speed: 46, baseSize: 84, coinValue: 290, diamondChance: 0.92, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#fef08a", fin: "#f9a8d4", belly: "#ffffff", stripe: "#7dd3fc", eye: "#1e293b" } },
    { id: "gila_pari_batara", name: "Pari Batara Laut", rarity: "gila", entranceAnimation: "pari_batara", price: 1680, description: "Mitologi: Garis biru memindai tangki kiri→kanan lalu pari menembus kilatan putih!", image: "mods/fish/gila_pari_batara.png?v=8", facing: "left", style: "angelfish", speed: 58, baseSize: 90, coinValue: 275, diamondChance: 0.9, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#0ea5e9", fin: "#e0f2fe", belly: "#ffffff", stripe: "#fde047", eye: "#ffffff" } },

    // ===== 5B. RATE GILA — SERAM =====
    { id: "gila_penelan_taring", name: "Penelan Taring Senja", rarity: "gila", entranceAnimation: "penelan_taring", price: 1650, description: "Seram: Lampu meredup, mata merah menyala dulu, lalu rahang menutup dengan snap!", image: "mods/fish/gila_penelan_taring.png?v=8", facing: "left", style: "anglerfish", speed: 46, baseSize: 88, coinValue: 270, diamondChance: 0.88, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#1e1b4b", fin: "#4338ca", belly: "#312e81", stripe: "#fb7185", eye: "#ff3355" } },
    { id: "gila_belut_tengkorak", name: "Belut Tengkorak Lentera", rarity: "gila", entranceAnimation: "belut_tengkorak", price: 1700, description: "Seram: Retakan cahaya ungu muncul lalu tulang-tulang tersusun membentuk tubuh!", image: "mods/fish/gila_belut_tengkorak.png?v=8", facing: "left", style: "leviathan", speed: 50, baseSize: 90, coinValue: 275, diamondChance: 0.88, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#f1f5f9", fin: "#a855f7", belly: "#e2e8f0", stripe: "#581c87", eye: "#c084fc" } },
    { id: "gila_piranha_peti", name: "Piranha Peti Harta", rarity: "gila", entranceAnimation: "piranha_peti", price: 1600, description: "Seram: Gelembung menumpuk di dasar lalu peti meletupkan koin!", image: "mods/fish/gila_piranha_peti.png?v=8", facing: "left", style: "anglerfish", speed: 64, baseSize: 80, coinValue: 320, diamondChance: 0.9, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#92400e", fin: "#facc15", belly: "#fef08a", stripe: "#ef4444", eye: "#fef08a" } },
    { id: "gila_jurang_hampa", name: "Penunggu Jurang Hampa", rarity: "gila", entranceAnimation: "jurang_hampa", price: 1850, description: "Seram: Inversi warna singkat di area spawn lalu asap hitam menyatu jadi siluet!", image: "mods/fish/gila_jurang_hampa.png?v=8", facing: "left", style: "anglerfish", speed: 42, baseSize: 94, coinValue: 300, diamondChance: 0.92, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#09090b", fin: "#6d28d9", belly: "#18181b", stripe: "#22d3ee", eye: "#ffffff" } },

    // ===== 5C. RATE GILA — LUCU RAKSASA =====
    { id: "gila_raja_agar", name: "Raja Gembul Agar-Agar", rarity: "gila", entranceAnimation: "raja_agar", price: 1550, description: "Lucu Raksasa: Jatuh dari atas seperti puding, boing-boing 2 kali di pasir!", image: "mods/fish/gila_raja_agar.png?v=8", facing: "left", style: "whale_chibi", speed: 38, baseSize: 104, coinValue: 260, diamondChance: 0.86, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#fda4af", fin: "#fbcfe8", belly: "#fff1f2", stripe: "#f43f5e", eye: "#1e293b" } },
    { id: "gila_buntal_plongo", name: "Buntal Plongo Jumbo", rarity: "gila", entranceAnimation: "buntal_plongo", price: 1500, description: "Lucu Raksasa: Ditiup dari kecil ke raksasa dalam 3 ketukan pop!", image: "mods/fish/gila_buntal_plongo.png?v=8", facing: "left", style: "whale_chibi", speed: 40, baseSize: 100, coinValue: 250, diamondChance: 0.85, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#fde047", fin: "#fef08a", belly: "#ffffff", stripe: "#fb923c", eye: "#0f172a" } },
    { id: "gila_lele_roti", name: "Lele Roti Tawar", rarity: "gila", entranceAnimation: "lele_roti", price: 1480, description: "Lucu Raksasa: Meluncur lurus nabrak sisi tangki, bonk kecil, muter balik santai!", image: "mods/fish/gila_lele_roti.png?v=8", facing: "left", style: "whale_chibi", speed: 68, baseSize: 92, coinValue: 255, diamondChance: 0.85, dropInterval: 11, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#fef3c7", fin: "#b45309", belly: "#fffbeb", stripe: "#d97706", eye: "#1e293b" } },
    { id: "gila_bebek_disko", name: "Paruh Bebek Disko", rarity: "gila", entranceAnimation: "bebek_disko", price: 1580, description: "Lucu Raksasa: Lampu sorot warna-warni menyapu tangki & confetti gelembung pecah!", image: "mods/fish/gila_bebek_disko.png?v=8", facing: "left", style: "whale_chibi", speed: 56, baseSize: 96, coinValue: 270, diamondChance: 0.88, dropInterval: 10, foodNeededMedium: 2, foodNeededLarge: 4, fallbackColors: { body: "#facc15", fin: "#ec4899", belly: "#fef9c3", stripe: "#3b82f6", eye: "#0f172a" } }
  ],

  // Dekorasi dasar tangki
  decorations: [
    {
      id: "coral_pink",
      name: "Karang Merah Muda",
      price: 0,
      type: "coral",
      color: "#ff7f8f",
      accent: "#ffc2cb",
      x: 0.14,
      scale: 1.0,
      image: "",
      unlocked: true
    },
    {
      id: "pearl_shell",
      name: "Kerang Mutiara",
      price: 0,
      type: "shell",
      color: "#f7d9e3",
      accent: "#fff8e7",
      x: 0.48,
      scale: 0.95,
      image: "",
      unlocked: true
    },
    {
      id: "diving_helmet",
      name: "Helm Selam Klasik",
      price: 250,
      type: "helmet",
      color: "#d49c57",
      accent: "#8e5f2c",
      x: 0.78,
      scale: 1.05,
      image: "",
      unlocked: false
    },
    {
      id: "sunken_ship",
      name: "Kapal Karam Mini",
      price: 420,
      type: "ship",
      color: "#8c5b37",
      accent: "#c49463",
      x: 0.28,
      scale: 1.15,
      image: "",
      unlocked: false
    },
    {
      id: "coral_blue",
      name: "Karang Bintang Biru",
      price: 160,
      type: "coral",
      color: "#4db8ff",
      accent: "#b8ebff",
      x: 0.65,
      scale: 0.9,
      image: "",
      unlocked: false
    },
    {
      id: "lentera_jawa",
      name: "Lentera Batu Jawa",
      price: 290,
      type: "lantern",
      color: "#94a3b8",
      accent: "#fef08a",
      x: 0.38,
      scale: 1.0,
      image: "",
      unlocked: false
    },
    {
      id: "peti_harta",
      name: "Peti Harta Berkilau",
      price: 380,
      type: "chest",
      color: "#92400e",
      accent: "#facc15",
      x: 0.56,
      scale: 1.05,
      image: "",
      unlocked: false
    },
    {
      id: "jangkar_kuno",
      name: "Jangkar Emas Kuno",
      price: 340,
      type: "anchor",
      color: "#b45309",
      accent: "#fde047",
      x: 0.88,
      scale: 1.0,
      image: "",
      unlocked: false
    },
    {
      id: "kristal_ajaib",
      name: "Kristal Air Ajaib",
      price: 460,
      type: "crystal",
      color: "#a855f7",
      accent: "#e9d5ff",
      x: 0.08,
      scale: 1.05,
      image: "",
      unlocked: false
    },
    {
      id: "teratai_cahaya",
      name: "Teratai Bercahaya",
      price: 240,
      type: "lotus",
      color: "#f472b6",
      accent: "#fef08a",
      x: 0.71,
      scale: 0.95,
      image: "",
      unlocked: false
    }
  ]
};
