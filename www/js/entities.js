/**
 * Entitas simulasi Cozy Virtual Aquarium:
 * Fish (AI wander / seek food, growth stages, coin/diamond drops),
 * Food, Coin, Snail (auto-collector), Bubble, Particle, Ripple, FloatingText
 */
window.AquariumEntities = (function () {
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class Fish {
    constructor(opts, species) {
      this.id = opts.id || `f_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      this.speciesId = opts.speciesId;
      this.x = opts.x ?? 200;
      this.y = opts.y ?? 200;
      this.vx = rand(-30, 30);
      this.vy = rand(-10, 10);
      this.facingRight = this.vx >= 0;
      this.foodsEaten = opts.foodsEaten ?? 0;
      this.stage = opts.stage ?? this.computeStage(species);
      this.targetX = this.x;
      this.targetY = this.y;
      this.wanderTimer = rand(1.5, 4.5);
      this.dropTimer = opts.dropTimer ?? rand(6, (species?.dropInterval || 12));
      this.swimPhase = rand(0, Math.PI * 2);
      this.tilt = 0;
      this.happyTimer = 0;
      this.growPulse = 0;
      this.blinkTimer = rand(2, 6);
      this.isBlinking = false;
      // Mode ikan lewat (ambient visitor)
      this.isVisitor = !!opts.isVisitor;
      this.passDir = opts.passDir ?? (this.facingRight ? 1 : -1);
      this.rarity = opts.rarity || species?.rarity || "common";
      this.mutation = opts.mutation || null; // null | "gold" | "shiny"
      this.visitorBonusClaimed = false;
      this.leftTank = false;
      this.trailTimer = 0;
    }

    computeStage(species) {
      const med = species?.foodNeededMedium ?? 2;
      const large = species?.foodNeededLarge ?? 5;
      if (this.foodsEaten >= large) return 2; // besar
      if (this.foodsEaten >= med) return 1;   // sedang
      return 0;                               // kecil
    }

    getStageScale() {
      if (this.stage === 2) return 1.38;
      if (this.stage === 1) return 1.1;
      return 0.78;
    }

    getRenderSize(species) {
      const base = species?.baseSize ?? 36;
      const pulse = 1 + Math.sin(this.growPulse * Math.PI) * 0.25 * (this.growPulse > 0 ? 1 : 0);
      return base * this.getStageScale() * pulse;
    }

    serialize() {
      return {
        id: this.id,
        speciesId: this.speciesId,
        x: Math.round(this.x),
        y: Math.round(this.y),
        foodsEaten: this.foodsEaten,
        stage: this.stage,
        dropTimer: Number(this.dropTimer.toFixed(1)),
        mutation: this.mutation || null
      };
    }

    pickWanderTarget(width, sandY, surfaceY = 82) {
      const padX = Math.min(90, width * 0.1);
      const topY = surfaceY + 34;
      const bottomY = Math.max(topY + 60, sandY - 58);
      this.targetX = rand(padX, Math.max(padX + 20, width - padX));
      this.targetY = rand(topY, bottomY);
      this.wanderTimer = rand(2.5, 6.0);
    }

    update(dt, ctx) {
      const { width, sandY, surfaceY = 82, foods, mod, species, onEat, onDropCoin, onGrow } = ctx;
      const inter = mod.interaction || {};
      const speedMult = inter.fishSpeedMultiplier ?? 1.0;
      const seekRadius = inter.fishSeekRadius ?? 340;
      const baseSpeed = (species?.speed ?? 55) * speedMult;

      this.swimPhase += dt * (4.8 + Math.hypot(this.vx, this.vy) * 0.055);
      if (this.happyTimer > 0) this.happyTimer = Math.max(0, this.happyTimer - dt);
      if (this.growPulse > 0) this.growPulse = Math.max(0, this.growPulse - dt * 1.8);

      // Kedip halus
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        if (!this.isBlinking) {
          this.isBlinking = true;
          this.blinkTimer = 0.12;
        } else {
          this.isBlinking = false;
          this.blinkTimer = rand(2.8, 6.5);
        }
      }

      // Cari makanan terdekat (Seek Food)
      let nearestFood = null;
      let nearestDist = seekRadius;
      for (let i = 0; i < foods.length; i++) {
        const f = foods[i];
        if (f.eaten) continue;
        const d = Math.hypot(f.x - this.x, f.y - this.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearestFood = f;
        }
      }

      let desiredSpeed = baseSpeed;
      if (nearestFood) {
        this.targetX = nearestFood.x;
        this.targetY = nearestFood.y;
        desiredSpeed = baseSpeed * 1.65;
        if (nearestDist < this.getRenderSize(species) * 0.62) {
          nearestFood.eaten = true;
          this.foodsEaten += 1 + (ctx.foodGrowthBonus || 0);
          this.happyTimer = 1.2;
          const newStage = this.computeStage(species);
          if (newStage > this.stage) {
            this.stage = newStage;
            this.growPulse = 1.0;
            if (onGrow) onGrow(this, species);
          }
          if (onEat) onEat(this, nearestFood);
        }
      } else if (this.isVisitor) {
        // Ikan lewat: berenang melintasi tangki dengan gelombang lembut
        this.targetX = this.x + this.passDir * 220;
        this.targetY = clamp(this.y + Math.sin(this.swimPhase * 0.25) * 40, surfaceY + 34, Math.max(surfaceY + 80, sandY - 58));
      } else {
        this.wanderTimer -= dt;
        const distTarget = Math.hypot(this.targetX - this.x, this.targetY - this.y);
        if (this.wanderTimer <= 0 || distTarget < 28) {
          this.pickWanderTarget(width, sandY, surfaceY);
        }
      }

      // Steering halus
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy) || 1;
      const targetVx = (dx / dist) * desiredSpeed;
      const targetVy = (dy / dist) * desiredSpeed;
      const steer = nearestFood ? 5.2 : 2.2;
      this.vx += (targetVx - this.vx) * Math.min(1, dt * steer);
      this.vy += (targetVy - this.vy) * Math.min(1, dt * steer);

      // Gerakan melayang lembut
      this.vy += Math.sin(this.swimPhase * 0.5) * 6 * dt;

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Jaga tetap di dalam batas tangki (kecuali ikan lewat yang memang boleh keluar layar)
      const marginX = 36;
      const minY = surfaceY + 28;
      const maxY = Math.max(minY + 40, sandY - 34);
      if (!this.isVisitor) {
        if (this.x < marginX) { this.x = marginX; this.vx = Math.abs(this.vx); }
        if (this.x > width - marginX) { this.x = width - marginX; this.vx = -Math.abs(this.vx); }
      } else {
        if ((this.passDir > 0 && this.x > width + 140) || (this.passDir < 0 && this.x < -140)) {
          this.leftTank = true;
        }
      }
      if (this.y < minY) { this.y = minY; this.vy = Math.abs(this.vy) * 0.6; }
      if (this.y > maxY) { this.y = maxY; this.vy = -Math.abs(this.vy) * 0.6; }

      // Arah hadap kiri-kanan (dengan deadzone agar tidak jitter)
      if (this.vx > 8) this.facingRight = true;
      else if (this.vx < -8) this.facingRight = false;

      // Kemiringan tubuh halus sesuai arah renang vertikal
      const targetTilt = clamp(this.vy / 150, -0.32, 0.32);
      this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 6);

      // Penjatuhan koin/berlian (hanya ikan peliharaan dewasa / stage >= 1)
      if (!this.isVisitor && this.stage >= 1) {
        const sunBonus = 1 + (ctx.goldenSunLevel || 0) * 0.1;
        const rbSpeedMult = ctx.rebirthDropSpeedMult || 1;
        const rbCoinMult = ctx.rebirthCoinMult || 1;
        const rainBoost = ctx.rainBoost || 1;
        const mutMult = this.mutation === "shiny" ? 3 : (this.mutation === "gold" ? 2 : 1);
        this.dropTimer -= dt * (this.stage === 2 ? 0.30 : 0.16) * sunBonus * rbSpeedMult * rainBoost;
        if (this.dropTimer <= 0) {
          const minInt = inter.dropIntervalMin ?? 28;
          const maxInt = Math.max(minInt + 2, inter.dropIntervalMax ?? 48);
          const baseInt = Math.max(20, (species?.dropInterval ?? 14) * 2.2);
          this.dropTimer = rand(Math.max(minInt * 0.85, baseInt * 0.9), Math.max(maxInt, baseInt * 1.35));

          const baseDiamondChance = (species?.diamondChance ?? inter.diamondChance ?? 0.05) * 0.18 * (this.mutation ? 1.5 : 1);
          const isDiamond = this.stage === 2 && Math.random() < baseDiamondChance;
          const coinBase = Math.max(1, Math.round((species?.coinValue ?? 14) * 0.12));
          const stageCoin = this.stage === 2 ? coinBase : Math.max(1, Math.round(coinBase * 0.55));
          const value = isDiamond
            ? 1
            : Math.max(1, Math.round(stageCoin * rbCoinMult * mutMult));
          if (onDropCoin) onDropCoin(this, isDiamond ? "diamond" : "coin", value);
        }
      }
    }
  }

  class Food {
    constructor(x, y, speed) {
      this.x = x + rand(-8, 8);
      this.y = y;
      this.vy = speed ?? 54;
      this.wobblePhase = rand(0, Math.PI * 2);
      this.eaten = false;
      this.age = 0;
      this.restTimer = 0;
    }

    update(dt, sandY) {
      this.age += dt;
      this.wobblePhase += dt * 4.5;
      if (this.y < sandY - 6) {
        this.y += this.vy * dt;
        this.x += Math.sin(this.wobblePhase) * 14 * dt;
      } else {
        this.y = sandY - 6;
        this.restTimer += dt;
        if (this.restTimer > 8) this.eaten = true;
      }
    }
  }

  class Coin {
    constructor(x, y, type, value, fallSpeed, lifetime) {
      this.x = x;
      this.y = y;
      this.type = type; // "coin" | "diamond"
      this.value = value;
      this.vy = fallSpeed ?? 36;
      this.life = lifetime ?? 18;
      this.age = 0;
      this.phase = rand(0, Math.PI * 2);
      this.collected = false;
      this.radius = type === "diamond" ? 15 : 14;
    }

    update(dt, sandY) {
      this.age += dt;
      this.life -= dt;
      this.phase += dt * 3.8;
      if (this.y < sandY - 12) {
        this.y += this.vy * dt;
        this.x += Math.sin(this.phase) * 12 * dt;
      } else {
        this.y = sandY - 12;
      }
    }
  }

  class Snail {
    constructor(x) {
      this.x = x;
      this.facingRight = true;
      this.phase = 0;
      this.dir = 1;
    }

    update(dt, width, coins, mod, onCollect, speedMult = 1) {
      const speed = (mod.interaction?.snailSpeed ?? 28) * speedMult;
      const collectRadius = (mod.interaction?.snailAutoCollectRadius ?? 58) * (1 + (speedMult - 1) * 0.35);
      this.phase += dt * 3.2;

      // Cari koin terdekat (utamakan yang sudah mendekati dasar atau paling dekat secara horizontal)
      let target = null;
      let bestDist = Infinity;
      for (const c of coins) {
        if (c.collected) continue;
        const d = Math.abs(c.x - this.x);
        if (d < bestDist) {
          bestDist = d;
          target = c;
        }
      }

      if (target) {
        const dx = target.x - this.x;
        if (Math.abs(dx) > 6) {
          this.dir = dx > 0 ? 1 : -1;
          this.x += this.dir * speed * 1.45 * dt;
        }
        this.facingRight = this.dir >= 0;
      } else {
        this.x += this.dir * speed * 0.7 * dt;
        if (this.x < 48) { this.x = 48; this.dir = 1; }
        if (this.x > width - 48) { this.x = width - 48; this.dir = -1; }
        this.facingRight = this.dir >= 0;
      }

      // Ambil koin di dekat siput
      for (const c of coins) {
        if (c.collected) continue;
        if (Math.abs(c.x - this.x) < collectRadius && c.y > 0) {
          if (Math.abs(c.y - mod._sandYRef) < 88) {
            onCollect(c, "snail");
          }
        }
      }
    }
  }

  class Bubble {
    constructor(width, sandY, speedMult = 1) {
      this.x = rand(18, Math.max(40, width - 18));
      this.y = sandY - rand(0, 20);
      this.r = rand(2.5, 8.5);
      this.speed = rand(22, 58) * speedMult;
      this.phase = rand(0, Math.PI * 2);
      this.alpha = rand(0.28, 0.72);
    }

    update(dt) {
      this.phase += dt * 2.5;
      this.y -= this.speed * dt;
      this.x += Math.sin(this.phase) * 14 * dt;
    }
  }

  class Particle {
    constructor(x, y, kind = "sparkle", color = "#fff4a3") {
      this.x = x;
      this.y = y;
      this.kind = kind; // "sparkle" | "heart" | "crumb"
      this.color = color;
      this.vx = rand(-36, 36);
      this.vy = kind === "heart" ? rand(-55, -28) : rand(-55, -12);
      this.life = kind === "heart" ? 1.15 : 0.65;
      this.maxLife = this.life;
      this.size = kind === "heart" ? rand(9, 13) : rand(3, 6);
    }

    update(dt) {
      this.life -= dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.96;
      if (this.kind === "crumb") this.vy += 80 * dt;
    }
  }

  class Ripple {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.r = 6;
      this.maxR = 46;
      this.alpha = 0.7;
    }

    update(dt) {
      this.r += dt * 78;
      this.alpha = Math.max(0, 1 - this.r / this.maxR) * 0.7;
    }
  }

  class FloatingText {
    constructor(x, y, text, color = "#ffe66d") {
      this.x = x;
      this.y = y;
      this.text = text;
      this.color = color;
      this.life = 1.05;
      this.maxLife = 1.05;
    }

    update(dt) {
      this.life -= dt;
      this.y -= dt * 36;
    }
  }

  /**
   * Penduduk / pejalan kaki di darat tepi sungai Indonesia (pixel-art)
   * Bisa berjalan lewat, berhenti berinteraksi (balon bicara), melempar pelet ke sungai, dan diklik user!
   */
  class Villager {
    constructor(width, charList = null) {
      const defaults = [
        { id: "pemuda_desa", name: "Pemuda Desa", image: "mods/characters/pemuda_desa.png", height: 54, facing: "right" },
        { id: "gadis_desa", name: "Gadis Desa", image: "mods/characters/gadis_desa.png", height: 52, facing: "right" },
        { id: "nenek_desa", name: "Nenek Desa", image: "mods/characters/nenek_desa.png", height: 54, facing: "right" },
        { id: "nelayan", name: "Nelayan", image: "mods/characters/nelayan.png", height: 54, facing: "right" },
        { id: "ayam", name: "Ayam", image: "mods/characters/ayam.png", height: 26, facing: "right", isAnimal: true }
      ];
      const pool = Array.isArray(charList) && charList.length > 0 ? charList : defaults;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      this.kind = picked.id;
      this.name = picked.name || "Warga";
      this.image = picked.image || "";
      this.spriteHeight = picked.height || 52;
      this.facing = picked.facing || "right";
      this.isAnimal = !!picked.isAnimal;
      this.fromLeft = Math.random() < 0.5;
      this.dir = this.fromLeft ? 1 : -1;
      this.x = this.fromLeft ? -48 : width + 48;
      this.speed = this.isAnimal ? rand(18, 34) : rand(24, 42);
      this.walkPhase = rand(0, Math.PI * 2);
      this.state = "walk"; // "walk" | "pause"
      this.stateTimer = rand(3, 8);
      this.chatText = "";
      this.chatTimer = 0;
      this.throwCooldown = rand(6, 15);
      this.shirtColor = ["#e63946", "#2a9d8f", "#457b9d", "#f4a261", "#9b5de5", "#06d6a0"][Math.floor(Math.random() * 6)];
      this.hatColor = "#1f2937";
      this.skinColor = "#e0a980";
      this.done = false;
    }

    update(dt, width, villagers, onThrowFood, env = null) {
      if (this.chatTimer > 0) this.chatTimer = Math.max(0, this.chatTimer - dt);
      const weather = env?.weather || "cerah";
      const timePhase = env?.timePhase || "siang";
      const isRain = ["hujan", "hujan_deras", "hujan_badai", "hujan_petir"].includes(weather);
      const speedMult = isRain ? 1.45 : (weather === "panas" ? 0.8 : 1.0);

      this.stateTimer -= dt;
      if (this.state === "walk") {
        this.x += this.dir * this.speed * speedMult * dt;
        this.walkPhase += dt * (this.isAnimal ? 9.5 : 7.5) * speedMult;

        // Sesekali berhenti untuk mengobrol sesuai cuaca & waktu!
        if (this.stateTimer <= 0 && this.x > 60 && this.x < width - 60) {
          const nearby = villagers.find((v) => v !== this && Math.abs(v.x - this.x) < 52);
          if (nearby && Math.random() < 0.72) {
            this.state = "pause";
            this.stateTimer = rand(2.2, 4.0);
            let greetings = ["Halo!", "Adem ya!", "Banyak ikan!", "Wah bagus!", "Mantap!"];
            if (this.isAnimal) {
              greetings = this.kind === "ayam" ? ["Kukuruyuk!"] : this.kind === "kucing" ? ["Meong~"] : this.kind === "anjing" ? ["Guk!"] : this.kind === "bebek" ? ["Kwek!"] : ["Mbek~"];
            } else if (weather === "hujan_petir" || weather === "hujan_badai") {
              greetings = ["Waduh badai!", "Ayo berteduh!", "Petirnya besar!"];
            } else if (isRain) {
              greetings = ["Hujan adem~", "Lele pasti keluar!", "Bawa payung yuk!"];
            } else if (weather === "panas" || weather === "kemarau") {
              greetings = ["Panas banget!", "Haus nih...", "Gerahnya!"];
            } else if (weather === "berangin") {
              greetings = ["Anginnya kencang!", "Sejuk banget!"];
            } else if (weather === "berkabut") {
              greetings = ["Berkabut tebal!", "Mistis banget..."];
            } else if (timePhase === "senja" || timePhase === "sore") {
              greetings = ["Senja indah~", "Waktunya pulang."];
            } else if (timePhase === "malam" || timePhase === "tengah_malam") {
              greetings = ["Sepi ya...", "Hati-hati ikan seram!", "Bintangnya indah!"];
            } else if (timePhase === "pagi") {
              greetings = ["Selamat pagi!", "Segar banget!"];
            }
            this.chatText = greetings[Math.floor(Math.random() * greetings.length)];
            this.chatTimer = 2.4;
            if (nearby.chatTimer <= 0 && !nearby.isAnimal) {
              nearby.state = "pause";
              nearby.stateTimer = 2.4;
              nearby.chatText = isRain ? "Iya, buruan!" : "Iya nih! 😊";
              nearby.chatTimer = 2.2;
            }
          } else if (Math.random() < 0.45) {
            this.state = "pause";
            this.stateTimer = rand(1.8, 3.2);
          } else {
            this.stateTimer = rand(3, 6);
          }
        }
      } else if (this.stateTimer <= 0) {
        this.state = "walk";
        this.stateTimer = rand(3.5, 7);
      }

      // Kadang warga (manusia) melempar remah makanan ke sungai
      if (!this.isAnimal) {
        this.throwCooldown -= dt;
        if (this.throwCooldown <= 0 && this.x > 80 && this.x < width - 80) {
          this.throwCooldown = rand(12, 24);
          if (Math.random() < 0.45 && onThrowFood) {
            this.chatText = "Nih makan~";
            this.chatTimer = 1.8;
            onThrowFood(this.x);
          }
        }
      }

      if ((this.dir > 0 && this.x > width + 70) || (this.dir < 0 && this.x < -70)) {
        this.done = true;
      }
    }
  }

  return {
    Fish,
    Food,
    Coin,
    Snail,
    Bubble,
    Particle,
    Ripple,
    FloatingText,
    Villager,
    rand,
    clamp
  };
})();
