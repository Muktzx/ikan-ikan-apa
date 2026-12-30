/**
 * Mesin Audio Cozy Virtual Aquarium
 * Mendukung efek suara sintetis lembut bawaan Web Audio API
 * sekaligus suara kustom dari mods/sounds/ atau upload di Mod Studio.
 */
window.AquariumAudio = (function () {
  let ctx = null;
  let enabled = true;
  let volume = 0.55;
  let soundMap = {}; // key -> url / dataURL
  let audioCache = {}; // url -> HTMLAudioElement (cloneable template)
  let ambientEl = null;
  let ambientEnabled = false;
  let ambientSrc = "";

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function applyConfig(soundsCfg) {
    if (!soundsCfg) return;
    enabled = soundsCfg.enabled !== false;
    volume = typeof soundsCfg.volume === "number" ? Math.max(0, Math.min(1, soundsCfg.volume)) : 0.55;
    ambientEnabled = !!soundsCfg.ambientEnabled;
    soundMap = {
      feed: soundsCfg.feed || "",
      eat: soundsCfg.eat || "",
      coin: soundsCfg.coin || "",
      diamond: soundsCfg.diamond || "",
      buy: soundsCfg.buy || "",
      grow: soundsCfg.grow || "",
      splash: soundsCfg.splash || "",
      pet: soundsCfg.pet || "",
      ambient: soundsCfg.ambient || ""
    };

    // Preload custom URLs
    Object.entries(soundMap).forEach(([key, src]) => {
      if (src && key !== "ambient") {
        if (!audioCache[src]) {
          const el = new Audio(src);
          el.preload = "auto";
          audioCache[src] = el;
        }
      }
    });

    syncAmbient();
  }

  function syncAmbient() {
    const targetSrc = soundMap.ambient || "";
    if (!enabled || !ambientEnabled || !targetSrc) {
      if (ambientEl) {
        ambientEl.pause();
      }
      return;
    }

    if (!ambientEl || ambientSrc !== targetSrc) {
      if (ambientEl) ambientEl.pause();
      ambientEl = new Audio(targetSrc);
      ambientEl.loop = true;
      ambientSrc = targetSrc;
    }
    ambientEl.volume = Math.max(0, Math.min(1, volume * 0.45));
    ambientEl.play().catch(() => {});
  }

  function setEnabled(val) {
    enabled = !!val;
    syncAmbient();
  }

  function setVolume(val) {
    volume = Math.max(0, Math.min(1, val));
    if (ambientEl) ambientEl.volume = volume * 0.45;
  }

  function playCustom(src) {
    if (!src) return false;
    try {
      const el = new Audio(src);
      el.volume = volume;
      el.play().catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  }

  function playTone({ type = "sine", freq = 440, freqEnd = null, duration = 0.14, gainPeak = 0.18, delay = 0 }) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak * volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function play(name) {
    if (!enabled || volume <= 0.001) return;

    const customSrc = soundMap[name];
    if (customSrc && playCustom(customSrc)) {
      return;
    }

    switch (name) {
      case "feed":
        playTone({ type: "sine", freq: 310, freqEnd: 520, duration: 0.09, gainPeak: 0.16 });
        break;
      case "eat":
        playTone({ type: "triangle", freq: 240, freqEnd: 390, duration: 0.08, gainPeak: 0.14 });
        playTone({ type: "sine", freq: 520, freqEnd: 610, duration: 0.06, gainPeak: 0.08, delay: 0.03 });
        break;
      case "coin":
        playTone({ type: "sine", freq: 880, duration: 0.11, gainPeak: 0.16 });
        playTone({ type: "sine", freq: 1175, duration: 0.18, gainPeak: 0.14, delay: 0.055 });
        break;
      case "diamond":
        playTone({ type: "sine", freq: 1046, duration: 0.12, gainPeak: 0.14 });
        playTone({ type: "sine", freq: 1318, duration: 0.14, gainPeak: 0.13, delay: 0.06 });
        playTone({ type: "sine", freq: 1568, duration: 0.25, gainPeak: 0.14, delay: 0.12 });
        break;
      case "buy":
        playTone({ type: "triangle", freq: 523, duration: 0.1, gainPeak: 0.14 });
        playTone({ type: "triangle", freq: 659, duration: 0.1, gainPeak: 0.14, delay: 0.07 });
        playTone({ type: "triangle", freq: 784, duration: 0.2, gainPeak: 0.16, delay: 0.14 });
        break;
      case "grow":
        playTone({ type: "sine", freq: 440, freqEnd: 660, duration: 0.18, gainPeak: 0.13 });
        playTone({ type: "sine", freq: 660, freqEnd: 990, duration: 0.24, gainPeak: 0.13, delay: 0.1 });
        break;
      case "pet":
        playTone({ type: "sine", freq: 600, freqEnd: 820, duration: 0.12, gainPeak: 0.11 });
        break;
      case "bell":
        playTone({ type: "sine", freq: 987, duration: 0.35, gainPeak: 0.14 });
        playTone({ type: "sine", freq: 1480, duration: 0.55, gainPeak: 0.11, delay: 0.08 });
        break;
      case "pop":
        playTone({ type: "sine", freq: 240, freqEnd: 760, duration: 0.08, gainPeak: 0.18 });
        break;
      case "bonk":
        playTone({ type: "triangle", freq: 190, freqEnd: 85, duration: 0.14, gainPeak: 0.22 });
        break;
      case "snap":
        playTone({ type: "sawtooth", freq: 320, freqEnd: 60, duration: 0.07, gainPeak: 0.16 });
        break;
      case "boing":
        playTone({ type: "sine", freq: 180, freqEnd: 480, duration: 0.16, gainPeak: 0.16 });
        playTone({ type: "sine", freq: 480, freqEnd: 220, duration: 0.16, gainPeak: 0.12, delay: 0.1 });
        break;
      case "epic_appear":
        // Shimmering Fmaj7 arpeggio yang lembut & memuaskan (eargasm Epic!)
        [349.23, 440.0, 523.25, 659.25, 698.46, 880.0].forEach((f, idx) => {
          playTone({ type: "sine", freq: f, duration: 0.42, gainPeak: 0.12, delay: idx * 0.065 });
          playTone({ type: "triangle", freq: f * 2, duration: 0.25, gainPeak: 0.04, delay: idx * 0.065 + 0.02 });
        });
        break;
      case "legend_appear":
        // Harp kristal emas berlapis (eargasm Legendary!)
        [261.63, 392.0, 493.88, 523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, idx) => {
          playTone({ type: "sine", freq: f, duration: 0.55, gainPeak: 0.11, delay: idx * 0.06 });
          playTone({ type: "triangle", freq: f * 1.5, duration: 0.3, gainPeak: 0.045, delay: idx * 0.06 + 0.03 });
        });
        break;
      case "gila_appear":
        // Kosmik 5-star gacha fanfare lembut & megah (eargasm Gila Kamuuu!)
        playTone({ type: "sine", freq: 130.81, duration: 0.9, gainPeak: 0.14 });
        [261.63, 329.63, 392.0, 493.88, 587.33, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98].forEach((f, idx) => {
          playTone({ type: "sine", freq: f, duration: 0.65, gainPeak: 0.1, delay: 0.04 + idx * 0.05 });
          playTone({ type: "triangle", freq: f * 2, duration: 0.35, gainPeak: 0.038, delay: 0.06 + idx * 0.05 });
        });
        break;
      case "splash":
      default:
        playTone({ type: "sine", freq: 260, freqEnd: 460, duration: 0.1, gainPeak: 0.1 });
        break;
    }
  }

  function unlock() {
    ensureContext();
    syncAmbient();
  }

  return {
    applyConfig,
    play,
    setEnabled,
    setVolume,
    unlock,
    isEnabled: () => enabled,
    getVolume: () => volume
  };
})();
