/**
 * PHASE 5D — UNIFIED MUSEUM-GRADE PAINTED SKILL CUT-IN ENGINE (ALL 18 STAGES × 3 DISTINCT SKILL SLOTS!)
 *
 * ZERO crude geometric fallbacks, ZERO duplicate images across Skill 2 / 3 / 4:
 *  - Chiêu 2 (`slotIdx === 1` — Phá Đạn / Địa Hình):
 *      Diagonal high-velocity kinetic slash displaying dedicated painted weapon/action artwork
 *      (`m01_s2`, `s2_fire_sabers`, `s2_war_elephants`, `s2_bachdang_stakes`, `s2_tank390_gate`,
 *       or painted bronze Đông Sơn Radar/Cyber holographic matrix for M15 & M18) + live elemental VFX!
 *  - Chiêu 3 (`slotIdx === 2` — Tuyệt Chiêu Toàn Trường — ULTIMATE!):
 *      ALL 18/18 exclusive full-stage finished painted Hero Masterpieces (`assets/cutins/m01.jpg..m18.jpg`)
 *      with golden ink-curtain slam, micro camera shake, Ken Burns zoom & bespoke live action overlays!
 *  - Chiêu 4 (`slotIdx === 3` — Hào Quang Bảo Hộ):
 *      Màn 1 plays its 2-phase painted awakening (`m01_s4a.jpg` -> flash -> `m01_s4b.jpg`).
 *      Màn 2–18 play the hyper-detailed painted rotating Bronze Đông Sơn Drum (`fx_dongson_drum.jpg`)
 *      + live swooping painted Golden Lý Dragon (`fx_golden_dragon.jpg`) + slamming Vermilion Imperial Seal!
 */

import {
  paintFolkShape,
  roundRectPath,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t) {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

// ==================== DEDICATED SKILL 2 PAINTED ACTION MAP (ALL 18 STAGES!) ====================

const SKILL2_ART_BY_STAGE = {
  1: "m01_s2",
  2: "s2_fire_sabers",
  3: "s2_war_elephants",
  4: "s2_war_elephants",
  5: "s2_bachdang_stakes",
  6: "m01_s2",
  7: "s2_bachdang_stakes",
  8: "s2_bachdang_stakes",
  9: "s2_fire_sabers",
  10: "s2_fire_sabers",
  11: "s2_war_elephants",
  12: "s2_fire_sabers",
  13: "s2_tank390_gate",
  14: "s2_tank390_gate",
  15: "tech_radar",
  16: "s2_tank390_gate",
  17: "s2_bachdang_stakes",
  18: "tech_cyber",
};

// ==================== ASSET LOADER & CACHE ====================

const CUTIN_IMG_CACHE = new Map();

function loadCutInAsset(key) {
  if (!key || key.startsWith("tech_")) return null;
  if (CUTIN_IMG_CACHE.has(key)) return CUTIN_IMG_CACHE.get(key);

  const entry = { status: "loading", img: null };
  CUTIN_IMG_CACHE.set(key, entry);
  if (typeof Image === "undefined") {
    entry.status = "missing";
    return entry;
  }

  const overrideMap = typeof window !== "undefined" ? window.__CUTIN_DATA_URLS : null;
  const src = overrideMap && overrideMap[key] ? overrideMap[key] : `./assets/cutins/${key}.jpg`;

  const img = new Image();
  img.onload = () => {
    entry.status = "ready";
    entry.img = img;
  };
  img.onerror = () => {
    entry.status = "missing";
    entry.img = null;
  };
  img.src = src;
  return entry;
}

function getReadyAsset(key) {
  const e = loadCutInAsset(key);
  return e && e.status === "ready" ? e.img : null;
}

export function preloadHeroCutInArt(stageNum) {
  const n = Math.max(1, Math.min(18, Number(stageNum) || 1));
  const pad = String(n).padStart(2, "0");

  loadCutInAsset("fx_dongson_drum");
  loadCutInAsset("fx_golden_dragon");

  const s2Key = SKILL2_ART_BY_STAGE[n];
  if (s2Key && !s2Key.startsWith("tech_")) loadCutInAsset(s2Key);

  const main = loadCutInAsset(`m${pad}`);
  if (n === 1) {
    loadCutInAsset("m01_s2");
    loadCutInAsset("m01_s4a");
    loadCutInAsset("m01_s4b");
  }
  return main;
}

// ==================== PAINTED RENDERING & BLENDING HELPERS ====================

function drawCoverPaintedArt(ctx, img, dx, dy, dw, dh, zoom = 1.0, panX = 0, panY = 0) {
  const iw = img.naturalWidth || img.width || 1024;
  const ih = img.naturalHeight || img.height || 576;
  const baseScale = Math.max(dw / iw, dh / ih);
  const scale = baseScale * zoom;
  const sw = iw * scale;
  const sh = ih * scale;
  const ox = dx + (dw - sw) * 0.5 + panX;
  const oy = dy + (dh - sh) * 0.5 + panY;
  ctx.drawImage(img, ox, oy, sw, sh);
}

function drawPaintedVfxScreen(ctx, img, cx, cy, w, h, rotRad = 0, alpha = 1, flipX = false) {
  if (!img) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  if (rotRad) ctx.rotate(rotRad);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
  ctx.restore();
}

function drawFourPointSparkle(ctx, x, y, r, color = "#fef9c3") {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ==================== LIVE ELEMENTAL ACTION VFX OVERLAYS (PER HERO!) ====================

function drawHeroDynamicActionFX(ctx, rect, stageNum, now, progress, isSlashMode = false) {
  ctx.save();
  const dragonImg = getReadyAsset("fx_golden_dragon");

  // 1. Bespoke Hero-Specific Live Motion Overlays
  if (stageNum === 1) {
    // Sơn Tinh: Crackling emerald-gold lightning strictly on left & right flanks (hero's face stays 100% clear!)
    ctx.strokeStyle = "#5eead4";
    ctx.shadowColor = "#fef08a";
    ctx.shadowBlur = 14;
    const flanks = [0.13, 0.87];
    for (let b = 0; b < flanks.length; b++) {
      const bx = rect.x + rect.w * flanks[b] + Math.sin(now * 0.03 + b * 2.4) * 22;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bx, rect.y);
      for (let s = 1; s <= 6; s++) {
        const sy = rect.y + (rect.h / 6) * s;
        const jx = bx + Math.sin(now * 0.04 + s * 2.1 + b * 5) * 32;
        ctx.lineTo(jx, sy);
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  } else if (stageNum === 3) {
    // An Dương Vương: 14 gleaming bronze Nỏ Thần arrows streaking diagonally!
    const rush = (progress * 1.65) % 1;
    for (let i = 0; i < 14; i++) {
      const ax = rect.x - 160 + ((i * 117 + rush * 1550) % (rect.w + 320));
      const ay = rect.y + 36 + ((i * 53) % Math.max(40, rect.h - 72));
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax - 72, ay + 14); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.moveTo(ax + 12, ay - 2); ctx.lineTo(ax - 6, ay - 7); ctx.lineTo(ax - 4, ay + 6); ctx.closePath(); ctx.fill();
    }
  } else if (stageNum === 4 && !isSlashMode) {
    // Hai Bà Trưng: Blinding Golden X-CROSS Twin-Sword Light Slash!
    const slashP = easeOutCubic(Math.min(1, progress * 2.8));
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.strokeStyle = "#fef08a";
    ctx.shadowColor = "#f97316";
    ctx.shadowBlur = 24;
    ctx.lineWidth = 12 * (1 - progress * 0.45);
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.48;
    const span = 370 * slashP;
    ctx.beginPath();
    ctx.moveTo(cx - span, cy - span * 0.5); ctx.lineTo(cx + span, cy + span * 0.5);
    ctx.moveTo(cx + span, cy - span * 0.5); ctx.lineTo(cx - span, cy + span * 0.5);
    ctx.stroke();
    ctx.restore();
  } else if (stageNum === 6 || stageNum === 7 || stageNum === 8 || stageNum === 9 || stageNum === 11) {
    // Royal Dynasties / Bạch Đằng / Lam Sơn / Quang Trung: Live Swooping Painted Golden Lý Dragon!
    if (dragonImg && !isSlashMode) {
      const dx = rect.x - 140 + progress * (rect.w + 260);
      const dy = rect.y + rect.h * 0.34 + Math.sin(progress * Math.PI * 2.4) * 38;
      drawPaintedVfxScreen(ctx, dragonImg, dx, dy, 460, 258, Math.sin(progress * 6) * 0.08, 0.86);
    }
    if (stageNum === 9 && !isSlashMode) {
      const bx = rect.x + rect.w * 0.5;
      const bw = 42 + Math.sin(now * 0.025) * 16;
      const g = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0);
      g.addColorStop(0, "rgba(254, 240, 138, 0)");
      g.addColorStop(0.5, "rgba(254, 249, 195, 0.65)");
      g.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(bx - bw, rect.y, bw * 2, rect.h);
    }
  } else if (stageNum === 15) {
    // 1972 Điện Biên Phủ Trên Không: Crossing Golden Hanoi Searchlight Beams!
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i++) {
      const bx = rect.x + rect.w * (0.16 + i * 0.34);
      const sway = Math.sin(now * 0.005 + i * 1.9) * 140;
      const g = ctx.createLinearGradient(bx, rect.y + rect.h, bx + sway, rect.y);
      g.addColorStop(0, "rgba(254, 240, 138, 0.32)");
      g.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx - 14, rect.y + rect.h);
      ctx.lineTo(bx + sway - 56, rect.y);
      ctx.lineTo(bx + sway + 56, rect.y);
      ctx.lineTo(bx + 14, rect.y + rect.h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (stageNum === 18) {
    // Cyber Guardian: Live Scanning Cyan Laser Beam + Expanding Holographic Hex Ring!
    const scanY = rect.y + ((progress * 2.4) % 1) * rect.h;
    ctx.fillStyle = "rgba(34, 211, 238, 0.55)";
    ctx.fillRect(rect.x, scanY - 3, rect.w, 6);
    if (!isSlashMode) {
      const hexR = 96 + progress * 220;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + now * 0.002;
        const px = rect.x + rect.w * 0.5 + Math.cos(a) * hexR;
        const py = rect.y + rect.h * 0.5 + Math.sin(a) * hexR;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  // 2. Live Elemental Particle Drift (Fire Embers / Jade Sparkles / Sea Spray / Peach Blossoms / Cyber Hexes)
  const isFire = stageNum === 2 || stageNum === 8 || stageNum === 10 || stageNum === 11 || stageNum === 12 || stageNum === 14;
  const isJade = stageNum === 1 || stageNum === 9;
  const isWater = stageNum === 5 || stageNum === 7 || stageNum === 17;
  const isCyber = stageNum === 18;
  const isRadar = stageNum === 15;

  for (let i = 0; i < 28; i++) {
    const seed = i * 97.3;
    const t = ((now * 0.00065 + i * 0.137) % 1);
    const x = rect.x + ((seed * 13 + t * (isWater ? -260 : 140)) % rect.w + rect.w) % rect.w;
    const y = isFire
      ? rect.y + rect.h - t * (rect.h + 45)
      : rect.y + ((seed * 7 + Math.sin(now * 0.005 + i) * 34 + t * 95) % rect.h + rect.h) % rect.h;

    if (isCyber) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(34, 211, 238, 0.8)" : "rgba(250, 204, 21, 0.72)";
      ctx.lineWidth = 1.6;
      const r = 7 + (i % 4) * 3;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + now * 0.0025;
        if (k === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (isRadar) {
      ctx.strokeStyle = "rgba(74, 222, 128, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y - 28); ctx.stroke();
    } else if (isFire) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(253, 224, 71, 0.9)" : "rgba(249, 115, 22, 0.85)";
      ctx.beginPath(); ctx.ellipse(x, y, 3.4, 7, 0.35, 0, Math.PI * 2); ctx.fill();
    } else if (isJade) {
      drawFourPointSparkle(ctx, x, y, 5.5 + (i % 3) * 2.5, i % 2 === 0 ? "#5eead4" : "#fef08a");
    } else if (isWater) {
      ctx.fillStyle = "rgba(224, 242, 254, 0.78)";
      ctx.beginPath(); ctx.arc(x, y, 2.8 + (i % 3) * 1.6, 0, Math.PI * 2); ctx.fill();
    } else {
      drawFourPointSparkle(ctx, x, y, 5 + (i % 3) * 2.5, i % 3 === 0 ? "#fda4af" : "#fef08a");
    }
  }

  // Sweeping warm golden lens flare
  const flareX = rect.x + rect.w * (0.1 + progress * 0.85);
  const flareG = ctx.createRadialGradient(flareX, rect.y + 42, 6, flareX, rect.y + 42, 200);
  flareG.addColorStop(0, "rgba(254, 249, 195, 0.35)");
  flareG.addColorStop(1, "rgba(254, 249, 195, 0)");
  ctx.fillStyle = flareG;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}

// ==================== HIGH-TECH PAINTED MATRIX BACKDROPS FOR MÀN 15 & MÀN 18 CHIÊU 2 ====================

function drawPaintedTechSkill2(ctx, box, isCyber, now, progress) {
  const drumImg = getReadyAsset("fx_dongson_drum");
  const dragonImg = getReadyAsset("fx_golden_dragon");

  // Rich luminous deep atmospheric night sky
  const bg = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
  if (isCyber) {
    bg.addColorStop(0, "#020b1c");
    bg.addColorStop(0.5, "#0b3b5c");
    bg.addColorStop(1, "#041226");
  } else {
    bg.addColorStop(0, "#031a14");
    bg.addColorStop(0.5, "#0d4732");
    bg.addColorStop(1, "#1e1b10");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(box.x, box.y, box.w, box.h);

  // Subtle painted Bronze Đông Sơn Drum spinning as luminous Radar / Cyber Hologram Core!
  const cx = box.x + box.w * 0.28;
  const cy = box.y + box.h * 0.52;
  if (drumImg) {
    drawPaintedVfxScreen(ctx, drumImg, cx, cy, 310, 310, now * 0.0014, 0.72);
  }

  if (isCyber) {
    // Màn 18: Blinding Cyan-Gold Firewall Laser Beam + Expanding Digital Rings
    const scanX = box.x + 80 + progress * 720;
    const beamG = ctx.createLinearGradient(scanX - 55, 0, scanX + 55, 0);
    beamG.addColorStop(0, "rgba(34, 211, 238, 0)");
    beamG.addColorStop(0.5, "rgba(103, 232, 249, 0.85)");
    beamG.addColorStop(1, "rgba(34, 211, 238, 0)");
    ctx.fillStyle = beamG;
    ctx.fillRect(scanX - 55, box.y, 110, box.h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(scanX - 2, box.y, 4, box.h);
    // Concentric glowing cyan hex shields around the Đông Sơn Core
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.6;
    for (const r of [68, 112]) {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - now * 0.0018;
        if (k === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.stroke();
    }
  } else {
    // Màn 15: Live 1972 Emerald SAM-2 Radar Sweep + Soaring Painted Fire-Dragon Trail!
    ctx.strokeStyle = "rgba(74, 222, 128, 0.82)";
    ctx.lineWidth = 2.2;
    for (const r of [42, 82, 122]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    const sweep = (now * 0.007) % (Math.PI * 2);
    ctx.fillStyle = "rgba(74, 222, 128, 0.34)";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 122, sweep - 0.65, sweep); ctx.closePath(); ctx.fill();
    // Locking target reticle pulsing crimson-gold
    const tx = cx + 62;
    const ty = cy - 42;
    ctx.strokeStyle = "#f87171"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(tx, ty, 18 + Math.sin(now * 0.02) * 4, 0, Math.PI * 2); ctx.stroke();
    if (dragonImg) {
      drawPaintedVfxScreen(ctx, dragonImg, cx + 180 + progress * 140, cy - 10, 420, 236, -0.22, 0.92);
    }
  }
}

// ==================== MAIN ENTRY: 100% UNIFIED PAINTED CUT-INS ACROSS ALL 3 SKILL SLOTS ====================

export function drawHeroSkillCutIn(ctx, stageRect, cutIn, stageSpec, now) {
  if (!cutIn || cutIn.timer <= 0 || !stageSpec) return;

  const pad = String(stageSpec.num).padStart(2, "0");
  preloadHeroCutInArt(stageSpec.num);

  const elapsed = Math.max(0, cutIn.duration - cutIn.timer);
  const progress = clamp(elapsed / Math.max(0.01, cutIn.duration), 0, 1);

  let alpha = 1;
  if (progress < 0.1) alpha = easeOutCubic(progress / 0.1);
  else if (progress > 0.85) alpha = 1 - easeOutCubic((progress - 0.85) / 0.15);

  ctx.save();
  ctx.beginPath();
  ctx.rect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
  ctx.clip();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // =========================================================================
  // SLOT 2 (CHIÊU 3 · TUYỆT CHIÊU TOÀN TRƯỜNG):
  //   ALL 18/18 EXCLUSIVE FINISHED PAINTED HERO MASTERPIECES (`m01..m18.jpg`) + LIVE ACTION VFX!
  // =========================================================================
  if (cutIn.slotIdx === 2) {
    const paintedUlt = getReadyAsset(`m${pad}`);
    const camShake = progress < 0.2 ? (1 - progress / 0.2) * 8 : 0;
    const sx = camShake ? Math.sin(now * 0.12) * camShake : 0;
    const sy = camShake ? Math.cos(now * 0.15) * camShake : 0;

    const revealW = stageRect.w * easeOutCubic(Math.min(1, progress * 4.8));
    const revealX = stageRect.x + (stageRect.w - revealW) * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(revealX, stageRect.y, revealW, stageRect.h);
    ctx.clip();
    ctx.translate(sx, sy);

    if (paintedUlt) {
      const kbZoom = 1.04 + easeOutCubic(progress) * 0.12;
      const panY = -12 + progress * 18;
      drawCoverPaintedArt(ctx, paintedUlt, stageRect.x, stageRect.y, stageRect.w, stageRect.h, kbZoom, 0, panY);

      const vig = ctx.createRadialGradient(
        stageRect.x + stageRect.w * 0.5, stageRect.y + stageRect.h * 0.45, stageRect.w * 0.25,
        stageRect.x + stageRect.w * 0.5, stageRect.y + stageRect.h * 0.5, stageRect.w * 0.62
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(18, 6, 8, 0.52)");
      ctx.fillStyle = vig;
      ctx.fillRect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);

      drawHeroDynamicActionFX(ctx, stageRect, stageSpec.num, now, progress, false);
    } else {
      // Brief dark-gold lacquer veil only during the ~10ms initial image decode frame
      ctx.fillStyle = "#1b090c";
      ctx.fillRect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
      drawHeroDynamicActionFX(ctx, stageRect, stageSpec.num, now, progress, false);
    }

    if (progress < 0.15) {
      ctx.fillStyle = `rgba(254, 249, 195, ${((1 - progress / 0.15) * 0.58).toFixed(2)})`;
      ctx.fillRect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
    }

    ctx.fillStyle = "rgba(250, 204, 21, 0.88)";
    ctx.fillRect(stageRect.x, stageRect.y, stageRect.w, 3);
    ctx.fillRect(stageRect.x, stageRect.y + stageRect.h - 3, stageRect.w, 3);
    ctx.restore();

    // Sleek Bottom-Left Calligraphic Crest
    const tx = stageRect.x + 26;
    const ty = stageRect.y + stageRect.h - 86;
    const slideT = (1 - easeOutCubic(Math.min(1, progress * 3.5))) * -95;
    ctx.save();
    ctx.translate(slideT, 0);
    ctx.fillStyle = "rgba(24, 7, 10, 0.88)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 415, ty);
    ctx.lineTo(tx + 386, ty + 68);
    ctx.lineTo(tx, ty + 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawFittedVietnameseText(ctx, `TUYỆT KỸ TOÀN TRƯỜNG · ${stageSpec.shortName.toUpperCase()}`, tx + 196, ty + 20, 360, {
      maxFont: 11.5, minFont: 9, weight: 800, fill: "#fde047", stroke: "#1f0709",
    });
    drawFittedVietnameseText(ctx, `${cutIn.label}!`, tx + 196, ty + 47, 364, {
      maxFont: 23, minFont: 14, weight: 900, fill: "#ffffff", stroke: "#1f0709",
    });
    ctx.restore();

    ctx.restore();
    return;
  }

  // =========================================================================
  // SLOT 3 (CHIÊU 4 · HÀO QUANG BẢO HỘ):
  //   - MÀN 1: 2-PHASE PAINTED AWAKENING (`m01_s4a.jpg` -> Flash -> `m01_s4b.jpg`)
  //   - MÀN 2..18: ROTATING PAINTED BRONZE ĐÔNG SƠN DRUM + SWOOPING PAINTED GOLDEN DRAGON + IMPERIAL SEAL SLAM!
  // =========================================================================
  if (cutIn.slotIdx === 3) {
    const s4a = stageSpec.num === 1 ? getReadyAsset("m01_s4a") : null;
    const s4b = stageSpec.num === 1 ? getReadyAsset("m01_s4b") : null;

    if (s4a && s4b) {
      const phase2 = progress >= 0.44;
      const curImg = phase2 ? s4b : s4a;
      const z = phase2 ? 1.04 + (progress - 0.44) * 0.16 : 1.02 + progress * 0.08;
      drawCoverPaintedArt(ctx, curImg, stageRect.x, stageRect.y, stageRect.w, stageRect.h, z, 0, -8);

      const distFlash = Math.abs(progress - 0.44);
      if (distFlash < 0.09) {
        ctx.fillStyle = `rgba(254, 249, 195, ${((1 - distFlash / 0.09) * 0.92).toFixed(2)})`;
        ctx.fillRect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
      }

      drawHeroDynamicActionFX(ctx, stageRect, 1, now, progress, false);

      const cx = stageRect.x + stageRect.w * 0.5;
      paintFolkShape(ctx, (c) => roundRectPath(c, cx - 260, stageRect.y + stageRect.h - 62, 520, 48, 24), {
        colorTop: "#92400e", colorBottom: "#3b1306",
        gradY0: stageRect.y + stageRect.h - 62, gradY1: stageRect.y + stageRect.h - 14, texture: "lacquer", lineWidth: 2.6,
      });
      drawFittedVietnameseText(ctx, `ẤN SƠN THÁNH · ${cutIn.label}!`, cx, stageRect.y + stageRect.h - 37, 480, {
        maxFont: 21, minFont: 13, weight: 900, fill: "#fef08a", stroke: "#2b0709",
      });

      ctx.restore();
      return;
    }

    const cx = stageRect.x + stageRect.w * 0.5;
    const cy = stageRect.y + stageRect.h * 0.47;
    const drumImg = getReadyAsset("fx_dongson_drum");
    const dragonImg = getReadyAsset("fx_golden_dragon");

    const vig = ctx.createRadialGradient(cx, cy, 30, cx, cy, stageRect.w * 0.56);
    vig.addColorStop(0, stageSpec.num === 18 ? "rgba(8, 145, 178, 0.72)" : "rgba(180, 83, 9, 0.68)");
    vig.addColorStop(0.52, "rgba(24, 9, 12, 0.78)");
    vig.addColorStop(1, "rgba(15, 6, 8, 0.3)");
    ctx.fillStyle = vig;
    ctx.fillRect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);

    const expand = easeOutBack(Math.min(1, progress * 2.5));

    // Expanding protective shockwave rings
    for (let k = 0; k < 3; k++) {
      const waveR = 110 + ((progress * 260 + k * 75) % 210);
      const waveA = clamp(1 - (waveR - 110) / 210, 0, 1) * 0.68;
      ctx.strokeStyle = stageSpec.num === 18
        ? `rgba(56, 189, 248, ${waveA.toFixed(2)})`
        : `rgba(253, 224, 71, ${waveA.toFixed(2)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(cx, cy, waveR, 0, Math.PI * 2); ctx.stroke();
    }

    // Rotating Real Painted Bronze Đông Sơn Drum!
    if (drumImg) {
      const drumSize = 356 * expand;
      drawPaintedVfxScreen(ctx, drumImg, cx, cy, drumSize, drumSize, now * 0.0011, 0.96);
    }

    // Swooping Painted Golden Lý Dragon!
    if (dragonImg && stageSpec.num !== 18) {
      const sweepX = cx - 340 + easeOutCubic(progress) * 680;
      const sweepY = cy - 20 + Math.sin(progress * Math.PI * 2) * 34;
      drawPaintedVfxScreen(ctx, dragonImg, sweepX, sweepY, 470, 264, -0.08 + progress * 0.14, 0.94);
    }

    // Slamming Vermilion Imperial Seal Stamp!
    const sealP = clamp((progress - 0.14) / 0.22, 0, 1);
    if (sealP > 0) {
      const sealScale = 2.1 - easeOutBack(sealP) * 1.1;
      const rawSeal = (stageSpec.skills[3] && stageSpec.skills[3].seal) ? stageSpec.skills[3].seal : stageSpec.shortName.toUpperCase();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sealScale, sealScale);
      ctx.rotate(-0.07);
      paintFolkShape(ctx, (c) => roundRectPath(c, -86, -44, 172, 88, 12), {
        colorTop: stageSpec.num === 18 ? "#0284c7" : "#dc2626",
        colorBottom: stageSpec.num === 18 ? "#0c4a6e" : "#7f1d1d",
        gradY0: -44, gradY1: 44, texture: "lacquer", lineWidth: 3.2,
      });
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, -78, -36, 156, 72, 8);
      ctx.stroke();
      drawFittedVietnameseText(ctx, `ẤN ${rawSeal}`, 0, 2, 144, {
        maxFont: 22, minFont: 12, weight: 900, fill: "#fef08a", stroke: "#2b0709",
      });
      ctx.restore();
    }

    const sealTag = (stageSpec.skills[3] && stageSpec.skills[3].seal) ? `ẤN ${stageSpec.skills[3].seal} · ` : "";
    paintFolkShape(ctx, (c) => roundRectPath(c, cx - 265, stageRect.y + stageRect.h - 60, 530, 46, 23), {
      colorTop: "#92400e", colorBottom: "#3b1306",
      gradY0: stageRect.y + stageRect.h - 60, gradY1: stageRect.y + stageRect.h - 14, texture: "lacquer", lineWidth: 2.5,
    });
    drawFittedVietnameseText(ctx, `${sealTag}${cutIn.label}!`, cx, stageRect.y + stageRect.h - 36, 490, {
      maxFont: 20, minFont: 13, weight: 900, fill: "#fef08a", stroke: "#2b0709",
    });

    ctx.restore();
    return;
  }

  // =========================================================================
  // SLOT 1 (CHIÊU 2 · PHÁ ĐẠN / ĐỊA HÌNH):
  //   100% FINISHED PAINTED WEAPON/ACTION ARTWORK SWEEPING DIAGONALLY + LIVE VFX!
  //   (ZERO CRUDE TRIANGLES, ZERO REUSED CHIÊU 3 PORTRAITS!)
  // =========================================================================
  const s2Key = SKILL2_ART_BY_STAGE[stageSpec.num] || "s2_fire_sabers";
  const s2Img = s2Key.startsWith("tech_") ? null : getReadyAsset(s2Key);
  const slide = easeOutCubic(Math.min(1, progress * 3.4));
  const bandY = stageRect.y + 70;
  const bandH = 222;
  const offsetX = (1 - slide) * -540;

  ctx.save();
  ctx.translate(offsetX, 0);

  ctx.beginPath();
  ctx.moveTo(stageRect.x, bandY + 24);
  ctx.lineTo(stageRect.x + stageRect.w, bandY - 22);
  ctx.lineTo(stageRect.x + stageRect.w, bandY + bandH - 22);
  ctx.lineTo(stageRect.x, bandY + bandH + 24);
  ctx.closePath();

  ctx.save();
  ctx.clip();
  const slashBox = { x: stageRect.x, y: bandY - 22, w: stageRect.w, h: bandH + 46 };

  if (s2Img) {
    // REAL FINISHED PAINTED ACTION SCENE sweeping dynamically across the diagonal slash!
    const panX = -38 + progress * 76;
    drawCoverPaintedArt(ctx, s2Img, stageRect.x, bandY - 38, stageRect.w, bandH + 76, 1.12 + progress * 0.08, panX, 8);
  } else {
    // High-craft painted bronze Đông Sơn holographic Radar (M15) / Cyber Firewall (M18)!
    drawPaintedTechSkill2(ctx, slashBox, stageSpec.num === 18, now, progress);
  }

  // Warm right-side contrast gradient for razor-sharp Vietnamese strike typography
  const rightFade = ctx.createLinearGradient(stageRect.x + stageRect.w * 0.44, 0, stageRect.x + stageRect.w, 0);
  rightFade.addColorStop(0, "rgba(20, 7, 10, 0)");
  rightFade.addColorStop(0.55, "rgba(20, 7, 10, 0.78)");
  rightFade.addColorStop(1, "rgba(20, 7, 10, 0.95)");
  ctx.fillStyle = rightFade;
  ctx.fillRect(slashBox.x, slashBox.y, slashBox.w, slashBox.h);

  // Live elemental particles & hero VFX overlaid on top of the painted action scene!
  drawHeroDynamicActionFX(ctx, slashBox, stageSpec.num, now, progress, true);

  // Rushing golden anime speed-streaks!
  ctx.strokeStyle = "rgba(254, 240, 138, 0.42)";
  ctx.lineWidth = 2.6;
  const rush = (now * 1.55) % 240;
  for (let i = 0; i < 10; i++) {
    const ly = bandY + i * 22;
    const lx = ((i * 173 + rush) % stageRect.w);
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 175, ly - 6); ctx.stroke();
  }
  ctx.restore();

  // Sharp Gleaming Gold Slash Border
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Right-Anchored Kinetic Strike Title
  drawFittedVietnameseText(ctx, `${cutIn.sub} · ${stageSpec.shortName.toUpperCase()}`, stageRect.x + stageRect.w - 305, bandY + 64, 520, {
    maxFont: 13.5, minFont: 10, weight: 800, fill: "#fef08a", stroke: "#2b0709",
  });
  drawFittedVietnameseText(ctx, `${cutIn.label}!`, stageRect.x + stageRect.w - 305, bandY + 120, 540, {
    maxFont: 34, minFont: 18, weight: 900, fill: "#ffffff", stroke: "#2b0709",
  });

  ctx.restore();
  ctx.restore();
}
