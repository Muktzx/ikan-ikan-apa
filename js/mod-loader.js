/**
 * Mod Loader Cozy Virtual Aquarium
 * Menggabungkan:
 * 1. Base default dari mods/mod.config.js (window.AQUARIUM_MOD)
 * 2. Opsional override dari mods/mod.config.json (jika dibuka lewat http/https server)
 * 3. Mod yang di-upload user (tersimpan otomatis di IndexedDB)
 */
window.AquariumModLoader = (function () {
  const imageCache = new Map(); // src -> HTMLImageElement | null (pending/failed)
  let currentMod = null;
  let onModChangeCallbacks = [];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function deepMerge(base, override) {
    if (!override || typeof override !== "object") return deepClone(base);
    const out = deepClone(base);
    Object.keys(override).forEach((key) => {
      const val = override[key];
      if (val === undefined) return;
      if (Array.isArray(val)) {
        out[key] = deepClone(val);
      } else if (val && typeof val === "object" && out[key] && typeof out[key] === "object" && !Array.isArray(out[key])) {
        out[key] = deepMerge(out[key], val);
      } else {
        out[key] = val;
      }
    });
    return out;
  }

  function mergeById(baseArr, overrideArr) {
    if (!Array.isArray(overrideArr) || overrideArr.length === 0) return deepClone(baseArr || []);
    const map = new Map();
    (baseArr || []).forEach((item) => map.set(item.id, deepClone(item)));
    overrideArr.forEach((item) => {
      if (!item || !item.id) return;
      if (map.has(item.id)) {
        map.set(item.id, deepMerge(map.get(item.id), item));
      } else {
        map.set(item.id, deepClone(item));
      }
    });
    return Array.from(map.values());
  }

  function getBaseMod() {
    return window.AQUARIUM_MOD ? deepClone(window.AQUARIUM_MOD) : {
      meta: { name: "Default", version: "1.0.0" },
      theme: {},
      interaction: {},
      items: {},
      sounds: {},
      fishSpecies: [],
      decorations: []
    };
  }

  async function tryFetchJsonMod() {
    if (!location.protocol.startsWith("http")) return null;
    try {
      const res = await fetch("mods/mod.config.json", { cache: "no-store" });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  async function init() {
    let mod = getBaseMod();

    // Gabungkan dari mods/mod.config.json bila ada di server lokal / Android Capacitor
    const jsonMod = await tryFetchJsonMod();
    if (jsonMod) {
      const baseBg = mod.theme?.backgroundImage;
      const baseChars = mod.characters;
      const fish = mergeById(mod.fishSpecies, jsonMod.fishSpecies);
      const decor = mergeById(mod.decorations, jsonMod.decorations);
      mod = deepMerge(mod, jsonMod);
      // Jangan pernah timpa backgroundImage/characters bawaan dengan kosong!
      if (!mod.theme?.backgroundImage && baseBg) {
        mod.theme.backgroundImage = baseBg;
      }
      if (!Array.isArray(mod.characters) || mod.characters.length === 0) {
        mod.characters = baseChars || [];
      }
      mod.fishSpecies = fish;
      mod.decorations = decor;
    }

    // Gabungkan dari IndexedDB (mod yang di-upload user lewat Mod Studio)
    const savedOverride = await window.AquariumStorage.loadModOverride();
    if (savedOverride) {
      const baseSpecies = getBaseMod().fishSpecies || [];
      mod = deepMerge(mod, savedOverride);
      // Untuk fishSpecies dari IndexedDB: tetap pakai daftar user,
      // namun otomatis isi path sprite default dari mods/fish/ bila belum di-override gambar kustom.
      if (Array.isArray(savedOverride.fishSpecies) && savedOverride.fishSpecies.length > 0) {
        const merged = deepClone(savedOverride.fishSpecies);
        const byId = new Map(merged.map((s) => [s.id, s]));
        baseSpecies.forEach((bs) => {
          if (byId.has(bs.id)) {
            const cur = byId.get(bs.id);
            if ((!cur.image || cur.image.startsWith("mods/fish/")) && bs.image) {
              cur.image = bs.image;
              cur.facing = bs.facing || cur.facing;
            }
          } else {
            merged.push(deepClone(bs));
          }
        });
        mod.fishSpecies = merged;
      }
      if (Array.isArray(savedOverride.decorations) && savedOverride.decorations.length > 0) {
        mod.decorations = deepClone(savedOverride.decorations);
      }
      // Otomatis migrasi ke latar bersih desa_darat.png jika cache lama masih pakai desa_sungai.png / kosong
      if (!mod.theme.backgroundImage || mod.theme.backgroundImage.includes("desa_sungai.png")) {
        mod.theme.backgroundImage = "mods/backgrounds/desa_darat.png";
        mod.theme.plantCount = 14;
      }
      if (!Array.isArray(mod.characters) || mod.characters.length === 0) {
        mod.characters = getBaseMod().characters || [];
      }
    }

    currentMod = mod;
    preloadAllImages();
    window.AquariumAudio.applyConfig(currentMod.sounds);
    return currentMod;
  }

  function getMod() {
    return currentMod;
  }

  async function saveCurrentMod() {
    if (!currentMod) return;
    await window.AquariumStorage.saveModOverride(currentMod);
    preloadAllImages();
    window.AquariumAudio.applyConfig(currentMod.sounds);
    notifyChange();
  }

  async function resetToDefault() {
    await window.AquariumStorage.clearModOverride();
    imageCache.clear();
    currentMod = getBaseMod();
    const jsonMod = await tryFetchJsonMod();
    if (jsonMod) {
      const fish = mergeById(currentMod.fishSpecies, jsonMod.fishSpecies);
      const decor = mergeById(currentMod.decorations, jsonMod.decorations);
      currentMod = deepMerge(currentMod, jsonMod);
      currentMod.fishSpecies = fish;
      currentMod.decorations = decor;
    }
    preloadAllImages();
    window.AquariumAudio.applyConfig(currentMod.sounds);
    notifyChange();
    return currentMod;
  }

  function onChange(cb) {
    onModChangeCallbacks.push(cb);
  }

  function notifyChange() {
    onModChangeCallbacks.forEach((cb) => cb(currentMod));
  }

  function loadImage(src) {
    if (!src) return null;
    if (imageCache.has(src)) {
      const cached = imageCache.get(src);
      return cached && cached.complete && cached.naturalWidth > 0 ? cached : null;
    }
    const img = new Image();
    img.src = src;
    imageCache.set(src, img);
    img.onerror = () => {
      imageCache.set(src, null);
    };
    return null;
  }

  function preloadAllImages() {
    if (!currentMod) return;
    if (currentMod.theme?.backgroundImage) loadImage(currentMod.theme.backgroundImage);
    Object.values(currentMod.items || {}).forEach((src) => {
      if (src) loadImage(src);
    });
    (currentMod.fishSpecies || []).forEach((s) => {
      if (s.image) loadImage(s.image);
    });
    (currentMod.decorations || []).forEach((d) => {
      if (d.image) loadImage(d.image);
    });
    (currentMod.characters || []).forEach((c) => {
      if (c.image) loadImage(c.image);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  function getSpeciesById(id) {
    if (!currentMod) return null;
    return (currentMod.fishSpecies || []).find((s) => s.id === id) || currentMod.fishSpecies[0] || null;
  }

  function prettifyName(filename) {
    return filename
      .replace(/\.[^.]+$/, "")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase()) || "Ikan Kustom";
  }

  /**
   * Import satu folder mods/ sekaligus lewat input[webkitdirectory]
   */
  async function importModFolder(fileList) {
    const files = Array.from(fileList || []);
    const summary = { fish: 0, backgrounds: 0, decorations: 0, items: 0, sounds: 0 };

    for (const file of files) {
      const relPath = (file.webkitRelativePath || file.name).replace(/\\/g, "/").toLowerCase();
      const name = file.name;
      if (name.endsWith(".txt") || name.endsWith(".md")) continue;

      if (relPath.includes("/fish/") && file.type.startsWith("image/")) {
        const dataUrl = await readFileAsDataUrl(file);
        const slug = name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "_");
        const existing = currentMod.fishSpecies.find((s) => s.id === `mod_${slug}` || s.id === slug);
        if (existing) {
          existing.image = dataUrl;
        } else {
          currentMod.fishSpecies.push({
            id: `mod_${slug}`,
            name: prettifyName(name),
            price: 100,
            description: "Ikan hasil import dari folder mods/fish/.",
            image: dataUrl,
            facing: "right",
            style: "guppy",
            speed: 58,
            baseSize: 44,
            coinValue: 25,
            diamondChance: 0.2,
            dropInterval: 12,
            foodNeededMedium: 2,
            foodNeededLarge: 5,
            fallbackColors: {
              body: "#6bd4ff",
              fin: "#ff88b8",
              belly: "#e8fbff",
              stripe: "#ffe66d",
              eye: "#16242d"
            }
          });
        }
        summary.fish++;
      } else if (relPath.includes("/backgrounds/") && file.type.startsWith("image/")) {
        currentMod.theme.backgroundImage = await readFileAsDataUrl(file);
        summary.backgrounds++;
      } else if (relPath.includes("/decorations/") && file.type.startsWith("image/")) {
        const dataUrl = await readFileAsDataUrl(file);
        const slug = name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "_");
        const existing = currentMod.decorations.find((d) => d.id === `mod_dec_${slug}`);
        if (existing) {
          existing.image = dataUrl;
        } else {
          currentMod.decorations.push({
            id: `mod_dec_${slug}`,
            name: prettifyName(name),
            price: 0,
            type: "custom",
            x: 0.2 + Math.random() * 0.6,
            scale: 1.0,
            image: dataUrl,
            unlocked: true
          });
        }
        summary.decorations++;
      } else if (relPath.includes("/items/") && file.type.startsWith("image/")) {
        const dataUrl = await readFileAsDataUrl(file);
        const lower = name.toLowerCase();
        if (lower.includes("coin") || lower.includes("koin")) currentMod.items.coinImage = dataUrl;
        else if (lower.includes("diamond") || lower.includes("berlian")) currentMod.items.diamondImage = dataUrl;
        else if (lower.includes("food") || lower.includes("makan") || lower.includes("pelet")) currentMod.items.foodImage = dataUrl;
        else if (lower.includes("snail") || lower.includes("siput")) currentMod.items.snailImage = dataUrl;
        summary.items++;
      } else if (relPath.includes("/sounds/") && (file.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a)$/i.test(name))) {
        const dataUrl = await readFileAsDataUrl(file);
        const lower = name.toLowerCase();
        if (lower.includes("feed") || lower.includes("makan")) currentMod.sounds.feed = dataUrl;
        else if (lower.includes("eat") || lower.includes("kunyah")) currentMod.sounds.eat = dataUrl;
        else if (lower.includes("diamond") || lower.includes("berlian")) currentMod.sounds.diamond = dataUrl;
        else if (lower.includes("coin") || lower.includes("koin")) currentMod.sounds.coin = dataUrl;
        else if (lower.includes("buy") || lower.includes("beli")) currentMod.sounds.buy = dataUrl;
        else if (lower.includes("grow") || lower.includes("tumbuh")) currentMod.sounds.grow = dataUrl;
        else if (lower.includes("pet") || lower.includes("elus")) currentMod.sounds.pet = dataUrl;
        else if (lower.includes("splash") || lower.includes("air")) currentMod.sounds.splash = dataUrl;
        else if (lower.includes("ambient") || lower.includes("musik") || lower.includes("bgm") || lower.includes("underwater")) {
          currentMod.sounds.ambient = dataUrl;
          currentMod.sounds.ambientEnabled = true;
        }
        summary.sounds++;
      }
    }

    await saveCurrentMod();
    return summary;
  }

  function exportConfigJson() {
    const blob = new Blob([JSON.stringify(currentMod, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mod.config.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importConfigJson(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    currentMod = deepMerge(getBaseMod(), parsed);
    if (Array.isArray(parsed.fishSpecies) && parsed.fishSpecies.length > 0) {
      currentMod.fishSpecies = deepClone(parsed.fishSpecies);
    }
    if (Array.isArray(parsed.decorations) && parsed.decorations.length > 0) {
      currentMod.decorations = deepClone(parsed.decorations);
    }
    await saveCurrentMod();
  }

  return {
    init,
    getMod,
    saveCurrentMod,
    resetToDefault,
    onChange,
    loadImage,
    readFileAsDataUrl,
    getSpeciesById,
    importModFolder,
    exportConfigJson,
    importConfigJson,
    prettifyName
  };
})();
