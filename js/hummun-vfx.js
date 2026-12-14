window.HummunVFX = (function () {
  const customVfxList = [];

  function spawn(vfxType, cx, cy, rPx = 50, color = "#a78bfa", extra = {}) {
    if (!vfxType) return;

    if (vfxType === "meteor_shower") {
      const count = 10;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * Math.max(45, rPx * 0.82);
        const tx = cx + Math.cos(ang) * dist;
        const ty = cy + Math.sin(ang) * dist;
        customVfxList.push({
          type: "meteor",
          delay: i * 3,
          x: tx - 280 - Math.random() * 130,
          y: ty - 360 - Math.random() * 140,
          tx,
          ty,
          speed: 23 + Math.random() * 6,
          size: 10 + Math.random() * 6,
          color: i % 2 === 0 ? "#f97316" : "#ef4444"
        });
      }
    } else if (vfxType === "fire_burst") {
      customVfxList.push({
        type: "fire_explosion",
        x: cx,
        y: cy,
        maxR: Math.max(48, rPx),
        timer: 34,
        maxTimer: 34,
        color: color || "#f97316"
      });
    } else if (vfxType === "blade_storm") {
      const blades = [];
      const maxR = Math.max(50, rPx);
      for (let i = 0; i < 20; i++) {
        blades.push({
          orbitR: 16 + Math.random() * (maxR - 16),
          angle: (i / 20) * Math.PI * 2,
          rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.18 + Math.random() * 0.14),
          len: 14 + Math.random() * 10
        });
      }
      customVfxList.push({ type: "blade_storm", x: cx, y: cy, blades, timer: 44, maxTimer: 44, color });
    } else if (vfxType === "solar_pillar" || vfxType === "divine_smite") {
      customVfxList.push({
        type: "solar_pillar",
        x: cx,
        y: cy,
        radius: Math.max(36, rPx * 0.65),
        timer: 36,
        maxTimer: 36,
        isCross: vfxType === "divine_smite",
        color: color || "#fde047"
      });
    } else if (vfxType === "void_tentacles" || vfxType === "nature_vines") {
      const tendrils = [];
      const isNature = vfxType === "nature_vines";
      for (let i = 0; i < 12; i++) {
        tendrils.push({
          baseAng: (i / 12) * Math.PI * 2,
          len: Math.max(44, rPx * 0.88),
          phase: Math.random() * Math.PI * 2
        });
      }
      customVfxList.push({
        type: "tentacles",
        x: cx,
        y: cy,
        tendrils,
        isNature,
        timer: 44,
        maxTimer: 44,
        color: isNature ? "#22c55e" : (color || "#a855f7")
      });
    } else if (vfxType === "frost_nova" || vfxType === "ice_shard") {
      const crystals = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        crystals.push({
          angle: a,
          dist: 12 + Math.random() * Math.max(40, rPx * 0.85),
          size: 8 + Math.random() * 8
        });
      }
      customVfxList.push({ type: "frost_crystals", x: cx, y: cy, crystals, timer: 38, maxTimer: 38, color: color || "#38bdf8" });
    } else if (vfxType === "necrotic_skull") {
      customVfxList.push({ type: "necrotic_spiral", x: cx, y: cy, timer: 36, maxTimer: 36, color: color || "#c084fc" });
    } else if (vfxType === "psychic_wave") {
      customVfxList.push({ type: "psychic_rings", x: cx, y: cy, timer: 34, maxTimer: 34, color: color || "#e879f9" });
    } else if (vfxType === "acid_splash") {
      const bubbles = [];
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * Math.max(36, rPx * 0.8);
        bubbles.push({
          x: cx + Math.cos(a) * d,
          y: cy + Math.sin(a) * d,
          r: 4 + Math.random() * 8,
          vy: -0.4 - Math.random() * 0.8
        });
      }
      customVfxList.push({ type: "acid_bubbles", x: cx, y: cy, maxR: Math.max(40, rPx), bubbles, timer: 38, maxTimer: 38, color: color || "#4ade80" });
    } else if (vfxType === "water_wave") {
      customVfxList.push({ type: "water_surge", x: cx, y: cy, maxR: Math.max(55, rPx), timer: 36, maxTimer: 36, color: color || "#0ea5e9" });
    } else if (vfxType === "earth_quake") {
      const cracks = [];
      for (let i = 0; i < 8; i++) {
        const baseA = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const pts = [{ x: 0, y: 0 }];
        const segs = 4;
        const maxLen = Math.max(48, rPx * 0.9);
        for (let s = 1; s <= segs; s++) {
          const jitterA = baseA + (Math.random() - 0.5) * 0.45;
          const stepL = (maxLen / segs) * s;
          pts.push({ x: Math.cos(jitterA) * stepL, y: Math.sin(jitterA) * stepL });
        }
        cracks.push(pts);
      }
      customVfxList.push({ type: "earth_cracks", x: cx, y: cy, cracks, timer: 44, maxTimer: 44, color: color || "#d97706" });
    } else if (vfxType === "wind_gust") {
      customVfxList.push({ type: "wind_vortex", x: cx, y: cy, maxR: Math.max(48, rPx), timer: 34, maxTimer: 34, color: color || "#bae6fd" });
    } else if (vfxType === "aegis_shield") {
      customVfxList.push({ type: "aegis_dome", x: cx, y: cy, radius: 34, timer: 38, maxTimer: 38, color: color || "#38bdf8" });
    } else if (vfxType === "teleport_vortex") {
      customVfxList.push({ type: "teleport_gate", x: cx, y: cy, radius: 36, timer: 28, maxTimer: 28, color: color || "#67e8f9" });
    } else if (vfxType === "time_stop") {
      customVfxList.push({ type: "chrono_clock", x: cx, y: cy, radius: Math.max(65, rPx), timer: 50, maxTimer: 50, color: color || "#fde047" });
    } else if (vfxType === "lightning_arc") {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
        const dist = Math.max(35, rPx * 0.85);
        customVfxList.push({
          type: "static_arc",
          x1: cx,
          y1: cy,
          x2: cx + Math.cos(a) * dist,
          y2: cy + Math.sin(a) * dist,
          timer: 18,
          color: color || "#60a5fa"
        });
      }
    } else {
      // Orbe arcano expansivo por defecto
      customVfxList.push({
        type: "arcane_nova",
        x: cx,
        y: cy,
        maxR: Math.max(42, rPx),
        timer: 30,
        maxTimer: 30,
        color: color || "#a78bfa"
      });
    }
  }

  // =========================================================================
  // RAYO FRACTAL CON NÚCLEO BLANCO Y DESTELLOS
  // =========================================================================
  function drawFractalLightning(ctx, x1, y1, x2, y2, color, width = 3) {
    const segments = 12;
    const dx = (x2 - x1) / segments;
    const dy = (y2 - y1) / segments;
    const perpX = -dy * 0.48;
    const perpY = dx * 0.48;

    ctx.save();
    // Haz principal
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segments; i++) {
      const jitter = (Math.random() - 0.5) * 2.4;
      ctx.lineTo(x1 + dx * i + perpX * jitter, y1 + dy * i + perpY * jitter);
    }
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width + 4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.stroke();

    // Núcleo blanco incandescente
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.2, width * 0.48);
    ctx.stroke();

    // Arco secundario fino
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segments; i++) {
      const jitter = (Math.random() - 0.5) * 3.2;
      ctx.lineTo(x1 + dx * i + perpX * jitter, y1 + dy * i + perpY * jitter);
    }
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // MISIL MÁGICO: 3 DARDOS CURVOS EN ESPIRAL CON ESTELA ESTELAR
  // =========================================================================
  function drawMagicMissileDarts(ctx, player, target, progress, spawnParticlesFn) {
    const baseAng = Math.atan2(target.y - player.y, target.x - player.x);
    const perpX = -Math.sin(baseAng);
    const perpY = Math.cos(baseAng);

    [-1, 0, 1].forEach((lane, idx) => {
      const t = Math.min(1, Math.max(0, progress * 1.15 - idx * 0.07));
      const wave = Math.sin(t * Math.PI * 2.6 + idx) * (lane === 0 ? 24 : 74 * lane) * Math.sin(t * Math.PI);
      const cx = player.x + (target.x - player.x) * t + perpX * wave;
      const cy = player.y + (target.y - player.y) * t + perpY * wave;

      if (spawnParticlesFn) {
        spawnParticlesFn(cx, cy, 2, ["#c4b5fd", "#38bdf8", "#ffffff"], 0.2, 1.5, 2, 4.5, 13);
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(baseAng);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#8b5cf6";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-9, -5);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-9, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  // =========================================================================
  // ALIENTO DE DRAGÓN ELEMENTAL VOLUMÉTRICO (FUEGO, RAYO, FRÍO, VENENO, ÁCIDO)
  // =========================================================================
  function drawDragonBreath(ctx, e, spawnParticlesFn) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.angle);
    const alpha = Math.min(1, e.timer / 18);
    ctx.globalAlpha = alpha * 0.52;

    const grad = ctx.createLinearGradient(0, 0, e.lengthPx, 0);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.2, e.color);
    grad.addColorStop(0.75, e.color);
    grad.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, e.lengthPx, -0.52, 0.52);
    ctx.closePath();
    ctx.fill();

    // Ondas internas dentro del cono de aliento
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.globalAlpha = alpha * 0.38;
    const waveOffset = ((40 - e.timer) * 14) % e.lengthPx;
    ctx.beginPath();
    ctx.arc(0, 0, waveOffset, -0.45, 0.45);
    ctx.stroke();
    ctx.restore();

    // Si es aliento de relámpago, lanzar arcos eléctricos dentro del cono
    if (e.color === "#38bdf8" && e.timer % 3 === 0) {
      const a1 = e.angle + (Math.random() - 0.5) * 0.85;
      const d1 = e.lengthPx * (0.5 + Math.random() * 0.5);
      drawFractalLightning(ctx, e.x, e.y, e.x + Math.cos(a1) * d1, e.y + Math.sin(a1) * d1, "#38bdf8", 2.5);
    }

    if (spawnParticlesFn && e.timer % 2 === 0) {
      const pDist = Math.random() * e.lengthPx;
      const pAng = e.angle + (Math.random() - 0.5) * 0.95;
      spawnParticlesFn(
        e.x + Math.cos(pAng) * pDist,
        e.y + Math.sin(pAng) * pDist,
        6,
        [e.color, "#fef08a", "#ffffff"],
        1,
        5,
        3,
        9,
        20
      );
    }
  }

  // =========================================================================
  // AURAS ACTIVAS SOBRE LOS TOKENS (FURIA ROJA PALPITANTE, CASTIGO, MARCA, ETC.)
  // =========================================================================
  function drawUnitStatusAuras(ctx, u, spawnParticlesFn) {
    if (u.hp <= 0) return;
    const t = Date.now();

    // 1. FURIA DE BÁRBARO: AURA ROJA PALPITANTE CON LLAMAS ASCENDENTES
    if (u.raging) {
      const beat = Math.sin(t * 0.012); // Latido rápido
      const pulseR = u.radius + 7 + beat * 5;
      ctx.save();

      // Resplandor radial carmesí palpitante
      const auraGrad = ctx.createRadialGradient(u.x, u.y, u.radius * 0.4, u.x, u.y, pulseR + 16);
      auraGrad.addColorStop(0, "rgba(239, 68, 68, 0.08)");
      auraGrad.addColorStop(0.65, `rgba(220, 38, 38, ${0.32 + beat * 0.14})`);
      auraGrad.addColorStop(1, "rgba(220, 38, 38, 0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(u.x, u.y, pulseR + 16, 0, Math.PI * 2);
      ctx.fill();

      // Anillo exterior rojo vivo palpitante
      ctx.beginPath();
      ctx.arc(u.x, u.y, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = beat > 0 ? "#ef4444" : "#fca5a5";
      ctx.lineWidth = 2.8 + beat * 0.8;
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 16;
      ctx.stroke();

      // Segundo anillo de ondas de ira
      ctx.beginPath();
      ctx.arc(u.x, u.y, u.radius + 14 - beat * 3, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(248, 113, 113, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.restore();

      // Chispas rojas subiendo constantemente mientras está en Furia
      if (spawnParticlesFn && Math.random() < 0.35) {
        const ang = Math.random() * Math.PI * 2;
        const px = u.x + Math.cos(ang) * (u.radius * 0.85);
        const py = u.y + Math.sin(ang) * (u.radius * 0.85);
        spawnParticlesFn(px, py, 1, ["#ef4444", "#dc2626", "#fca5a5"], 0.3, 1.4, 2, 4.5, 16);
      }
    }

    // 2. CASTIGO DIVINO PREPARADO: AURA DORADA RADIANTE
    if (u.smiteReady) {
      const pulse = Math.sin(t * 0.009) * 3;
      ctx.save();
      ctx.beginPath();
      ctx.arc(u.x, u.y, u.radius + 6 + pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.2;
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();
    }

    // 3. MARCA DEL CAZADOR / MALEFICIO: ANILLO RÚNICO GIRATORIO
    if (u.huntersMark || u.hexActive) {
      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.rotate(t * 0.003);
      ctx.beginPath();
      ctx.arc(0, 0, u.radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = u.hexActive ? "#c084fc" : "#34d399";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.restore();
    }

    // 4. POSTURA DE ESQUIVAR: ESCUDO DE VIENTO AZUL
    if (u.dodging || u.shieldSpellBonus) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(u.x, u.y, u.radius + 7, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // =========================================================================
  // ACTUALIZACIÓN Y DIBUJO DE TODOS LOS EFECTOS DE HECHIZOS EN ESCENA
  // =========================================================================
  function updateAndDraw(ctx, helpers) {
    for (let i = customVfxList.length - 1; i >= 0; i--) {
      const v = customVfxList[i];

      if (v.type === "meteor") {
        if (v.delay > 0) { v.delay--; continue; }
        const dx = v.tx - v.x;
        const dy = v.ty - v.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= v.speed) {
          helpers.triggerShake(13, 9);
          helpers.pushShockwave({ x: v.tx, y: v.ty, r: 6, maxR: 66, color: v.color, alpha: 1, lineWidth: 4 });
          helpers.spawnParticles(v.tx, v.ty, 26, [v.color, "#fef08a", "#ffffff"], 1.5, 7.5, 2, 6, 25);
          helpers.pushScorch({ x: v.tx, y: v.ty, radius: 36, color: v.color, alpha: 0.9 });
          customVfxList.splice(i, 1);
          continue;
        }

        v.x += (dx / dist) * v.speed;
        v.y += (dy / dist) * v.speed;
        const ang = Math.atan2(dy, dx);
        helpers.spawnParticles(v.x, v.y, 2, [v.color, "#fef08a", "#64748b"], 0.4, 2, 3, 7, 14);

        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(ang);
        const grad = ctx.createLinearGradient(-82, 0, 14, 0);
        grad.addColorStop(0, "rgba(249, 115, 22, 0)");
        grad.addColorStop(0.55, v.color);
        grad.addColorStop(1, "#fef08a");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-82, -v.size * 0.45);
        ctx.lineTo(14, 0);
        ctx.lineTo(-82, v.size * 0.45);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#1c1917";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, v.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

      } else if (v.type === "fire_explosion") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        const curR = v.maxR * Math.sin(p * (Math.PI / 2));
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.85;
        const grad = ctx.createRadialGradient(v.x, v.y, 4, v.x, v.y, curR);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.3, "#fde047");
        grad.addColorStop(0.65, v.color);
        grad.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(v.x, v.y, curR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

      } else if (v.type === "blade_storm") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const alpha = Math.min(1, v.timer / 12);
        ctx.save();
        ctx.globalAlpha = alpha;
        v.blades.forEach(b => {
          b.angle += b.rotSpeed;
          const bx = v.x + Math.cos(b.angle) * b.orbitR;
          const by = v.y + Math.sin(b.angle) * b.orbitR;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(b.angle + Math.PI / 2);
          ctx.fillStyle = "#f8fafc";
          ctx.shadowColor = v.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(-b.len, 0);
          ctx.lineTo(0, -4);
          ctx.lineTo(b.len, 0);
          ctx.lineTo(0, 4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();

      } else if (v.type === "solar_pillar") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        const alpha = Math.sin(p * Math.PI);
        ctx.save();
        ctx.globalAlpha = alpha * 0.88;
        const beamW = v.radius * (1.25 - p * 0.4);
        const grad = ctx.createLinearGradient(v.x - beamW, v.y, v.x + beamW, v.y);
        grad.addColorStop(0, "rgba(253, 224, 71, 0)");
        grad.addColorStop(0.3, v.color);
        grad.addColorStop(0.5, "#ffffff");
        grad.addColorStop(0.7, v.color);
        grad.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(v.x - beamW, v.y - 440, beamW * 2, 440);

        ctx.beginPath();
        ctx.ellipse(v.x, v.y, v.radius * 1.15, v.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();

        if (v.isCross) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(v.x, v.y - 55);
          ctx.lineTo(v.x, v.y + 25);
          ctx.moveTo(v.x - 28, v.y - 25);
          ctx.lineTo(v.x + 28, v.y - 25);
          ctx.stroke();
        }
        ctx.restore();

      } else if (v.type === "tentacles") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const alpha = Math.min(1, v.timer / 12);
        const tNow = Date.now() * 0.011;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = v.color;
        ctx.lineWidth = v.isNature ? 3.5 : 4.5;
        ctx.lineCap = "round";
        v.tendrils.forEach(t => {
          const ex = v.x + Math.cos(t.baseAng) * t.len;
          const ey = v.y + Math.sin(t.baseAng) * t.len;
          const cx1 = v.x + Math.cos(t.baseAng + 0.4) * (t.len * 0.5) + Math.sin(tNow + t.phase) * 15;
          const cy1 = v.y + Math.sin(t.baseAng + 0.4) * (t.len * 0.5) + Math.cos(tNow + t.phase) * 15;
          ctx.beginPath();
          ctx.moveTo(v.x, v.y);
          ctx.quadraticCurveTo(cx1, cy1, ex, ey);
          ctx.stroke();
        });
        ctx.restore();

      } else if (v.type === "frost_crystals") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const alpha = Math.min(1, v.timer / 12);
        ctx.save();
        ctx.globalAlpha = alpha;
        v.crystals.forEach(c => {
          const cx = v.x + Math.cos(c.angle) * c.dist;
          const cy = v.y + Math.sin(c.angle) * c.dist;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(c.angle);
          ctx.fillStyle = "#e0f2fe";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -c.size);
          ctx.lineTo(c.size * 0.55, 0);
          ctx.lineTo(0, c.size);
          ctx.lineTo(-c.size * 0.55, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();

      } else if (v.type === "necrotic_spiral") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.globalAlpha = 1 - p;
        for (let k = 0; k < 4; k++) {
          const a = p * 10 + (k * Math.PI * 2) / 4;
          const r = 10 + p * 48;
          ctx.beginPath();
          ctx.arc(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r - p * 30, 7, 0, Math.PI * 2);
          ctx.fillStyle = v.color;
          ctx.shadowColor = v.color;
          ctx.shadowBlur = 12;
          ctx.fill();
        }
        ctx.restore();

      } else if (v.type === "psychic_rings") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 2.5;
        for (let r = 1; r <= 4; r++) {
          ctx.beginPath();
          ctx.ellipse(v.x, v.y - p * 22, 10 + p * 30 * r * 0.45, 5 + p * 15 * r * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

      } else if (v.type === "acid_bubbles") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const alpha = Math.min(1, v.timer / 14);
        ctx.save();
        ctx.globalAlpha = alpha * 0.35;
        ctx.fillStyle = v.color;
        ctx.beginPath();
        ctx.arc(v.x, v.y, v.maxR * 0.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = "#bbf7d0";
        ctx.lineWidth = 1.5;
        v.bubbles.forEach(b => {
          b.y += b.vy;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = v.color;
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();

      } else if (v.type === "water_surge") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.75;
        for (let w = 0; w < 3; w++) {
          const r = v.maxR * Math.min(1, p * 1.3 - w * 0.18);
          if (r <= 0) continue;
          ctx.beginPath();
          ctx.arc(v.x, v.y, r, 0, Math.PI * 2);
          ctx.strokeStyle = w === 0 ? "#e0f2fe" : v.color;
          ctx.lineWidth = 6 - w * 1.5;
          ctx.stroke();
        }
        ctx.restore();

      } else if (v.type === "earth_cracks") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const alpha = Math.min(1, v.timer / 16);
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#fef08a";
        ctx.shadowColor = v.color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.5;
        v.cracks.forEach(pts => {
          ctx.beginPath();
          pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
          ctx.stroke();
        });
        ctx.restore();

      } else if (v.type === "wind_vortex") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(p * 12);
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 2.2;
        for (let a = 0; a < 4; a++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.arc(0, 0, 14 + p * v.maxR * 0.85, 0, Math.PI * 0.75);
          ctx.stroke();
        }
        ctx.restore();

      } else if (v.type === "aegis_dome") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.85;
        ctx.strokeStyle = v.color;
        ctx.shadowColor = v.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const ang = (s / 6) * Math.PI * 2 + p * 2;
          const px = Math.cos(ang) * v.radius;
          const py = Math.sin(ang) * v.radius;
          s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

      } else if (v.type === "teleport_gate") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(-p * 10);
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, v.radius * (1.2 - p * 0.7), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

      } else if (v.type === "chrono_clock") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.8;
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, v.radius, 0, Math.PI * 2);
        ctx.stroke();
        // Manecillas del reloj astral
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(p * 14) * (v.radius * 0.75), Math.sin(p * 14) * (v.radius * 0.75));
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(p * 4) * (v.radius * 0.5), Math.sin(p * 4) * (v.radius * 0.5));
        ctx.stroke();
        ctx.restore();

      } else if (v.type === "static_arc") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        drawFractalLightning(ctx, v.x1, v.y1, v.x2, v.y2, v.color, 2);

      } else if (v.type === "arcane_nova") {
        v.timer--;
        if (v.timer <= 0) { customVfxList.splice(i, 1); continue; }
        const p = 1 - v.timer / v.maxTimer;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.75;
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(v.x, v.y, v.maxR * p, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function clear() {
    customVfxList.length = 0;
  }

  return {
    spawn,
    drawFractalLightning,
    drawMagicMissileDarts,
    drawDragonBreath,
    drawUnitStatusAuras,
    updateAndDraw,
    clear
  };
})();