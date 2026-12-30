/**
 * Cozy Virtual Aquarium — Main Controller
 * Menghubungkan loop simulasi, interaksi klik/hover/sentuh, toko, auto-save, dan Mod Studio.
 */
(async function () {
  const { Fish, Food, Coin, Snail, Bubble, Particle, Ripple, FloatingText, Villager, rand } = window.AquariumEntities;
  const ModLoader = window.AquariumModLoader;
  const Storage = window.AquariumStorage;
  const AudioSys = window.AquariumAudio;
  const Renderer = window.AquariumRenderer;

  const canvas = document.getElementById("aquariumCanvas");
  const ctx = canvas.getContext("2d");

  const coinsEl = document.getElementById("coinsValue");
  const diamondsEl = document.getElementById("diamondsValue");
  const fishCountEl = document.getElementById("fishCountValue");
  const hudTop = document.getElementById("hudTop");
  const btnCatalog = document.getElementById("btnCatalog");
  const catalogCountLabel = document.getElementById("catalogCountLabel");
  const btnShop = document.getElementById("btnShop");
  const btnMods = document.getElementById("btnMods");
  const btnSound = document.getElementById("btnSound");
  const btnZen = document.getElementById("btnZen");
  const btnZenExit = document.getElementById("btnZenExit");
  const shopDrawer = document.getElementById("shopDrawer");
  const modDrawer = document.getElementById("modDrawer");
  const shopBody = document.getElementById("shopBody");
  const modBody = document.getElementById("modBody");
  const toastContainer = document.getElementById("toastContainer");
  const hintToast = document.getElementById("hintToast");
  const rarityBanner = document.getElementById("rarityBanner");
  const eventPill = document.getElementById("eventPill");
  const minigamePrompt = document.getElementById("minigamePrompt");
  const mgTitle = document.getElementById("mgTitle");
  const mgDesc = document.getElementById("mgDesc");
  const btnMgPlay = document.getElementById("btnMgPlay");
  const btnMgSkip = document.getElementById("btnMgSkip");
  const minigameHud = document.getElementById("minigameHud");
  const mgHudLabel = document.getElementById("mgHudLabel");
  const btnMgEndEarly = document.getElementById("btnMgEndEarly");

  let width = window.innerWidth;
  let height = window.innerHeight;
  let surfaceY = Math.round(height * 0.47);
  let roadY = Math.round(height * 0.41);
  let sandY = Math.round(height * 0.93);
  let time = 0;
  let lastFrame = performance.now();
  let saveTimer = 0;
  let bubbleTimer = 0;
  let visitorTimer = 3.5;
  let villagerTimer = 1.5;
  let bannerTimeout = null;
  let activeEntrance = null;
  let miniGameTimer = 42;
  let pendingMiniGame = null;
  let promptTimeout = null;
  let activeMiniGame = null; // { type: "bubble_pop"|"coin_rain", timeLeft, score, spawnTimer }
  let zenMode = false;

  const WEATHER_LABELS = {
    auto: "Otomatis (Dunia Nyata)",
    cerah: "☀️ Cerah",
    kemarau: "🏜️ Kemarau",
    panas: "🔥 Panas Banget",
    berawan: "☁️ Berawan",
    berangin: "💨 Berangin",
    berkabut: "🌫️ Berkabut",
    hujan: "🌧️ Hujan",
    hujan_deras: "🌧️ Hujan Deras",
    hujan_badai: "🌬️ Hujan Badai",
    hujan_petir: "⛈️ Hujan Petir"
  };

  const TIME_LABELS = {
    auto: "Otomatis (Jam HP/PC)",
    pagi: "🌅 Pagi (05–10)",
    siang: "☀️ Siang (10–15)",
    sore: "🌇 Sore (15–17)",
    senja: "🌆 Senja (17–19)",
    malam: "🌙 Malam (19–23)",
    tengah_malam: "🌌 Tengah Malam (23–05)"
  };

  let realWeatherCache = "cerah";

  function getActiveTimePhase() {
    if (gameState.timeOverride && gameState.timeOverride !== "auto") {
      return gameState.timeOverride;
    }
    const h = new Date().getHours();
    const min = new Date().getMinutes();
    const t = h + min / 60;
    if (t >= 5 && t < 10) return "pagi";
    if (t >= 10 && t < 15) return "siang";
    if (t >= 15 && t < 17.3) return "sore";
    if (t >= 17.3 && t < 18.8) return "senja";
    if (t >= 18.8 && t < 23) return "malam";
    return "tengah_malam";
  }

  function getActiveWeather() {
    if (gameState.weatherOverride && gameState.weatherOverride !== "auto") {
      return gameState.weatherOverride;
    }
    return realWeatherCache || "cerah";
  }

  function computeOfflineWeather() {
    // Fallback cuaca musiman Indonesia (100% offline!)
    const m = new Date().getMonth() + 1;
    const h = new Date().getHours();
    const isWetSeason = m >= 10 || m <= 4;
    if (isWetSeason && (h >= 15 || h <= 6)) {
      return Math.random() < 0.45 ? "hujan" : "berawan";
    }
    if (!isWetSeason && h >= 11 && h <= 15) {
      return Math.random() < 0.5 ? "panas" : "kemarau";
    }
    return "cerah";
  }

  async function tryFetchRealWeather() {
    // Opsional bila sedang online: gunakan open-meteo (Jakarta default tanpa perlu izin GPS)
    try {
      const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.8&current=weather_code,wind_speed_10m,temperature_2m", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const code = data?.current?.weather_code ?? 0;
      const wind = data?.current?.wind_speed_10m ?? 0;
      const temp = data?.current?.temperature_2m ?? 28;
      if (code >= 95) realWeatherCache = "hujan_petir";
      else if (code >= 80 || code === 65) realWeatherCache = "hujan_deras";
      else if (code >= 51) realWeatherCache = wind > 25 ? "hujan_badai" : "hujan";
      else if (code === 45 || code === 48) realWeatherCache = "berkabut";
      else if (wind > 22) realWeatherCache = "berangin";
      else if (code >= 2 && code <= 3) realWeatherCache = "berawan";
      else if (temp >= 33) realWeatherCache = "panas";
      else realWeatherCache = "cerah";
    } catch (e) {
      realWeatherCache = computeOfflineWeather();
    }
  }

  // Kalender 12 Event Bulanan Non-Stop Sepanjang Tahun + Hadiah Eksklusif!
  const MONTHLY_EVENTS = {
    1:  { id: "jan_hujan",    label: "🎆 Tahun Baru & Musim Hujan",   desc: "Bonus ikan langka pembuka tahun!",               rewardCoins: 250, rewardDiamonds: 5,  decorId: "",                boost: { rare: 1.25, epic: 1.35, legend: 1.4,  gila: 1.45 } },
    2:  { id: "feb_imlek",    label: "🧧 Imlek & Cap Go Meh",         desc: "Naga Samudra & Arwana lebih sering lewat!",      rewardCoins: 300, rewardDiamonds: 8,  decorId: "lentera_jawa",    boost: { rare: 1.25, epic: 1.4,  legend: 1.55, gila: 1.85 } },
    3:  { id: "mar_ramadan",  label: "🌙 Ramadan & Nyepi",            desc: "Suasana sungai tenang & bonus keberuntungan!",   rewardCoins: 280, rewardDiamonds: 6,  decorId: "",                boost: { rare: 1.25, epic: 1.35, legend: 1.45, gila: 1.5 } },
    4:  { id: "apr_lebaran",  label: "✨ Lebaran & Hari Kartini",      desc: "Bonus raya penuh berkah di Sungai Cozy!",        rewardCoins: 350, rewardDiamonds: 10, decorId: "peti_harta",      boost: { rare: 1.3,  epic: 1.4,  legend: 1.5,  gila: 1.6 } },
    5:  { id: "mei_waisak",   label: "🪷 Waisak & Festival Lampion",  desc: "Lampion bercahaya & bonus Teratai Ajaib!",       rewardCoins: 260, rewardDiamonds: 7,  decorId: "teratai_cahaya",  boost: { rare: 1.25, epic: 1.35, legend: 1.45, gila: 1.5 } },
    6:  { id: "jun_panas",    label: "☀️ Liburan Musim Panas",        desc: "Air jernih berkilau, ikan aktif berenang!",      rewardCoins: 250, rewardDiamonds: 6,  decorId: "",                boost: { rare: 1.3,  epic: 1.3,  legend: 1.35, gila: 1.4 } },
    7:  { id: "jul_sungai",   label: "🎋 Festival Sungai & Layangan", desc: "Perayaan desa tepi sungai penuh koin!",          rewardCoins: 270, rewardDiamonds: 7,  decorId: "jangkar_kuno",    boost: { rare: 1.25, epic: 1.4,  legend: 1.45, gila: 1.5 } },
    8:  { id: "agt_merdeka",  label: "🇮🇩 Kemerdekaan 17 Agustus",     desc: "Pesta Sungai Nusantara — bonus rarity besar!",   rewardCoins: 400, rewardDiamonds: 12, decorId: "",                boost: { rare: 1.3,  epic: 1.4,  legend: 1.5,  gila: 1.75 } },
    9:  { id: "sep_panen",    label: "🌾 Panen Raya Nusantara",       desc: "Panen koin & ikan berkualitas tinggi!",          rewardCoins: 260, rewardDiamonds: 7,  decorId: "",                boost: { rare: 1.25, epic: 1.35, legend: 1.4,  gila: 1.5 } },
    10: { id: "okt_halloween",label: "🎃 Halloween & Malam Misteri",  desc: "Ikan Seram Rate Gila 2x lebih sering muncul!",   rewardCoins: 350, rewardDiamonds: 10, decorId: "kristal_ajaib",   boost: { rare: 1.15, epic: 1.35, legend: 1.45, gila: 2.0 } },
    11: { id: "nov_pahlawan", label: "⚔️ Hari Pahlawan & Hujan Deras",desc: "Arus deras membawa ikan Legendary lewat!",       rewardCoins: 300, rewardDiamonds: 8,  decorId: "",                boost: { rare: 1.25, epic: 1.4,  legend: 1.55, gila: 1.6 } },
    12: { id: "des_natal",    label: "🎄✨ Natal & Pesta Akhir Tahun", desc: "Bonus kilau akhir tahun & hadiah terbesar!",     rewardCoins: 450, rewardDiamonds: 15, decorId: "kristal_ajaib",   boost: { rare: 1.3,  epic: 1.45, legend: 1.6,  gila: 1.9 } }
  };

  function getActiveWorldEvent() {
    const now = new Date();
    const m = now.getMonth() + 1;
    const ev = MONTHLY_EVENTS[m] || MONTHLY_EVENTS[1];
    return { ...ev, yearKey: `${ev.id}_${now.getFullYear()}` };
  }

  function isEventRewardClaimed(ev) {
    return Array.isArray(gameState.claimedEvents) && gameState.claimedEvents.includes(ev.yearKey);
  }

  function claimCurrentEventReward() {
    const ev = getActiveWorldEvent();
    if (!ev || isEventRewardClaimed(ev)) {
      showToast("Hadiah event bulan ini sudah diklaim!");
      return;
    }
    if (!Array.isArray(gameState.claimedEvents)) gameState.claimedEvents = [];
    gameState.claimedEvents.push(ev.yearKey);
    gameState.coins += ev.rewardCoins;
    gameState.diamonds += ev.rewardDiamonds;
    let extraMsg = "";
    if (ev.decorId && !unlockedDecorSet.has(ev.decorId)) {
      unlockedDecorSet.add(ev.decorId);
      const dec = (mod.decorations || []).find((d) => d.id === ev.decorId);
      if (dec) extraMsg = ` + Dekorasi Eksklusif "${dec.name}"`;
    }
    AudioSys.play("gila_appear");
    for (let i = 0; i < 24; i++) {
      particles.push(new Particle(width * 0.5, height * 0.35, "sparkle", `hsl(${Math.random() * 360},100%,72%)`));
    }
    showToast(`🎁 Hadiah ${ev.label}: +${ev.rewardCoins} 🪙 & +${ev.rewardDiamonds} 💎${extraMsg}!`);
    updateHud();
    updateEventPill();
    saveProgress();
    if (!shopDrawer.classList.contains("hidden") && activeShopTab === "dex") {
      renderShop();
    }
  }

  function updateEventPill() {
    if (!eventPill) return;
    const ev = getActiveWorldEvent();
    if (ev && !zenMode) {
      const unclaimed = !isEventRewardClaimed(ev);
      eventPill.textContent = unclaimed ? `🎁 ${ev.label} • Klaim Hadiah!` : `${ev.label} • Bonus Rarity!`;
      eventPill.classList.toggle("has-reward", unclaimed);
      eventPill.classList.remove("hidden");
    } else {
      eventPill.classList.add("hidden");
    }
  }

  eventPill?.addEventListener("click", () => {
    AudioSys.unlock();
    const ev = getActiveWorldEvent();
    if (ev && !isEventRewardClaimed(ev)) {
      claimCurrentEventReward();
    } else {
      activeShopTab = "dex";
      document.querySelectorAll("[data-shop-tab]").forEach((t) => {
        t.classList.toggle("active", t.dataset.shopTab === "dex");
      });
      renderShop();
      openDrawer(shopDrawer);
    }
  });

  let activeShopTab = "fish";
  let activeCatalogFilter = "all";
  let activeModTab = "fish";

  // State permainan
  let mod = await ModLoader.init();
  let gameState = {
    coins: 150,
    diamonds: 0,
    snailsOwned: 0,
    extraFoodLevel: 0,
    goldenSunLevel: 0,
    calmCurrentLevel: 0,
    miniGamesEnabled: true,
    wallpaperMode: false,
    weatherOverride: "auto",
    timeOverride: "auto",
    claimedEvents: [],
    unlockedDecors: [],
    discovered: {} // speciesId -> count penampakan
  };
  let unlockedDecorSet = new Set();

  let fishes = [];
  let visitors = [];
  let villagers = [];
  let foods = [];
  let coins = [];
  let snails = [];
  let bubbles = [];
  let ripples = [];
  let particles = [];
  let floatingTexts = [];

  const RARITY_ORDER = ["common", "rare", "epic", "legend", "gila"];

  function getRarityConfig() {
    const fallback = {
      enabled: true,
      spawnIntervalMin: 5,
      spawnIntervalMax: 12,
      maxVisitors: 4,
      announceMinRarity: "rare",
      tiers: {
        common: { label: "Common", weight: 60, color: "#cbd5e1", glow: "", rewardMult: 1 },
        rare: { label: "Rare", weight: 24, color: "#4cc9f0", glow: "rgba(76, 201, 240, 0.45)", rewardMult: 2 },
        epic: { label: "Epic", weight: 10, color: "#c77dff", glow: "rgba(199, 125, 255, 0.52)", rewardMult: 4 },
        legend: { label: "Legend", weight: 5, color: "#ffd166", glow: "rgba(255, 209, 102, 0.62)", rewardMult: 8 },
        gila: { label: "Gila Kamuuu", weight: 1, color: "#ff4d94", glow: "rgba(255, 77, 148, 0.72)", rewardMult: 20 }
      }
    };
    return mod.raritySystem || fallback;
  }

  function getTierInfo(rarityKey) {
    const cfg = getRarityConfig();
    return cfg.tiers?.[rarityKey] || cfg.tiers?.common || { label: "Common", weight: 60, color: "#cbd5e1", rewardMult: 1 };
  }

  function getEffectiveWeights() {
    const cfg = getRarityConfig();
    const ev = getActiveWorldEvent();
    const out = {};
    RARITY_ORDER.forEach((k) => {
      const base = Math.max(0, Number(cfg.tiers?.[k]?.weight ?? 0));
      const mult = ev?.boost?.[k] ?? 1;
      out[k] = base * mult;
    });
    return out;
  }

  function getTierProbability(rarityKey) {
    const wMap = getEffectiveWeights();
    const total = RARITY_ORDER.reduce((sum, k) => sum + wMap[k], 0);
    if (total <= 0) return 0;
    return (wMap[rarityKey] / total) * 100;
  }

  function showRarityBanner(rarityKey, speciesName) {
    const info = getTierInfo(rarityKey);
    clearTimeout(bannerTimeout);
    rarityBanner.className = `rarity-banner tier-${rarityKey}`;
    if (rarityKey === "gila") {
      rarityBanner.textContent = `🌈✨ GILA KAMUUU!! ${speciesName} lewat di akuarium! ✨🌈`;
    } else if (rarityKey === "legend") {
      rarityBanner.textContent = `👑 [LEGEND] ${speciesName} sedang lewat!`;
    } else if (rarityKey === "epic") {
      rarityBanner.textContent = `💜 [EPIC] ${speciesName} muncul!`;
    } else if (rarityKey === "rare") {
      rarityBanner.textContent = `💎 [RARE] ${speciesName} lewat!`;
    } else {
      rarityBanner.textContent = `${info.label}: ${speciesName} lewat.`;
    }
    bannerTimeout = setTimeout(() => {
      rarityBanner.classList.add("hidden");
    }, rarityKey === "gila" ? 5200 : 3400);
  }

  function pickRandomSpeciesByRarity(forceRarity = null) {
    const list = mod.fishSpecies || [];
    if (list.length === 0) return null;

    let chosenRarity = forceRarity;
    if (!chosenRarity) {
      const wMap = getEffectiveWeights();
      const entries = RARITY_ORDER.map((k) => [k, wMap[k]]);
      const total = entries.reduce((sum, [, w]) => sum + w, 0);
      if (total <= 0) {
        chosenRarity = "common";
      } else {
        let roll = Math.random() * total;
        chosenRarity = "common";
        for (const [k, w] of entries) {
          roll -= w;
          if (roll <= 0) {
            chosenRarity = k;
            break;
          }
        }
      }
    }

    const weather = getActiveWeather();
    const timePhase = getActiveTimePhase();
    const isRain = ["hujan", "hujan_deras", "hujan_badai", "hujan_petir"].includes(weather);
    const isSpookyTime = timePhase === "malam" || timePhase === "tengah_malam" || weather === "hujan_petir" || weather === "hujan_badai" || weather === "berkabut";
    const spookyIds = new Set(["gila_penelan_taring", "gila_belut_tengkorak", "gila_piranha_peti", "gila_jurang_hampa", "sungkut_jurang", "belut_hantu_hitam"]);
    const rainFavIds = new Set(["lele_kampung", "gila_naga_samudra", "gila_lewiatan_tuna", "gila_pari_batara"]);

    // Filter cuaca & waktu: ikan seram tidak muncul di siang cerah terik!
    const allowedPool = list.filter((s) => {
      if (spookyIds.has(s.id) && !isSpookyTime) return false;
      return true;
    });
    const basePool = allowedPool.length > 0 ? allowedPool : list;

    let pool = basePool.filter((s) => (s.rarity || "common") === chosenRarity);
    if (isRain && pool.some((s) => rainFavIds.has(s.id)) && Math.random() < 0.65) {
      pool = pool.filter((s) => rainFavIds.has(s.id));
    }
    const finalPool = pool.length > 0 ? pool : basePool;
    return finalPool[Math.floor(Math.random() * finalPool.length)];
  }

  function triggerEntrance(species, x, y) {
    const type = species?.entranceAnimation || "rainbow_flash";
    activeEntrance = {
      type,
      x: x ?? width * 0.5,
      y: y ?? height * 0.45,
      elapsed: 0,
      duration: type === "abyss_darkness" ? 3.2 : 2.8
    };
  }

  function spawnRandomVisitor(forceRarity = null, forceSpeciesId = null) {
    const sp = forceSpeciesId ? ModLoader.getSpeciesById(forceSpeciesId) : pickRandomSpeciesByRarity(forceRarity);
    if (!sp) return null;

    const rarity = forceRarity || sp.rarity || "common";
    const fromLeft = Math.random() < 0.5;
    const passDir = fromLeft ? 1 : -1;
    const startX = fromLeft ? -70 : width + 70;
    const startY = rand(surfaceY + 40, Math.max(surfaceY + 90, sandY - 96));

    const visitor = new Fish({
      speciesId: sp.id,
      x: startX,
      y: startY,
      foodsEaten: rarity === "legend" || rarity === "gila" ? (sp.foodNeededLarge ?? 5) : (sp.foodNeededMedium ?? 2),
      isVisitor: true,
      passDir,
      rarity
    }, sp);
    visitor.facingRight = fromLeft;
    visitor.vx = passDir * (sp.speed ?? 56) * 0.9;
    visitor.stage = rarity === "common" ? 1 : 2;
    visitors.push(visitor);

    // Animasi kemunculan spesial untuk setiap ikan Gila Kamuuu!
    if (rarity === "gila") {
      triggerEntrance(sp, fromLeft ? width * 0.25 : width * 0.75, startY);
    }

    // Notifikasi jika >= announceMinRarity
    const cfg = getRarityConfig();
    const minIdx = RARITY_ORDER.indexOf(cfg.announceMinRarity || "rare");
    const curIdx = RARITY_ORDER.indexOf(rarity);
    if (curIdx >= Math.max(0, minIdx)) {
      showRarityBanner(rarity, sp.name);
      const anim = sp.entranceAnimation || "";
      if (rarity === "gila") AudioSys.play("gila_appear");
      else if (rarity === "legend") AudioSys.play("legend_appear");
      else if (rarity === "epic") AudioSys.play("epic_appear");
      else if (anim === "putri_cahaya") AudioSys.play("bell");
    }

    return visitor;
  }

  const THEME_PRESETS = [
    {
      name: "Cozy Ocean",
      waterTopColor: "#26b6c9",
      waterMidColor: "#147999",
      waterBottomColor: "#0b3d5c",
      sandTopColor: "#f0d29c",
      sandBottomColor: "#c59859",
      rayColor: "rgba(255, 250, 214, 0.14)",
      plantColors: ["#2d9e6b", "#1f7d59", "#4ec082", "#166b52"]
    },
    {
      name: "Sunset Lagoon",
      waterTopColor: "#ff9e7d",
      waterMidColor: "#6d5b95",
      waterBottomColor: "#1d3557",
      sandTopColor: "#f4cba0",
      sandBottomColor: "#b87a58",
      rayColor: "rgba(255, 218, 170, 0.17)",
      plantColors: ["#2f8f72", "#5c7a6b", "#d4846a", "#1e6659"]
    },
    {
      name: "Midnight Reef",
      waterTopColor: "#1b4965",
      waterMidColor: "#0f2c44",
      waterBottomColor: "#071422",
      sandTopColor: "#7c8ea6",
      sandBottomColor: "#405166",
      rayColor: "rgba(130, 224, 255, 0.12)",
      plantColors: ["#22a6b3", "#3867d6", "#1dd1a1", "#576574"]
    },
    {
      name: "Sakura Pond",
      waterTopColor: "#64dfdf",
      waterMidColor: "#3caea3",
      waterBottomColor: "#206a5d",
      sandTopColor: "#f7e3d4",
      sandBottomColor: "#d9b39f",
      rayColor: "rgba(255, 232, 240, 0.16)",
      plantColors: ["#ff8fab", "#fb6f92", "#52b788", "#40916c"]
    }
  ];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    // Proporsi menyesuaikan panorama desa_darat.png (1024x184) di bagian atas + sungai dinamis di bawah
    const imgW = 1024, imgH = 184;
    const minBand = Math.max(190, Math.min(275, height * 0.34));
    const scale = Math.max(width / imgW, minBand / imgH);
    const dh = imgH * scale;
    surfaceY = Math.round(minBand);
    roadY = Math.round(surfaceY - dh * 0.21);
    sandY = height - Math.max(76, Math.min(110, height * 0.12));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Renderer.initScenery(width, mod.theme?.plantCount ?? 14);
  }

  function showToast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function updateHud() {
    coinsEl.textContent = Math.floor(gameState.coins).toLocaleString("id-ID");
    diamondsEl.textContent = Math.floor(gameState.diamonds).toLocaleString("id-ID");
    fishCountEl.textContent = String(fishes.length);
    btnSound.textContent = AudioSys.isEnabled() ? "🔊" : "🔇";
    if (catalogCountLabel) {
      const total = (mod.fishSpecies || []).length;
      const unlocked = (mod.fishSpecies || []).filter((s) => (gameState.discovered?.[s.id] || 0) > 0).length;
      catalogCountLabel.textContent = `Katalog ${unlocked}/${total}`;
    }
  }

  function getEffectiveFishPrice(sp) {
    const base = sp?.price ?? 50;
    const multMap = { common: 1.0, rare: 1.6, epic: 2.2, legend: 2.8, gila: 3.5 };
    return Math.round(base * (multMap[sp?.rarity || "common"] || 1));
  }

  function saveProgress() {
    const payload = {
      coins: gameState.coins,
      diamonds: gameState.diamonds,
      snailsOwned: gameState.snailsOwned,
      extraFoodLevel: gameState.extraFoodLevel,
      goldenSunLevel: gameState.goldenSunLevel,
      calmCurrentLevel: gameState.calmCurrentLevel,
      miniGamesEnabled: gameState.miniGamesEnabled !== false,
      wallpaperMode: !!gameState.wallpaperMode,
      weatherOverride: gameState.weatherOverride || "auto",
      timeOverride: gameState.timeOverride || "auto",
      claimedEvents: Array.isArray(gameState.claimedEvents) ? gameState.claimedEvents : [],
      unlockedDecors: Array.from(unlockedDecorSet),
      discovered: gameState.discovered || {},
      fishes: fishes.map((f) => f.serialize())
    };
    Storage.saveGameState(payload);
  }

  function loadProgress() {
    const saved = Storage.loadGameState();
    if (saved) {
      gameState.coins = typeof saved.coins === "number" ? saved.coins : 150;
      gameState.diamonds = typeof saved.diamonds === "number" ? saved.diamonds : 0;
      gameState.snailsOwned = typeof saved.snailsOwned === "number" ? saved.snailsOwned : 0;
      gameState.extraFoodLevel = typeof saved.extraFoodLevel === "number" ? saved.extraFoodLevel : 0;
      gameState.goldenSunLevel = typeof saved.goldenSunLevel === "number" ? saved.goldenSunLevel : 0;
      gameState.calmCurrentLevel = typeof saved.calmCurrentLevel === "number" ? saved.calmCurrentLevel : 0;
      gameState.miniGamesEnabled = saved.miniGamesEnabled !== false;
      gameState.wallpaperMode = !!saved.wallpaperMode;
      gameState.weatherOverride = saved.weatherOverride || "auto";
      gameState.timeOverride = saved.timeOverride || "auto";
      gameState.claimedEvents = Array.isArray(saved.claimedEvents) ? saved.claimedEvents : [];
      gameState.discovered = saved.discovered && typeof saved.discovered === "object" ? saved.discovered : {};
      unlockedDecorSet = new Set(Array.isArray(saved.unlockedDecors) ? saved.unlockedDecors : []);
      fishes = (Array.isArray(saved.fishes) ? saved.fishes : []).map((f) => {
        const sp = ModLoader.getSpeciesById(f.speciesId);
        return new Fish(f, sp);
      });
    }

    // Pastikan akuarium awal langsung ramai dengan ikan sprite dari gambar
    if (fishes.length === 0) {
      const spriteIds = ["gupi_kuning", "tetra_neon", "koki_oranye", "danio_zebra", "plati_merah"];
      const defaults = spriteIds
        .map((id) => (mod.fishSpecies || []).find((s) => s.id === id))
        .filter(Boolean);
      const chosen = defaults.length > 0 ? defaults : (mod.fishSpecies || []).slice(0, 4);
      chosen.forEach((sp, i) => {
        const fish = new Fish({
          speciesId: sp.id,
          x: width * (0.18 + i * 0.16),
          y: surfaceY + 70 + (i % 3) * 75,
          foodsEaten: i < 2 ? (sp.foodNeededMedium || 2) : 0
        }, sp);
        fish.stage = fish.computeStage(sp);
        fishes.push(fish);
      });
    }

    syncSnails();
    updateHud();
  }

  function syncSnails() {
    while (snails.length < gameState.snailsOwned) {
      snails.push(new Snail(rand(80, Math.max(120, width - 80))));
    }
    if (snails.length > gameState.snailsOwned) {
      snails.length = gameState.snailsOwned;
    }
  }

  function spawnFish(speciesId, x, y) {
    const sp = ModLoader.getSpeciesById(speciesId);
    if (!sp) return;
    const fish = new Fish({
      speciesId: sp.id,
      x: x ?? rand(width * 0.2, width * 0.8),
      y: y ?? rand(surfaceY + 40, Math.max(surfaceY + 90, sandY - 90)),
      foodsEaten: 0
    }, sp);
    fishes.push(fish);
    for (let i = 0; i < 8; i++) {
      particles.push(new Particle(fish.x, fish.y, "sparkle", "#a8fff2"));
    }
    updateHud();
    saveProgress();
  }

  function hideMiniGamePrompt() {
    clearTimeout(promptTimeout);
    pendingMiniGame = null;
    minigamePrompt?.classList.add("hidden");
  }

  function offerMiniGame() {
    if (gameState.miniGamesEnabled === false || activeMiniGame || pendingMiniGame || zenMode) return;
    const isCoinRain = Math.random() < 0.5;
    pendingMiniGame = isCoinRain ? "coin_rain" : "bubble_pop";
    if (mgTitle && mgDesc) {
      mgTitle.textContent = isCoinRain ? "🌧️ Mini-Game: Hujan Koin!" : "🫧 Mini-Game: Gelembung Emas!";
      mgDesc.textContent = isCoinRain ? "Tangkap koin & berlian yang turun selama 10 detik!" : "Klik koin/gelembung bonus yang muncul selama 12 detik!";
    }
    minigamePrompt?.classList.remove("hidden");
    clearTimeout(promptTimeout);
    promptTimeout = setTimeout(hideMiniGamePrompt, 12000);
  }

  function startMiniGame(type) {
    hideMiniGamePrompt();
    if (!type) return;
    activeMiniGame = {
      type,
      timeLeft: type === "coin_rain" ? 10 : 12,
      score: 0,
      spawnTimer: 0.25
    };
    minigameHud?.classList.remove("hidden");
    AudioSys.play("epic_appear");
    showToast(type === "coin_rain" ? "Hujan Koin dimulai!" : "Pecahkan Koin & Gelembung Emas!");
  }

  function stopMiniGame(skipped = false) {
    if (!activeMiniGame) return;
    const score = activeMiniGame.score;
    activeMiniGame = null;
    minigameHud?.classList.add("hidden");
    miniGameTimer = rand(48, 85);
    if (!skipped && score > 0) {
      const bonus = score * 4;
      gameState.coins += bonus;
      if (score >= 10) gameState.diamonds += 1;
      showToast(`Mini-Game selesai! Bonus +${bonus} koin${score >= 10 ? " & +1 💎" : ""}!`);
      AudioSys.play("buy");
      updateHud();
      saveProgress();
    } else if (skipped) {
      showToast("Mini-Game dilewati.");
    }
  }

  btnMgPlay?.addEventListener("click", () => {
    AudioSys.unlock();
    startMiniGame(pendingMiniGame);
  });
  btnMgSkip?.addEventListener("click", () => {
    hideMiniGamePrompt();
    miniGameTimer = rand(45, 78);
  });
  btnMgEndEarly?.addEventListener("click", () => stopMiniGame(true));

  function collectCoin(coin, source = "player") {
    if (coin.collected) return;
    coin.collected = true;
    if (activeMiniGame && source === "player") {
      activeMiniGame.score += 1;
    }
    if (coin.type === "diamond") {
      gameState.diamonds += coin.value;
      floatingTexts.push(new FloatingText(coin.x, coin.y - 10, `+${coin.value} 💎`, "#8ef0ff"));
      AudioSys.play("diamond");
      for (let i = 0; i < 10; i++) {
        particles.push(new Particle(coin.x, coin.y, "sparkle", "#8ef0ff"));
      }
    } else {
      gameState.coins += coin.value;
      floatingTexts.push(new FloatingText(coin.x, coin.y - 10, `+${coin.value}`, "#ffe27a"));
      if (source === "player") AudioSys.play("coin");
      for (let i = 0; i < 6; i++) {
        particles.push(new Particle(coin.x, coin.y, "sparkle", "#ffe27a"));
      }
    }
    updateHud();
    saveProgress();
  }

  function dropFoodAt(x, y) {
    const inter = mod.interaction || {};
    const maxFood = inter.maxFood ?? 24;
    const count = (inter.foodPerClick ?? 1) + gameState.extraFoodLevel;
    for (let i = 0; i < count; i++) {
      if (foods.length >= maxFood) foods.shift();
      foods.push(new Food(x, Math.max(surfaceY + 8, Math.min(sandY - 24, y)), inter.foodFallSpeed ?? 54));
    }
    if (inter.rippleEnabled !== false) {
      ripples.push(new Ripple(x, y));
    }
    AudioSys.play("feed");
  }

  function handleCanvasPointer(clientX, clientY, isClick) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const inter = mod.interaction || {};
    const mode = inter.coinCollectMode || "hover_and_click";

    // 1. Cek ambil koin/berlian
    const collectRadius = isClick ? 36 : (inter.coinHoverRadius ?? 42);
    const allowCollect = isClick
      ? (mode === "hover_and_click" || mode === "click_only")
      : (mode === "hover_and_click" || mode === "hover_only");

    if (allowCollect) {
      for (const c of coins) {
        if (c.collected) continue;
        if (Math.hypot(c.x - x, c.y - y) <= collectRadius) {
          collectCoin(c, "player");
          if (isClick) return;
        }
      }
    }

    if (!isClick) return;

    AudioSys.unlock();

    // 1b. Cek klik orang di darat tepi sungai (mereka menyapa & melempar pelet gratis!)
    if (y < surfaceY + 8) {
      for (const v of villagers) {
        if (Math.abs(v.x - x) < 24 && y > surfaceY - 58 && y < surfaceY + 6) {
          v.state = "pause";
          v.stateTimer = 2.6;
          v.chatText = "Makasih! Nih makan~";
          v.chatTimer = 2.6;
          dropFoodAt(v.x, surfaceY + 12);
          AudioSys.play("pet");
          return;
        }
      }
      return;
    }

    // 2. Cek klik/elus ikan (termasuk ikan lewat acak!)
    if (inter.clickToPetFish !== false) {
      const allInteractable = [...fishes, ...visitors];
      for (let i = allInteractable.length - 1; i >= 0; i--) {
        const f = allInteractable[i];
        const sp = ModLoader.getSpeciesById(f.speciesId);
        const sz = f.getRenderSize(sp);
        if (Math.hypot(f.x - x, f.y - y) <= sz * 0.78) {
          f.happyTimer = 1.4;
          f.vx += (Math.random() - 0.5) * 60;
          f.vy -= 26;
          if (inter.heartParticleEnabled !== false) {
            particles.push(new Particle(f.x, f.y - sz * 0.5, "heart", "#ff7da8"));
            particles.push(new Particle(f.x + rand(-14, 14), f.y - sz * 0.4, "heart", "#ffb3c6"));
          }

          // Jika ikan lewat belum pernah diklaim bonusnya, MASUK KATALOG & berikan hadiah sesuai rarity!
          if (f.isVisitor && !f.visitorBonusClaimed) {
            f.visitorBonusClaimed = true;
            const prevCount = gameState.discovered?.[sp?.id] || 0;
            if (sp?.id) {
              gameState.discovered[sp.id] = prevCount + 1;
              updateHud();
              saveProgress();
            }
            const isNewDiscovery = prevCount === 0;
            const info = getTierInfo(f.rarity);
            const mult = info.rewardMult ?? 1;
            const isDiamond = f.rarity === "legend" || f.rarity === "gila" || (f.rarity === "epic" && Math.random() < 0.6);
            if (isDiamond) {
              const dAmt = f.rarity === "gila" ? 12 : f.rarity === "legend" ? 5 : 2;
              coins.push(new Coin(f.x, f.y + 8, "diamond", dAmt, inter.coinFallSpeed ?? 36, inter.coinLifetime ?? 18));
            }
            const cAmt = Math.max(5, Math.round((sp?.coinValue ?? 14) * mult * 0.5));
            coins.push(new Coin(f.x + 8, f.y + 10, "coin", cAmt, inter.coinFallSpeed ?? 36, inter.coinLifetime ?? 18));
            const textLabel = isNewDiscovery
              ? `📖 BARU! ${sp?.name || "Ikan"}!`
              : (f.rarity === "gila" ? "GILA KAMUUU! 🎉" : `+1 ${sp?.name || "Ikan"}`);
            floatingTexts.push(new FloatingText(f.x, f.y - sz * 0.7, textLabel, isNewDiscovery ? "#fde047" : (info.color || "#ffe27a")));
            if (isNewDiscovery) {
              showToast(`📖 BARU! ${sp?.name || "Ikan"} masuk ke Katalog!`);
            }
            AudioSys.play(f.rarity === "gila" || f.rarity === "legend" || isNewDiscovery ? "diamond" : "coin");
            for (let p = 0; p < (f.rarity === "gila" || isNewDiscovery ? 18 : 8); p++) {
              particles.push(new Particle(f.x, f.y, "sparkle", f.rarity === "gila" ? `hsl(${Math.random() * 360},100%,70%)` : (isNewDiscovery ? "#fde047" : (info.color || "#fff4a3"))));
            }
            if (!shopDrawer.classList.contains("hidden") && activeShopTab === "dex") {
              renderShop();
            }
          } else {
            AudioSys.play("pet");
          }
          return;
        }
      }
    }

    // 3. Jatuhkan makanan di air
    dropFoodAt(x, y);
  }

  canvas.addEventListener("pointerdown", (e) => {
    hintToast.style.opacity = "0";
    handleCanvasPointer(e.clientX, e.clientY, true);
  });

  canvas.addEventListener("pointermove", (e) => {
    handleCanvasPointer(e.clientX, e.clientY, false);
  });

  // Loop simulasi utama
  function step(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    time += dt;

    const t = mod.theme || {};
    const inter = mod.interaction || {};
    mod._sandYRef = sandY;

    // Gelembung udara acak
    const bubbleRate = t.bubbleSpawnRate ?? 1.0;
    bubbleTimer -= dt * bubbleRate;
    if (bubbleTimer <= 0 && bubbles.length < 48) {
      bubbles.push(new Bubble(width, sandY, t.bubbleSpeedMultiplier ?? 1.0));
      bubbleTimer = rand(0.28, 0.75);
    }

    for (let i = bubbles.length - 1; i >= 0; i--) {
      bubbles[i].update(dt);
      if (bubbles[i].y < surfaceY + 4) bubbles.splice(i, 1);
    }

    // Pejalan kaki di darat tepi sungai Indonesia (pakai 16 karakter & hewan desa!)
    villagerTimer -= dt;
    if (villagerTimer <= 0 && villagers.length < 6) {
      villagers.push(new Villager(width, mod.characters));
      villagerTimer = rand(3.0, 6.5);
    }
    const curWeather = getActiveWeather();
    const curTime = getActiveTimePhase();
    AudioSys.setEnvironment(curWeather, curTime);

    for (let i = villagers.length - 1; i >= 0; i--) {
      villagers[i].update(dt, width, villagers, (vx) => {
        foods.push(new Food(vx, surfaceY + 10, inter.foodFallSpeed ?? 54));
        ripples.push(new Ripple(vx, surfaceY + 6));
      }, { weather: curWeather, timePhase: curTime });
      if (villagers[i].done) villagers.splice(i, 1);
    }

    // Pelet makanan
    for (let i = foods.length - 1; i >= 0; i--) {
      foods[i].update(dt, sandY);
      if (foods[i].eaten) foods.splice(i, 1);
    }

    // Ikan
    for (const fish of fishes) {
      const species = ModLoader.getSpeciesById(fish.speciesId);
      fish.update(dt, {
        width,
        sandY,
        surfaceY,
        goldenSunLevel: gameState.goldenSunLevel || 0,
        foods,
        mod,
        species,
        onEat: (f, food) => {
          AudioSys.play("eat");
          for (let i = 0; i < 4; i++) {
            particles.push(new Particle(food.x, food.y, "crumb", "#f2c88f"));
          }
        },
        onDropCoin: (f, type, value) => {
          const bonusLife = (inter.coinLifetime ?? 18) + gameState.calmCurrentLevel * 8;
          coins.push(new Coin(
            f.x,
            f.y + 8,
            type,
            value,
            inter.coinFallSpeed ?? 36,
            bonusLife
          ));
        },
        onGrow: (f, sp) => {
          const label = f.stage === 2 ? "Besar! ✨" : "Tumbuh! ⭐";
          floatingTexts.push(new FloatingText(f.x, f.y - 28, label, "#b5ffea"));
          AudioSys.play("grow");
          for (let i = 0; i < 10; i++) {
            particles.push(new Particle(f.x, f.y, "sparkle", "#b5ffea"));
          }
        }
      });
    }

    // Timer & update Mini-Game Kejutan (opsional, bisa di-skip atau dimatikan di Mod Studio)
    if (activeMiniGame) {
      activeMiniGame.timeLeft -= dt;
      activeMiniGame.spawnTimer -= dt;
      if (activeMiniGame.spawnTimer <= 0) {
        const isRain = activeMiniGame.type === "coin_rain";
        activeMiniGame.spawnTimer = isRain ? 0.34 : 0.65;
        const isDia = Math.random() < (isRain ? 0.16 : 0.25);
        coins.push(new Coin(
          rand(48, Math.max(80, width - 48)),
          isRain ? surfaceY + 8 : rand(surfaceY + 40, Math.max(surfaceY + 80, sandY - 60)),
          isDia ? "diamond" : "coin",
          isDia ? 1 : 12,
          isRain ? 68 : 20,
          10
        ));
      }
      if (mgHudLabel) {
        mgHudLabel.textContent = `⏱ ${Math.max(0, Math.ceil(activeMiniGame.timeLeft))}d • Skor: ${activeMiniGame.score}`;
      }
      if (activeMiniGame.timeLeft <= 0) {
        stopMiniGame(false);
      }
    } else if (gameState.miniGamesEnabled !== false && !pendingMiniGame) {
      miniGameTimer -= dt;
      if (miniGameTimer <= 0) {
        offerMiniGame();
      }
    }

    // Spawner ikan lewat acak berdasarkan probabilitas rarity (dipengaruhi Event Dunia Nyata!)
    const rCfg = getRarityConfig();
    if (rCfg.enabled !== false) {
      visitorTimer -= dt;
      if (visitorTimer <= 0 && visitors.length < (rCfg.maxVisitors ?? 4)) {
        spawnRandomVisitor();
        const mn = rCfg.spawnIntervalMin ?? 5;
        const mx = Math.max(mn + 1, rCfg.spawnIntervalMax ?? 12);
        visitorTimer = rand(mn, mx);
      }
    }

    // Update pengunjung lewat (ikut makan & meninggalkan jejak partikel untuk Epic/Legend/Gila!)
    for (let i = visitors.length - 1; i >= 0; i--) {
      const vf = visitors[i];
      const sp = ModLoader.getSpeciesById(vf.speciesId);
      vf.update(dt, {
        width,
        sandY,
        surfaceY,
        foods,
        mod,
        species: sp,
        onEat: (f, food) => {
          AudioSys.play("eat");
          const info = getTierInfo(f.rarity);
          const bonus = Math.round((sp?.coinValue ?? 15) * (info.rewardMult ?? 1) * 0.65);
          coins.push(new Coin(f.x, f.y + 8, f.rarity === "gila" || f.rarity === "legend" ? "diamond" : "coin", f.rarity === "gila" ? 5 : f.rarity === "legend" ? 2 : bonus, inter.coinFallSpeed ?? 36, inter.coinLifetime ?? 18));
          for (let p = 0; p < 5; p++) {
            particles.push(new Particle(food.x, food.y, "crumb", "#f2c88f"));
          }
        }
      });

      if (vf.rarity === "epic" || vf.rarity === "legend" || vf.rarity === "gila") {
        vf.trailTimer -= dt;
        if (vf.trailTimer <= 0) {
          vf.trailTimer = vf.rarity === "gila" ? 0.08 : 0.22;
          const color = vf.rarity === "gila"
            ? `hsl(${(time * 220 + Math.random() * 80) % 360}, 100%, 72%)`
            : (getTierInfo(vf.rarity).color || "#fff4a3");
          particles.push(new Particle(vf.x, vf.y + rand(-10, 10), "sparkle", color));
        }
      }

      if (vf.leftTank) {
        visitors.splice(i, 1);
      }
    }

    // Koin & berlian
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.update(dt, sandY);
      if (inter.coinCollectMode === "auto" && c.age > 0.7) {
        collectCoin(c, "auto");
      }
      if (c.collected || c.life <= 0) {
        coins.splice(i, 1);
      }
    }

    // Siput kolektor
    for (const snail of snails) {
      snail.update(dt, width, coins, mod, (c) => collectCoin(c, "snail"));
    }

    // Efek
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].update(dt);
      if (ripples[i].alpha <= 0.01) ripples.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update(dt);
      if (particles[i].life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].update(dt);
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    // Update timer animasi kemunculan ikan Gila Kamuuu
    if (activeEntrance) {
      activeEntrance.elapsed += dt;
      if (activeEntrance.elapsed >= activeEntrance.duration) {
        activeEntrance = null;
      }
    }

    // Render
    Renderer.render(ctx, width, height, {
      time,
      surfaceY,
      roadY,
      sandY,
      mod,
      unlockedDecors: unlockedDecorSet,
      fishes: [...fishes, ...visitors],
      villagers,
      foods,
      coins,
      snails,
      bubbles,
      ripples,
      particles,
      floatingTexts,
      entrance: activeEntrance,
      wallpaperMode: !!gameState.wallpaperMode,
      weather: curWeather,
      timePhase: curTime
    });

    // Auto-save berkala setiap 8 detik
    saveTimer += dt;
    if (saveTimer >= 8) {
      saveTimer = 0;
      saveProgress();
    }

    requestAnimationFrame(step);
  }

  // ==================== UI HELPERS ====================
  function openDrawer(drawer) {
    shopDrawer.classList.add("hidden");
    modDrawer.classList.add("hidden");
    drawer.classList.remove("hidden");
  }

  btnCatalog?.addEventListener("click", () => {
    AudioSys.unlock();
    if (!shopDrawer.classList.contains("hidden") && activeShopTab === "dex") {
      shopDrawer.classList.add("hidden");
    } else {
      activeShopTab = "dex";
      document.querySelectorAll("[data-shop-tab]").forEach((t) => {
        t.classList.toggle("active", t.dataset.shopTab === "dex");
      });
      renderShop();
      openDrawer(shopDrawer);
    }
  });

  btnShop.addEventListener("click", () => {
    AudioSys.unlock();
    if (!shopDrawer.classList.contains("hidden")) {
      shopDrawer.classList.add("hidden");
    } else {
      renderShop();
      openDrawer(shopDrawer);
    }
  });

  btnMods.addEventListener("click", () => {
    AudioSys.unlock();
    if (!modDrawer.classList.contains("hidden")) {
      modDrawer.classList.add("hidden");
    } else {
      renderModStudio();
      openDrawer(modDrawer);
    }
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close)?.classList.add("hidden");
    });
  });

  btnSound.addEventListener("click", () => {
    AudioSys.unlock();
    const next = !AudioSys.isEnabled();
    mod.sounds.enabled = next;
    AudioSys.setEnabled(next);
    ModLoader.saveCurrentMod();
    updateHud();
    showToast(next ? "Suara diaktifkan" : "Suara dimatikan");
  });

  function setZen(active) {
    zenMode = active;
    hudTop.classList.toggle("hidden-zen", active);
    btnZenExit.classList.toggle("hidden", !active);
    updateEventPill();
    hintToast.style.opacity = active ? "0" : "";
    if (active) {
      shopDrawer.classList.add("hidden");
      modDrawer.classList.add("hidden");
    }
  }
  btnZen.addEventListener("click", () => setZen(true));
  btnZenExit.addEventListener("click", () => setZen(false));

  document.querySelectorAll("[data-shop-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-shop-tab]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeShopTab = tab.dataset.shopTab;
      renderShop();
    });
  });

  document.querySelectorAll("[data-mod-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-mod-tab]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeModTab = tab.dataset.modTab;
      renderModStudio();
    });
  });

  function makeFishPreviewHtml(sp) {
    if (sp.image) {
      return `<img src="${sp.image}" alt="${sp.name}" />`;
    }
    const c = sp.fallbackColors?.body || "#ff9b54";
    return `<svg viewBox="0 0 64 40" width="46" height="30">
      <polygon points="8,20 2,8 2,32" fill="${sp.fallbackColors?.fin || '#ff5c7c'}"/>
      <ellipse cx="32" cy="20" rx="22" ry="12" fill="${c}"/>
      <circle cx="44" cy="17" r="3" fill="#fff"/>
      <circle cx="45" cy="17" r="1.6" fill="#16242d"/>
    </svg>`;
  }

  // ==================== TOKO ====================
  function renderShop() {
    shopBody.innerHTML = "";
    const list = document.createElement("div");
    list.className = "card-list";

    if (activeShopTab === "fish") {
      (mod.fishSpecies || []).forEach((sp) => {
        const card = document.createElement("div");
        card.className = "card";
        const price = getEffectiveFishPrice(sp);
        const canBuy = gameState.coins >= price;
        const rKey = sp.rarity || "common";
        const rInfo = getTierInfo(rKey);
        card.innerHTML = `
          <div class="card-preview">${makeFishPreviewHtml(sp)}</div>
          <div class="card-info">
            <div class="card-title">
              ${sp.name}
              <span class="badge badge-${rKey}">${rInfo.label}</span>
              ${sp.image ? '<span class="badge">Mod</span>' : ""}
            </div>
            <div class="card-desc">${sp.description || "Penghuni baru akuarium."}</div>
            <div class="card-desc" style="color:#ffd45c;">Koin: ${Math.max(4, Math.round((sp.coinValue ?? 14) * 0.55))} • Berlian: ${Math.round((sp.diamondChance ?? 0.1) * 55)}%</div>
          </div>
          <button class="btn btn-primary" ${canBuy ? "" : "disabled"}>🪙 ${price}</button>
        `;
        card.querySelector("button").addEventListener("click", () => {
          if (gameState.coins < price) return;
          gameState.coins -= price;
          spawnFish(sp.id);
          AudioSys.play("buy");
          showToast(`${sp.name} bergabung ke akuarium!`);
          renderShop();
        });
        list.appendChild(card);
      });
    } else if (activeShopTab === "dex") {
      const allSpecies = mod.fishSpecies || [];
      const unlockedCount = allSpecies.filter((s) => (gameState.discovered?.[s.id] || 0) > 0).length;
      const pct = allSpecies.length > 0 ? Math.round((unlockedCount / allSpecies.length) * 100) : 0;

      const evNow = getActiveWorldEvent();
      const evClaimed = isEventRewardClaimed(evNow);
      const evCard = document.createElement("div");
      evCard.className = "card card-col";
      evCard.style.marginBottom = "10px";
      evCard.style.borderColor = evClaimed ? "rgba(176,238,255,0.2)" : "rgba(253,224,71,0.65)";
      evCard.innerHTML = `
        <div class="card-title">${evNow.label} ${evClaimed ? '<span class="badge">Sudah Diklaim</span>' : '<span class="badge badge-gold">🎁 Hadiah Aktif!</span>'}</div>
        <div class="card-desc">${evNow.desc}</div>
        <div class="card-desc" style="color:#fde047;">Hadiah eksklusif: +${evNow.rewardCoins} 🪙 & +${evNow.rewardDiamonds} 💎${evNow.decorId ? " + Dekorasi Eksklusif!" : ""}</div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" id="btnClaimEvCard" ${evClaimed ? "disabled" : ""}>${evClaimed ? "Sudah Diklaim Bulan Ini" : "🎁 Klaim Hadiah Event"}</button>
        </div>
      `;
      if (!evClaimed) {
        evCard.querySelector("#btnClaimEvCard").addEventListener("click", () => {
          AudioSys.unlock();
          claimCurrentEventReward();
        });
      }
      shopBody.appendChild(evCard);

      const prog = document.createElement("div");
      prog.className = "catalog-progress-wrap";
      prog.innerHTML = `
        <div class="catalog-progress-head">
          <span>📖 Katalog Koleksi Ikan</span>
          <span>${unlockedCount} / ${allSpecies.length} (${pct}%)</span>
        </div>
        <div class="catalog-bar"><div class="catalog-bar-fill" style="width:${pct}%"></div></div>
        <div class="card-desc" style="margin-top:6px;">Klik ikan yang sedang lewat di sungai untuk memasukkannya ke katalog & dapat bonus koin/berlian!</div>
      `;
      shopBody.appendChild(prog);

      const filterRow = document.createElement("div");
      filterRow.className = "catalog-filters";
      [["all", "Semua"], ["common", "Common"], ["rare", "Rare"], ["epic", "Epic"], ["legend", "Legendary"], ["gila", "Gila Kamuuu"]].forEach(([key, label]) => {
        const fb = document.createElement("button");
        fb.className = `catalog-filter-btn ${activeCatalogFilter === key ? "active" : ""}`;
        fb.textContent = label;
        fb.addEventListener("click", () => {
          activeCatalogFilter = key;
          renderShop();
        });
        filterRow.appendChild(fb);
      });
      shopBody.appendChild(filterRow);

      const quickBtn = document.createElement("button");
      quickBtn.className = "btn btn-primary";
      quickBtn.style.marginBottom = "12px";
      quickBtn.style.width = "100%";
      quickBtn.textContent = "🎲 Panggil 1 Ikan Lewat Acak Sekarang";
      quickBtn.addEventListener("click", () => {
        AudioSys.unlock();
        const vf = spawnRandomVisitor();
        if (vf) {
          const sp = ModLoader.getSpeciesById(vf.speciesId);
          showToast(`${sp?.name || "Ikan"} lewat! Klik ikannya untuk masuk Katalog!`);
        }
      });
      shopBody.appendChild(quickBtn);

      const filtered = activeCatalogFilter === "all"
        ? allSpecies
        : allSpecies.filter((sp) => (sp.rarity || "common") === activeCatalogFilter);

      filtered.forEach((sp) => {
        const rKey = sp.rarity || "common";
        const rInfo = getTierInfo(rKey);
        const seen = gameState.discovered?.[sp.id] || 0;
        const unlocked = seen > 0;
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <div class="card-preview ${unlocked ? "" : "locked-silhouette"}">${makeFishPreviewHtml(sp)}</div>
          <div class="card-info">
            <div class="card-title">
              ${unlocked ? sp.name : "???"}
              <span class="badge badge-${rKey}">${rInfo.label}</span>
            </div>
            <div class="card-desc">${unlocked ? (sp.description || "") : "Klik ikan ini saat lewat di sungai untuk membuka!"}</div>
            <div class="card-desc">Terkoleksi: <b>${seen}x</b> • Peluang: <b>${getTierProbability(rKey).toFixed(1)}%</b></div>
          </div>
          ${unlocked && rKey === "gila" ? `<button class="btn btn-sm" data-cat-anim="${sp.id}">🎬</button>` : ""}
        `;
        card.querySelector("[data-cat-anim]")?.addEventListener("click", () => {
          AudioSys.unlock();
          spawnRandomVisitor("gila", sp.id);
          showToast(`Memutar animasi kemunculan ${sp.name}!`);
        });
        list.appendChild(card);
      });
    } else if (activeShopTab === "decor") {
      (mod.decorations || []).forEach((d) => {
        const owned = d.unlocked || unlockedDecorSet.has(d.id);
        const canBuy = gameState.coins >= (d.price ?? 0);
        const card = document.createElement("div");
        card.className = "card";
        const decorIcons = { shell: "🐚", helmet: "🤿", ship: "⛵", lantern: "🏮", chest: "🧰", anchor: "⚓", crystal: "🔮", lotus: "🪷" };
        const preview = d.image ? `<img src="${d.image}" alt="${d.name}" />` : (decorIcons[d.type] || "🪸");
        card.innerHTML = `
          <div class="card-preview" style="font-size:1.5rem;">${preview}</div>
          <div class="card-info">
            <div class="card-title">${d.name} ${owned ? '<span class="badge">Terpasang</span>' : ""}</div>
            <div class="card-desc">Dekorasi dasar tangki yang mempercantik pemandangan.</div>
          </div>
          <button class="btn ${owned ? "" : "btn-primary"}" ${owned || !canBuy ? "disabled" : ""}>
            ${owned ? "Dimiliki" : `🪙 ${d.price ?? 0}`}
          </button>
        `;
        if (!owned) {
          card.querySelector("button").addEventListener("click", () => {
            const price = d.price ?? 0;
            if (gameState.coins < price) return;
            gameState.coins -= price;
            unlockedDecorSet.add(d.id);
            AudioSys.play("buy");
            showToast(`${d.name} ditambahkan ke tangki!`);
            updateHud();
            saveProgress();
            renderShop();
          });
        }
        list.appendChild(card);
      });
    } else {
      // Upgrades
      const snailPrice = 180 + gameState.snailsOwned * 220;
      const snailCard = document.createElement("div");
      snailCard.className = "card";
      snailCard.innerHTML = `
        <div class="card-preview" style="font-size:1.6rem;">🐌</div>
        <div class="card-info">
          <div class="card-title">Siput Kolektor <span class="badge-gold badge">x${gameState.snailsOwned}</span></div>
          <div class="card-desc">Berjalan santai di dasar tangki dan mengambil koin/berlian otomatis saat kamu AFK.</div>
        </div>
        <button class="btn btn-primary" ${gameState.coins >= snailPrice ? "" : "disabled"}>🪙 ${snailPrice}</button>
      `;
      snailCard.querySelector("button").addEventListener("click", () => {
        if (gameState.coins < snailPrice) return;
        gameState.coins -= snailPrice;
        gameState.snailsOwned += 1;
        syncSnails();
        AudioSys.play("buy");
        showToast("Siput Kolektor siap membantu!");
        updateHud();
        saveProgress();
        renderShop();
      });
      list.appendChild(snailCard);

      const foodPrice = 120 + gameState.extraFoodLevel * 160;
      const foodCard = document.createElement("div");
      foodCard.className = "card";
      foodCard.innerHTML = `
        <div class="card-preview" style="font-size:1.6rem;">🌰</div>
        <div class="card-info">
          <div class="card-title">Pelet Ganda <span class="badge">Lv.${gameState.extraFoodLevel + 1}</span></div>
          <div class="card-desc">Menjatuhkan lebih banyak pelet makanan setiap kali kamu mengklik air.</div>
        </div>
        <button class="btn btn-primary" ${gameState.coins >= foodPrice && gameState.extraFoodLevel < 4 ? "" : "disabled"}>
          ${gameState.extraFoodLevel >= 4 ? "Maks" : `🪙 ${foodPrice}`}
        </button>
      `;
      if (gameState.extraFoodLevel < 4) {
        foodCard.querySelector("button").addEventListener("click", () => {
          if (gameState.coins < foodPrice) return;
          gameState.coins -= foodPrice;
          gameState.extraFoodLevel += 1;
          AudioSys.play("buy");
          showToast("Pelet Ganda ditingkatkan!");
          updateHud();
          saveProgress();
          renderShop();
        });
      }
      list.appendChild(foodCard);

      // Upgrade 3: Sinar Matahari Emas (bonus koin lebih cepat)
      const sunPrice = 220 + gameState.goldenSunLevel * 240;
      const sunCard = document.createElement("div");
      sunCard.className = "card";
      sunCard.innerHTML = `
        <div class="card-preview" style="font-size:1.6rem;">☀️</div>
        <div class="card-info">
          <div class="card-title">Sinar Matahari Emas <span class="badge-gold badge">Lv.${gameState.goldenSunLevel}</span></div>
          <div class="card-desc">Menyegarkan sungai sehingga ikan dewasa lebih rajin menjatuhkan koin & berlian!</div>
        </div>
        <button class="btn btn-primary" ${gameState.coins >= sunPrice && gameState.goldenSunLevel < 5 ? "" : "disabled"}>
          ${gameState.goldenSunLevel >= 5 ? "Maks" : `🪙 ${sunPrice}`}
        </button>
      `;
      if (gameState.goldenSunLevel < 5) {
        sunCard.querySelector("button").addEventListener("click", () => {
          if (gameState.coins < sunPrice) return;
          gameState.coins -= sunPrice;
          gameState.goldenSunLevel += 1;
          AudioSys.play("buy");
          showToast("Sinar Matahari Emas ditingkatkan!");
          updateHud();
          saveProgress();
          renderShop();
        });
      }
      list.appendChild(sunCard);

      // Upgrade 4: Arus Tenang (koin & berlian bertahan lebih lama)
      const calmPrice = 160 + gameState.calmCurrentLevel * 180;
      const calmCard = document.createElement("div");
      calmCard.className = "card";
      calmCard.innerHTML = `
        <div class="card-preview" style="font-size:1.6rem;">🌊</div>
        <div class="card-info">
          <div class="card-title">Arus Tenang <span class="badge">Lv.${gameState.calmCurrentLevel}</span></div>
          <div class="card-desc">Menjaga koin & berlian bertahan +8 detik lebih lama di air sebelum menghilang.</div>
        </div>
        <button class="btn btn-primary" ${gameState.coins >= calmPrice && gameState.calmCurrentLevel < 5 ? "" : "disabled"}>
          ${gameState.calmCurrentLevel >= 5 ? "Maks" : `🪙 ${calmPrice}`}
        </button>
      `;
      if (gameState.calmCurrentLevel < 5) {
        calmCard.querySelector("button").addEventListener("click", () => {
          if (gameState.coins < calmPrice) return;
          gameState.coins -= calmPrice;
          gameState.calmCurrentLevel += 1;
          AudioSys.play("buy");
          showToast("Arus Tenang ditingkatkan!");
          updateHud();
          saveProgress();
          renderShop();
        });
      }
      list.appendChild(calmCard);
    }

    shopBody.appendChild(list);
  }

  // ==================== MOD STUDIO ====================
  function renderModStudio() {
    modBody.innerHTML = "";

    if (activeModTab === "fish") {
      const intro = document.createElement("div");
      intro.className = "code-note";
      intro.style.marginBottom = "12px";
      intro.innerHTML = `Mod hanya mengubah <b>tampilan visual</b> (gambar & arah hadap ikan). <b>Duit, harga, nilai koin, & rarity dikunci</b> agar permainan tetap adil & seru!`;
      modBody.appendChild(intro);

      const listTitle = document.createElement("div");
      listTitle.className = "section-title";
      listTitle.textContent = `Ganti Tampilan Ikan (${mod.fishSpecies.length})`;
      modBody.appendChild(listTitle);

      const list = document.createElement("div");
      list.className = "card-list";
      mod.fishSpecies.forEach((sp, idx) => {
        const rKey = sp.rarity || "common";
        const rInfo = getTierInfo(rKey);
        const card = document.createElement("div");
        card.className = "card card-col";
        card.innerHTML = `
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="card-preview">${makeFishPreviewHtml(sp)}</div>
            <div class="card-info">
              <div class="card-title">${sp.name} <span class="badge badge-${rKey}">${rInfo.label}</span></div>
              <div class="card-desc">ID: <code>${sp.id}</code> • Rarity terkunci</div>
            </div>
          </div>
          <div class="form-grid" style="margin-top:8px;">
            <div class="field">
              <label>Arah Gambar Asli</label>
              <select data-field="facing">
                <option value="right" ${sp.facing !== "left" ? "selected" : ""}>Kanan →</option>
                <option value="left" ${sp.facing === "left" ? "selected" : ""}>← Kiri</option>
              </select>
            </div>
            <div class="field">
              <label>Ukuran Tampilan</label>
              <input type="number" data-field="baseSize" value="${sp.baseSize ?? 38}" min="18" max="120" />
            </div>
          </div>
          <div class="btn-row">
            <label class="file-label">
              <span>🖼️ Ganti Gambar</span>
              <input type="file" accept="image/*" data-replace-img="${idx}" />
            </label>
            <button class="btn btn-sm btn-danger" data-clear-img="${idx}">Hapus Mod / Default</button>
          </div>
        `;

        card.querySelectorAll("[data-field]").forEach((inp) => {
          inp.addEventListener("change", async () => {
            const k = inp.dataset.field;
            sp[k] = k === "baseSize" ? Number(inp.value) : inp.value;
            await ModLoader.saveCurrentMod();
          });
        });

        card.querySelector("[data-replace-img]").addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          sp.image = await ModLoader.readFileAsDataUrl(file);
          await ModLoader.saveCurrentMod();
          showToast(`Gambar ${sp.name} diperbarui!`);
          renderModStudio();
        });

        card.querySelector("[data-clear-img]")?.addEventListener("click", async () => {
          const baseSp = (window.AQUARIUM_MOD?.fishSpecies || []).find((b) => b.id === sp.id);
          sp.image = baseSp?.image || "";
          sp.facing = baseSp?.facing || "left";
          sp.baseSize = baseSp?.baseSize || 38;
          await ModLoader.saveCurrentMod();
          showToast(`Tampilan ${sp.name} dikembalikan ke default!`);
          renderModStudio();
        });

        list.appendChild(card);
      });
      modBody.appendChild(list);
    } else if (activeModTab === "chars") {
      const intro = document.createElement("div");
      intro.className = "code-note";
      intro.style.marginBottom = "12px";
      intro.innerHTML = `Ganti tampilan foto <b>karakter & hewan desa</b> yang berjalan di tepi sungai. Hewan & karakter bersifat ambient (tidak bisa dibeli).`;
      modBody.appendChild(intro);

      const list = document.createElement("div");
      list.className = "card-list";
      (mod.characters || []).forEach((ch, idx) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <div class="card-preview">${ch.image ? `<img src="${ch.image}" alt="${ch.name}" />` : "🚶"}</div>
          <div class="card-info">
            <div class="card-title">${ch.name} ${ch.isAnimal ? '<span class="badge">Hewan</span>' : '<span class="badge badge-gold">Warga</span>'}</div>
            <div class="card-desc">ID: <code>${ch.id}</code></div>
          </div>
          <div class="btn-row" style="margin-top:0;">
            <label class="file-label">
              <span>Ganti</span>
              <input type="file" accept="image/*" data-ch-up="${idx}" />
            </label>
            <button class="btn btn-sm btn-danger" data-ch-reset="${idx}">Reset</button>
          </div>
        `;
        card.querySelector("[data-ch-up]").addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          ch.image = await ModLoader.readFileAsDataUrl(file);
          await ModLoader.saveCurrentMod();
          showToast(`Tampilan ${ch.name} diperbarui!`);
          renderModStudio();
        });
        card.querySelector("[data-ch-reset]").addEventListener("click", async () => {
          const baseCh = (window.AQUARIUM_MOD?.characters || []).find((b) => b.id === ch.id);
          ch.image = baseCh?.image || "";
          await ModLoader.saveCurrentMod();
          showToast(`${ch.name} dikembalikan ke default!`);
          renderModStudio();
        });
        list.appendChild(card);
      });
      modBody.appendChild(list);
    } else if (activeModTab === "theme") {
      const t = mod.theme;
      const envBox = document.createElement("div");
      envBox.className = "card card-col";
      envBox.style.marginBottom = "12px";
      envBox.innerHTML = `
        <div class="card-title">🌦️ Cuaca & Waktu Dunia Nyata</div>
        <div class="card-desc">Cuaca & jam memengaruhi suasana, suara alam, dialog warga, serta ikan yang muncul (ikan seram hanya muncul saat malam/badai/kabut!).</div>
        <div class="form-grid" style="margin-top:8px;">
          <div class="field">
            <label>Cuaca</label>
            <select id="selWeather">
              ${Object.entries(WEATHER_LABELS).map(([k, v]) => `<option value="${k}" ${(gameState.weatherOverride || "auto") === k ? "selected" : ""}>${v}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Waktu</label>
            <select id="selTime">
              ${Object.entries(TIME_LABELS).map(([k, v]) => `<option value="${k}" ${(gameState.timeOverride || "auto") === k ? "selected" : ""}>${v}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="card-desc" style="margin-top:6px;">Aktif sekarang: <b>${WEATHER_LABELS[getActiveWeather()] || getActiveWeather()}</b> • <b>${TIME_LABELS[getActiveTimePhase()] || getActiveTimePhase()}</b></div>
      `;
      envBox.querySelector("#selWeather").addEventListener("change", (e) => {
        gameState.weatherOverride = e.target.value;
        saveProgress();
        showToast(`Cuaca: ${WEATHER_LABELS[getActiveWeather()]}`);
        renderModStudio();
      });
      envBox.querySelector("#selTime").addEventListener("change", (e) => {
        gameState.timeOverride = e.target.value;
        saveProgress();
        showToast(`Waktu: ${TIME_LABELS[getActiveTimePhase()]}`);
        renderModStudio();
      });
      modBody.appendChild(envBox);

      const presetTitle = document.createElement("div");
      presetTitle.className = "section-title";
      presetTitle.textContent = "Preset Suasana";
      modBody.appendChild(presetTitle);

      const presetRow = document.createElement("div");
      presetRow.className = "preset-row";
      THEME_PRESETS.forEach((p) => {
        const b = document.createElement("button");
        b.className = "btn btn-sm";
        b.textContent = p.name;
        b.addEventListener("click", async () => {
          Object.assign(mod.theme, p);
          await ModLoader.saveCurrentMod();
          showToast(`Tema "${p.name}" diterapkan`);
          renderModStudio();
        });
        presetRow.appendChild(b);
      });
      modBody.appendChild(presetRow);

      const grid = document.createElement("div");
      grid.className = "form-grid";
      grid.innerHTML = `
        <div class="field"><label>Air Atas</label><input type="color" id="thTop" value="${t.waterTopColor || '#26b6c9'}" /></div>
        <div class="field"><label>Air Tengah</label><input type="color" id="thMid" value="${t.waterMidColor || '#147999'}" /></div>
        <div class="field"><label>Air Bawah</label><input type="color" id="thBot" value="${t.waterBottomColor || '#0b3d5c'}" /></div>
        <div class="field"><label>Pasir Atas</label><input type="color" id="thSandTop" value="${t.sandTopColor || '#f0d29c'}" /></div>
        <div class="field"><label>Pasir Bawah</label><input type="color" id="thSandBot" value="${t.sandBottomColor || '#c59859'}" /></div>
        <div class="field"><label>Jumlah Sinar Cahaya <span class="val">${t.rayCount ?? 6}</span></label><input type="range" id="thRays" min="0" max="14" value="${t.rayCount ?? 6}" /></div>
        <div class="field"><label>Jumlah Tanaman <span class="val">${t.plantCount ?? 14}</span></label><input type="range" id="thPlants" min="0" max="30" value="${t.plantCount ?? 14}" /></div>
        <div class="field"><label>Goyang Tanaman <span class="val">${(t.plantSwaySpeed ?? 1).toFixed(1)}x</span></label><input type="range" id="thSway" min="0.2" max="2.5" step="0.1" value="${t.plantSwaySpeed ?? 1}" /></div>
        <div class="field"><label>Laju Gelembung <span class="val">${(t.bubbleSpawnRate ?? 1).toFixed(1)}x</span></label><input type="range" id="thBubble" min="0" max="3" step="0.2" value="${t.bubbleSpawnRate ?? 1}" /></div>
        <div class="field"><label>Opasitas Background <span class="val">${Math.round((t.backgroundOpacity ?? 0.85) * 100)}%</span></label><input type="range" id="thBgAlpha" min="0.1" max="1" step="0.05" value="${t.backgroundOpacity ?? 0.85}" /></div>
      `;
      modBody.appendChild(grid);

      const bindColor = (id, key) => {
        grid.querySelector(id).addEventListener("input", (e) => {
          mod.theme[key] = e.target.value;
          ModLoader.saveCurrentMod();
        });
      };
      bindColor("#thTop", "waterTopColor");
      bindColor("#thMid", "waterMidColor");
      bindColor("#thBot", "waterBottomColor");
      bindColor("#thSandTop", "sandTopColor");
      bindColor("#thSandBot", "sandBottomColor");

      const bindRange = (id, key, fmt) => {
        const el = grid.querySelector(id);
        el.addEventListener("input", (e) => {
          mod.theme[key] = Number(e.target.value);
          el.previousElementSibling.querySelector(".val").textContent = fmt(Number(e.target.value));
          ModLoader.saveCurrentMod();
        });
      };
      bindRange("#thRays", "rayCount", (v) => String(v));
      bindRange("#thPlants", "plantCount", (v) => String(v));
      bindRange("#thSway", "plantSwaySpeed", (v) => `${v.toFixed(1)}x`);
      bindRange("#thBubble", "bubbleSpawnRate", (v) => `${v.toFixed(1)}x`);
      bindRange("#thBgAlpha", "backgroundOpacity", (v) => `${Math.round(v * 100)}%`);

      const bgBox = document.createElement("div");
      bgBox.className = "card card-col";
      bgBox.style.marginTop = "12px";
      bgBox.innerHTML = `
        <div class="card-title">Gambar Background Kustom</div>
        <div class="card-desc">Taruh di <code>mods/backgrounds/</code> atau upload langsung di sini.</div>
        <div class="btn-row">
          <label class="file-label">
            <span>🖼️ Upload Background</span>
            <input type="file" id="bgUpload" accept="image/*" />
          </label>
          ${t.backgroundImage ? `<button class="btn btn-sm btn-danger" id="bgClear">Hapus Background</button>` : ""}
        </div>
      `;
      bgBox.querySelector("#bgUpload").addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        mod.theme.backgroundImage = await ModLoader.readFileAsDataUrl(file);
        await ModLoader.saveCurrentMod();
        showToast("Background akuarium diperbarui!");
        renderModStudio();
      });
      bgBox.querySelector("#bgClear")?.addEventListener("click", async () => {
        mod.theme.backgroundImage = "";
        await ModLoader.saveCurrentMod();
        renderModStudio();
      });
      modBody.appendChild(bgBox);
    } else if (activeModTab === "interaction") {
      const it = mod.interaction;
      const box = document.createElement("div");
      box.className = "card-list";
      box.innerHTML = `
        <div class="form-grid">
          <div class="field field-full">
            <label>Mode Ambil Koin & Berlian</label>
            <select id="inCollect">
              <option value="hover_and_click" ${it.coinCollectMode === "hover_and_click" ? "selected" : ""}>Hover & Klik</option>
              <option value="click_only" ${it.coinCollectMode === "click_only" ? "selected" : ""}>Klik Saja</option>
              <option value="hover_only" ${it.coinCollectMode === "hover_only" ? "selected" : ""}>Hover Saja</option>
              <option value="auto" ${it.coinCollectMode === "auto" ? "selected" : ""}>Otomatis (Super Santai)</option>
            </select>
          </div>
          <div class="field"><label>Pelet per Klik <span class="val">${it.foodPerClick ?? 1}</span></label><input type="range" id="inFoodCount" min="1" max="6" value="${it.foodPerClick ?? 1}" /></div>
          <div class="field"><label>Kecepatan Ikan <span class="val">${(it.fishSpeedMultiplier ?? 1).toFixed(1)}x</span></label><input type="range" id="inFishSpd" min="0.4" max="2.5" step="0.1" value="${it.fishSpeedMultiplier ?? 1}" /></div>
          <div class="field"><label>Radius Kejar Makanan <span class="val">${it.fishSeekRadius ?? 340}</span></label><input type="range" id="inSeek" min="120" max="700" step="20" value="${it.fishSeekRadius ?? 340}" /></div>
          <div class="field"><label>Radius Hover Koin <span class="val">${it.coinHoverRadius ?? 42}</span></label><input type="range" id="inHover" min="18" max="100" step="2" value="${it.coinHoverRadius ?? 42}" /></div>
          <div class="field"><label>Peluang Berlian <span class="val">${Math.round((it.diamondChance ?? 0.18) * 100)}%</span></label><input type="range" id="inDiamond" min="0" max="0.8" step="0.02" value="${it.diamondChance ?? 0.18}" /></div>
          <div class="field"><label>Kecepatan Siput <span class="val">${it.snailSpeed ?? 28}</span></label><input type="range" id="inSnail" min="10" max="90" step="2" value="${it.snailSpeed ?? 28}" /></div>
        </div>
        <div class="toggle-row"><span>Efek Riak Air (Ripple) saat Klik</span><input type="checkbox" id="inRipple" ${it.rippleEnabled !== false ? "checked" : ""} /></div>
        <div class="toggle-row"><span>Bisa Klik/Elus Ikan (Partikel Hati)</span><input type="checkbox" id="inPet" ${it.clickToPetFish !== false ? "checked" : ""} /></div>
        <div class="toggle-row"><span>Tampilkan Partikel Hati</span><input type="checkbox" id="inHeart" ${it.heartParticleEnabled !== false ? "checked" : ""} /></div>
      `;
      modBody.appendChild(box);

      box.querySelector("#inCollect").addEventListener("change", (e) => {
        it.coinCollectMode = e.target.value;
        ModLoader.saveCurrentMod();
      });
      const bindR = (id, key, fmt) => {
        const el = box.querySelector(id);
        el.addEventListener("input", (e) => {
          it[key] = Number(e.target.value);
          el.previousElementSibling.querySelector(".val").textContent = fmt(Number(e.target.value));
          ModLoader.saveCurrentMod();
        });
      };
      bindR("#inFoodCount", "foodPerClick", (v) => String(v));
      bindR("#inFishSpd", "fishSpeedMultiplier", (v) => `${v.toFixed(1)}x`);
      bindR("#inSeek", "fishSeekRadius", (v) => String(v));
      bindR("#inHover", "coinHoverRadius", (v) => String(v));
      bindR("#inDiamond", "diamondChance", (v) => `${Math.round(v * 100)}%`);
      bindR("#inSnail", "snailSpeed", (v) => String(v));

      const bindC = (id, key) => {
        box.querySelector(id).addEventListener("change", (e) => {
          it[key] = e.target.checked;
          ModLoader.saveCurrentMod();
        });
      };
      bindC("#inRipple", "rippleEnabled");
      bindC("#inPet", "clickToPetFish");
      bindC("#inHeart", "heartParticleEnabled");

      // Pengaturan Sistem Ikan Lewat & Probabilitas Rarity
      const rCfg = getRarityConfig();
      if (!mod.raritySystem) mod.raritySystem = rCfg;
      const rTitle = document.createElement("div");
      rTitle.className = "section-title";
      rTitle.style.marginTop = "18px";
      rTitle.textContent = "Ikan Lewat & Probabilitas Rarity";
      modBody.appendChild(rTitle);

      const rBox = document.createElement("div");
      rBox.className = "card-list";
      rBox.innerHTML = `
        <div class="toggle-row"><span>Aktifkan Ikan Lewat Acak</span><input type="checkbox" id="rEnabled" ${rCfg.enabled !== false ? "checked" : ""} /></div>
        <div class="form-grid">
          <div class="field"><label>Interval Min (dtk) <span class="val">${rCfg.spawnIntervalMin ?? 5}</span></label><input type="range" id="rMin" min="2" max="30" value="${rCfg.spawnIntervalMin ?? 5}" /></div>
          <div class="field"><label>Interval Max (dtk) <span class="val">${rCfg.spawnIntervalMax ?? 12}</span></label><input type="range" id="rMax" min="4" max="60" value="${rCfg.spawnIntervalMax ?? 12}" /></div>
          <div class="field"><label>Bobot Common <span class="val">${rCfg.tiers?.common?.weight ?? 60} (${getTierProbability("common").toFixed(1)}%)</span></label><input type="range" id="wCommon" min="0" max="100" value="${rCfg.tiers?.common?.weight ?? 60}" /></div>
          <div class="field"><label>Bobot Rare <span class="val">${rCfg.tiers?.rare?.weight ?? 24} (${getTierProbability("rare").toFixed(1)}%)</span></label><input type="range" id="wRare" min="0" max="100" value="${rCfg.tiers?.rare?.weight ?? 24}" /></div>
          <div class="field"><label>Bobot Epic <span class="val">${rCfg.tiers?.epic?.weight ?? 10} (${getTierProbability("epic").toFixed(1)}%)</span></label><input type="range" id="wEpic" min="0" max="100" value="${rCfg.tiers?.epic?.weight ?? 10}" /></div>
          <div class="field"><label>Bobot Legend <span class="val">${rCfg.tiers?.legend?.weight ?? 5} (${getTierProbability("legend").toFixed(1)}%)</span></label><input type="range" id="wLegend" min="0" max="100" value="${rCfg.tiers?.legend?.weight ?? 5}" /></div>
          <div class="field field-full"><label>Bobot Gila Kamuuu 🌈 <span class="val">${rCfg.tiers?.gila?.weight ?? 0.8} (${getTierProbability("gila").toFixed(2)}%)</span></label><input type="range" id="wGila" min="0" max="20" step="0.1" value="${rCfg.tiers?.gila?.weight ?? 0.8}" /></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" id="btnSpawnRand">🎲 Spawn Acak</button>
          <button class="btn btn-sm" id="btnSpawnRare">Rare</button>
          <button class="btn btn-sm" id="btnSpawnEpic">Epic</button>
          <button class="btn btn-sm" id="btnSpawnLegend">Legend</button>
          <button class="btn btn-sm" id="btnSpawnGila">🌈 Gila Kamuuu!</button>
        </div>
      `;
      modBody.appendChild(rBox);

      rBox.querySelector("#rEnabled").addEventListener("change", (e) => {
        mod.raritySystem.enabled = e.target.checked;
        ModLoader.saveCurrentMod();
      });

      const refreshWeightLabels = () => {
        [["#wCommon", "common"], ["#wRare", "rare"], ["#wEpic", "epic"], ["#wLegend", "legend"], ["#wGila", "gila"]].forEach(([sel, key]) => {
          const el = rBox.querySelector(sel);
          const w = mod.raritySystem.tiers[key].weight;
          el.previousElementSibling.querySelector(".val").textContent = `${w} (${getTierProbability(key).toFixed(1)}%)`;
        });
      };

      rBox.querySelector("#rMin").addEventListener("input", (e) => {
        mod.raritySystem.spawnIntervalMin = Number(e.target.value);
        e.target.previousElementSibling.querySelector(".val").textContent = String(mod.raritySystem.spawnIntervalMin);
        ModLoader.saveCurrentMod();
      });
      rBox.querySelector("#rMax").addEventListener("input", (e) => {
        mod.raritySystem.spawnIntervalMax = Number(e.target.value);
        e.target.previousElementSibling.querySelector(".val").textContent = String(mod.raritySystem.spawnIntervalMax);
        ModLoader.saveCurrentMod();
      });

      [["#wCommon", "common"], ["#wRare", "rare"], ["#wEpic", "epic"], ["#wLegend", "legend"], ["#wGila", "gila"]].forEach(([sel, key]) => {
        rBox.querySelector(sel).addEventListener("input", (e) => {
          mod.raritySystem.tiers[key].weight = Number(e.target.value);
          refreshWeightLabels();
          ModLoader.saveCurrentMod();
        });
      });

      rBox.querySelector("#btnSpawnRand").addEventListener("click", () => { AudioSys.unlock(); spawnRandomVisitor(); });
      rBox.querySelector("#btnSpawnRare").addEventListener("click", () => { AudioSys.unlock(); spawnRandomVisitor("rare"); });
      rBox.querySelector("#btnSpawnEpic").addEventListener("click", () => { AudioSys.unlock(); spawnRandomVisitor("epic"); });
      rBox.querySelector("#btnSpawnLegend").addEventListener("click", () => { AudioSys.unlock(); spawnRandomVisitor("legend"); });
      rBox.querySelector("#btnSpawnGila").addEventListener("click", () => { AudioSys.unlock(); spawnRandomVisitor("gila"); });
    } else if (activeModTab === "sounds") {
      const s = mod.sounds;
      const top = document.createElement("div");
      top.className = "card-list";
      top.innerHTML = `
        <div class="toggle-row"><span>Aktifkan Suara</span><input type="checkbox" id="sndEnabled" ${s.enabled !== false ? "checked" : ""} /></div>
        <div class="toggle-row"><span>Aktifkan Musik Latar (Ambient)</span><input type="checkbox" id="sndAmbient" ${s.ambientEnabled ? "checked" : ""} /></div>
        <div class="field"><label>Volume <span class="val">${Math.round((s.volume ?? 0.55) * 100)}%</span></label><input type="range" id="sndVol" min="0" max="1" step="0.05" value="${s.volume ?? 0.55}" /></div>
      `;
      modBody.appendChild(top);

      top.querySelector("#sndEnabled").addEventListener("change", (e) => {
        s.enabled = e.target.checked;
        AudioSys.setEnabled(s.enabled);
        ModLoader.saveCurrentMod();
        updateHud();
      });
      top.querySelector("#sndAmbient").addEventListener("change", (e) => {
        s.ambientEnabled = e.target.checked;
        ModLoader.saveCurrentMod();
      });
      const volEl = top.querySelector("#sndVol");
      volEl.addEventListener("input", (e) => {
        s.volume = Number(e.target.value);
        volEl.previousElementSibling.querySelector(".val").textContent = `${Math.round(s.volume * 100)}%`;
        AudioSys.setVolume(s.volume);
        ModLoader.saveCurrentMod();
      });

      const listTitle = document.createElement("div");
      listTitle.className = "section-title";
      listTitle.textContent = "Efek Suara Kustom (MP3 / OGG / WAV)";
      modBody.appendChild(listTitle);

      const slots = [
        ["feed", "Jatuhkan Makanan"],
        ["eat", "Ikan Makan"],
        ["coin", "Ambil Koin"],
        ["diamond", "Ambil Berlian"],
        ["buy", "Beli Item"],
        ["grow", "Ikan Tumbuh Besar"],
        ["pet", "Elus Ikan"],
        ["epic_appear", "✨ Muncul Ikan Epic (Eargasm)"],
        ["legend_appear", "👑 Muncul Ikan Legendary (Eargasm)"],
        ["gila_appear", "🌈 Muncul Rate Gila Kamuuu (Eargasm)"],
        ["ambient", "Musik Latar Bawah Air"]
      ];
      const list = document.createElement("div");
      list.className = "card-list";
      slots.forEach(([key, label]) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <div class="card-info">
            <div class="card-title">${label} ${s[key] ? '<span class="badge">Kustom</span>' : ""}</div>
            <div class="card-desc">${s[key] ? "Memakai file suara mod" : "Memakai suara sintetis lembut bawaan"}</div>
          </div>
          <div class="btn-row" style="margin-top:0;">
            ${key !== "ambient" ? `<button class="btn btn-sm" data-test="${key}">▶ Tes</button>` : ""}
            <label class="file-label">
              <span>Upload</span>
              <input type="file" accept="audio/*" data-upload-snd="${key}" />
            </label>
            ${s[key] ? `<button class="btn btn-sm btn-danger" data-clear-snd="${key}">Reset</button>` : ""}
          </div>
        `;
        card.querySelector("[data-test]")?.addEventListener("click", () => {
          AudioSys.unlock();
          AudioSys.play(key);
        });
        card.querySelector("[data-upload-snd]").addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          s[key] = await ModLoader.readFileAsDataUrl(file);
          if (key === "ambient") s.ambientEnabled = true;
          await ModLoader.saveCurrentMod();
          showToast(`Suara "${label}" diperbarui!`);
          renderModStudio();
        });
        card.querySelector("[data-clear-snd]")?.addEventListener("click", async () => {
          s[key] = "";
          await ModLoader.saveCurrentMod();
          renderModStudio();
        });
        list.appendChild(card);
      });
      modBody.appendChild(list);
    } else if (activeModTab === "items") {
      const items = mod.items || {};
      const list = document.createElement("div");
      list.className = "card-list";
      const slots = [
        ["foodImage", "Pelet Makanan", "🌰"],
        ["coinImage", "Koin Emas", "🪙"],
        ["diamondImage", "Berlian Biru", "💎"],
        ["snailImage", "Siput Kolektor", "🐌"]
      ];
      slots.forEach(([key, label, icon]) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <div class="card-preview" style="font-size:1.5rem;">${items[key] ? `<img src="${items[key]}" alt="${label}" />` : icon}</div>
          <div class="card-info">
            <div class="card-title">${label} ${items[key] ? '<span class="badge">Kustom</span>' : ""}</div>
            <div class="card-desc">Ganti gambar ${label.toLowerCase()} sesuka hati.</div>
          </div>
          <div class="btn-row" style="margin-top:0;">
            <label class="file-label">
              <span>Upload</span>
              <input type="file" accept="image/*" data-item-up="${key}" />
            </label>
            ${items[key] ? `<button class="btn btn-sm btn-danger" data-item-clr="${key}">Reset</button>` : ""}
          </div>
        `;
        card.querySelector("[data-item-up]").addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          mod.items[key] = await ModLoader.readFileAsDataUrl(file);
          await ModLoader.saveCurrentMod();
          showToast(`Sprite ${label} diperbarui!`);
          renderModStudio();
        });
        card.querySelector("[data-item-clr]")?.addEventListener("click", async () => {
          mod.items[key] = "";
          await ModLoader.saveCurrentMod();
          renderModStudio();
        });
        list.appendChild(card);
      });
      modBody.appendChild(list);

      const decTitle = document.createElement("div");
      decTitle.className = "section-title";
      decTitle.textContent = "Tambah Dekorasi Kustom";
      modBody.appendChild(decTitle);

      const decAdd = document.createElement("div");
      decAdd.className = "card card-col";
      decAdd.innerHTML = `
        <div class="card-desc">Upload gambar dekorasi (PNG transparan) untuk ditaruh langsung di dasar akuarium.</div>
        <div class="btn-row">
          <label class="file-label">
            <span>🪸 Upload Dekorasi Baru</span>
            <input type="file" id="newDecorFile" accept="image/*" />
          </label>
        </div>
      `;
      decAdd.querySelector("#newDecorFile").addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const dataUrl = await ModLoader.readFileAsDataUrl(file);
        const name = ModLoader.prettifyName(file.name);
        mod.decorations.push({
          id: `dec_${Date.now().toString(36)}`,
          name,
          price: 0,
          type: "custom",
          x: 0.15 + Math.random() * 0.7,
          scale: 1.0,
          image: dataUrl,
          unlocked: true
        });
        await ModLoader.saveCurrentMod();
        showToast(`Dekorasi "${name}" dipasang di dasar tangki!`);
        renderModStudio();
      });
      modBody.appendChild(decAdd);
    } else if (activeModTab === "manage") {
      const box = document.createElement("div");
      box.className = "card-list";
      box.innerHTML = `
        <div class="code-note">
          Struktur folder modding di proyek ini:<br/>
          • <code>mods/fish/</code> — Gambar ikan kustom<br/>
          • <code>mods/backgrounds/</code> — Gambar background akuarium<br/>
          • <code>mods/decorations/</code> — Gambar dekorasi dasar tangki<br/>
          • <code>mods/items/</code> — Sprite koin, berlian, pelet, siput<br/>
          • <code>mods/sounds/</code> — Efek suara & musik latar<br/>
          • <code>mods/mod.config.js</code> — Konfigurasi utama (bisa diedit langsung)<br/>
        </div>

        <div class="card card-col">
          <div class="card-title">Mode Wallpaper & Mini-Game</div>
          <div class="toggle-row" style="margin-top:6px;">
            <span>🖼️ Mainkan di Wallpaper (Latar Transparan)</span>
            <input type="checkbox" id="toggleWallpaper" ${gameState.wallpaperMode ? "checked" : ""} />
          </div>
          <div class="card-desc" style="margin-top:4px;">Menyembunyikan latar desa/sungai sehingga hanya ikan, karakter desa, gelembung, & dekorasi yang tampil. (Untuk mengambang di atas aplikasi lain di Android, diperlukan fitur Native Overlay terpisah.)</div>
          <div class="toggle-row" style="margin-top:8px;">
            <span>Aktifkan Mini-Game Kejutan</span>
            <input type="checkbox" id="toggleMiniGames" ${gameState.miniGamesEnabled !== false ? "checked" : ""} />
          </div>
          <div class="card-desc" style="margin-top:6px;">
            Event aktif hari ini: <b>${getActiveWorldEvent()?.label || "Tidak ada event aktif (Normal)"}</b><br/>
            <span style="opacity:0.8;">Jadwal otomatis: Imlek (Jan–Feb), Ramadan/Lebaran (Mar–Apr), 17 Agustus (Agt), Halloween (Okt–Nov), Natal & Tahun Baru (Des–Jan).</span>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm btn-primary" id="btnTestMg">🎮 Coba Mini-Game Sekarang</button>
          </div>
        </div>

        <div class="card card-col">
          <div class="card-title">Import Sekaligus dari Folder <code>mods/</code></div>
          <div class="card-desc">Pilih folder <code>mods/</code> dari komputermu untuk langsung memuat semua gambar ikan, background, dekorasi, item, dan suara sekaligus!</div>
          <div class="btn-row">
            <label class="file-label">
              <span>📂 Pilih Folder mods/</span>
              <input type="file" id="importFolderInput" webkitdirectory directory multiple />
            </label>
          </div>
        </div>

        <div class="card card-col">
          <div class="card-title">Export / Import Konfigurasi</div>
          <div class="btn-row">
            <button class="btn btn-primary" id="btnExportMod">⬇ Export mod.config.json</button>
            <label class="file-label">
              <span>⬆ Import mod.config.json</span>
              <input type="file" id="importJsonInput" accept="application/json" />
            </label>
          </div>
        </div>

        <div class="card card-col">
          <div class="card-title">Reset</div>
          <div class="btn-row">
            <button class="btn btn-danger" id="btnResetMod">Reset Mod ke Default</button>
            <button class="btn btn-danger" id="btnResetSave">Reset Progres Game</button>
          </div>
        </div>
      `;
      modBody.appendChild(box);

      box.querySelector("#toggleWallpaper")?.addEventListener("change", (e) => {
        gameState.wallpaperMode = e.target.checked;
        document.body.style.background = gameState.wallpaperMode ? "transparent" : "#0b3d5c";
        saveProgress();
        showToast(e.target.checked ? "Mode Wallpaper (Latar Transparan) aktif!" : "Mode Sungai Normal aktif!");
      });

      box.querySelector("#toggleMiniGames")?.addEventListener("change", (e) => {
        gameState.miniGamesEnabled = e.target.checked;
        if (!e.target.checked) {
          hideMiniGamePrompt();
          stopMiniGame(true);
        }
        saveProgress();
        showToast(e.target.checked ? "Mini-Game kejutan diaktifkan!" : "Mini-Game kejutan dimatikan.");
      });

      box.querySelector("#btnTestMg")?.addEventListener("click", () => {
        AudioSys.unlock();
        modDrawer.classList.add("hidden");
        offerMiniGame();
      });

      box.querySelector("#importFolderInput").addEventListener("change", async (e) => {
        const summary = await ModLoader.importModFolder(e.target.files);
        showToast(`Import selesai: ${summary.fish} ikan, ${summary.backgrounds} bg, ${summary.decorations} dekor, ${summary.items} item, ${summary.sounds} suara.`);
        renderModStudio();
      });

      box.querySelector("#btnExportMod").addEventListener("click", () => {
        ModLoader.exportConfigJson();
      });

      box.querySelector("#importJsonInput").addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          await ModLoader.importConfigJson(file);
          showToast("Konfigurasi mod berhasil di-import!");
          renderModStudio();
        } catch (err) {
          showToast("File JSON tidak valid.");
        }
      });

      box.querySelector("#btnResetMod").addEventListener("click", async () => {
        if (!confirm("Reset semua mod upload ke konfigurasi default folder mods/?")) return;
        mod = await ModLoader.resetToDefault();
        showToast("Mod dikembalikan ke default.");
        updateHud();
        renderModStudio();
      });

      box.querySelector("#btnResetSave").addEventListener("click", () => {
        if (!confirm("Reset koin, berlian, ikan, dan upgrade ke awal?")) return;
        Storage.clearGameState();
        gameState = { coins: 150, diamonds: 0, snailsOwned: 0, extraFoodLevel: 0, unlockedDecors: [] };
        unlockedDecorSet.clear();
        fishes = [];
        coins = [];
        foods = [];
        snails = [];
        loadProgress();
        showToast("Progres permainan direset.");
        renderModStudio();
      });
    }
  }

  ModLoader.onChange((updated) => {
    mod = updated;
    updateHud();
  });

  window.addEventListener("resize", resize);
  window.addEventListener("beforeunload", saveProgress);

  // Aktifkan audio & musik santai Nusantara otomatis saat sentuhan/klik pertama di layar mana pun
  document.addEventListener("pointerdown", () => AudioSys.unlock(), { once: true });

  realWeatherCache = computeOfflineWeather();
  tryFetchRealWeather();
  resize();
  loadProgress();
  updateEventPill();
  requestAnimationFrame(step);
})();
