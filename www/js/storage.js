/**
 * Penyimpanan otomatis:
 * - localStorage: progres game (koin, berlian, ikan, dekorasi, upgrade)
 * - IndexedDB: konfigurasi mod & aset gambar/suara kustom yang di-upload
 */
window.AquariumStorage = (function () {
  const SAVE_KEY = "cozy_aquarium_save_v1";
  const DB_NAME = "CozyAquariumModsDB";
  const DB_VERSION = 1;
  const STORE_MOD = "mod_data";

  function saveGameState(state) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.warn("Gagal menyimpan progres ke localStorage:", err);
      return false;
    }
  }

  function loadGameState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.warn("Gagal membaca progres dari localStorage:", err);
      return null;
    }
  }

  function clearGameState() {
    localStorage.removeItem(SAVE_KEY);
  }

  function openModDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB tidak didukung di browser ini."));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_MOD)) {
          db.createObjectStore(STORE_MOD);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveModOverride(data) {
    try {
      const db = await openModDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MOD, "readwrite");
        tx.objectStore(STORE_MOD).put(data, "active_mod");
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn("Gagal menyimpan mod ke IndexedDB, fallback ke localStorage:", err);
      try {
        localStorage.setItem("cozy_aquarium_mod_fallback", JSON.stringify(data));
        return true;
      } catch (e) {
        return false;
      }
    }
  }

  async function loadModOverride() {
    try {
      const db = await openModDB();
      const result = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MOD, "readonly");
        const req = tx.objectStore(STORE_MOD).get("active_mod");
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (result) return result;
    } catch (err) {
      console.warn("Gagal membaca mod dari IndexedDB:", err);
    }

    try {
      const fallback = localStorage.getItem("cozy_aquarium_mod_fallback");
      return fallback ? JSON.parse(fallback) : null;
    } catch (e) {
      return null;
    }
  }

  async function clearModOverride() {
    localStorage.removeItem("cozy_aquarium_mod_fallback");
    try {
      const db = await openModDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MOD, "readwrite");
        tx.objectStore(STORE_MOD).delete("active_mod");
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn("Gagal menghapus mod dari IndexedDB:", err);
      return false;
    }
  }

  return {
    saveGameState,
    loadGameState,
    clearGameState,
    saveModOverride,
    loadModOverride,
    clearModOverride
  };
})();
