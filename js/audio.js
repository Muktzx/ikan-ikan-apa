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
  let ambientEnabled = true;
  let ambientSrc = "";
  let musicTimer = null;
  let musicStep = 0;
  let riverNode = null;
  let riverGain = null;
  let rainNode = null;
  let rainGain = null;
  let natureTimer = null;
  let currentWeather = "cerah";
  let currentTimePhase = "siang";

  // Tangga nada pentatonik Nusantara (Slendro / Pelog hangat & menenangkan)
  const GAMELAN_MELODY = [
    293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63,
    293.66, 261.63, 329.63, 392.00, 523.25, 587.33, 523.25, 440.00
  ];
  const GAMELAN_BASS = [146.83, 196.00, 130.81, 164.81];

  function startProceduralRiver() {
    const ac = ensureContext();
    if (!ac || riverNode) return;
    try {
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        // Brown/soft water noise
        data[i] = (last + 0.03 * white) / 1.03;
        last = data[i];
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 520;
      filter.Q.value = 0.7;

      riverGain = ac.createGain();
      riverGain.gain.value = enabled && ambientEnabled ? volume * 0.09 : 0;

      src.connect(filter);
      filter.connect(riverGain);
      riverGain.connect(ac.destination);
      src.start();
      riverNode = src;
    } catch (e) {}
  }

  function startProceduralGamelan() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      if (!enabled || !ambientEnabled || soundMap.ambient) return;
      const ac = ensureContext();
      if (!ac || ac.state !== "running") return;

      const note = GAMELAN_MELODY[musicStep % GAMELAN_MELODY.length];
      // Nada Saron/Gender lembut (fundamental + shimmer harmonik tipis)
      playTone({ type: "sine", freq: note, duration: 1.35, gainPeak: 0.065 });
      playTone({ type: "triangle", freq: note * 2, duration: 0.55, gainPeak: 0.022, delay: 0.015 });

      // Gong/Kenong bass hangat tiap 4 ketukan
      if (musicStep % 4 === 0) {
        const bass = GAMELAN_BASS[Math.floor(musicStep / 4) % GAMELAN_BASS.length];
        playTone({ type: "sine", freq: bass, duration: 2.2, gainPeak: 0.08 });
      }
      musicStep++;
    }, 950);
  }

  function startProceduralRain() {
    const ac = ensureContext();
    if (!ac || rainNode) return;
    try {
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1400;

      rainGain = ac.createGain();
      rainGain.gain.value = 0;

      src.connect(filter);
      filter.connect(rainGain);
      rainGain.connect(ac.destination);
      src.start();
      rainNode = src;
    } catch (e) {}
  }

  function startNatureAmbient() {
    if (natureTimer) return;
    natureTimer = setInterval(() => {
      if (!enabled || !ambientEnabled) return;
      const ac = ensureContext();
      if (!ac || ac.state !== "running") return;

      const isRain = ["hujan", "hujan_deras", "hujan_badai", "hujan_petir"].includes(currentWeather);
      const isNight = currentTimePhase === "malam" || currentTimePhase === "tengah_malam";

      // Kicau burung lembut saat pagi/siang/sore tidak hujan
      if (!isRain && !isNight && Math.random() < 0.45) {
        const f = 1450 + Math.random() * 650;
        playTone({ type: "sine", freq: f, freqEnd: f * 1.28, duration: 0.11, gainPeak: 0.032 });
        playTone({ type: "sine", freq: f * 1.18, freqEnd: f * 0.92, duration: 0.14, gainPeak: 0.025, delay: 0.14 });
      }
      // Jangkrik malam halus
      if (isNight && !isRain && Math.random() < 0.65) {
        playTone({ type: "sine", freq: 3850, duration: 0.06, gainPeak: 0.015 });
        playTone({ type: "sine", freq: 3850, duration: 0.06, gainPeak: 0.015, delay: 0.09 });
      }
      // Guntur jauh yang lembut saat hujan_petir
      if (currentWeather === "hujan_petir" && Math.random() < 0.28) {
        playTone({ type: "triangle", freq: 68, freqEnd: 42, duration: 1.4, gainPeak: 0.11 });
      }
    }, 3200);
  }

  function setEnvironment(weather, timePhase) {
    currentWeather = weather || "cerah";
    currentTimePhase = timePhase || "siang";
    if (!ctx) return;
    if (rainGain) {
      let target = 0;
      if (enabled && ambientEnabled) {
        if (currentWeather === "hujan") target = volume * 0.07;
        else if (currentWeather === "hujan_deras") target = volume * 0.12;
        else if (currentWeather === "hujan_badai" || currentWeather === "hujan_petir") target = volume * 0.16;
        else if (currentWeather === "berangin") target = volume * 0.045;
      }
      try {
        rainGain.gain.setTargetAtTime(target, ctx.currentTime, 0.35);
      } catch (e) {}
    }
  }

  function stopProceduralMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (natureTimer) {
      clearInterval(natureTimer);
      natureTimer = null;
    }
    if (riverGain && ctx) {
      try {
        riverGain.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      } catch (e) {}
    }
    if (rainGain && ctx) {
      try {
        rainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      } catch (e) {}
    }
  }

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
    if (!enabled || !ambientEnabled) {
      if (ambientEl) ambientEl.pause();
      stopProceduralMusic();
      return;
    }

    if (!targetSrc) {
      // Gunakan musik santai pentatonik Nusantara + gemericik sungai + suara alam!
      if (ambientEl) ambientEl.pause();
      startProceduralRiver();
      startProceduralRain();
      if (riverGain && ctx) {
        try {
          riverGain.gain.setTargetAtTime(volume * 0.09, ctx.currentTime, 0.2);
        } catch (e) {}
      }
      setEnvironment(currentWeather, currentTimePhase);
      startNatureAmbient();
      startProceduralGamelan();
      return;
    }

    // Jika user upload musik MP3/OGG kustom, matikan musik prosedural & putar file user
    stopProceduralMusic();
    if (!ambientEl || ambientSrc !== targetSrc) {
      if (ambientEl) ambientEl.pause();
      ambientEl = new Audio(targetSrc);
      ambientEl.loop = true;
      ambientSrc = targetSrc;
    }
    ambientEl.volume = Math.max(0, Math.min(1, volume * 0.5));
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
    setEnvironment,
    unlock,
    isEnabled: () => enabled,
    getVolume: () => volume
  };
})();
