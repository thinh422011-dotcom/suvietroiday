import { ART_STYLE } from "./palette.js";
import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawSunStar,
  drawFolkSpiral,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";
import { drawCartoonDongSonShield, drawNgoBannerAura } from "./cartoonVfx.js";

/**
 * PHASE 1B (v2 — MASTER CRAFT) — 19 BESPOKE HERO SIGNATURE AURAS
 *
 * Every hero in the 18-stage campaign owns an unmistakable, culturally authentic aura
 * split cleanly into:
 *  - layer === "back"  : Rich painted mandala / wings / coiling dragon / firewall BEHIND hero
 *                        + crisp upright seal crest floating safely ABOVE helmet/flag
 *  - layer === "front" : Subtle translucent curved energy rim in FRONT (hero's face is 100% clear!)
 *
 * Every single seal uses `drawFittedVietnameseText()` with dynamic pill/medallion sizing: ZERO overflow!
 */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function drawFittedSealCrest(
  ctx,
  x,
  y,
  text,
  {
    bg = "#b91c1c",
    border = "#fde047",
    textFill = "#fef08a",
    shape = "circle", // "circle" | "pill" | "hex"
  } = {}
) {
  if (!text) return;
  ctx.save();
  ctx.translate(x, y - 6);

  if (shape === "pill" || text.length > 5) {
    const w = Math.max(66, Math.min(116, text.length * 10.5 + 22));
    const h = 24;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, -w / 2, -h / 2, w, h, 12);
    ctx.fill();
    ctx.stroke();
    drawFittedVietnameseText(ctx, text, 0, 0.5, w - 14, {
      maxFont: 10.5,
      minFont: 7.5,
      weight: 800,
      fill: textFill,
    });
  } else if (shape === "hex") {
    const r = 21;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFittedVietnameseText(ctx, text, 0, 0.5, r * 1.62, {
      maxFont: 10,
      minFont: 7,
      weight: 800,
      fill: textFill,
    });
  } else {
    const r = text.length > 4 ? 21 : 18;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawFittedVietnameseText(ctx, text, 0, 0.5, r * 1.65, {
      maxFont: 11,
      minFont: 7.5,
      weight: 800,
      fill: textFill,
      family: '"Be Vietnam Pro", "Segoe UI", sans-serif',
    });
  }
  ctx.restore();
}

function drawFrontRimArc(ctx, cx, cy, r, primary, secondary, alpha = 0.85, tiltX = 0.88) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(tiltX, 1);
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 3.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.03, -0.76, 0.76);
  ctx.stroke();
  ctx.strokeStyle = secondary;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, -0.56, 0.58);
  ctx.stroke();
  ctx.restore();
}

// 1. Màn 2 — Thánh Gióng: Vó Ngựa Sóc Sơn (Iron-Horse Lightning & Fire Halo)
function drawGiongAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fef08a", "rgba(249, 115, 22, 0.82)", alpha * 0.88);
    return;
  }
  const rot = now * 0.0028;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  const g = ctx.createRadialGradient(0, 0, 8, 0, 0, r * 1.06);
  g.addColorStop(0, "rgba(254, 240, 138, 0.36)");
  g.addColorStop(0.58, "rgba(234, 88, 12, 0.24)");
  g.addColorStop(1, "rgba(124, 45, 18, 0.04)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
  ctx.fill();

  // Iron horseshoe arch framing Thánh Gióng
  ctx.save();
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 4, r * 0.88, Math.PI * 0.76, Math.PI * 2.24);
  ctx.stroke();
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Orbiting crackling lightning spears & ember trails
  ctx.save();
  ctx.rotate(rot);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.strokeStyle = i % 2 === 0 ? "#fef08a" : "#fb923c";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(r * 0.62, -6);
    ctx.lineTo(r * 0.82, 4);
    ctx.lineTo(r * 0.74, 10);
    ctx.lineTo(r * 1.02, 0);
    ctx.stroke();
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "GIÓNG", {
    bg: "#9a3412",
    border: "#fde047",
    textFill: "#fef9c3",
  });
  ctx.restore();
}

// 2. Màn 3 — An Dương Vương: Mai Rùa Thần Kim Quy (Golden Hexagonal Turtle Shell Barrier)
function drawKimQuyAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fde047", "rgba(45, 212, 191, 0.78)", alpha * 0.86);
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.04);
  g.addColorStop(0, "rgba(254, 240, 138, 0.34)");
  g.addColorStop(0.65, "rgba(20, 184, 166, 0.24)");
  g.addColorStop(1, "rgba(180, 83, 9, 0.34)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.02, 0, Math.PI * 2);
  ctx.fill();

  // Golden Turtle Carapace Hexagon Grid (Mai Rùa Kim Quy!)
  ctx.save();
  ctx.rotate(now * 0.0008);
  const drawHex = (hx, hy, hr, lw = 2.4) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const px = hx + Math.cos(a) * hr;
      const py = hy + Math.sin(a) * hr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineWidth = lw;
    ctx.stroke();
  };

  ctx.strokeStyle = "#fde047";
  drawHex(0, 0, r * 0.96, 3.6);
  ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
  drawHex(0, 0, r * 0.42, 2.2);
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    drawHex(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.32, 1.8);
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "KIM QUY", {
    bg: "#115e59",
    border: "#fde047",
    textFill: "#fef9c3",
    shape: "pill",
  });
  ctx.restore();
}

// 3. Màn 4 — Hai Bà Trưng: Cánh Phượng Trưng Vương (Twin Radiant Phoenix Wings!)
function drawPhoenixAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fde047", "rgba(239, 68, 68, 0.75)", alpha * 0.82);
    return;
  }
  const flap = Math.sin(now * 0.0065) * 0.09;
  ctx.save();
  ctx.translate(cx, cy - 4);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Warm sunset aura glow
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.25);
  g.addColorStop(0, "rgba(254, 240, 138, 0.42)");
  g.addColorStop(0.55, "rgba(220, 38, 38, 0.25)");
  g.addColorStop(1, "rgba(220, 38, 38, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Left & Right Sculpted Painted Golden-Crimson Phoenix Wings!
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.rotate(-0.18 + flap);
    for (let f = 0; f < 5; f++) {
      const ang = -0.58 + f * 0.24;
      const len = r * (1.28 - f * 0.13);
      ctx.save();
      ctx.rotate(ang);
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(14, 0);
          c.quadraticCurveTo(len * 0.55, -18, len, -4);
          c.quadraticCurveTo(len * 0.68, 12, 14, 7);
          c.closePath();
        },
        {
          colorTop: f % 2 === 0 ? "#fef08a" : "#fb923c",
          colorBottom: f % 2 === 0 ? "#dc2626" : "#991b1b",
          gradX0: 14,
          gradY0: -12,
          gradX1: len,
          gradY1: 8,
          texture: "paper",
          lineWidth: 2,
          innerEdgeWidth: 3,
        }
      );
      // Glowing feather eye-dot
      ctx.fillStyle = "#fffbeb";
      ctx.beginPath();
      ctx.arc(len * 0.78, -2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "TRƯNG", {
    bg: "#b91c1c",
    border: "#fde047",
    textFill: "#fef9c3",
  });
  ctx.restore();
}

// 4. Màn 6 — Đinh Bộ Lĩnh: Ấn Rồng Đại Cồ Việt (Hoa Lư Reed-Dragon Octagon Seal)
function drawHoaLuAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fef3c7", "rgba(56, 189, 248, 0.72)", alpha * 0.84);
    return;
  }
  const sway = Math.sin(now * 0.005) * 0.08;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Limestone-blue + imperial gold octagon seal
  ctx.save();
  ctx.rotate(now * 0.0012);
  ctx.fillStyle = "rgba(30, 58, 138, 0.28)";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    const px = Math.cos(a) * r * 0.96;
    const py = Math.sin(a) * r * 0.96;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Flanking White Hoa Lư Reed Plumes (Cờ Bông Lau!) fanning gracefully behind Đinh Bộ Lĩnh
  for (const dir of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(-0.45 + k * 0.28 + sway * dir);
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(18, 12);
      ctx.quadraticCurveTo(r * 0.65, -24, r * 1.12, -48);
      ctx.stroke();

      // Fluffy ivory reed plume tip
      ctx.fillStyle = "#fffbeb";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(r * 1.04, -44, 18, 6.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "ĐINH", {
    bg: "#1e3a8a",
    border: "#fde047",
    textFill: "#fef08a",
  });
  ctx.restore();
}

// 5. Màn 7 — Lý Thường Kiệt: Kim Long Thời Lý (Coiling Golden Lý Cloud-Dragon!)
function drawLyDragonAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fef08a", "rgba(251, 191, 36, 0.78)", alpha * 0.88);
    return;
  }
  const wave = Math.sin(now * 0.005) * 6;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Luminous golden parchment moon behind the dragon
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.12);
  g.addColorStop(0, "rgba(254, 249, 195, 0.44)");
  g.addColorStop(0.62, "rgba(217, 119, 6, 0.24)");
  g.addColorStop(1, "rgba(180, 83, 9, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
  ctx.fill();

  // Serpentine Coiling Golden Lý-Dynasty Dragon Body (Rồng Thời Lý uốn lượn hình sin!)
  ctx.save();
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 19;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-r * 0.92, r * 0.52);
  ctx.bezierCurveTo(-r * 1.15, -r * 0.28 + wave, -r * 0.48, -r * 1.06, 0, -r * 0.86);
  ctx.bezierCurveTo(r * 0.65, -r * 0.68 - wave, r * 1.12, 0, r * 0.86, r * 0.56);
  ctx.stroke();

  const dg = ctx.createLinearGradient(-r, -r, r, r);
  dg.addColorStop(0, "#fef08a");
  dg.addColorStop(0.5, "#f59e0b");
  dg.addColorStop(1, "#b45309");
  ctx.strokeStyle = dg;
  ctx.lineWidth = 13.5;
  ctx.stroke();

  // Golden dorsal flame spines along the dragon's back
  ctx.strokeStyle = "#fffbeb";
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 7]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Sculpted Lý Dragon Head with iconic curved crest & flowing golden mane at top-right!
  ctx.save();
  ctx.translate(r * 0.86, r * 0.52);
  ctx.rotate(-1.95);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(22, -2);
      c.quadraticCurveTo(10, -15, -12, -10);
      c.lineTo(-18, 2);
      c.quadraticCurveTo(-4, 14, 18, 8);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#d97706", gradY0: -14, gradY1: 12, texture: "lacquer", lineWidth: 2.2 }
  );
  // Upward curled Lý dragon snout-crest (mào rồng hình lá đề)
  ctx.fillStyle = "#fef9c3";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.quadraticCurveTo(22, -22, 8, -22);
  ctx.quadraticCurveTo(12, -13, 6, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Dragon eye
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(4, -3, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.arc(5, -3, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Auspicious floating Lý cloud curls
  drawFolkSpiral(ctx, -r * 0.86, -r * 0.34, 14, 0.2, 1.3, "#fef08a", 2.1);
  drawFolkSpiral(ctx, r * 0.84, -r * 0.44, 13, 1.2, 1.3, "#fef08a", 2.1);
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 20, seal || "LÝ", {
    bg: "#92400e",
    border: "#fef08a",
    textFill: "#fffbeb",
  });
  ctx.restore();
}

// 6. Màn 8 — Trần Hưng Đạo: Hào Khí Đông A (Emerald-Crimson War-Drum & Sunburst Seal)
function drawDongAAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fde047", "rgba(16, 185, 129, 0.78)", alpha * 0.86);
    return;
  }
  const rot = now * 0.002;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  const g = ctx.createRadialGradient(0, 0, 12, 0, 0, r * 1.05);
  g.addColorStop(0, "rgba(16, 185, 129, 0.34)");
  g.addColorStop(0.55, "rgba(185, 28, 28, 0.24)");
  g.addColorStop(1, "rgba(250, 204, 21, 0.32)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2);
  ctx.fill();

  // Lacquered Emerald-Crimson Trần War-Drum Ring with 8 Gold Brass Studs & Pennants
  ctx.save();
  ctx.rotate(rot);
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 3.8;
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    const px = Math.cos(a) * r * 0.94;
    const py = Math.sin(a) * r * 0.94;
    ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#ef4444";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Radiating golden battle-banner spikes
  drawSunStar(ctx, 0, 0, r * 0.78, 12, "rgba(254, 240, 138, 0.28)", "rgba(254, 240, 138, 0.5)");

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "TRẦN", {
    bg: "#065f46",
    border: "#fde047",
    textFill: "#fef9c3",
  });
  ctx.restore();
}

// 7. Màn 9 — Lê Lợi: Hào Quang Hồ Gươm (Emerald-Gold Sword & Sacred Lotus Ripples)
function drawHoGuomAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#6ee7b7", "rgba(254, 240, 138, 0.82)", alpha * 0.88);
    return;
  }
  const pulse = Math.sin(now * 0.005) * 4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Sacred Emerald Lake Halo + Vertical Thuận Thiên Sword-Pillar of Light!
  const beam = ctx.createLinearGradient(0, -r * 1.25, 0, r * 0.9);
  beam.addColorStop(0, "rgba(254, 240, 138, 0)");
  beam.addColorStop(0.5, "rgba(110, 231, 183, 0.44)");
  beam.addColorStop(1, "rgba(16, 185, 129, 0.05)");
  ctx.fillStyle = beam;
  ctx.fillRect(-34, -r * 1.2, 68, r * 2.1);

  // Lotus petal crown radiating behind Lê Lợi
  ctx.save();
  ctx.rotate(-now * 0.0014);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 === 0 ? "rgba(52, 211, 153, 0.34)" : "rgba(254, 240, 138, 0.34)";
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.56);
    ctx.quadraticCurveTo(18, -r * 0.88, 0, -r * 1.06 - pulse);
    ctx.quadraticCurveTo(-18, -r * 0.88, 0, -r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "LÊ", {
    bg: "#047857",
    border: "#fde047",
    textFill: "#fef9c3",
  });
  ctx.restore();
}

// 8. Màn 10 — Nguyễn Huệ: Lốc Cờ Đào Tây Sơn (Swirling Crimson-Gold Flame Vortex)
function drawTaySonAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#ef4444", "rgba(254, 240, 138, 0.88)", alpha * 0.88);
    return;
  }
  const rot = now * 0.0036;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  const g = ctx.createRadialGradient(0, 0, 8, 0, 0, r * 1.12);
  g.addColorStop(0, "rgba(254, 240, 138, 0.38)");
  g.addColorStop(0.55, "rgba(220, 38, 38, 0.32)");
  g.addColorStop(1, "rgba(153, 27, 27, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
  ctx.fill();

  // 4 Sweeping Blazing Crimson Silk Banner Ribbons spiraling swiftly!
  ctx.save();
  ctx.rotate(rot);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(r * 0.5, 0);
        c.quadraticCurveTo(r * 0.95, -r * 0.42, r * 1.12, -r * 0.16);
        c.quadraticCurveTo(r * 0.86, r * 0.08, r * 0.56, 12);
        c.closePath();
      },
      { colorTop: "#fde047", colorMid: "#ef4444", colorBottom: "#991b1b", gradY0: -32, gradY1: 16, texture: "fabric", lineWidth: 1.9 }
    );
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "HUỆ", {
    bg: "#b91c1c",
    border: "#fde047",
    textFill: "#fef9c3",
  });
  ctx.restore();
}

// 9. Màn 11 — Quang Trung: Hoa Đào Xuân Kỷ Dậu (Whirlwind of Pink Tết Peach Blossoms!)
function drawTetBlossomAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fbcfe8", "rgba(254, 240, 138, 0.86)", alpha * 0.88);
    return;
  }
  const rot = now * 0.0022;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Imperial crimson-gold Tết spring glow
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.1);
  g.addColorStop(0, "rgba(254, 240, 138, 0.36)");
  g.addColorStop(0.55, "rgba(244, 114, 182, 0.24)");
  g.addColorStop(1, "rgba(185, 28, 28, 0.04)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Golden spring vortex ring
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.stroke();

  // 8 Orbiting 5-Petal Vietnamese Pink Đào (Peach) Blossoms!
  ctx.save();
  ctx.rotate(rot);
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    const bx = Math.cos(a) * r * (i % 2 === 0 ? 0.94 : 0.78);
    const by = Math.sin(a) * r * (i % 2 === 0 ? 0.94 : 0.78);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(a + rot * 2);
    for (let p = 0; p < 5; p++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.fillStyle = p % 2 === 0 ? "#f9a8d4" : "#f472b6";
      ctx.strokeStyle = "#831843";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, -6.5, 4.2, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "KỶ DẬU", {
    bg: "#be123c",
    border: "#fde047",
    textFill: "#fffbeb",
    shape: "pill",
  });
  ctx.restore();
}

// 10. Màn 12 — Hoàng Hoa Thám: Lũy Tre Phồn Xương (Emerald Bamboo Palisade & Spirit Tiger)
function drawBambooFortAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#86efac", "rgba(250, 204, 21, 0.75)", alpha * 0.85);
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Interlocked Sharpened Green Bamboo Palisade Ring
  ctx.save();
  ctx.rotate(now * 0.0014);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 6) * i);
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-4, -r * 0.7);
        c.lineTo(-3, -r * 1.02);
        c.lineTo(0, -r * 1.12);
        c.lineTo(3, -r * 1.02);
        c.lineTo(4, -r * 0.7);
        c.closePath();
      },
      { colorTop: "#a3e635", colorBottom: "#166534", gradY0: -r * 1.12, gradY1: -r * 0.7, texture: "wood", lineWidth: 1.7 }
    );
    ctx.restore();
  }
  ctx.restore();

  // Subtle glowing amber spirit-tiger eyes hovering above the bamboo ring
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-22, -r * 0.65);
  ctx.quadraticCurveTo(-13, -r * 0.74, -5, -r * 0.62);
  ctx.quadraticCurveTo(-14, -r * 0.56, -22, -r * 0.65);
  ctx.moveTo(22, -r * 0.65);
  ctx.quadraticCurveTo(13, -r * 0.74, 5, -r * 0.62);
  ctx.quadraticCurveTo(14, -r * 0.56, 22, -r * 0.65);
  ctx.fill();
  ctx.stroke();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "ĐỀ THÁM", {
    bg: "#166534",
    border: "#fde047",
    textFill: "#fef9c3",
    shape: "pill",
  });
  ctx.restore();
}

// 11. Màn 13 — Cách Mạng Tháng Tám 1945: Ánh Dương Độc Lập (Golden-Star Independence Sunrise!)
function drawStarSunriseAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fef08a", "rgba(220, 38, 38, 0.78)", alpha * 0.86);
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Crimson Lacquer Sun Disc + Rotating 16 Golden Sunrise Rays!
  ctx.fillStyle = "rgba(185, 28, 28, 0.34)";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(now * 0.0014);
  drawSunStar(ctx, 0, 0, r * 1.12, 16, "rgba(254, 240, 138, 0.38)", "#fde047");
  ctx.restore();

  // Crisp 5-Point Golden Star shining right behind the 1945 flag
  drawSunStar(ctx, 0, -4, r * 0.58, 5, "rgba(250, 204, 21, 0.52)", "#fef08a");

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "1945", {
    bg: "#dc2626",
    border: "#fde047",
    textFill: "#fef08a",
  });
  ctx.restore();
}

// 12. Màn 14 — Điện Biên Phủ 1954: Quyết Chiến Quyết Thắng (Victory Laurel + White Hoa Ban Petals!)
function drawDienBienAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fef08a", "rgba(255, 255, 255, 0.78)", alpha * 0.86);
    return;
  }
  const rot = now * 0.0018;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Warm victory sunburst ring
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.06);
  g.addColorStop(0, "rgba(254, 240, 138, 0.36)");
  g.addColorStop(0.65, "rgba(185, 28, 28, 0.2)");
  g.addColorStop(1, "rgba(255, 255, 255, 0.06)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
  ctx.fill();

  // Twin Golden Laurel Victory Wreath Arcs framing hero
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    for (let i = 0; i < 6; i++) {
      const a = 0.7 - i * 0.34;
      const lx = Math.cos(a) * r * 0.92;
      const ly = Math.sin(a) * r * 0.92;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(a - 0.8);
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Orbiting Iconic White-Violet Tây Bắc Hoa Ban Mountain Blossoms!
  ctx.save();
  ctx.rotate(rot);
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    ctx.save();
    ctx.translate(Math.cos(a) * r * 1.04, Math.sin(a) * r * 1.04);
    ctx.rotate(a);
    for (let p = 0; p < 5; p++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#9d174d";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, -5.5, 3.6, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "1954", {
    bg: "#b91c1c",
    border: "#fde047",
    textFill: "#fef9c3",
  });
  ctx.restore();
}

// 13. Màn 15 — Hà Nội 1972: Rồng Bay Đêm Thăng Long (Twin Searchlights + Sky Dragon!)
function drawThangLongSkyAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fef08a", "rgba(56, 189, 248, 0.78)", alpha * 0.86);
    return;
  }
  const sweep = Math.sin(now * 0.004) * 0.24;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Twin sweeping anti-aircraft searchlight beams criss-crossing behind hero!
  for (const [ox, ang] of [
    [-46, -0.42 + sweep],
    [46, 0.42 - sweep],
  ]) {
    ctx.save();
    ctx.translate(ox, r * 0.85);
    ctx.rotate(ang);
    const sg = ctx.createLinearGradient(0, 0, 0, -r * 2.1);
    sg.addColorStop(0, "rgba(254, 249, 195, 0.52)");
    sg.addColorStop(1, "rgba(254, 249, 195, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(-34, -r * 2.1);
    ctx.lineTo(34, -r * 2.1);
    ctx.lineTo(7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Radar-grid night-sky halo + soaring golden flame-dragon arc
  ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
  ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, -Math.PI * 0.9, -Math.PI * 0.12);
  ctx.stroke();
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 3.2;
  ctx.stroke();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "1972", {
    bg: "#1e3a8a",
    border: "#fde047",
    textFill: "#fef08a",
  });
  ctx.restore();
}

// 14. Màn 16 — 30/4/1975: Khải Hoàn Thống Nhất (Half-Red/Half-Blue Triumph Arch & Star!)
function drawLiberationAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fde047", "rgba(56, 189, 248, 0.82)", alpha * 0.86);
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Iconic Half-Red (top) / Half-Blue (bottom) Liberation Flag Halo!
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, Math.PI, Math.PI * 2);
  ctx.fillStyle = "rgba(220, 38, 38, 0.34)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, 0, Math.PI);
  ctx.fillStyle = "rgba(2, 132, 199, 0.36)";
  ctx.fill();
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Festive floating gold & red confetti celebration petals
  const rot = now * 0.0024;
  for (let i = 0; i < 10; i++) {
    const a = rot + (Math.PI * 2 * i) / 10;
    const px = Math.cos(a) * (r * 1.06 + Math.sin(now * 0.005 + i) * 6);
    const py = Math.sin(a) * (r * 1.02);
    ctx.fillStyle = i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#ef4444" : "#38bdf8";
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a * 2);
    ctx.fillRect(-5, -2.5, 10, 5);
    ctx.restore();
  }

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "30/4", {
    bg: "#b91c1c",
    border: "#fde047",
    textFill: "#fef08a",
  });
  ctx.restore();
}

// 15. Màn 17 — Biển Đảo Trường Sa: Ánh Đèn Hải Đăng Chủ Quyền (Lighthouse Beams & Compass Star!)
function drawLighthouseAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#fef08a", "rgba(56, 189, 248, 0.85)", alpha * 0.86);
    return;
  }
  const rot = now * 0.002;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Twin sweeping golden Trường Sa lighthouse search cones
  ctx.save();
  ctx.rotate(rot);
  for (const ang of [0, Math.PI]) {
    ctx.save();
    ctx.rotate(ang);
    const lg = ctx.createLinearGradient(0, 0, r * 1.45, 0);
    lg.addColorStop(0, "rgba(254, 240, 138, 0.52)");
    lg.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(r * 1.45, -36);
    ctx.lineTo(r * 1.45, 36);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Nautical Compass Rose Ring
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.stroke();
  drawSunStar(ctx, 0, 0, r * 0.72, 8, "rgba(254, 240, 138, 0.25)", "#fde047");

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "VIỆT NAM", {
    bg: "#0369a1",
    border: "#fde047",
    textFill: "#fef9c3",
    shape: "pill",
  });
  ctx.restore();
}

// 16. Màn 18 (Skill 2) — Tường Lửa Trống Đồng Số (Holographic Đông Sơn Cyber Firewall!)
function drawCyberDongSonFirewall(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#2dd4bf", "rgba(254, 240, 138, 0.88)", alpha * 0.9);
    return;
  }
  const rot = now * 0.0022;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.08);
  g.addColorStop(0, "rgba(45, 212, 191, 0.34)");
  g.addColorStop(0.6, "rgba(14, 116, 144, 0.24)");
  g.addColorStop(1, "rgba(250, 204, 21, 0.28)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
  ctx.fill();

  // Rotating Neon Cyan-Gold Digital Đông Sơn Sun + Hexagonal Firewall Nodes!
  ctx.save();
  ctx.rotate(rot);
  drawSunStar(ctx, 0, 0, r * 0.56, 14, "rgba(254, 240, 138, 0.42)", "#2dd4bf");
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const px = Math.cos(a) * r * 0.98;
    const py = Math.sin(a) * r * 0.98;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Glowing firewall circuit nodes at each hexagon vertex
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "TƯỜNG LỬA", {
    bg: "#0f766e",
    border: "#5eead4",
    textFill: "#fef08a",
    shape: "pill",
  });
  ctx.restore();
}

// 17. Màn 18 (Skill 4) — Ma Trận Mã Hóa Chủ Quyền (Sovereign Cyber Encryption Vault!)
function drawCyberVaultAura(ctx, cx, cy, r, now, alpha, layer, seal) {
  if (layer === "front") {
    drawFrontRimArc(ctx, cx, cy, r, "#f43f5e", "rgba(45, 212, 191, 0.88)", alpha * 0.9);
    return;
  }
  const rot = now * 0.0028;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Counter-rotating crimson-gold-cyan sovereign encryption rings
  ctx.save();
  ctx.rotate(rot);
  ctx.strokeStyle = "#f43f5e";
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.save();
  ctx.rotate(-rot * 1.45);
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Vector Padlock Emblem + Circuit Traces
  ctx.save();
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54);
    ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  ctx.restore();

  drawFittedSealCrest(ctx, 0, -r - 18, seal || "AN NINH SỐ", {
    bg: "#881337",
    border: "#2dd4bf",
    textFill: "#fef08a",
    shape: "pill",
  });
  ctx.restore();
}

/**
 * MASTER DISPATCHER FOR ALL 19 HERO SIGNATURE AURAS!
 */
export function drawHeroSignatureAura(
  ctx,
  auraId,
  cx,
  cy,
  radius,
  now,
  alpha = 0.94,
  layer = "back",
  sealText = ""
) {
  const r = Math.max(24, radius);
  switch (auraId) {
    case "dongson_shield":
      drawCartoonDongSonShield(ctx, cx, cy, r, now * 0.0022, alpha, 0.86, layer);
      return;
    case "banner_aura":
      drawNgoBannerAura(ctx, cx, cy, r, now, alpha, layer, sealText || "NGÔ");
      return;
    case "aura_giong":
      drawGiongAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_kimquy":
      drawKimQuyAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_phoenix":
      drawPhoenixAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_hoalu":
      drawHoaLuAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_ly_dragon":
      drawLyDragonAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_donga":
      drawDongAAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_hoguom":
      drawHoGuomAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_tayson":
      drawTaySonAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_tet_blossom":
      drawTetBlossomAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_bamboo_fort":
      drawBambooFortAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_star_sunrise":
      drawStarSunriseAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_dienbien":
      drawDienBienAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_thanglong_sky":
      drawThangLongSkyAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_liberation":
      drawLiberationAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_lighthouse":
      drawLighthouseAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "cyber_dongson_firewall":
      drawCyberDongSonFirewall(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    case "aura_cyber_vault":
      drawCyberVaultAura(ctx, cx, cy, r, now, alpha, layer, sealText);
      return;
    default:
      drawNgoBannerAura(ctx, cx, cy, r, now, alpha, layer, sealText || "VIỆT");
  }
}
