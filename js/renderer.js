/**
 * Renderer HTML5 Canvas untuk Cozy Virtual Aquarium
 * Menggambar seluruh dunia bawah laut, dekorasi, tanaman bergoyang (Math.sin),
 * sinar cahaya (god rays), gelembung, ikan (gambar mod atau prosedural), koin, berlian, siput.
 */
window.AquariumRenderer = (function () {
  let plants = [];
  let pebbles = [];
  let lastWidth = 0;

  function initScenery(width, count = 14) {
    lastWidth = width;
    plants = [];
    const safeCount = Math.max(0, Math.min(40, Math.round(count)));
    for (let i = 0; i < safeCount; i++) {
      const slot = (i + 0.3 + Math.random() * 0.4) / Math.max(1, safeCount);
      plants.push({
        xFrac: slot,
        height: 75 + Math.random() * 125,
        blades: 2 + Math.floor(Math.random() * 3),
        phase: Math.random() * Math.PI * 2,
        colorIndex: Math.floor(Math.random() * 4),
        width: 8 + Math.random() * 7
      });
    }

    pebbles = [];
    for (let i = 0; i < 24; i++) {
      pebbles.push({
        xFrac: Math.random(),
        yOff: 8 + Math.random() * 34,
        rx: 5 + Math.random() * 11,
        ry: 3 + Math.random() * 5,
        shade: Math.random()
      });
    }
  }

  function ensureScenery(width, plantCount) {
    if (Math.abs(width - lastWidth) > 80 || plants.length !== Math.max(0, Math.min(40, Math.round(plantCount)))) {
      initScenery(width, plantCount);
    }
  }

  function drawLandAndSky(ctx, width, surfaceY, time, villagers) {
    const bankH = 26;
    const groundY = surfaceY - 12;

    // 1. Langit tropis Indonesia (gradasi biru cerah pixel-stepped)
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#4ea8de");
    sky.addColorStop(0.58, "#8ecae6");
    sky.addColorStop(1, "#dff6ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, groundY + 4);

    // 2. Matahari pixel hangat
    const sunX = width * 0.82;
    const sunY = Math.max(38, groundY * 0.34);
    ctx.fillStyle = "rgba(255, 243, 176, 0.32)";
    ctx.fillRect(Math.round(sunX - 28), Math.round(sunY - 28), 56, 56);
    ctx.fillStyle = "#ffe66d";
    ctx.fillRect(Math.round(sunX - 18), Math.round(sunY - 18), 36, 36);
    ctx.fillStyle = "#fff9db";
    ctx.fillRect(Math.round(sunX - 12), Math.round(sunY - 12), 24, 24);

    // 3. Awan pixel bergerak pelan
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 290 + time * (8 + i * 2)) % (width + 180)) - 90;
      const cy = 22 + (i % 3) * 20;
      ctx.fillRect(Math.round(cx), cy, 56, 12);
      ctx.fillRect(Math.round(cx + 12), cy - 8, 32, 10);
      ctx.fillRect(Math.round(cx + 8), cy + 10, 40, 6);
    }

    // 4. Bukit & pegunungan hijau samar khas Nusantara
    ctx.fillStyle = "#6aa888";
    for (let x = 0; x < width; x += 12) {
      const hh = 28 + Math.round(Math.sin(x * 0.008) * 18 + Math.cos(x * 0.017) * 10);
      ctx.fillRect(x, groundY - hh - 10, 12, hh + 12);
    }
    ctx.fillStyle = "#4d946f";
    for (let x = 0; x < width; x += 10) {
      const hh = 16 + Math.round(Math.sin(x * 0.012 + 1.4) * 10 + Math.cos(x * 0.025) * 6);
      ctx.fillRect(x, groundY - hh - 4, 10, hh + 6);
    }

    // 5. Gubuk / warung tepi sungai khas Indonesia (pixel art)
    const hutX = Math.round(width * 0.14);
    const hutY = groundY - 4;
    // Tiang bambu
    ctx.fillStyle = "#6f4e37";
    ctx.fillRect(hutX, hutY - 36, 4, 38);
    ctx.fillRect(hutX + 54, hutY - 36, 4, 38);
    // Dinding anyaman
    ctx.fillStyle = "#d4a373";
    ctx.fillRect(hutX + 4, hutY - 28, 50, 26);
    ctx.fillStyle = "#a98467";
    ctx.fillRect(hutX + 4, hutY - 14, 50, 4);
    // Jendela kecil hangat
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(hutX + 16, hutY - 22, 12, 10);
    ctx.fillStyle = "#6f4e37";
    ctx.fillRect(hutX + 21, hutY - 22, 2, 10);
    // Atap rumbia / genteng terakota
    ctx.fillStyle = "#b5482e";
    ctx.fillRect(hutX - 8, hutY - 34, 74, 8);
    ctx.fillRect(hutX - 2, hutY - 42, 62, 8);
    ctx.fillRect(hutX + 6, hutY - 48, 46, 6);

    // 6. Pohon kelapa pixel di beberapa titik
    const palms = [0.06, 0.36, 0.72, 0.91];
    palms.forEach((pf, idx) => {
      const px = Math.round(width * pf);
      const sway = Math.round(Math.sin(time * 1.1 + idx * 1.8) * 3);
      const h = 58 + (idx % 2) * 14;
      // Batang melengkung pixel
      ctx.fillStyle = "#7f5539";
      for (let s = 0; s < h; s += 8) {
        const bend = Math.round((s / h) * (idx % 2 === 0 ? 8 : -8));
        ctx.fillRect(px + bend, groundY - s - 8, 8, 9);
        ctx.fillStyle = s % 16 === 0 ? "#8d6346" : "#6f4e37";
      }
      const tx = px + (idx % 2 === 0 ? 8 : -8) + sway;
      const ty = groundY - h;
      // Daun kelapa pixel
      ctx.fillStyle = "#2d9e4f";
      ctx.fillRect(tx - 24, ty - 4, 24, 6);
      ctx.fillRect(tx + 4, ty - 4, 24, 6);
      ctx.fillRect(tx - 18, ty - 12, 18, 6);
      ctx.fillRect(tx + 2, ty - 12, 18, 6);
      ctx.fillStyle = "#4ec06d";
      ctx.fillRect(tx - 28, ty + 2, 14, 5);
      ctx.fillRect(tx + 18, ty + 2, 14, 5);
      // Buah kelapa
      ctx.fillStyle = "#5c3d2e";
      ctx.fillRect(tx - 4, ty + 2, 5, 5);
      ctx.fillRect(tx + 3, ty + 2, 5, 5);
    });

    // 7. Jalan setapak tanah & rumput hijau (jalur orang lewat!)
    ctx.fillStyle = "#4f9d45";
    ctx.fillRect(0, groundY - 6, width, 10);
    ctx.fillStyle = "#6ec052";
    for (let x = 0; x < width; x += 16) {
      ctx.fillRect(x, groundY - 8, 10, 4);
    }
    ctx.fillStyle = "#b08968";
    ctx.fillRect(0, groundY + 2, width, 12);
    ctx.fillStyle = "#9c6644";
    ctx.fillRect(0, groundY + 12, width, bankH - 12);

    // Batu kali di tepian transisi darat → air
    for (let x = 8; x < width; x += 34) {
      ctx.fillStyle = x % 68 === 0 ? "#64748b" : "#94a3b8";
      ctx.fillRect(x, surfaceY - 5, 18, 8);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(x + 2, surfaceY - 4, 10, 3);
    }

    // 8. Orang-orang pixel lewat di darat & berinteraksi!
    (villagers || []).forEach((v) => {
      const vx = Math.round(v.x);
      const vy = groundY + 2;
      const step = v.state === "walk" ? Math.round(Math.sin(v.walkPhase) * 3) : 0;
      const bob = v.state === "walk" ? Math.abs(Math.round(Math.sin(v.walkPhase) * 2)) : 0;

      ctx.save();
      // Bayangan kaki
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.fillRect(vx - 7, vy + 1, 14, 4);

      // Kaki (animasi jalan pixel)
      ctx.fillStyle = "#334155";
      ctx.fillRect(vx - 5, vy - 8 + step * 0.6, 4, 9);
      ctx.fillRect(vx + 1, vy - 8 - step * 0.6, 4, 9);

      // Badan / baju
      ctx.fillStyle = v.shirtColor;
      ctx.fillRect(vx - 6, vy - 20 - bob, 12, 13);

      // Kepala
      ctx.fillStyle = v.skinColor;
      ctx.fillRect(vx - 5, vy - 30 - bob, 10, 10);

      // Mata
      ctx.fillStyle = "#111827";
      ctx.fillRect(v.dir >= 0 ? vx + 1 : vx - 3, vy - 26 - bob, 2, 2);

      // Topi / peci / caping / kerudung khas Indonesia
      ctx.fillStyle = v.hatColor;
      if (v.kind === "pemancing") {
        // Caping segitiga
        ctx.fillRect(vx - 10, vy - 31 - bob, 20, 4);
        ctx.fillRect(vx - 6, vy - 35 - bob, 12, 4);
        // Joran pancing kecil
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(vx + v.dir * 5, vy - 16 - bob);
        ctx.lineTo(vx + v.dir * 26, vy - 26 - bob);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vx + v.dir * 26, vy - 26 - bob);
        ctx.lineTo(vx + v.dir * 26, surfaceY + 8);
        ctx.stroke();
      } else if (v.kind === "ibu_keranjang") {
        // Kerudung + keranjang belanja
        ctx.fillRect(vx - 6, vy - 32 - bob, 12, 6);
        ctx.fillStyle = "#b08968";
        ctx.fillRect(vx + v.dir * 6, vy - 16 - bob, 7, 6);
      } else {
        // Peci / topi
        ctx.fillRect(vx - 6, vy - 33 - bob, 12, 4);
      }

      // Balon bicara pixel saat berinteraksi / menyapa
      if (v.chatTimer > 0 && v.chatText) {
        ctx.font = "bold 10px 'Segoe UI', sans-serif";
        const tw = ctx.measureText(v.chatText).width;
        const bw = tw + 12;
        const bx = Math.round(vx - bw / 2);
        const by = vy - 54 - bob;
        ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
        ctx.fillRect(bx, by, bw, 18);
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, bw, 18);
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(v.chatText, vx, by + 9.5);
      }
      ctx.restore();
    });
  }

  function drawBackground(ctx, width, height, surfaceY, sandY, time, mod) {
    const t = mod.theme || {};

    // 1. Gradasi air sungai mulai dari surfaceY sampai dasar
    const grad = ctx.createLinearGradient(0, surfaceY, 0, height);
    grad.addColorStop(0, t.waterTopColor || "#26b6c9");
    grad.addColorStop(0.55, t.waterMidColor || "#147999");
    grad.addColorStop(1, t.waterBottomColor || "#0b3d5c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, surfaceY, width, height - surfaceY);

    // 2. Gambar background kustom dari mod jika ada (hanya di area air)
    if (t.backgroundImage) {
      const img = window.AquariumModLoader.loadImage(t.backgroundImage);
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, surfaceY, width, height - surfaceY);
        ctx.clip();
        ctx.globalAlpha = typeof t.backgroundOpacity === "number" ? t.backgroundOpacity : 0.85;
        const areaH = height - surfaceY;
        const scale = t.backgroundFit === "contain"
          ? Math.min(width / img.naturalWidth, areaH / img.naturalHeight)
          : Math.max(width / img.naturalWidth, areaH / img.naturalHeight);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        ctx.drawImage(img, (width - w) / 2, surfaceY + (areaH - h) / 2, w, h);
        ctx.restore();
      }
    }

    // 3. Sinar cahaya pixel dari permukaan air (god rays)
    const rayCount = t.rayCount ?? 6;
    const raySpeed = t.raySpeed ?? 0.35;
    if (rayCount > 0) {
      ctx.save();
      ctx.fillStyle = t.rayColor || "rgba(255, 250, 214, 0.14)";
      for (let i = 0; i < rayCount; i++) {
        const baseX = (i + 0.5) * (width / rayCount) + Math.sin(time * raySpeed + i * 1.7) * 55;
        const topW = 40 + (i % 3) * 24;
        const botW = topW * 2.4;
        const sway = Math.sin(time * raySpeed * 0.7 + i) * 60;
        ctx.beginPath();
        ctx.moveTo(baseX - topW / 2, surfaceY);
        ctx.lineTo(baseX + topW / 2, surfaceY);
        ctx.lineTo(baseX + botW / 2 + sway, sandY + 30);
        ctx.lineTo(baseX - botW / 2 + sway, sandY + 30);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Garis permukaan air pixel-stepped berkilau
    ctx.save();
    for (let x = 0; x < width; x += 16) {
      const wave = Math.round(Math.sin(x * 0.02 + time * 2.2) * 3);
      ctx.fillStyle = "rgba(220, 252, 255, 0.55)";
      ctx.fillRect(x, surfaceY + wave - 2, 16, 4);
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      if ((x / 16) % 2 === 0) ctx.fillRect(x + 2, surfaceY + wave - 1, 8, 2);
    }
    ctx.restore();

    // 5. Overlay ambient tipis
    if (t.ambientOverlay) {
      ctx.fillStyle = t.ambientOverlay;
      ctx.fillRect(0, surfaceY, width, height - surfaceY);
    }
  }

  function drawPlants(ctx, width, sandY, time, mod) {
    const t = mod.theme || {};
    const colors = Array.isArray(t.plantColors) && t.plantColors.length > 0
      ? t.plantColors
      : ["#2d9e6b", "#1f7d59", "#4ec082", "#166b52"];
    const swaySpeed = t.plantSwaySpeed ?? 1.0;

    ctx.save();
    plants.forEach((p) => {
      const baseX = p.xFrac * width;
      const baseY = sandY + 8;
      for (let b = 0; b < p.blades; b++) {
        const bladeH = p.height * (0.72 + (b % 2) * 0.28);
        const offsetX = (b - (p.blades - 1) / 2) * 11;
        const sway = Math.sin(time * 1.4 * swaySpeed + p.phase + b * 0.9) * (14 + bladeH * 0.09);
        const color = colors[(p.colorIndex + b) % colors.length];

        ctx.beginPath();
        ctx.moveTo(baseX + offsetX - p.width * 0.4, baseY);
        ctx.quadraticCurveTo(
          baseX + offsetX + sway * 0.45,
          baseY - bladeH * 0.52,
          baseX + offsetX + sway,
          baseY - bladeH
        );
        ctx.quadraticCurveTo(
          baseX + offsetX + sway * 0.55 + p.width,
          baseY - bladeH * 0.48,
          baseX + offsetX + p.width * 0.4,
          baseY
        );
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.88;
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function drawSand(ctx, width, height, sandY, time, mod) {
    const t = mod.theme || {};
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, sandY);
    for (let x = 0; x <= width; x += 36) {
      const hill = Math.sin(x * 0.0065) * 11 + Math.cos(x * 0.013) * 5;
      ctx.lineTo(x, sandY + hill);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, sandY - 12, 0, height);
    grad.addColorStop(0, t.sandTopColor || "#f0d29c");
    grad.addColorStop(1, t.sandBottomColor || "#c59859");
    ctx.fillStyle = grad;
    ctx.fill();

    // Efek caustics ringan di atas pasir
    if (t.causticsEnabled !== false) {
      ctx.strokeStyle = "rgba(255, 252, 224, 0.22)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 220 + time * 18) % (width + 180)) - 90;
        const cy = sandY + 12 + (i % 2) * 16;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 42 + Math.sin(time + i) * 12, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Kerikil halus
    pebbles.forEach((pb) => {
      const px = pb.xFrac * width;
      const py = sandY + pb.yOff;
      ctx.beginPath();
      ctx.ellipse(px, py, pb.rx, pb.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = pb.shade > 0.5 ? "rgba(130, 102, 74, 0.45)" : "rgba(255, 240, 210, 0.42)";
      ctx.fill();
    });
    ctx.restore();
  }

  function drawCoral(ctx, x, y, s, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineCap = "round";
    ctx.strokeStyle = color || "#ff7f8f";
    ctx.lineWidth = 11;
    const branches = [
      [0, 0, -24, -46],
      [-10, -22, -32, -34],
      [0, 0, 0, -58],
      [0, -26, 16, -48],
      [0, 0, 24, -42],
      [14, -20, 34, -26]
    ];
    branches.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.fillStyle = accent || "#ffc2cb";
    [[-24, -46], [-32, -34], [0, -58], [16, -48], [24, -42], [34, -26]].forEach(([tx, ty]) => {
      ctx.beginPath();
      ctx.arc(tx, ty, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawShell(ctx, x, y, s, time, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const open = 0.25 + (Math.sin(time * 0.7) * 0.5 + 0.5) * 0.2;

    // Cangkang bawah
    ctx.fillStyle = color || "#f7d9e3";
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 12, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    // Mutiara berkilau
    const glow = ctx.createRadialGradient(-3, -6, 2, 0, -4, 14);
    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(0.55, accent || "#fff3dc");
    glow.addColorStop(1, "rgba(255, 248, 220, 0.2)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -5, 10, 0, Math.PI * 2);
    ctx.fill();

    // Cangkang atas
    ctx.save();
    ctx.translate(0, -2);
    ctx.rotate(-open);
    ctx.fillStyle = color || "#f7d9e3";
    ctx.beginPath();
    ctx.ellipse(0, -10, 29, 14, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(0, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(180, 120, 140, 0.45)";
    ctx.lineWidth = 1.6;
    for (let i = -18; i <= 18; i += 9) {
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(i, -22);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawHelmet(ctx, x, y, s, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Bahu kuningan
    ctx.fillStyle = accent || "#8e5f2c";
    ctx.beginPath();
    ctx.roundRect(-26, -8, 52, 16, 6);
    ctx.fill();
    // Kubah helm
    ctx.fillStyle = color || "#d49c57";
    ctx.beginPath();
    ctx.arc(0, -24, 24, 0, Math.PI * 2);
    ctx.fill();
    // Jendela kaca
    ctx.fillStyle = "#5ad4e8";
    ctx.beginPath();
    ctx.arc(0, -24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent || "#8e5f2c";
    ctx.lineWidth = 3;
    ctx.stroke();
    // Kilap kaca
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.arc(-4, -28, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Jeruji
    ctx.strokeStyle = "rgba(80, 50, 20, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -24); ctx.lineTo(12, -24);
    ctx.moveTo(0, -36); ctx.lineTo(0, -12);
    ctx.stroke();
    ctx.restore();
  }

  function drawShip(ctx, x, y, s, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(-0.08);
    // Tiang layar
    ctx.fillStyle = accent || "#b38252";
    ctx.fillRect(-4, -64, 7, 46);
    ctx.fillRect(-18, -50, 34, 5);
    // Layar sobek
    ctx.fillStyle = "rgba(245, 236, 214, 0.72)";
    ctx.beginPath();
    ctx.moveTo(-16, -45);
    ctx.lineTo(14, -45);
    ctx.lineTo(8, -28);
    ctx.lineTo(-4, -34);
    ctx.lineTo(-14, -26);
    ctx.closePath();
    ctx.fill();
    // Lambung kapal
    ctx.fillStyle = color || "#8c5b37";
    ctx.beginPath();
    ctx.moveTo(-42, -24);
    ctx.lineTo(42, -20);
    ctx.lineTo(28, 2);
    ctx.lineTo(-32, 2);
    ctx.closePath();
    ctx.fill();
    // Lubang bulat
    ctx.fillStyle = "#0e3b52";
    [-16, 0, 16].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px, -11, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawLantern(ctx, x, y, s, time, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color || "#94a3b8";
    ctx.fillRect(-16, -8, 32, 8);
    ctx.fillRect(-8, -32, 16, 24);
    ctx.fillRect(-14, -46, 28, 16);
    // Atap limas
    ctx.beginPath();
    ctx.moveTo(-22, -44); ctx.lineTo(0, -60); ctx.lineTo(22, -44);
    ctx.closePath(); ctx.fill();
    // Cahaya hangat berdenyut lembut
    const glow = 0.65 + Math.sin(time * 2.4) * 0.25;
    const lg = ctx.createRadialGradient(0, -38, 2, 0, -38, 26);
    lg.addColorStop(0, `rgba(254, 240, 138, ${glow})`);
    lg.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(0, -38, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = accent || "#fef08a";
    ctx.fillRect(-6, -43, 12, 10);
    ctx.restore();
  }

  function drawChest(ctx, x, y, s, time, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color || "#92400e";
    ctx.fillRect(-26, -24, 52, 24);
    ctx.fillStyle = accent || "#facc15";
    ctx.fillRect(-26, -24, 52, 4);
    ctx.fillRect(-6, -22, 12, 10);
    ctx.fillStyle = "#b45309";
    ctx.beginPath();
    ctx.ellipse(0, -24, 26, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // Kilau emas di atas peti
    const sparkle = 0.45 + Math.sin(time * 3.8) * 0.35;
    ctx.fillStyle = `rgba(253, 224, 71, ${sparkle})`;
    ctx.beginPath(); ctx.arc(-10, -28, 3.5, 0, Math.PI * 2); ctx.arc(12, -26, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawAnchor(ctx, x, y, s, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(0.18);
    ctx.strokeStyle = color || "#b45309";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -52); ctx.lineTo(0, -6);
    ctx.moveTo(-16, -40); ctx.lineTo(16, -40);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -18, 22, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.strokeStyle = accent || "#fde047";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -56, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawCrystal(ctx, x, y, s, time, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const pulse = 0.5 + Math.sin(time * 2.8) * 0.25;
    const g = ctx.createRadialGradient(0, -28, 4, 0, -28, 40);
    g.addColorStop(0, `rgba(216, 180, 254, ${pulse})`);
    g.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -28, 40, 0, Math.PI * 2); ctx.fill();

    const drawShard = (dx, h, w, rot) => {
      ctx.save();
      ctx.translate(dx, 0);
      ctx.rotate(rot);
      ctx.fillStyle = color || "#a855f7";
      ctx.beginPath();
      ctx.moveTo(-w, 0); ctx.lineTo(-w * 0.6, -h * 0.78); ctx.lineTo(0, -h); ctx.lineTo(w * 0.6, -h * 0.78); ctx.lineTo(w, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = accent || "#e9d5ff";
      ctx.globalAlpha = 0.65;
      ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.15); ctx.lineTo(0, -h); ctx.lineTo(w * 0.2, -h * 0.25); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    drawShard(-16, 36, 8, -0.28);
    drawShard(16, 40, 8, 0.25);
    drawShard(0, 56, 11, 0);
    ctx.restore();
  }

  function drawLotus(ctx, x, y, s, time, color, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const sway = Math.sin(time * 1.8) * 3;
    ctx.fillStyle = "#16a34a";
    ctx.beginPath(); ctx.ellipse(0, -4, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(sway, -8);
    ctx.fillStyle = color || "#f472b6";
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.36);
      ctx.beginPath(); ctx.ellipse(0, -12, 7, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = accent || "#fef08a";
    ctx.beginPath(); ctx.arc(0, -10, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawDecorations(ctx, width, sandY, time, mod, unlockedIds) {
    const decors = mod.decorations || [];
    decors.forEach((d) => {
      const isUnlocked = d.unlocked || unlockedIds.has(d.id);
      if (!isUnlocked) return;
      const x = (d.x ?? 0.5) * width;
      const y = sandY + 4;
      const s = d.scale ?? 1.0;

      if (d.image) {
        const img = window.AquariumModLoader.loadImage(d.image);
        if (img) {
          const targetH = 88 * s;
          const targetW = (img.naturalWidth / Math.max(1, img.naturalHeight)) * targetH;
          ctx.drawImage(img, x - targetW / 2, y - targetH + 8, targetW, targetH);
          return;
        }
      }

      switch (d.type) {
        case "coral":
          drawCoral(ctx, x, y, s, d.color, d.accent);
          break;
        case "shell":
          drawShell(ctx, x, y, s, time, d.color, d.accent);
          break;
        case "helmet":
          drawHelmet(ctx, x, y, s, d.color, d.accent);
          break;
        case "ship":
          drawShip(ctx, x, y, s, d.color, d.accent);
          break;
        case "lantern":
          drawLantern(ctx, x, y, s, time, d.color, d.accent);
          break;
        case "chest":
          drawChest(ctx, x, y, s, time, d.color, d.accent);
          break;
        case "anchor":
          drawAnchor(ctx, x, y, s, d.color, d.accent);
          break;
        case "crystal":
          drawCrystal(ctx, x, y, s, time, d.color, d.accent);
          break;
        case "lotus":
          drawLotus(ctx, x, y, s, time, d.color, d.accent);
          break;
        default:
          drawCoral(ctx, x, y, s, d.color || "#63c5da", d.accent || "#cbf3ff");
      }
    });
  }

  function drawProceduralFish(ctx, size, species, fish) {
    const c = species?.fallbackColors || {
      body: "#ff9b54",
      fin: "#ff5c7c",
      belly: "#ffe4b5",
      stripe: "#ffe66d",
      eye: "#16242d"
    };
    const style = species?.style || "guppy";
    const wag = Math.sin(fish.swimPhase) * (size * 0.14);

    // Render spesial: Leviathan Naga Laut (mitologi)
    if (style === "leviathan") {
      // Tubuh panjang bersegmen bergelombang
      for (let i = 4; i >= 1; i--) {
        const segX = -size * 0.24 * i;
        const segY = Math.sin(fish.swimPhase - i * 0.75) * (size * 0.14);
        const segR = size * (0.28 - i * 0.035);
        ctx.fillStyle = c.fin;
        ctx.beginPath();
        ctx.moveTo(segX, segY - segR * 0.7);
        ctx.lineTo(segX - segR * 0.5, segY - segR * 1.45);
        ctx.lineTo(segX + segR * 0.4, segY - segR * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = i % 2 === 0 ? c.body : c.stripe;
        ctx.beginPath();
        ctx.ellipse(segX, segY, segR * 1.15, segR * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Kepala naga
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.ellipse(size * 0.08, 0, size * 0.34, size * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Perut terang
      ctx.fillStyle = c.belly;
      ctx.beginPath();
      ctx.ellipse(size * 0.1, size * 0.1, size * 0.24, size * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tanduk emas
      ctx.strokeStyle = c.fin;
      ctx.lineWidth = Math.max(3, size * 0.05);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(size * 0.02, -size * 0.16);
      ctx.lineTo(-size * 0.2, -size * 0.46);
      ctx.moveTo(size * 0.12, -size * 0.18);
      ctx.lineTo(-size * 0.04, -size * 0.42);
      ctx.stroke();
      // Kumis naga panjang
      ctx.strokeStyle = c.fin;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(size * 0.38, size * 0.04);
      ctx.quadraticCurveTo(size * 0.56, size * 0.16 + wag * 0.4, size * 0.72, size * 0.02 + wag * 0.7);
      ctx.stroke();
      // Mata menyala
      ctx.fillStyle = c.eye;
      ctx.beginPath();
      ctx.arc(size * 0.24, -size * 0.06, Math.max(4, size * 0.065), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(size * 0.26, -size * 0.08, Math.max(1.5, size * 0.025), 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Render spesial: Anglerfish Abyssal (seram)
    if (style === "anglerfish") {
      // Ekor gelap
      ctx.fillStyle = c.fin;
      ctx.beginPath();
      ctx.moveTo(-size * 0.42, 0);
      ctx.lineTo(-size * 0.76, -size * 0.28 + wag);
      ctx.lineTo(-size * 0.76, size * 0.28 + wag);
      ctx.closePath();
      ctx.fill();
      // Tubuh bulat gelap
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.48, size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      // Perut sedikit lebih terang
      ctx.fillStyle = c.belly;
      ctx.beginPath();
      ctx.ellipse(0, size * 0.14, size * 0.34, size * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rahang bawah & taring tajam
      ctx.fillStyle = "#090b1a";
      ctx.beginPath();
      ctx.ellipse(size * 0.26, size * 0.14, size * 0.24, size * 0.14, -0.1, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      for (let t = 0; t < 4; t++) {
        const tx = size * (0.1 + t * 0.09);
        ctx.beginPath();
        ctx.moveTo(tx, size * 0.14);
        ctx.lineTo(tx + 3, size * 0.01);
        ctx.lineTo(tx + 6, size * 0.14);
        ctx.closePath();
        ctx.fill();
      }
      // Antena lentera menyala
      ctx.strokeStyle = c.stripe;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(size * 0.12, -size * 0.3);
      ctx.quadraticCurveTo(size * 0.42, -size * 0.68, size * 0.54, -size * 0.28 + wag * 0.35);
      ctx.stroke();
      const lx = size * 0.54;
      const ly = -size * 0.28 + wag * 0.35;
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, size * 0.28);
      lg.addColorStop(0, "#ffffff");
      lg.addColorStop(0.35, "#7dd3fc");
      lg.addColorStop(1, "rgba(125, 211, 252, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, size * 0.28, 0, Math.PI * 2);
      ctx.fill();
      // Mata merah menyala
      ctx.fillStyle = c.eye;
      ctx.beginPath();
      ctx.arc(size * 0.22, -size * 0.1, Math.max(4.5, size * 0.075), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(size * 0.24, -size * 0.12, Math.max(1.8, size * 0.03), 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Render spesial: Paus Bantal Chibi (lucu besar)
    if (style === "whale_chibi") {
      // Ekor hati lucu
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.moveTo(-size * 0.46, 0);
      ctx.quadraticCurveTo(-size * 0.72, -size * 0.3 + wag * 0.7, -size * 0.82, -size * 0.14 + wag);
      ctx.quadraticCurveTo(-size * 0.66, wag * 0.3, -size * 0.82, size * 0.16 + wag);
      ctx.quadraticCurveTo(-size * 0.7, size * 0.26 + wag * 0.7, -size * 0.46, 0);
      ctx.fill();
      // Badan jumbo bulat lembut
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.56, size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      // Perut krem lembut
      ctx.fillStyle = c.belly;
      ctx.beginPath();
      ctx.ellipse(size * 0.06, size * 0.18, size * 0.44, size * 0.21, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sirip samping imut
      ctx.fillStyle = c.fin;
      ctx.beginPath();
      ctx.ellipse(size * 0.02, size * 0.16, size * 0.16, size * 0.09, 0.4 + Math.sin(fish.swimPhase) * 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Pipi merona pink
      ctx.fillStyle = "rgba(255, 130, 175, 0.55)";
      ctx.beginPath();
      ctx.ellipse(size * 0.22, size * 0.06, size * 0.09, size * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
      // Senyum imut
      ctx.strokeStyle = c.eye;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(size * 0.34, size * 0.06, size * 0.09, 0.2, Math.PI * 0.78);
      ctx.stroke();
      // Mata besar berbinar
      ctx.fillStyle = c.eye;
      ctx.beginPath();
      ctx.arc(size * 0.3, -size * 0.08, Math.max(4.5, size * 0.075), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(size * 0.32, -size * 0.11, Math.max(2, size * 0.032), 0, Math.PI * 2);
      ctx.fill();
      // Semburan air mini di atas kepala
      ctx.strokeStyle = "rgba(224, 248, 255, 0.85)";
      ctx.lineWidth = 2.6;
      const spout = Math.abs(Math.sin(fish.swimPhase * 0.7)) * size * 0.14;
      ctx.beginPath();
      ctx.moveTo(size * 0.08, -size * 0.4);
      ctx.quadraticCurveTo(size * 0.02, -size * 0.58 - spout, -size * 0.08, -size * 0.5 - spout);
      ctx.moveTo(size * 0.08, -size * 0.4);
      ctx.quadraticCurveTo(size * 0.16, -size * 0.58 - spout, size * 0.24, -size * 0.5 - spout);
      ctx.stroke();
      return;
    }

    const bodyRx = style === "angelfish" ? size * 0.48 : style === "neon" ? size * 0.62 : size * 0.56;
    const bodyRy = style === "angelfish" ? size * 0.46 : style === "neon" ? size * 0.25 : size * 0.34;

    // Ekor
    ctx.fillStyle = c.fin;
    ctx.beginPath();
    if (style === "betta") {
      ctx.moveTo(-bodyRx * 0.72, 0);
      ctx.quadraticCurveTo(-size * 0.95, -size * 0.62 + wag * 0.6, -size * 1.18, -size * 0.2 + wag);
      ctx.quadraticCurveTo(-size * 1.24, wag * 1.1, -size * 1.14, size * 0.25 + wag);
      ctx.quadraticCurveTo(-size * 0.92, size * 0.62 + wag * 0.6, -bodyRx * 0.72, 0);
    } else {
      ctx.moveTo(-bodyRx * 0.75, 0);
      ctx.lineTo(-bodyRx * 1.38, -bodyRy * 0.92 + wag);
      ctx.quadraticCurveTo(-bodyRx * 1.18, wag * 0.5, -bodyRx * 1.38, bodyRy * 0.92 + wag);
      ctx.closePath();
    }
    ctx.fill();

    // Sirip atas
    ctx.fillStyle = c.fin;
    ctx.beginPath();
    if (style === "angelfish") {
      ctx.moveTo(-bodyRx * 0.2, -bodyRy * 0.8);
      ctx.lineTo(-bodyRx * 0.75, -bodyRy * 1.9);
      ctx.lineTo(bodyRx * 0.32, -bodyRy * 0.7);
    } else if (style === "betta") {
      ctx.moveTo(-bodyRx * 0.4, -bodyRy * 0.75);
      ctx.quadraticCurveTo(-bodyRx * 0.1, -bodyRy * 1.9, bodyRx * 0.45, -bodyRy * 0.75);
    } else {
      ctx.moveTo(-bodyRx * 0.35, -bodyRy * 0.82);
      ctx.quadraticCurveTo(0, -bodyRy * 1.55, bodyRx * 0.32, -bodyRy * 0.72);
    }
    ctx.closePath();
    ctx.fill();

    // Sirip bawah untuk angelfish / betta
    if (style === "angelfish" || style === "betta") {
      ctx.beginPath();
      ctx.moveTo(-bodyRx * 0.15, bodyRy * 0.8);
      ctx.lineTo(-bodyRx * 0.7, style === "angelfish" ? bodyRy * 1.9 : bodyRy * 1.45);
      ctx.lineTo(bodyRx * 0.35, bodyRy * 0.7);
      ctx.closePath();
      ctx.fill();
    }

    // Tubuh utama
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Perut terang
    ctx.fillStyle = c.belly;
    ctx.beginPath();
    ctx.ellipse(bodyRx * 0.08, bodyRy * 0.34, bodyRx * 0.65, bodyRy * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corak/garis sesuai spesies
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = c.stripe;
    if (style === "clown" || style === "angelfish") {
      [-bodyRx * 0.35, bodyRx * 0.12, bodyRx * 0.52].forEach((sx, idx) => {
        ctx.fillRect(sx - 3.5, -bodyRy, idx === 1 ? 8 : 5.5, bodyRy * 2);
      });
    } else if (style === "neon") {
      ctx.fillRect(-bodyRx, -2, bodyRx * 2, bodyRy * 0.55);
    } else if (style === "koi") {
      ctx.beginPath();
      ctx.arc(-bodyRx * 0.18, -bodyRy * 0.25, bodyRy * 0.55, 0, Math.PI * 2);
      ctx.arc(bodyRx * 0.32, -bodyRy * 0.15, bodyRy * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Sirip samping kecil berkibar
    ctx.save();
    ctx.translate(bodyRx * 0.05, bodyRy * 0.15);
    ctx.rotate(Math.sin(fish.swimPhase * 1.4) * 0.38);
    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.beginPath();
    ctx.ellipse(-bodyRx * 0.18, 0, bodyRx * 0.24, bodyRy * 0.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Mata
    const eyeX = bodyRx * 0.56;
    const eyeY = -bodyRy * 0.2;
    const eyeR = Math.max(3.2, size * 0.095);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    if (fish.isBlinking) {
      ctx.strokeStyle = c.eye;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(eyeX - eyeR * 0.8, eyeY);
      ctx.lineTo(eyeX + eyeR * 0.8, eyeY);
      ctx.stroke();
    } else {
      ctx.fillStyle = c.eye;
      ctx.beginPath();
      ctx.arc(eyeX + eyeR * 0.22, eyeY, eyeR * 0.54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(eyeX + eyeR * 0.36, eyeY - eyeR * 0.22, eyeR * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFish(ctx, fish, species, time, mod) {
    const size = fish.getRenderSize(species);
    const rarity = fish.rarity || species?.rarity || "common";
    const tierInfo = mod?.raritySystem?.tiers?.[rarity];

    ctx.save();
    ctx.translate(fish.x, fish.y);

    // Aura mutasi (Emas / Shiny)
    if (fish.mutation) {
      ctx.save();
      const mPulse = 1 + Math.sin(time * 5.2 + fish.swimPhase * 0.4) * 0.16;
      const mR = size * 0.96 * mPulse;
      const mg = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, mR);
      if (fish.mutation === "shiny") {
        const hue = (time * 240) % 360;
        mg.addColorStop(0, `hsla(${hue}, 100%, 75%, 0.62)`);
        mg.addColorStop(0.55, `hsla(${(hue + 140) % 360}, 100%, 66%, 0.34)`);
        mg.addColorStop(1, "rgba(255,255,255,0)");
      } else {
        mg.addColorStop(0, "rgba(253, 224, 71, 0.58)");
        mg.addColorStop(0.6, "rgba(245, 158, 11, 0.25)");
        mg.addColorStop(1, "rgba(255,255,255,0)");
      }
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, mR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Aura rarity (Rare / Epic / Legend / Gila Kamuuu)
    if (rarity !== "common") {
      ctx.save();
      const pulse = 1 + Math.sin(time * (rarity === "gila" ? 7 : 3.4) + fish.swimPhase * 0.3) * 0.14;
      const auraR = size * 0.92 * pulse;
      const grad = ctx.createRadialGradient(0, 0, size * 0.15, 0, 0, auraR);
      if (rarity === "gila") {
        const hue = (time * 160) % 360;
        grad.addColorStop(0, `hsla(${hue}, 100%, 70%, 0.58)`);
        grad.addColorStop(0.55, `hsla(${(hue + 110) % 360}, 100%, 62%, 0.32)`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      } else {
        const glowColor = tierInfo?.glow || "rgba(76, 201, 240, 0.35)";
        grad.addColorStop(0, glowColor);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Bayangan lembut di bawah ikan
    ctx.save();
    ctx.translate(0, size * 0.55);
    ctx.fillStyle = "rgba(0, 15, 28, 0.14)";
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.5, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Flip kiri-kanan
    const customImg = species?.image ? window.AquariumModLoader.loadImage(species.image) : null;
    const imageFacesLeft = customImg && species?.facing === "left";
    const flipX = fish.facingRight ? (imageFacesLeft ? -1 : 1) : (imageFacesLeft ? 1 : -1);
    ctx.scale(flipX, 1);
    ctx.rotate(fish.tilt * (fish.facingRight ? 1 : -1));

    if (customImg) {
      // Animasi mengembang/bergoyang halus untuk sprite mod (selalu 100% solid opaque!)
      ctx.globalAlpha = 1;
      const bob = 1 + Math.sin(fish.swimPhase) * 0.04;
      const aspect = customImg.naturalWidth / Math.max(1, customImg.naturalHeight);
      const drawW = size * 1.45 * aspect * bob;
      const drawH = size * 1.45 / bob;
      ctx.drawImage(customImg, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      drawProceduralFish(ctx, size, species, fish);
    }

    ctx.restore();

    // Label kecil untuk mutasi (Emas / Shiny)
    if (fish.mutation) {
      ctx.save();
      ctx.font = "800 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      const mLabel = fish.mutation === "shiny" ? "✨ SHINY" : "🌟 EMAS";
      const labelY = fish.y - size * 0.72 - (fish.isVisitor && (rarity === "epic" || rarity === "legend" || rarity === "gila") ? 13 : 0);
      ctx.fillStyle = "rgba(5, 20, 32, 0.72)";
      ctx.fillText(mLabel, fish.x + 1, labelY + 1);
      ctx.fillStyle = fish.mutation === "shiny" ? `hsl(${(time * 220) % 360}, 100%, 78%)` : "#fde047";
      ctx.fillText(mLabel, fish.x, labelY);
      ctx.restore();
    }

    // Label kecil di atas pengunjung langka (Epic / Legend / Gila Kamuuu)
    if (fish.isVisitor && (rarity === "epic" || rarity === "legend" || rarity === "gila")) {
      ctx.save();
      ctx.font = rarity === "gila" ? "800 12px 'Segoe UI', sans-serif" : "700 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      const label = rarity === "gila" ? "★ GILA KAMUUU! ★" : (tierInfo?.label || rarity.toUpperCase());
      ctx.fillStyle = "rgba(5, 20, 32, 0.65)";
      ctx.fillText(label, fish.x + 1, fish.y - size * 0.72 + 1);
      ctx.fillStyle = rarity === "gila" ? `hsl(${(time * 180) % 360}, 100%, 76%)` : (tierInfo?.color || "#fff");
      ctx.fillText(label, fish.x, fish.y - size * 0.72);
      ctx.restore();
    }
  }

  function drawFood(ctx, food, mod) {
    const imgSrc = mod.items?.foodImage;
    const img = imgSrc ? window.AquariumModLoader.loadImage(imgSrc) : null;
    ctx.save();
    ctx.translate(food.x, food.y);
    if (img) {
      ctx.drawImage(img, -9, -9, 18, 18);
    } else {
      ctx.fillStyle = mod.interaction?.foodColor || "#b87439";
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 232, 190, 0.65)";
      ctx.beginPath();
      ctx.arc(-1.8, -1.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCoin(ctx, coin, time, mod) {
    const alpha = coin.life < 3 ? Math.max(0.25, Math.abs(Math.sin(time * 10))) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(coin.x, coin.y);

    const imgSrc = coin.type === "diamond" ? mod.items?.diamondImage : mod.items?.coinImage;
    const img = imgSrc ? window.AquariumModLoader.loadImage(imgSrc) : null;
    if (img) {
      const sz = coin.type === "diamond" ? 32 : 28;
      ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
      return;
    }

    if (coin.type === "lightning") {
      const pulse = 1 + Math.sin(time * 8 + coin.phase) * 0.14;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "rgba(250, 204, 21, 0.34)";
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = "16px 'Segoe UI Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚡", 0, 1);
    } else if (coin.type === "diamond") {
      const pulse = 1 + Math.sin(time * 5 + coin.phase) * 0.08;
      ctx.scale(pulse, pulse);
      // Halo
      ctx.fillStyle = "rgba(124, 232, 255, 0.28)";
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      // Diamond polygon
      ctx.fillStyle = "#5ee7ff";
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(13, -3);
      ctx.lineTo(0, 14);
      ctx.lineTo(-13, -3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ccf8ff";
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(6, -3);
      ctx.lineTo(0, 2);
      ctx.lineTo(-6, -3);
      ctx.closePath();
      ctx.fill();
    } else {
      const spin = 0.65 + Math.abs(Math.cos(coin.phase)) * 0.35;
      ctx.scale(spin, 1);
      ctx.fillStyle = "rgba(255, 212, 92, 0.28)";
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f5b82e";
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe27a";
      ctx.beginPath();
      ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c98b14";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", 0, 0.5);
    }
    ctx.restore();
  }

  function drawSnail(ctx, snail, sandY, mod) {
    ctx.save();
    ctx.translate(snail.x, sandY - 2);
    ctx.scale(snail.facingRight ? 1 : -1, 1);

    const imgSrc = mod.items?.snailImage;
    const img = imgSrc ? window.AquariumModLoader.loadImage(imgSrc) : null;
    if (img) {
      ctx.drawImage(img, -28, -42, 56, 46);
      ctx.restore();
      return;
    }

    const bob = Math.sin(snail.phase) * 1.4;
    // Badan siput
    ctx.fillStyle = "#f2c6a0";
    ctx.beginPath();
    ctx.ellipse(0, -5, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Kepala & antena
    ctx.beginPath();
    ctx.arc(17, -9 + bob * 0.4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e0a980";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(20, -15); ctx.lineTo(25, -24 + bob);
    ctx.moveTo(15, -16); ctx.lineTo(18, -26 - bob * 0.5);
    ctx.stroke();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(25, -24 + bob, 2.2, 0, Math.PI * 2);
    ctx.arc(18, -26 - bob * 0.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Cangkang spiral
    ctx.fillStyle = "#b56952";
    ctx.beginPath();
    ctx.arc(-6, -15 + bob * 0.3, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f7cfb6";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-6, -15 + bob * 0.3, 8.5, 0.3, Math.PI * 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-6, -15 + bob * 0.3, 3.8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawBubbles(ctx, bubbles) {
    ctx.save();
    bubbles.forEach((b) => {
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = "#e0faff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawRipples(ctx, ripples) {
    ctx.save();
    ripples.forEach((r) => {
      ctx.globalAlpha = r.alpha;
      ctx.strokeStyle = "#e8fdff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    ctx.save();
    particles.forEach((p) => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      if (p.kind === "heart") {
        ctx.fillStyle = p.color || "#ff7da8";
        ctx.font = `${Math.round(p.size + 4)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("♥", p.x, p.y);
      } else {
        ctx.fillStyle = p.color || "#fff4a3";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function drawFloatingTexts(ctx, texts) {
    ctx.save();
    texts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = "bold 15px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0, 20, 32, 0.5)";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.restore();
  }

  function drawEntranceEffect(ctx, width, height, entrance, time) {
    if (!entrance) return;
    const p = Math.min(1, entrance.elapsed / Math.max(0.1, entrance.duration));
    const fadeIn = Math.min(1, p * 4);
    const fadeOut = Math.max(0, 1 - Math.max(0, (p - 0.65) / 0.35));
    const alpha = Math.min(fadeIn, fadeOut);
    const kind = entrance.type || "rainbow_flash";
    const cx = entrance.x ?? width * 0.5;
    const cy = entrance.y ?? height * 0.45;

    ctx.save();
    if (kind === "naga_samudra" || kind === "lightning_portal") {
      // Animasi sinematik frame PNG asli: Portal Gunungan Emas → Kebangkitan Naga Samudra!
      ctx.fillStyle = `rgba(4, 18, 42, ${alpha * 0.62})`;
      ctx.fillRect(0, 0, width, height);
      const frameIdx = Math.min(5, Math.max(1, Math.floor((p < 0.55 ? p / 0.55 : (p - 0.55) / 0.45) * 5) + 1));
      const fxSrc = p < 0.55
        ? `mods/effects/naga_portal_${frameIdx}.png`
        : `mods/effects/naga_rise_${frameIdx}.png`;
      const fxImg = window.AquariumModLoader.loadImage(fxSrc);
      if (fxImg) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.min(1, alpha * 1.15);
        const fh = Math.min(height * 0.62, 340);
        const fw = (fxImg.naturalWidth / Math.max(1, fxImg.naturalHeight)) * fh;
        ctx.drawImage(fxImg, width * 0.5 - fw / 2, height * 0.52 - fh / 2, fw, fh);
        ctx.restore();
      }
      if (p < 0.45 && Math.sin(time * 38) > 0.25) {
        ctx.strokeStyle = `rgba(255, 252, 210, ${alpha})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        let bx = width * 0.5 + (Math.random() - 0.5) * 180;
        let by = 0;
        ctx.moveTo(bx, by);
        for (let s = 1; s <= 5; s++) {
          bx += (Math.random() - 0.5) * 65;
          by = (height * 0.58) * (s / 5);
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
    } else if (kind === "lewiatan_tuna") {
      // Pusaran air & semburan raksasa dari frame PNG asli!
      ctx.fillStyle = `rgba(6, 22, 58, ${alpha * 0.55})`;
      ctx.fillRect(0, 0, width, height);
      const pImg = window.AquariumModLoader.loadImage("mods/effects/pusaran_air.png");
      const sImg = window.AquariumModLoader.loadImage("mods/effects/semburan_air.png");
      if (pImg) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = alpha;
        const sz = 220 + p * 180;
        ctx.drawImage(pImg, width * 0.5 - sz / 2, height * 0.58 - sz / 2, sz, sz * 0.9);
        ctx.restore();
      }
      if (sImg) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = alpha * Math.sin(p * Math.PI);
        const sh = Math.min(height * 0.65, 340);
        const sw = (sImg.naturalWidth / Math.max(1, sImg.naturalHeight)) * sh;
        ctx.drawImage(sImg, width * 0.5 - sw / 2, height * 0.62 - sh, sw, sh);
        ctx.restore();
      }
    } else if (kind === "putri_cahaya") {
      // Tirai cahaya vertikal turun + Portal Gunungan Emas + Cahaya Naga!
      ctx.fillStyle = `rgba(14, 34, 68, ${alpha * 0.35})`;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 7; i++) {
        const rx = width * ((i + 0.5) / 7);
        const h = Math.min(height, p * height * 1.6);
        const g = ctx.createLinearGradient(rx, 0, rx, h);
        g.addColorStop(0, `rgba(255, 250, 210, ${alpha * 0.55})`);
        g.addColorStop(1, "rgba(255, 250, 210, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(rx - 28, 0, 56, h);
      }
      const glowImg = window.AquariumModLoader.loadImage("mods/effects/cahaya_naga.png");
      if (glowImg) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = alpha * 0.95;
        const sz = 240 + Math.sin(p * Math.PI) * 110;
        ctx.drawImage(glowImg, width * 0.5 - sz / 2, height * 0.5 - sz / 2, sz, sz);
        ctx.restore();
      }
      const portImg = window.AquariumModLoader.loadImage("mods/effects/portal_emas.png");
      if (portImg) {
        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.rotate(time * 0.8);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = alpha;
        const sz = 180 + p * 80;
        ctx.drawImage(portImg, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }
    } else if (kind === "pari_batara") {
      // Garis biru memindai tangki kiri→kanan + Portal Emas + kilatan putih!
      const portImg = window.AquariumModLoader.loadImage("mods/effects/portal_emas.png");
      if (portImg) {
        ctx.save();
        ctx.translate(width * 0.5, height * 0.48);
        ctx.rotate(-time * 1.1);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = alpha * 0.9;
        const sz = 190 + Math.sin(p * Math.PI) * 100;
        ctx.drawImage(portImg, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }
      const scanX = p * (width + 180) - 90;
      const g = ctx.createLinearGradient(scanX - 90, 0, scanX + 40, 0);
      g.addColorStop(0, "rgba(56, 189, 248, 0)");
      g.addColorStop(0.75, `rgba(125, 211, 252, ${alpha * 0.78})`);
      g.addColorStop(1, `rgba(255, 255, 255, ${alpha * 0.95})`);
      ctx.fillStyle = g;
      ctx.fillRect(scanX - 90, 0, 130, height);
    } else if (kind === "penelan_taring" || kind === "abyss_darkness") {
      // Lampu tangki meredup + pusaran_merah.png berputar + sepasang mata merah menyala + snap!
      ctx.fillStyle = `rgba(2, 4, 18, ${alpha * 0.88})`;
      ctx.fillRect(0, 0, width, height);
      const redImg = window.AquariumModLoader.loadImage("mods/effects/pusaran_merah.png");
      if (redImg) {
        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.rotate(time * 2.2);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = alpha * 0.95;
        const sz = 220 + Math.sin(p * Math.PI) * 140;
        ctx.drawImage(redImg, -sz / 2, -sz * 0.34, sz, sz * 0.68);
        ctx.restore();
      }
      const eyeAlpha = alpha * Math.max(0, 1 - Math.max(0, p - 0.5) * 1.6);
      ctx.fillStyle = `rgba(255, 50, 85, ${eyeAlpha})`;
      ctx.beginPath();
      ctx.arc(width * 0.5 - 38, height * 0.46, 10, 0, Math.PI * 2);
      ctx.arc(width * 0.5 + 38, height * 0.46, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "belut_tengkorak") {
      // Gelap ungu + ledakan retakan_ungu.png asli!
      ctx.fillStyle = `rgba(18, 4, 34, ${alpha * 0.72})`;
      ctx.fillRect(0, 0, width, height);
      const crackImg = window.AquariumModLoader.loadImage("mods/effects/retakan_ungu.png");
      if (crackImg) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.min(1, alpha * 1.1);
        const sz = 240 + p * 180;
        ctx.drawImage(crackImg, width * 0.5 - sz / 2, height * 0.55 - sz * 0.32, sz, sz * 0.64);
        ctx.restore();
      }
    } else if (kind === "piranha_peti") {
      // Portal gelap api ungu-merah + koin meletup!
      ctx.fillStyle = `rgba(18, 6, 22, ${alpha * 0.58})`;
      ctx.fillRect(0, 0, width, height);
      const pImg = window.AquariumModLoader.loadImage("mods/effects/portal_gelap.png");
      if (pImg) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = alpha;
        const sz = 200 + Math.sin(p * Math.PI) * 130;
        ctx.drawImage(pImg, width * 0.5 - sz / 2, height * 0.56 - sz * 0.45, sz, sz * 0.85);
        ctx.restore();
      }
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI * 0.15 - (i / 11) * Math.PI * 0.7;
        const dist = p * 240;
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
        ctx.beginPath();
        ctx.arc(width * 0.5 + Math.cos(ang) * dist, height * 0.6 - 20 + Math.sin(ang) * dist, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === "jurang_hampa") {
      // Asap hitam-ungu menyatu (asap_ungu.png) + inversi singkat!
      ctx.fillStyle = `rgba(8, 2, 18, ${alpha * 0.82})`;
      ctx.fillRect(0, 0, width, height);
      const smokeImg = window.AquariumModLoader.loadImage("mods/effects/asap_ungu.png");
      if (smokeImg) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.min(1, alpha * 1.15);
        const sz = 260 + p * 180;
        ctx.drawImage(smokeImg, width * 0.5 - sz / 2, height * 0.52 - sz * 0.3, sz, sz * 0.6);
        ctx.restore();
      }
    } else if (kind === "raja_agar") {
      // Efek puding boing-boing pink lembut di pasir
      const bounce = Math.abs(Math.sin(p * Math.PI * 2.5)) * (1 - p) * 180;
      const sx = width * 0.5;
      const sy = height - 80 - bounce;
      ctx.fillStyle = `rgba(253, 164, 175, ${alpha * 0.6})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 74 + (bounce < 20 ? 18 : 0), 46 - (bounce < 20 ? 12 : 0), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.font = "900 28px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BOING!", sx, sy - 64);
    } else if (kind === "buntal_plongo") {
      // 3 ketukan pop mengembang dari kecil ke raksasa
      const step = Math.min(3, Math.floor(p * 4) + 1);
      const pr = step * 52;
      ctx.strokeStyle = `rgba(253, 224, 71, ${alpha * 0.9})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.45, pr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 250, 200, ${alpha})`;
      ctx.font = "900 28px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(step === 3 ? "POP!! 🎈" : "POP!", width * 0.5, height * 0.45 - pr * 0.55);
    } else if (kind === "lele_roti") {
      // Teks BONK komik di sisi tangki
      const bx = cx < width * 0.5 ? 90 : width - 90;
      const by = cy;
      ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(bx, by, 28 + p * 70, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 243, 196, ${alpha})`;
      ctx.font = "900 32px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BONK!", bx, by - 26);
    } else if (kind === "bebek_disko" || kind === "bubble_party") {
      // Lampu sorot warna-warni menyapu tangki + confetti gelembung pecah
      for (let i = 0; i < 4; i++) {
        const ang = Math.sin(time * 3 + i * 1.4) * 0.6;
        ctx.save();
        ctx.translate(width * ((i + 0.5) / 4), 0);
        ctx.rotate(ang);
        ctx.fillStyle = `hsla(${(i * 90 + time * 180) % 360}, 100%, 68%, ${alpha * 0.25})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-90, height);
        ctx.lineTo(90, height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 24; i++) {
        const bx = ((i * 97 + Math.sin(time * 2 + i) * 40) % width + width) % width;
        const by = height - ((p * height * 1.45 + i * 70) % (height + 160)) + 60;
        const br = 12 + (i % 5) * 9;
        ctx.strokeStyle = `hsla(${(i * 35 + time * 140) % 360}, 95%, 80%, ${alpha * 0.9})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (kind === "meteor_rain") {
      ctx.fillStyle = `rgba(24, 12, 48, ${alpha * 0.36})`;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 14; i++) {
        const progress = (p * 1.6 + i * 0.08) % 1;
        const sx = (width * ((i * 0.13) % 1.2)) - progress * 260 + 180;
        const sy = progress * (height + 120) - 60;
        const hue = (i * 42 + time * 180) % 360;
        const mg = ctx.createLinearGradient(sx, sy, sx + 75, sy - 75);
        mg.addColorStop(0, `hsla(${hue}, 100%, 75%, ${alpha})`);
        mg.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = mg;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 75, sy - 75);
        ctx.stroke();
      }
    } else {
      const ringR = p * Math.max(width, height) * 0.75;
      const hue = (time * 240) % 360;
      ctx.strokeStyle = `hsla(${hue}, 100%, 70%, ${alpha * 0.8})`;
      ctx.lineWidth = 18 * (1 - p) + 4;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawVillagersOnly(ctx, roadY, villagers) {
    (villagers || []).forEach((v) => {
      const vx = Math.round(v.x);
      const vy = Math.round(roadY);
      const bob = v.state === "walk" ? Math.abs(Math.round(Math.sin(v.walkPhase) * 3)) : 0;
      const img = v.image ? window.AquariumModLoader.loadImage(v.image) : null;

      ctx.save();
      // Bayangan kaki lembut
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.beginPath();
      ctx.ellipse(vx, vy + 1, v.isAnimal ? 12 : 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (img) {
        const th = v.spriteHeight || 52;
        const tw = Math.round((img.naturalWidth / Math.max(1, img.naturalHeight)) * th);
        const facesLeft = v.facing === "left";
        const flip = v.dir >= 0 ? (facesLeft ? -1 : 1) : (facesLeft ? 1 : -1);
        ctx.save();
        ctx.translate(vx, vy - bob);
        ctx.scale(flip, 1);
        ctx.drawImage(img, -tw / 2, -th, tw, th);
        ctx.restore();
      } else {
        ctx.fillStyle = v.shirtColor || "#2a9d8f";
        ctx.fillRect(vx - 6, vy - 20 - bob, 12, 14);
        ctx.fillStyle = v.skinColor || "#e0a980";
        ctx.fillRect(vx - 5, vy - 30 - bob, 10, 10);
      }

      if (v.chatTimer > 0 && v.chatText) {
        ctx.font = "bold 11px 'Segoe UI', sans-serif";
        const tw = ctx.measureText(v.chatText).width;
        const bw = tw + 12;
        const bx = Math.round(vx - bw / 2);
        const by = vy - (v.spriteHeight || 52) - 24 - bob;
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.fillRect(bx, by, bw, 19);
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx, by, bw, 19);
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(v.chatText, vx, by + 10);
      }
      ctx.restore();
    });
  }

  function drawTimeAndWeatherOverlay(ctx, width, height, surfaceY, time, weather, timePhase) {
    ctx.save();
    // 1. Overlay fase waktu (pagi / siang / sore / senja / malam / tengah_malam)
    if (timePhase === "pagi") {
      ctx.fillStyle = "rgba(255, 226, 170, 0.14)";
      ctx.fillRect(0, 0, width, height);
    } else if (timePhase === "sore") {
      ctx.fillStyle = "rgba(255, 175, 95, 0.16)";
      ctx.fillRect(0, 0, width, height);
    } else if (timePhase === "senja") {
      ctx.fillStyle = "rgba(235, 94, 70, 0.24)";
      ctx.fillRect(0, 0, width, height);
    } else if (timePhase === "malam") {
      ctx.fillStyle = "rgba(10, 22, 58, 0.42)";
      ctx.fillRect(0, 0, width, height);
      // Kunang-kunang / bintang kecil berkilau lembut
      for (let i = 0; i < 12; i++) {
        const fx = ((i * 131 + Math.sin(time * 0.7 + i) * 35) % width + width) % width;
        const fy = 28 + ((i * 47) % Math.max(60, surfaceY - 10));
        ctx.fillStyle = `rgba(255, 248, 175, ${0.35 + Math.abs(Math.sin(time * 2.5 + i)) * 0.6})`;
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (timePhase === "tengah_malam") {
      ctx.fillStyle = "rgba(4, 10, 32, 0.6)";
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 18; i++) {
        const fx = ((i * 113) % width);
        const fy = 18 + ((i * 39) % Math.max(50, surfaceY - 24));
        ctx.fillStyle = `rgba(255, 255, 240, ${0.3 + Math.abs(Math.sin(time * 1.8 + i * 2)) * 0.65})`;
        ctx.fillRect(fx, fy, 2, 2);
      }
    }

    // 2. Efek visual cuaca (10 cuaca!)
    if (weather === "panas") {
      ctx.fillStyle = "rgba(255, 200, 90, 0.16)";
      ctx.fillRect(0, 0, width, height);
    } else if (weather === "kemarau") {
      ctx.fillStyle = "rgba(218, 165, 90, 0.14)";
      ctx.fillRect(0, 0, width, height);
    } else if (weather === "berawan") {
      ctx.fillStyle = "rgba(100, 116, 139, 0.18)";
      ctx.fillRect(0, 0, width, height);
    } else if (weather === "berkabut") {
      const fog = ctx.createLinearGradient(0, 0, 0, surfaceY + 80);
      fog.addColorStop(0, "rgba(226, 238, 245, 0.45)");
      fog.addColorStop(1, "rgba(226, 238, 245, 0.08)");
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, width, height);
    } else if (weather === "berangin") {
      ctx.fillStyle = "rgba(180, 220, 235, 0.08)";
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 10; i++) {
        const lx = ((time * 190 + i * 160) % (width + 120)) - 60;
        const ly = 30 + ((i * 59) % Math.max(80, surfaceY));
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 42, ly + 4);
        ctx.stroke();
      }
    }

    const isRain = ["hujan", "hujan_deras", "hujan_badai", "hujan_petir"].includes(weather);
    if (isRain) {
      const darkAmt = weather === "hujan" ? 0.14 : weather === "hujan_deras" ? 0.24 : 0.34;
      ctx.fillStyle = `rgba(12, 24, 48, ${darkAmt})`;
      ctx.fillRect(0, 0, width, height);

      const count = weather === "hujan" ? 36 : weather === "hujan_deras" ? 72 : 105;
      const slant = weather === "hujan_badai" || weather === "hujan_petir" ? 12 : 4;
      const spd = weather === "hujan" ? 320 : 480;
      ctx.strokeStyle = "rgba(210, 238, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const rx = ((i * 73 + time * (slant * 24)) % (width + 80)) - 40;
        const ry = ((i * 97 + time * spd) % (surfaceY + 40)) - 20;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - slant, ry + 16);
      }
      ctx.stroke();

      // Kilatan petir sesekali saat hujan_petir
      if (weather === "hujan_petir" && Math.sin(time * 0.9) > 0.97) {
        ctx.fillStyle = "rgba(255, 255, 240, 0.42)";
        ctx.fillRect(0, 0, width, height);
      }
    }
    ctx.restore();
  }

  function render(ctx, width, height, state) {
    const { time, surfaceY = 148, roadY = surfaceY - 22, sandY, mod, unlockedDecors, fishes, villagers, foods, coins, snails, bubbles, ripples, particles, floatingTexts, entrance, wallpaperMode, weather = "cerah", timePhase = "siang" } = state;
    ensureScenery(width, mod.theme?.plantCount ?? 0);
    ctx.imageSmoothingEnabled = false;

    if (wallpaperMode) {
      ctx.clearRect(0, 0, width, height);
    }

    // Getaran kamera halus untuk animasi kemunculan Rate Gila!
    ctx.save();
    if (entrance && ["lewiatan_tuna", "naga_samudra", "penelan_taring", "lele_roti", "lightning_portal", "abyss_darkness"].includes(entrance.type)) {
      const p = entrance.elapsed / Math.max(0.1, entrance.duration);
      const amp = (1 - p) * (entrance.type === "lele_roti" ? 7 : 5);
      ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
    }

    // Default latar desa bersih bila backgroundImage kosong (agar tidak pernah fallback ke kotak prosedural!)
    const bgSrc = mod.theme?.backgroundImage || "mods/backgrounds/desa_darat.png";
    const bgImg = wallpaperMode ? null : window.AquariumModLoader.loadImage(bgSrc);

    if (wallpaperMode) {
      // Mode Wallpaper Transparan: hanya ikan, karakter desa, gelembung, tanaman & dekorasi!
      drawVillagersOnly(ctx, roadY, villagers);
      drawBubbles(ctx, bubbles);
      drawPlants(ctx, width, sandY, time, mod);
    } else if (bgImg) {
      const isPanorama = bgImg.naturalWidth / Math.max(1, bgImg.naturalHeight) > 2.5;
      if (isPanorama) {
        // 1. Air sungai dinamis di bawah panorama (100% bebas ikan statis!)
        drawBackground(ctx, width, height, surfaceY, sandY, time, { ...mod, theme: { ...mod.theme, backgroundImage: "" } });

        // 2. Langit tropis pengisi paling atas jika layar sangat tinggi/portrait (mobile!)
        const scale = Math.max(width / bgImg.naturalWidth, surfaceY / bgImg.naturalHeight);
        const dw = bgImg.naturalWidth * scale;
        const dh = bgImg.naturalHeight * scale;
        const dx = (width - dw) / 2;
        const dy = surfaceY - dh + 6;
        if (dy > 0) {
          const sky = ctx.createLinearGradient(0, 0, 0, dy + 8);
          sky.addColorStop(0, "#46a6e6");
          sky.addColorStop(1, "#79c7f2");
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, width, dy + 8);
        }
        ctx.drawImage(bgImg, dx, dy, dw, dh);

        // Karakter desa & hewan hidup berjalan tepat di atas jalan tanah desa!
        drawVillagersOnly(ctx, roadY, villagers);
        drawBubbles(ctx, bubbles);
        drawPlants(ctx, width, sandY, time, mod);
        drawSand(ctx, width, height, sandY, time, mod);
      } else {
        // Background kustom penuh dari user
        const scale = Math.max(width / bgImg.naturalWidth, height / bgImg.naturalHeight);
        const dw = bgImg.naturalWidth * scale;
        const dh = bgImg.naturalHeight * scale;
        const dx = (width - dw) / 2;
        const dy = (height - dh) / 2;
        ctx.drawImage(bgImg, dx, dy, dw, dh);
        drawVillagersOnly(ctx, roadY, villagers);
        drawBubbles(ctx, bubbles);
        if ((mod.theme?.plantCount ?? 0) > 0) drawPlants(ctx, width, sandY, time, mod);
      }
    } else {
      drawBackground(ctx, width, height, surfaceY, sandY, time, mod);
      drawLandAndSky(ctx, width, surfaceY, time, villagers);
      drawBubbles(ctx, bubbles);
      drawPlants(ctx, width, sandY, time, mod);
      drawSand(ctx, width, height, sandY, time, mod);
    }

    drawDecorations(ctx, width, sandY, time, mod, unlockedDecors);

    // Pelet makanan
    foods.forEach((f) => drawFood(ctx, f, mod));

    // Ikan (diurutkan berdasarkan ukuran supaya ikan besar terlihat megah di depan)
    fishes.forEach((fish) => {
      const sp = window.AquariumModLoader.getSpeciesById(fish.speciesId);
      drawFish(ctx, fish, sp, time, mod);
    });

    // Siput kolektor di dasar
    snails.forEach((s) => drawSnail(ctx, s, sandY, mod));

    // Koin & berlian di depan agar mudah terlihat & diklik
    coins.forEach((c) => drawCoin(ctx, c, time, mod));

    // Efek interaksi
    drawRipples(ctx, ripples);
    drawParticles(ctx, particles);
    drawFloatingTexts(ctx, floatingTexts);

    // Overlay waktu (pagi/siang/sore/senja/malam/tengah_malam) & 10 cuaca hidup!
    if (!wallpaperMode) {
      drawTimeAndWeatherOverlay(ctx, width, height, surfaceY, time, weather, timePhase);
    }

    // Animasi kemunculan spesial ikan Gila Kamuuu!
    drawEntranceEffect(ctx, width, height, entrance, time);
    ctx.restore();
  }

  return { render, initScenery };
})();
