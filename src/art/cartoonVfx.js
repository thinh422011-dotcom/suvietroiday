import { ART_STYLE } from "./palette.js";
import {
  FOLK_INK,
  paintFolkShape,
  drawSunStar,
  drawFolkSpiral,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";
import { SignatureSkillLayer } from "./signatureSkills72.js";

/**
 * PHASE 1 (v3 — MASTER CRAFT) — DISTINCT STAGE-SPECIFIC VIETNAMESE FOLK-CARTOON VFX SYSTEM
 *
 * [MÀN 1 — SƠN TINH & THỦY TINH]
 *  1. Ngọc Tiễn Tản Viên     (`spawnJadeBolt`)          — Faceted mountain-jade crystal bolt + calligraphy comet trail
 *  2. Dời Non Lấp Bể         (`spawnDoiNonPeaks`)       — Glowing fissure + painted Mount Tản Viên spires + Hàng Trống dust curls
 *  3. Khiên Trống Đồng 2.5D  (`drawCartoonDongSonShield`) — Authentic comb-tooth rim, 6 Chim Lạc birds & 14-ray Đông Sơn Sun
 *  4. Sóng Thần Thủy Tinh    (`spawnTidalWave`)         — Towering Hàng Trống dragon-claw curling wave + foam beads
 *
 * [MÀN 2 — NGÔ QUYỀN · ĐẠI THẮNG SÔNG BẠCH ĐẰNG 938]
 *  1. Kiếm Khí Bạch Đằng     (`spawnSwordCrescent`)     — Sweeping crimson-gold brushed crescent wave + X-slash impact
 *  2. Bẫy Cọc Bạch Đằng      (`spawnBachDangAmbush`)    — Woodgrain iron-tipped lim stakes + layered foam crowns
 *  3. Hỏa Công Mưa Tên Lửa   (`spawnFireArrowVolley`)   — 9 parabolic flaming bamboo fire-arrows + folk lotus fireballs & smoke
 *  4. Cờ Lệnh Trận Đồ        (`drawNgoBannerAura`)      — 2.5D crimson-gold "NGÔ" battle formation vortex & shockwave
 */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutBack(t) {
  const c1 = 1.65;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * =========================================================================
 * MÀN 1 AURA — MUSEUM-DETAIL 2.5D KHIÊN TRỐNG ĐỒNG ĐÔNG SƠN (14-Ray Sun + Chim Lạc)
 * =========================================================================
 */
export function drawCartoonDongSonShield(
  ctx,
  cx,
  cy,
  radius,
  angle,
  alpha = 0.92,
  tiltX = 0.86,
  layer = "full" // "back" | "front" | "full"
) {
  const r = Math.max(18, radius);

  if (layer === "front") {
    // Crisp translucent curved golden energy barrier rim arcing softly in FRONT of Sơn Tinh (NEVER hides his face!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(tiltX, 1);
    ctx.globalAlpha = clamp(alpha * 0.88, 0, 1);
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.03, -0.78, 0.78);
    ctx.stroke();
    ctx.strokeStyle = "rgba(122, 229, 211, 0.75)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.95, -0.62, 0.62);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(tiltX, 1);
  ctx.rotate(angle);
  ctx.globalAlpha = clamp(layer === "back" ? alpha * 0.88 : alpha, 0, 1);

  // Translucent warm antique-bronze drum disc
  const auraGrad = ctx.createRadialGradient(0, 0, Math.max(2, r * 0.12), 0, 0, r);
  auraGrad.addColorStop(0, "rgba(254, 240, 138, 0.4)");
  auraGrad.addColorStop(0.68, "rgba(217, 119, 6, 0.22)");
  auraGrad.addColorStop(1, "rgba(180, 83, 9, 0.36)");
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Concentric antique bronze drum rings
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ART_STYLE.goldLight;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ART_STYLE.goldMain;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
  ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.stroke();

  // Authentic Đông Sơn comb-tooth radial hatch band (vành răng lược trống đồng!)
  ctx.strokeStyle = "rgba(254, 240, 138, 0.78)";
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 36; i++) {
    const a = (Math.PI * 2 * i) / 36;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
    ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
    ctx.stroke();
  }

  // 6 Detailed Flying Chim Lạc Birds orbiting counterclockwise
  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 1.15;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6);
    ctx.translate(0, -r * 0.7);
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(5, -2.5);
    ctx.lineTo(2, -9.8);
    ctx.lineTo(-3, -2.5);
    ctx.lineTo(-14.5, -5.2);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-14.5, 5.2);
    ctx.lineTo(-3, 2.5);
    ctx.lineTo(2, 9.8);
    ctx.lineTo(5, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Iconic 14-Ray Central Đông Sơn Sun Star!
  drawSunStar(ctx, 0, 0, r * 0.43, 14, "#fef08a", "#92400e");
  ctx.fillStyle = "#fffbeb";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(4, r * 0.13), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * =========================================================================
 * MÀN 2 AURA — 2.5D CỜ LỆNH TRẬN ĐỒ BẠCH ĐẰNG (Ngô Quyền Command Aura!)
 * =========================================================================
 */
export function drawNgoBannerAura(
  ctx,
  cx,
  cy,
  radius,
  now,
  alpha = 0.94,
  layer = "full",
  sealText = "NGÔ"
) {
  const r = Math.max(20, radius);
  const rot = now * 0.0024;

  if (layer === "front") {
    // Subtle crimson-gold imperial wind ribbons sweeping past front of Ngô Quyền (face 100% clear!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.9, 1);
    ctx.globalAlpha = clamp(alpha * 0.85, 0, 1);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.02, -0.72, 0.72);
    ctx.stroke();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.78)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, -0.5, 0.55);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  ctx.save();
  ctx.scale(0.88, 1);

  const bg = ctx.createRadialGradient(0, 0, Math.max(2, r * 0.1), 0, 0, r);
  bg.addColorStop(0, "rgba(220, 38, 38, 0.3)");
  bg.addColorStop(0.62, "rgba(234, 179, 8, 0.18)");
  bg.addColorStop(1, "rgba(153, 27, 27, 0.38)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Rotating crimson-gold dragon-wind arcs & war-pennant chevrons
  ctx.save();
  ctx.rotate(rot);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = i % 2 === 0 ? "#fde047" : "#ef4444";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, 0.16, 1.2);
    ctx.stroke();

    ctx.fillStyle = "#fde68a";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(r + 7, 0);
    ctx.lineTo(r - 7, -6.5);
    ctx.lineTo(r - 4, 0);
    ctx.lineTo(r - 7, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Counter-rotating dashed battle formation ring
  ctx.save();
  ctx.rotate(-rot * 1.4);
  ctx.strokeStyle = "rgba(254, 240, 138, 0.88)";
  ctx.lineWidth = 2.2;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  ctx.restore();

  // Crisp Upright Imperial Command Seal Crest floating cleanly ABOVE helmet spire!
  ctx.save();
  ctx.translate(0, -r - 18);
  const sealR = sealText.length > 4 ? 22 : 18;
  ctx.fillStyle = "#b91c1c";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, sealR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawFittedVietnameseText(ctx, sealText, 0, 1, sealR * 1.65, {
    maxFont: 11,
    minFont: 7,
    weight: 800,
    family: '"Be Vietnam Pro", "Segoe UI", sans-serif',
    fill: "#fef08a",
  });
  ctx.restore();

  ctx.restore();
}

export class CleanCartoonVfx {
  constructor() {
    this.bolts = [];
    this.swordWaves = [];
    this.fireArrows = [];
    this.impacts = [];
    this.mountains = [];
    this.ripples = [];
    this.waves = [];
    this.stakes = [];
    this.smokePuffs = [];
    this.customBeams = []; // Sonic poems, cyber scan beams, water cannons, horse fire breath
    this.projectiles = []; // Crossbow bolts, cannonballs, SAM-2 missiles, rifle tracers, verification rings
    this.groundBursts = []; // Bamboo spears, elephant charge spirits, tank wedges, A1 satchel blasts
    this.sigLayer = new SignatureSkillLayer(this); // All 38 bespoke 18-stage character signature skills
    this.shake = 0;
    this.flashAlpha = 0;
    this.flashColor = "#fef08a";
  }

  clear() {
    this.bolts.length = 0;
    this.swordWaves.length = 0;
    this.fireArrows.length = 0;
    this.impacts.length = 0;
    this.mountains.length = 0;
    this.ripples.length = 0;
    this.waves.length = 0;
    this.stakes.length = 0;
    this.smokePuffs.length = 0;
    this.customBeams.length = 0;
    this.projectiles.length = 0;
    this.groundBursts.length = 0;
    this.sigLayer.clear();
    this.shake = 0;
    this.flashAlpha = 0;
  }

  triggerShake(amount = 5, flashColor = null, flashAlpha = 0) {
    this.shake = Math.max(this.shake, amount);
    if (flashColor && flashAlpha > 0) {
      this.flashColor = flashColor;
      this.flashAlpha = Math.max(this.flashAlpha, flashAlpha);
    }
  }

  getShakeOffset(now) {
    if (this.shake <= 0.15) return { x: 0, y: 0 };
    return {
      x: Math.sin(now * 0.085) * this.shake,
      y: Math.cos(now * 0.11) * this.shake * 0.65,
    };
  }

  // -------------------- MÀN 1: SƠN TINH & THỦY TINH --------------------

  spawnJadeBolt(x, y, vx = 720, vy = -24) {
    this.bolts.push({
      x,
      y,
      vx,
      vy,
      trail: [{ x, y }],
      life: 1.4,
    });
    this.spawnHitStar(x, y, "#ccfbf1", 18, "star");
  }

  spawnBolt(x, y, vx, vy) {
    this.spawnJadeBolt(x, y, vx, vy);
  }

  spawnDoiNonPeaks(startX, groundY) {
    this.triggerShake(6.5, "#99f6e4", 0.14);
    for (let i = 0; i < 3; i++) {
      this.mountains.push({
        x: startX + i * 148,
        groundY,
        delay: i * 0.11,
        elapsed: 0,
        duration: 1.65,
        w: 108 + (i === 1 ? 34 : 0),
        maxH: 132 + (i === 1 ? 54 : i * 12),
      });
    }
  }

  spawnShieldPulse(x, y) {
    this.triggerShake(3, "#fef08a", 0.12);
    this.ripples.push({
      x,
      y,
      elapsed: 0,
      duration: 0.82,
      maxR: 185,
      color: ART_STYLE.goldLight,
      secondary: "#f59e0b",
    });
  }

  spawnTidalWave(x, waterY, dir = -1, maxH = 185) {
    this.triggerShake(6, "#7dd3fc", 0.12);
    this.waves.push({
      x,
      baseY: waterY,
      maxH,
      vx: dir * 410,
      dir,
      elapsed: 0,
      duration: 1.75,
    });
  }

  // -------------------- MÀN 2: NGÔ QUYỀN · SÔNG BẠCH ĐẰNG 938 --------------------

  spawnSwordCrescent(x, y, vx = 700, vy = -10) {
    this.triggerShake(4, "#fef08a", 0.1);
    this.swordWaves.push({
      x,
      y,
      vx,
      vy,
      trail: [{ x, y }],
      elapsed: 0,
      duration: 1.15,
      size: 66,
    });
  }

  spawnBachDangAmbush(startX, waterY) {
    this.triggerShake(7, "#bae6fd", 0.14);
    for (let i = 0; i < 5; i++) {
      this.stakes.push({
        x: startX + i * 86,
        waterY,
        delay: i * 0.08,
        elapsed: 0,
        duration: 1.75,
        maxH: 106 + (i % 2) * 22,
      });
    }
  }

  spawnFireArrowVolley(startX, startY, targetX = 850, groundY = 420) {
    this.triggerShake(4.5, "#fb923c", 0.11);
    const count = 9;
    for (let i = 0; i < count; i++) {
      const spreadX = (i - 4) * 52 + (i % 2) * 16;
      const flightT = 0.68 + i * 0.058;
      const gravity = 900;
      const dx = targetX + spreadX - startX;
      const dy = groundY - 30 - startY;
      const vx = dx / flightT;
      const vy = (dy - 0.5 * gravity * flightT * flightT) / flightT;

      this.fireArrows.push({
        x: startX - i * 7,
        y: startY - (i % 3) * 10,
        vx,
        vy,
        gravity,
        delay: i * 0.04,
        elapsed: 0,
        maxFlight: flightT,
        trail: [],
      });
    }
  }

  spawnBannerWindPulse(x, y) {
    this.triggerShake(4.5, "#fde047", 0.14);
    this.ripples.push({
      x,
      y,
      elapsed: 0,
      duration: 0.85,
      maxR: 220,
      color: "#fde047",
      secondary: "#dc2626",
    });
  }

  // -------------------- NEW 18-STAGE ERA VFX ARCHETYPES --------------------

  spawnCrossbowVolley(x, y) {
    this.triggerShake(3.2, "#fef08a", 0.08);
    for (let i = 0; i < 7; i++) {
      const spread = (i - 3) * 0.065;
      const spd = 760 + (i % 2) * 50;
      this.projectiles.push({
        kind: "gold_bolt",
        x,
        y: y + (i - 3) * 5,
        vx: Math.cos(spread) * spd,
        vy: Math.sin(spread) * spd,
        gravity: 0,
        elapsed: 0,
        duration: 1.05,
        trail: [],
      });
    }
  }

  spawnCannonBarrage(x, y, targetX = 880, groundY = 420) {
    this.triggerShake(6.5, "#fb923c", 0.14);
    for (let i = 0; i < 3; i++) {
      const flightT = 0.68 + i * 0.14;
      const gravity = 860;
      const vx = (targetX + (i - 1) * 75 - x) / flightT;
      const vy = (groundY - 24 - y - 0.5 * gravity * flightT * flightT) / flightT;
      this.projectiles.push({
        kind: "cannonball",
        x: x - i * 10,
        y,
        vx,
        vy,
        gravity,
        elapsed: 0,
        duration: flightT,
        trail: [],
      });
    }
  }

  spawnRifleShot(x, y) {
    this.triggerShake(3.5, "#fef08a", 0.09);
    this.spawnHitStar(x + 12, y, "#fef08a", 24, "star");
    for (let i = 0; i < 2; i++) {
      this.projectiles.push({
        kind: "tracer",
        x: x + i * 26,
        y: y + (i - 0.5) * 6,
        vx: 980,
        vy: -14 + i * 12,
        gravity: 0,
        elapsed: 0,
        duration: 0.78,
        trail: [],
      });
    }
  }

  spawnSamMissile(x, y, targetX = 930, targetY = 175) {
    this.triggerShake(6.5, "#f97316", 0.15);
    for (let i = 0; i < 2; i++) {
      const dx = targetX - (x + i * 22);
      const dy = targetY + i * 18 - y;
      const len = Math.max(1, Math.hypot(dx, dy));
      this.projectiles.push({
        kind: "sam2",
        x: x + i * 22,
        y: y + 18,
        vx: (dx / len) * 680,
        vy: (dy / len) * 680,
        gravity: -120,
        elapsed: 0,
        duration: 1.05,
        trail: [],
      });
    }
  }

  spawnDataPurge(x, y) {
    this.triggerShake(4, "#2dd4bf", 0.11);
    for (let i = 0; i < 3; i++) {
      this.projectiles.push({
        kind: "verify_ring",
        x: x + i * 22,
        y: y + (i - 1) * 14,
        vx: 620,
        vy: 0,
        gravity: 0,
        elapsed: 0,
        duration: 1.15,
        trail: [],
      });
    }
  }

  spawnSonicPoem(x, y) {
    this.triggerShake(4.5, "#fef08a", 0.12);
    this.customBeams.push({ kind: "sonic_poem", x, y, elapsed: 0, duration: 1.35 });
  }

  spawnHorseBreath(x, y) {
    this.triggerShake(5.5, "#fb923c", 0.14);
    this.customBeams.push({ kind: "horse_fire", x, y, elapsed: 0, duration: 1.05 });
  }

  spawnWaterCannon(x, y) {
    this.triggerShake(4.2, "#7dd3fc", 0.11);
    this.customBeams.push({ kind: "water_cannon", x, y, elapsed: 0, duration: 1.15 });
  }

  spawnCyberScan(x, y) {
    this.triggerShake(3.5, "#2dd4bf", 0.1);
    this.customBeams.push({ kind: "cyber_scan", x, y, elapsed: 0, duration: 1.15 });
  }

  spawnBambooStorm(startX, groundY) {
    this.triggerShake(5.5, "#86efac", 0.1);
    for (let i = 0; i < 5; i++) {
      this.groundBursts.push({
        kind: "bamboo",
        x: startX + i * 84,
        y: groundY,
        delay: i * 0.06,
        elapsed: 0,
        duration: 1.35,
        maxH: 118 + (i % 2) * 26,
      });
    }
  }

  spawnElephantCharge(x, groundY) {
    this.triggerShake(7.5, "#fde047", 0.14);
    this.groundBursts.push({ kind: "elephant_spirit", x, y: groundY - 26, vx: 520, delay: 0, elapsed: 0, duration: 1.25 });
  }

  spawnTankCharge(x, groundY) {
    this.triggerShake(7.5, "#ef4444", 0.15);
    this.groundBursts.push({ kind: "tank_wedge", x, y: groundY - 22, vx: 620, delay: 0, elapsed: 0, duration: 1.1 });
  }

  spawnSatchelBlast(targetX, groundY) {
    this.triggerShake(9.5, "#fb923c", 0.22);
    this.groundBursts.push({ kind: "a1_blast", x: targetX, y: groundY - 8, delay: 0, elapsed: 0, duration: 1.25 });
  }

  // -------------------- SHARED CLEAN IMPACTS --------------------

  spawnHitStar(x, y, color = ART_STYLE.jadeLight, size = 30, kind = "star") {
    this.impacts.push({ x, y, color, size, kind, elapsed: 0, duration: 0.42 });
    if (kind === "fire") {
      // Rising stylized folk ink-smoke curl after fire arrow impact!
      this.smokePuffs.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 8,
        vy: -42,
        r: 14,
        elapsed: 0,
        duration: 0.72,
      });
    }
  }

  update(dt, boundsW = 1280, liveWaterY = null) {
    this.shake = Math.max(0, this.shake - dt * 18);
    this.flashAlpha = Math.max(0, this.flashAlpha - dt * 0.55);

    // 1. Màn 1 Jade Crystal Bolts
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 11) b.trail.shift();
      if (b.x > boundsW - 150 || b.life <= 0) {
        this.spawnHitStar(b.x, b.y, ART_STYLE.jadeLight, 34, "star");
        this.bolts.splice(i, 1);
      }
    }

    // 2. Màn 2 Ngô Quyền Sword Crescents
    for (let i = this.swordWaves.length - 1; i >= 0; i--) {
      const sw = this.swordWaves[i];
      sw.elapsed += dt;
      sw.x += sw.vx * dt;
      sw.y += sw.vy * dt;
      sw.trail.push({ x: sw.x, y: sw.y });
      if (sw.trail.length > 8) sw.trail.shift();
      if (sw.x > boundsW - 135 || sw.elapsed >= sw.duration) {
        this.spawnHitStar(sw.x, sw.y, "#fde047", 48, "slash");
        this.swordWaves.splice(i, 1);
      }
    }

    // 3. Màn 2 Parabolic Fire Arrows
    for (let i = this.fireArrows.length - 1; i >= 0; i--) {
      const ar = this.fireArrows[i];
      ar.elapsed += dt;
      if (ar.elapsed < ar.delay) continue;
      ar.vy += ar.gravity * dt;
      ar.x += ar.vx * dt;
      ar.y += ar.vy * dt;
      ar.trail.push({ x: ar.x, y: ar.y });
      if (ar.trail.length > 13) ar.trail.shift();

      if (ar.elapsed - ar.delay >= ar.maxFlight) {
        this.triggerShake(2.8);
        this.spawnHitStar(ar.x, ar.y, "#fb923c", 42, "fire");
        this.fireArrows.splice(i, 1);
      }
    }

    // 4. Impacts & Smoke Curls
    for (let i = this.impacts.length - 1; i >= 0; i--) {
      this.impacts[i].elapsed += dt;
      if (this.impacts[i].elapsed >= this.impacts[i].duration) this.impacts.splice(i, 1);
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const sm = this.smokePuffs[i];
      sm.elapsed += dt;
      sm.y += sm.vy * dt;
      if (sm.elapsed >= sm.duration) this.smokePuffs.splice(i, 1);
    }

    // 5. Mount Tản Viên Spires
    for (let i = this.mountains.length - 1; i >= 0; i--) {
      const m = this.mountains[i];
      m.elapsed += dt;
      if (m.elapsed >= m.delay + m.duration) this.mountains.splice(i, 1);
    }

    // 6. Shield & Banner Command Ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].elapsed += dt;
      if (this.ripples[i].elapsed >= this.ripples[i].duration) this.ripples.splice(i, 1);
    }

    // 7. Thủy Tinh Water-Rooted Surging Tsunami Waves (base stays locked to live water surface!)
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.elapsed += dt;
      w.x += w.vx * dt;
      if (liveWaterY !== null) {
        w.baseY = liveWaterY;
      }
      if (w.elapsed >= w.duration) this.waves.splice(i, 1);
    }

    // 8. Bạch Đằng Stakes
    for (let i = this.stakes.length - 1; i >= 0; i--) {
      const st = this.stakes[i];
      st.elapsed += dt;
      if (st.elapsed >= st.delay + st.duration) this.stakes.splice(i, 1);
    }

    // 9. New Era Projectiles (Nỏ thần, Pháo, SAM-2, Súng trường, Verify Rings)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.elapsed += dt;
      pr.vy += pr.gravity * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.trail.push({ x: pr.x, y: pr.y });
      if (pr.trail.length > 12) pr.trail.shift();
      if (pr.elapsed >= pr.duration || pr.x > boundsW - 120) {
        const hitKind = pr.kind === "cannonball" || pr.kind === "sam2" ? "fire" : "star";
        const hitCol = pr.kind === "verify_ring" ? "#2dd4bf" : "#fef08a";
        this.spawnHitStar(pr.x, pr.y, hitCol, pr.kind === "sam2" ? 56 : 38, hitKind);
        this.projectiles.splice(i, 1);
      }
    }

    // 10. Custom Beams (Sonic Poem, Horse Breath, Water Cannon, Cyber Scan)
    for (let i = this.customBeams.length - 1; i >= 0; i--) {
      this.customBeams[i].elapsed += dt;
      if (this.customBeams[i].elapsed >= this.customBeams[i].duration) this.customBeams.splice(i, 1);
    }

    // 11. Ground Bursts (Bamboo Storm, Elephant Spirit, Tank Wedge, A1 Satchel Blast)
    for (let i = this.groundBursts.length - 1; i >= 0; i--) {
      const gb = this.groundBursts[i];
      gb.elapsed += dt;
      if (gb.vx) gb.x += gb.vx * dt;
      if (gb.elapsed >= gb.delay + gb.duration) this.groundBursts.splice(i, 1);
    }

    // 12. All 38 Bespoke 18-Stage Character-Signature Skills
    this.sigLayer.update(dt, boundsW, liveWaterY);
  }

  draw(ctx, rect = null) {
    this._drawDoiNonPeaks(ctx);
    this._drawBachDangStakes(ctx);
    this._drawGroundBursts(ctx);
    this._drawJadeBolts(ctx);
    this._drawSwordCrescents(ctx);
    this._drawFireArrows(ctx);
    this._drawEraProjectiles(ctx);
    this._drawCustomBeams(ctx, rect);
    this.sigLayer.draw(ctx, rect);
    this._drawTidalWaves(ctx);
    this._drawSmokePuffs(ctx);
    this._drawRipples(ctx);
    this._drawImpacts(ctx);

    // Subtle full-stage warm cinema impact flash (strictly subtle!)
    if (rect && this.flashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.restore();
    }
  }

  _drawDoiNonPeaks(ctx) {
    for (const m of this.mountains) {
      const lt = m.elapsed - m.delay;
      if (lt <= 0) continue;
      const rise = easeOutBack(clamp(lt / 0.28, 0, 1));
      const fade =
        lt > m.duration - 0.35 ? 1 - clamp((lt - (m.duration - 0.35)) / 0.35, 0, 1) : 1;
      const h = m.maxH * rise * fade;
      if (h < 8) continue;

      ctx.save();
      const hw = m.w * 0.56;
      const by = m.groundY + 12;

      // Glowing golden fissure crack along the erupting ground
      ctx.strokeStyle = `rgba(254, 240, 138, ${0.82 * fade})`;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x - hw * 1.1, by);
      ctx.lineTo(m.x + hw * 1.1, by);
      ctx.stroke();

      // Secondary Flanking Jagged Rocky Shoulder Crags (makes it look like real Mount Tản Viên, NOT a cone!)
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(m.x - hw * 1.12, by);
          c.lineTo(m.x - hw * 0.72, by - h * 0.48);
          c.lineTo(m.x - hw * 0.42, by - h * 0.38);
          c.lineTo(m.x - hw * 0.15, by);
          c.closePath();
        },
        { colorTop: "#5aa68c", colorBottom: "#235249", gradY0: by - h * 0.5, gradY1: by, texture: "paper", lineWidth: 2.3 }
      );
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(m.x + hw * 0.15, by);
          c.lineTo(m.x + hw * 0.58, by - h * 0.56);
          c.lineTo(m.x + hw * 0.84, by - h * 0.36);
          c.lineTo(m.x + hw * 1.14, by);
          c.closePath();
        },
        { colorTop: "#2b6359", colorBottom: "#14302e", gradY0: by - h * 0.6, gradY1: by, texture: "paper", lineWidth: 2.3 }
      );

      // Main Craggy Asymmetric Shaded Right Cliff Face
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(m.x - 4, by - h);
          c.lineTo(m.x + hw * 0.34, by - h * 0.7);
          c.lineTo(m.x + hw * 0.24, by - h * 0.52);
          c.lineTo(m.x + hw * 0.78, by - h * 0.22);
          c.lineTo(m.x + hw * 0.88, by);
          c.lineTo(m.x - 10, by);
          c.closePath();
        },
        { colorTop: "#2c6b5e", colorMid: "#1e4b45", colorBottom: "#122b2b", gradY0: by - h, gradY1: by, texture: "paper", lineWidth: 2.6 }
      );

      // Main Sunlit Left Faceted Rock Cliff with Stepped Stone Ledges & Jade Moss Cap!
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(m.x - 4, by - h);
          c.lineTo(m.x - hw * 0.38, by - h * 0.66);
          c.lineTo(m.x - hw * 0.26, by - h * 0.5);
          c.lineTo(m.x - hw * 0.72, by - h * 0.24);
          c.lineTo(m.x - hw * 0.86, by);
          c.lineTo(m.x + 12, by);
          c.lineTo(m.x + 4, by - h * 0.44);
          c.lineTo(m.x + 10, by - h * 0.68);
          c.closePath();
        },
        { colorTop: "#8ce0c2", colorMid: "#48a388", colorBottom: "#256657", gradY0: by - h, gradY1: by, texture: "paper", lineWidth: 2.6 }
      );

      // Glowing golden mountain-spirit vein zig-zagging down the jagged rock ridge
      ctx.strokeStyle = `rgba(254, 240, 138, ${0.84 * fade})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(m.x - 3, by - h + 8);
      ctx.lineTo(m.x + 9, by - h * 0.68);
      ctx.lineTo(m.x + 3, by - h * 0.44);
      ctx.lineTo(m.x + 11, by - 14);
      ctx.stroke();

      // Broad Organic Multi-Lobed Billowing Folk Dust Cloud Bank along Base (NO twin eyeballs!)
      const dustScale = easeOutCubic(clamp(lt / 0.34, 0, 1));
      ctx.globalAlpha = fade * 0.94;
      const puffs = [
        { dx: -hw * 0.92 * dustScale, dy: -5, rx: 22 * fade, ry: 12 * fade },
        { dx: -hw * 0.42 * dustScale, dy: -9, rx: 28 * fade, ry: 16 * fade },
        { dx: hw * 0.1 * dustScale, dy: -11, rx: 32 * fade, ry: 17 * fade },
        { dx: hw * 0.56 * dustScale, dy: -8, rx: 26 * fade, ry: 15 * fade },
        { dx: hw * 0.96 * dustScale, dy: -4, rx: 20 * fade, ry: 11 * fade },
      ];
      ctx.fillStyle = "#f7e7c8";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x - hw * 1.15 * dustScale, by + 3);
      for (const pf of puffs) {
        ctx.ellipse(m.x + pf.dx, by + pf.dy, Math.max(4, pf.rx), Math.max(3, pf.ry), 0, Math.PI, Math.PI * 2);
      }
      ctx.lineTo(m.x + hw * 1.15 * dustScale, by + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawBachDangStakes(ctx) {
    for (const st of this.stakes) {
      const lt = st.elapsed - st.delay;
      if (lt <= 0) continue;
      const rise = easeOutBack(clamp(lt / 0.24, 0, 1));
      const fade =
        lt > st.duration - 0.35 ? 1 - clamp((lt - (st.duration - 0.35)) / 0.35, 0, 1) : 1;
      const h = st.maxH * rise * fade;
      if (h < 5) continue;

      ctx.save();
      ctx.translate(st.x, st.waterY + 14);
      ctx.rotate(-0.2);

      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-9.5, 2);
          c.lineTo(-7, -h + 25);
          c.lineTo(0, -h);
          c.lineTo(7, -h + 25);
          c.lineTo(9.5, 2);
          c.closePath();
        },
        {
          colorTop: "#8f582c",
          colorBottom: "#42210c",
          gradY0: -h,
          gradY1: 2,
          texture: "wood",
          lineWidth: 2.5,
        }
      );

      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-7.8, -h + 26);
          c.lineTo(0, -h - 4);
          c.lineTo(7.8, -h + 26);
          c.closePath();
        },
        {
          colorTop: "#ffffff",
          colorMid: "#cbd5e1",
          colorBottom: "#475569",
          gradY0: -h - 4,
          gradY1: -h + 26,
          texture: "lacquer",
          lineWidth: 2.3,
        }
      );
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-7.8, -h + 23, 15.6, 5);
      ctx.strokeRect(-7.8, -h + 23, 15.6, 5);
      ctx.restore();

      // Dramatic Asymmetric Multi-Tiered Water Spray Jet + Foaming Splash Crown!
      if (lt < 0.68) {
        const sp = lt / 0.68;
        ctx.save();
        ctx.globalAlpha = clamp(1 - sp * 0.9, 0, 1);

        // Tall surging turquoise-white spray plume
        ctx.fillStyle = "#e0f8ff";
        ctx.strokeStyle = "#16617a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x - 24 - sp * 20, st.waterY + 2);
        ctx.quadraticCurveTo(st.x - 16 - sp * 12, st.waterY - 22 - sp * 34, st.x - 6, st.waterY - 10);
        ctx.quadraticCurveTo(st.x - 2, st.waterY - 34 - sp * 46, st.x + 8, st.waterY - 12);
        ctx.quadraticCurveTo(st.x + 18 + sp * 14, st.waterY - 26 - sp * 28, st.x + 24 + sp * 22, st.waterY + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Scattered cel-shaded water spray droplets
        ctx.fillStyle = "#ffffff";
        for (const [dx, dy, dr] of [
          [-22 - sp * 34, -26 - sp * 42, 4.6],
          [20 + sp * 32, -22 - sp * 38, 4.0],
          [4 + sp * 10, -40 - sp * 54, 3.6],
          [-10 - sp * 18, -36 - sp * 48, 3.0],
        ]) {
          ctx.beginPath();
          ctx.arc(st.x + dx, st.waterY + dy, Math.max(1.5, dr * (1 - sp * 0.7)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  _drawJadeBolts(ctx) {
    for (const b of this.bolts) {
      ctx.save();
      if (b.trail.length >= 2) {
        for (let i = 1; i < b.trail.length; i++) {
          const p0 = b.trail[i - 1];
          const p1 = b.trail[i];
          const ratio = i / b.trail.length;
          ctx.strokeStyle = ratio > 0.65 ? "#ccfbf1" : "#2a9d8f";
          ctx.globalAlpha = ratio * 0.8;
          ctx.lineWidth = ratio * 13;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      const ang = Math.atan2(b.vy, b.vx);
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);

      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(22, 0);
          c.lineTo(3, -10);
          c.lineTo(-17, 0);
          c.lineTo(3, 10);
          c.closePath();
        },
        {
          colorTop: "#ccfbf1",
          colorMid: "#2dd4bf",
          colorBottom: "#115e59",
          gradY0: -10,
          gradY1: 10,
          texture: "none",
          lineWidth: 2.2,
        }
      );

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(16, -0.5);
      ctx.lineTo(4, -5.8);
      ctx.lineTo(-4, -0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  _drawSwordCrescents(ctx) {
    for (const sw of this.swordWaves) {
      const p = clamp(sw.elapsed / sw.duration, 0, 1);
      const alpha = p < 0.1 ? p / 0.1 : p > 0.8 ? (1 - p) / 0.2 : 1;
      const scale = 0.86 + easeOutCubic(Math.min(1, p * 2.4)) * 0.36;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (sw.trail.length >= 2) {
        for (let i = 1; i < sw.trail.length; i++) {
          const p0 = sw.trail[i - 1];
          const p1 = sw.trail[i];
          const r = i / sw.trail.length;
          ctx.strokeStyle = "rgba(253, 224, 71, 0.5)";
          ctx.lineWidth = r * 4.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x - 14, p0.y - 28);
          ctx.lineTo(p1.x - 14, p1.y - 28);
          ctx.moveTo(p0.x - 14, p0.y + 28);
          ctx.lineTo(p1.x - 14, p1.y + 28);
          ctx.stroke();
        }
      }

      ctx.translate(sw.x, sw.y);
      ctx.scale(scale, scale);

      const s = sw.size;
      const bodyGrad = ctx.createLinearGradient(-24, -s, 30, s);
      bodyGrad.addColorStop(0, "#fef08a");
      bodyGrad.addColorStop(0.42, "#ef4444");
      bodyGrad.addColorStop(1, "#7f1d1d");

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-20, -s);
      ctx.quadraticCurveTo(40, -s * 0.48, 40, 0);
      ctx.quadraticCurveTo(40, s * 0.48, -20, s);
      ctx.quadraticCurveTo(10, s * 0.34, 10, 0);
      ctx.quadraticCurveTo(10, -s * 0.34, -20, -s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Razor-bright ivory-gold leading sword-edge crescent
      ctx.fillStyle = "#fffbeb";
      ctx.beginPath();
      ctx.moveTo(-4, -s * 0.84);
      ctx.quadraticCurveTo(35, -s * 0.38, 36, 0);
      ctx.quadraticCurveTo(35, s * 0.38, -4, s * 0.84);
      ctx.quadraticCurveTo(22, s * 0.32, 22, 0);
      ctx.quadraticCurveTo(22, -s * 0.32, -4, -s * 0.84);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  _drawFireArrows(ctx) {
    for (const ar of this.fireArrows) {
      if (ar.elapsed < ar.delay) continue;
      ctx.save();

      if (ar.trail.length >= 2) {
        for (let i = 1; i < ar.trail.length; i++) {
          const p0 = ar.trail[i - 1];
          const p1 = ar.trail[i];
          const ratio = i / ar.trail.length;
          ctx.strokeStyle = ratio > 0.52 ? "#fb923c" : "rgba(58, 36, 28, 0.56)";
          ctx.globalAlpha = ratio * 0.82;
          ctx.lineWidth = ratio * 9;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      const ang = Math.atan2(ar.vy, ar.vx);
      ctx.translate(ar.x, ar.y);
      ctx.rotate(ang);

      ctx.strokeStyle = "#5c3418";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();

      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(-34, -5.8);
      ctx.lineTo(-21, -2);
      ctx.lineTo(-21, 2);
      ctx.lineTo(-34, 5.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Blazing oil-rag fireball around arrowhead
      ctx.fillStyle = "#ea580c";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.quadraticCurveTo(13, -11, -3, -6.5);
      ctx.quadraticCurveTo(4, 0, -3, 6.5);
      ctx.quadraticCurveTo(13, 11, 24, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.ellipse(12, 0, 7, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  _drawTidalWaves(ctx) {
    for (const w of this.waves) {
      const p = clamp(w.elapsed / w.duration, 0, 1);
      // Physically rises UP out of the water surface (0 -> 0.26s) and crashes BACK INTO the water at end!
      const rise = easeOutBack(clamp(w.elapsed / 0.3, 0, 1));
      const subside = p > 0.78 ? 1 - clamp((p - 0.78) / 0.22, 0, 1) : 1;
      const hScale = Math.max(0.05, rise * subside);
      const alpha = clamp(subside * 1.4, 0, 1);
      const H = w.maxH || 185;

      ctx.save();
      // Anchor origin directly INTO the river/flood water surface (`baseY + 26`) so it NEVER floats!
      ctx.translate(w.x, w.baseY + 26);
      // Orient curling foam dragon-claws FORWARD into the wave's travel direction (`dir = -1` -> curls LEFT!)
      ctx.scale(w.dir < 0 ? -1 : 1, 1);
      ctx.globalAlpha = alpha;

      // 1. Wide Trailing Boiling Surf Wake skimming along the water surface behind & beneath the tsunami!
      ctx.fillStyle = "rgba(220, 248, 255, 0.78)";
      ctx.strokeStyle = "#16617a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-125, 0);
      ctx.quadraticCurveTo(-96, -18 * hScale, -62, -10 * hScale);
      ctx.quadraticCurveTo(-28, -22 * hScale, 12, -12 * hScale);
      ctx.quadraticCurveTo(56, -24 * hScale, 92, -8 * hScale);
      ctx.lineTo(104, 8);
      ctx.lineTo(-132, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Scale vertical height from the water baseline upward (`y = 0` stays anchored underwater!)
      ctx.save();
      ctx.scale(1, hScale);

      // 2. Massive Grounded Hàng Trống Towering Tsunami Wall surging up from y=0 to y=-H!
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-108, 4);
          c.bezierCurveTo(-94, -56, -64, -126, -12, -H * 0.92);
          c.bezierCurveTo(22, -H * 1.06, 62, -H * 0.96, 82, -H * 0.68);
          c.quadraticCurveTo(54, -H * 0.62, 36, -H * 0.56);
          c.bezierCurveTo(10, -H * 0.44, 6, -H * 0.22, 34, -22);
          c.quadraticCurveTo(56, -8, 86, 4);
          c.closePath();
        },
        {
          colorTop: "#38b2cf",
          colorMid: "#19698a",
          colorBottom: "#0c2d45",
          gradY0: -H,
          gradY1: 4,
          texture: "paper",
          lineWidth: 2.8,
        }
      );

      // 3. Secondary Churning Inner Surge Wave rolling forward along the lower water base!
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-88, 4);
          c.quadraticCurveTo(-56, -54, -6, -66);
          c.quadraticCurveTo(32, -74, 58, -42);
          c.quadraticCurveTo(28, -44, 24, -22);
          c.quadraticCurveTo(44, -8, 72, 4);
          c.closePath();
        },
        {
          colorTop: "#67d8ed",
          colorBottom: "#175e7d",
          gradY0: -70,
          gradY1: 4,
          texture: "paper",
          lineWidth: 2.1,
        }
      );

      // 4. Dramatic Jagged White Dragon-Claw Foam Crest curling forward at top of the wave!
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-36, -H * 0.72);
          c.bezierCurveTo(-10, -H * 1.04, 38, -H * 1.04, 86, -H * 0.72);
          c.lineTo(64, -H * 0.64);
          c.lineTo(82, -H * 0.54);
          c.lineTo(54, -H * 0.52);
          c.lineTo(66, -H * 0.42);
          c.quadraticCurveTo(36, -H * 0.54, 18, -H * 0.66);
          c.quadraticCurveTo(-4, -H * 0.74, -22, -H * 0.54);
          c.closePath();
        },
        {
          colorTop: "#ffffff",
          colorBottom: "#bae6fd",
          gradY0: -H * 1.04,
          gradY1: -H * 0.42,
          texture: "paper",
          lineWidth: 2.2,
        }
      );

      // 5. Calligraphic water surge flow lines climbing upward from the water base!
      ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-66, -10);
      ctx.bezierCurveTo(-58, -68, -28, -H * 0.66, 24, -H * 0.8);
      ctx.moveTo(-36, -6);
      ctx.bezierCurveTo(-30, -52, -8, -H * 0.48, 22, -H * 0.58);
      ctx.stroke();

      // Secondary lower white foam lip along inner wave crest
      ctx.strokeStyle = "#ecfeff";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-26, -50);
      ctx.quadraticCurveTo(18, -68, 52, -46);
      ctx.stroke();

      // Flying ocean spray beads flung ahead of the crashing dragon claws
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#16617a";
      ctx.lineWidth = 1.4;
      for (const [dx, dy, dr] of [
        [96, -H * 0.64, 4.8],
        [90, -H * 0.46, 3.8],
        [70, -H * 0.94, 3.5],
        [108, -H * 0.54, 3.0],
      ]) {
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore(); // end vertical surge scale
      ctx.restore();
    }
  }

  _drawEraProjectiles(ctx) {
    for (const pr of this.projectiles) {
      ctx.save();
      if (pr.trail.length >= 2) {
        for (let i = 1; i < pr.trail.length; i++) {
          const p0 = pr.trail[i - 1];
          const p1 = pr.trail[i];
          const r = i / pr.trail.length;
          ctx.strokeStyle =
            pr.kind === "sam2"
              ? "#fb923c"
              : pr.kind === "verify_ring"
              ? "#2dd4bf"
              : pr.kind === "cannonball"
              ? "rgba(62, 42, 34, 0.55)"
              : "#fde047";
          ctx.globalAlpha = r * 0.8;
          ctx.lineWidth = pr.kind === "sam2" ? r * 14 : r * 8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      const ang = Math.atan2(pr.vy, pr.vx);
      ctx.translate(pr.x, pr.y);
      ctx.rotate(ang);

      if (pr.kind === "sam2") {
        // Iconic White-Red SAM-2 "Rồng Lửa Thăng Long" Missile!
        paintFolkShape(
          ctx,
          (c) => {
            c.beginPath();
            c.moveTo(30, 0);
            c.lineTo(14, -6);
            c.lineTo(-24, -6);
            c.lineTo(-32, -13);
            c.lineTo(-24, 0);
            c.lineTo(-32, 13);
            c.lineTo(-24, 6);
            c.lineTo(14, 6);
            c.closePath();
          },
          { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: -8, gradY1: 8, texture: "lacquer", lineWidth: 2 }
        );
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(10, -5.5, 9, 11);
      } else if (pr.kind === "cannonball") {
        paintFolkShape(
          ctx,
          (c) => {
            c.beginPath();
            c.arc(0, 0, 12, 0, Math.PI * 2);
          },
          { colorTop: "#64748b", colorBottom: "#0f172a", gradY0: -12, gradY1: 12, texture: "lacquer", lineWidth: 2.3 }
        );
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(-10, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === "verify_ring") {
        ctx.rotate(-ang);
        ctx.strokeStyle = "#2dd4bf";
        ctx.fillStyle = "rgba(45, 212, 191, 0.25)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-2, 7);
        ctx.lineTo(10, -7);
        ctx.stroke();
      } else {
        // Golden Liên Châu crossbow bolt or rifle tracer
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawCustomBeams(ctx, rect) {
    for (const bm of this.customBeams) {
      const p = clamp(bm.elapsed / bm.duration, 0, 1);
      const alpha = p < 0.15 ? p / 0.15 : p > 0.78 ? (1 - p) / 0.22 : 1;
      ctx.save();
      ctx.globalAlpha = alpha;

      if (bm.kind === "sonic_poem") {
        // Expanding Golden Vietnamese Calligraphy Soundwaves (Nam Quốc Sơn Hà / Hịch Tướng Sĩ!)
        for (let r = 0; r < 3; r++) {
          const rad = Math.max(12, 46 + easeOutCubic(p) * 340 - r * 55);
          if (rad < 16) continue;
          ctx.strokeStyle = r % 2 === 0 ? "#fde047" : "#fb923c";
          ctx.lineWidth = 5 - r;
          ctx.beginPath();
          ctx.arc(bm.x, bm.y, rad, -0.7, 0.7);
          ctx.stroke();
        }
        ctx.fillStyle = "#fef08a";
        ctx.font = '800 18px "Be Vietnam Pro", "Segoe UI", sans-serif';
        ctx.fillText("NAM QUỐC SƠN HÀ", bm.x + 60 + p * 220, bm.y - 34);
      } else if (bm.kind === "horse_fire") {
        // Roaring Cel-Shaded Fire Cone from Ngựa Sắt Phù Đổng!
        const reach = easeOutCubic(Math.min(1, p * 2.2)) * 420;
        const fg = ctx.createLinearGradient(bm.x, bm.y, bm.x + reach, bm.y);
        fg.addColorStop(0, "#fef08a");
        fg.addColorStop(0.5, "#f97316");
        fg.addColorStop(1, "rgba(220, 38, 38, 0.1)");
        ctx.fillStyle = fg;
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(bm.x, bm.y);
        ctx.quadraticCurveTo(bm.x + reach * 0.55, bm.y - 54, bm.x + reach, bm.y - 36);
        ctx.quadraticCurveTo(bm.x + reach + 24, bm.y, bm.x + reach, bm.y + 38);
        ctx.quadraticCurveTo(bm.x + reach * 0.55, bm.y + 52, bm.x, bm.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (bm.kind === "water_cannon") {
        // High-Pressure Arching Sea Patrol Water Cannon Jet (Màn 17!)
        const reach = easeOutCubic(Math.min(1, p * 2)) * 540;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 22 * (1 - p * 0.35);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bm.x, bm.y);
        ctx.quadraticCurveTo(bm.x + reach * 0.5, bm.y - 68, bm.x + reach, bm.y + 18);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 9 * (1 - p * 0.35);
        ctx.stroke();
      } else if (bm.kind === "cyber_scan" && rect) {
        // Sweeping Vertical Emerald-Gold Radar / Antivirus Scan Curtain across the stage!
        const sx = rect.x + 280 + easeOutCubic(p) * (rect.w - 340);
        const sg = ctx.createLinearGradient(sx - 68, 0, sx + 12, 0);
        sg.addColorStop(0, "rgba(45, 212, 191, 0)");
        sg.addColorStop(0.85, "rgba(45, 212, 191, 0.42)");
        sg.addColorStop(1, "rgba(254, 240, 138, 0.92)");
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 68, rect.y + 16, 80, rect.h - 24);
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(sx + 8, rect.y + 16);
        ctx.lineTo(sx + 8, rect.y + rect.h - 10);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawGroundBursts(ctx) {
    for (const gb of this.groundBursts) {
      const lt = gb.elapsed - gb.delay;
      if (lt <= 0) continue;
      const p = clamp(lt / gb.duration, 0, 1);

      if (gb.kind === "bamboo") {
        const rise = easeOutBack(clamp(lt / 0.22, 0, 1));
        const fade = p > 0.72 ? (1 - p) / 0.28 : 1;
        const h = gb.maxH * rise * fade;
        if (h < 6) continue;
        ctx.save();
        ctx.translate(gb.x, gb.y + 12);
        ctx.rotate(-0.16);
        paintFolkShape(
          ctx,
          (c) => {
            c.beginPath();
            c.moveTo(-7, 0);
            c.lineTo(-5, -h + 18);
            c.lineTo(0, -h);
            c.lineTo(5, -h + 18);
            c.lineTo(7, 0);
            c.closePath();
          },
          { colorTop: "#fde047", colorMid: "#4d7c0f", colorBottom: "#1a2e05", gradY0: -h, gradY1: 0, texture: "wood", lineWidth: 2.2 }
        );
        ctx.restore();
      } else if (gb.kind === "elephant_spirit" || gb.kind === "tank_wedge") {
        // Glowing Golden-Crimson Charging Shock-Wedge!
        const alpha = p < 0.12 ? p / 0.12 : p > 0.75 ? (1 - p) / 0.25 : 1;
        ctx.save();
        ctx.translate(gb.x, gb.y);
        ctx.globalAlpha = alpha * 0.9;
        const grad = ctx.createLinearGradient(-50, 0, 75, 0);
        grad.addColorStop(0, "rgba(250, 204, 21, 0)");
        grad.addColorStop(0.55, gb.kind === "tank_wedge" ? "#ef4444" : "#f59e0b");
        grad.addColorStop(1, "#fef08a");
        ctx.fillStyle = grad;
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-54, -46);
        ctx.quadraticCurveTo(38, -42, 78, 0);
        ctx.quadraticCurveTo(38, 42, -54, 46);
        ctx.quadraticCurveTo(10, 0, -54, -46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (gb.kind === "a1_blast") {
        // Massive Cel-Shaded Folk Sunburst Explosion (Bộc Phá Đồi A1!)
        const s = easeOutBack(clamp(p * 2.4, 0, 1));
        const alpha = p > 0.65 ? (1 - p) / 0.35 : 1;
        const r = Math.max(12, 118 * s);
        ctx.save();
        ctx.translate(gb.x, gb.y);
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.fillStyle = "#dc2626";
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * i) / 8;
          const rad = i % 2 === 0 ? r : r * 0.56;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad - r * 0.4);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad - r * 0.4);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, -r * 0.4, Math.max(6, r * 0.48), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  _drawSmokePuffs(ctx) {
    for (const sm of this.smokePuffs) {
      const p = clamp(sm.elapsed / sm.duration, 0, 1);
      const r = Math.max(4, sm.r * (0.7 + p * 0.9));
      ctx.save();
      ctx.globalAlpha = clamp((1 - p) * 0.65, 0, 1);
      ctx.fillStyle = "#3f2e28";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawFolkSpiral(ctx, sm.x, sm.y, r * 0.52, 0.4, 1.2, "rgba(255, 228, 196, 0.38)", 1.3);
      ctx.restore();
    }
  }

  _drawRipples(ctx) {
    for (const sr of this.ripples) {
      const p = clamp(sr.elapsed / sr.duration, 0, 1);
      const r = Math.max(10, 62 + easeOutCubic(p) * sr.maxR);
      ctx.save();
      ctx.globalAlpha = clamp((1 - p) * 0.56, 0, 1);
      ctx.strokeStyle = sr.color;
      ctx.lineWidth = 4.6 * (1 - p) + 1.2;
      ctx.beginPath();
      ctx.arc(sr.x, sr.y, r, 0, Math.PI * 2);
      ctx.stroke();

      if (sr.secondary) {
        ctx.strokeStyle = sr.secondary;
        ctx.lineWidth = 2.5 * (1 - p) + 0.8;
        ctx.beginPath();
        ctx.arc(sr.x, sr.y, Math.max(8, r * 0.82), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawImpacts(ctx) {
    for (const imp of this.impacts) {
      const p = clamp(imp.elapsed / imp.duration, 0, 1);
      const s = easeOutBack(clamp(p * 2.2, 0, 1)) * (1 - p * 0.42);
      const r = Math.max(5, imp.size * s);
      ctx.save();
      ctx.translate(imp.x, imp.y);
      ctx.globalAlpha = clamp(1 - p, 0, 1);

      if (imp.kind === "fire") {
        // Multi-layered crimson-orange-gold stylized folk lotus fireball!
        ctx.rotate(p * 0.55);
        ctx.fillStyle = "#dc2626";
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * i) / 6;
          const rad = i % 2 === 0 ? r : r * 0.48;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(3, r * 0.52), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, r * 0.28), 0, Math.PI * 2);
        ctx.fill();
      } else if (imp.kind === "slash") {
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 7.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.7);
        ctx.lineTo(r, r * 0.7);
        ctx.moveTo(-r * 0.7, r);
        ctx.lineTo(r * 0.7, -r);
        ctx.stroke();

        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.7);
        ctx.lineTo(r, r * 0.7);
        ctx.moveTo(-r * 0.7, r);
        ctx.lineTo(r * 0.7, -r);
        ctx.stroke();
      } else {
        ctx.rotate(p * 0.7);
        ctx.fillStyle = imp.color;
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * i) / 4;
          const rad = i % 2 === 0 ? r : r * 0.3;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
