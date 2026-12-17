import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawSunStar,
  drawBrassJoint,
  drawWoodPuppetHand,
  drawDongSonBrocadeLine,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";
import { drawEyelet, drawPaintedLimb, drawFolkHeroFace } from "./cartoonPuppets.js";

/**
 * PHASE 1B — 7 ANCIENT & MEDIEVAL VIETNAMESE FOLK MARIONETTE HEROES
 * Màn 2: Thánh Gióng (Ngựa Sắt) · Màn 3: An Dương Vương (Nỏ Thần)
 * Màn 4: Hai Bà Trưng (Voi Chiến) · Màn 6: Đinh Bộ Lĩnh (Cờ Bông Lau)
 * Màn 7: Lý Thường Kiệt (Bạch Bào & Thơ Thần) · Màn 8: Trần Hưng Đạo (Hào Khí Đông A)
 * Màn 9: Lê Lợi (Gươm Báu Thuận Thiên)
 */

function makeAnchors(x, y, scale, tilt, headY = -96, backX = -22, handX = 32, handY = -18) {
  const toW = (lx, ly) => ({
    x: x + lx * scale * Math.cos(tilt) - ly * scale * Math.sin(tilt),
    y: y + lx * scale * Math.sin(tilt) + ly * scale * Math.cos(tilt),
  });
  return {
    headTop: toW(2, headY),
    torsoBack: toW(backX, -24),
    leftKnee: toW(-8, 22),
    rightKnee: toW(12, 22),
    weaponHand: toW(handX, handY),
    muzzle: toW(handX + 46, handY - 4),
  };
}

/**
 * Shared Upright Tall Vietnamese Back War Banner (100% clear of helmets & plumes!)
 */
export function drawHeroBackBanner(ctx, text, wind, { topCol = "#e63929", botCol = "#73110e", trim = "#fde047", reedStyle = false } = {}) {
  ctx.save();
  ctx.translate(-22, -26);
  ctx.rotate(-0.34);

  // Pole
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.lineTo(0, -112);
  ctx.stroke();
  ctx.strokeStyle = "#8a5226";
  ctx.lineWidth = 3;
  ctx.stroke();

  if (reedStyle) {
    // Iconic White Reed Plume War Banner (Cờ Bông Lau Đinh Bộ Lĩnh!)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(0, -114);
        c.bezierCurveTo(-24, -124 + wind * 0.4, -46, -104 + wind * 0.7, -54, -84 + wind);
        c.quadraticCurveTo(-30, -76 + wind * 0.4, -42, -62 + wind * 0.6);
        c.quadraticCurveTo(-18, -68, 0, -72);
        c.closePath();
      },
      { colorTop: "#ffffff", colorMid: "#f5ebd4", colorBottom: "#c9b896", gradY0: -124, gradY1: -62, texture: "paper", lineWidth: 2.2 }
    );
    ctx.strokeStyle = "#8a7554";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -102);
    ctx.quadraticCurveTo(-26, -104 + wind * 0.5, -46, -88 + wind * 0.85);
    ctx.moveTo(-4, -90);
    ctx.quadraticCurveTo(-22, -88 + wind * 0.4, -36, -74 + wind * 0.6);
    ctx.stroke();
  } else {
    // Spearhead finial
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-4, -111);
        c.lineTo(0, -126);
        c.lineTo(4, -111);
        c.closePath();
      },
      { colorTop: "#fef08a", colorBottom: "#b36b17", gradY0: -126, gradY1: -111, texture: "lacquer", lineWidth: 1.7 }
    );

    // Wide rectangular-tapered Vietnamese War Standard when label > 4 chars so text NEVER overflows!
    const isLong = text && text.length > 4;
    const fw = isLong ? 74 : 64;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(0, -110);
        c.quadraticCurveTo(-fw * 0.5, -106 + wind * 0.5, -fw, -96 + wind * 0.9);
        c.lineTo(-fw + (isLong ? 4 : 0), -64 + wind * 0.85);
        c.quadraticCurveTo(-fw * 0.5, -60 + wind * 0.4, 0, -56);
        c.closePath();
      },
      { colorTop: topCol, colorBottom: botCol, gradY0: -110, gradY1: -56, texture: "fabric", lineWidth: 2.3 }
    );
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-2, -106);
    ctx.quadraticCurveTo(-fw * 0.48, -102 + wind * 0.45, -fw + 4, -93 + wind * 0.85);
    ctx.lineTo(-fw + 7, -67 + wind * 0.8);
    ctx.quadraticCurveTo(-fw * 0.48, -64 + wind * 0.4, -2, -60);
    ctx.stroke();

    if (text) {
      ctx.save();
      ctx.translate(-fw * 0.46, -82 + wind * 0.35);
      ctx.rotate(0.34);
      ctx.fillStyle = "rgba(38, 12, 10, 0.38)";
      roundRectPath(ctx, -(fw * 0.38), -11, fw * 0.76, 22, 8);
      ctx.fill();
      drawFittedVietnameseText(ctx, text, 0, 0.5, fw * 0.68, {
        maxFont: 10.5,
        minFont: 7.5,
        weight: 800,
        fill: "#fef08a",
        stroke: "#4a120a",
        strokeWidth: 2.2,
      });
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * Shared Sculpted Carved-Wood War Elephant (used by Hai Bà Trưng & Hoàng Đế Quang Trung!)
 */
export function drawFolkWarElephant(ctx, now, runPhase, clothTop = "#d93629", clothBot = "#7a1410") {
  const stepA = Math.sin(runPhase) * 0.36;
  const stepB = Math.sin(runPhase + Math.PI) * 0.36;
  const trunkWave = Math.sin(now * 0.006) * 5;
  const earFlap = Math.sin(now * 0.008) * 3;

  ctx.save();
  ctx.translate(4, 18);

  // Back & Front Carved Wooden Elephant Legs with brass knee joints
  for (const [lx, ang, shade] of [
    [-26, stepB, "#66707d"],
    [22, stepA, "#66707d"],
    [-16, stepA, "#8d99a8"],
    [30, stepB, "#8d99a8"],
  ]) {
    ctx.save();
    ctx.translate(lx, 12);
    ctx.rotate(ang);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -8.5, -2, 17, 26, 6),
      { colorTop: shade, colorBottom: "#3d4652", gradY0: -2, gradY1: 24, texture: "wood", lineWidth: 2.2 }
    );
    drawBrassJoint(ctx, 0, 10, 4.2);
    // Ivory toenails
    ctx.fillStyle = "#f5ebd6";
    ctx.beginPath();
    ctx.arc(4, 22, 2.4, 0, Math.PI * 2);
    ctx.arc(-1, 22.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Plump Carved Elephant Body
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(0, 0, 44, 24, 0, 0, Math.PI * 2);
    },
    { colorTop: "#a4b0bf", colorMid: "#7d8999", colorBottom: "#4c5663", gradY0: -24, gradY1: 24, texture: "paper", lineWidth: 2.5 }
  );

  // Ornate Đông Sơn Embroidered War Saddlecloth (Yên Voi Chiến)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-26, -21);
      c.lineTo(22, -21);
      c.lineTo(26, 8);
      c.quadraticCurveTo(-2, 15, -28, 8);
      c.closePath();
    },
    { colorTop: clothTop, colorBottom: clothBot, gradY0: -21, gradY1: 14, texture: "fabric", lineWidth: 2.2 }
  );
  drawDongSonBrocadeLine(ctx, -22, 20, 4, 8, "#fde047");

  // Sculpted Elephant Head + Raised Trumpeting Trunk + Gold-Capped Ivory Tusks!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(40, -10, 19, 0, Math.PI * 2);
    },
    { colorTop: "#b2becd", colorBottom: "#5c6675", gradY0: -28, gradY1: 10, texture: "paper", lineWidth: 2.4 }
  );
  // Upward-curling playful heroic trunk
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(54, -8);
      c.bezierCurveTo(72, -6, 82, -22 + trunkWave, 74, -36 + trunkWave);
      c.quadraticCurveTo(64, -38 + trunkWave, 64, -28 + trunkWave);
      c.bezierCurveTo(68, -22 + trunkWave, 62, -12, 48, 2);
      c.closePath();
    },
    { colorTop: "#a4b0bf", colorBottom: "#5a6473", gradY0: -36, gradY1: 4, texture: "paper", lineWidth: 2.2 }
  );
  // Curved ivory battle tusk with golden war-ring
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(46, 0);
      c.quadraticCurveTo(62, 4, 70, -10);
      c.quadraticCurveTo(58, -4, 48, -6);
      c.closePath();
    },
    { colorTop: "#fffdf5", colorBottom: "#d6c5a3", gradY0: -10, gradY1: 4, texture: "paper", lineWidth: 1.9 }
  );
  // Golden battle-ring bands around tusk + hanging golden war-bells collar!
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(54, -4, 4, 6);
  ctx.strokeRect(54, -4, 4, 6);
  for (const [bx, by] of [
    [22, 10],
    [30, 13],
    [38, 10],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Flapping carved wooden elephant ear + brass hinge pin
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(29 - earFlap * 0.4, -10, 12, 16, 0.2, 0, Math.PI * 2);
    },
    { colorTop: "#94a0b0", colorBottom: "#4c5663", gradY0: -26, gradY1: 6, texture: "wood", lineWidth: 2.1 }
  );
  // Golden forehead armor plate + fierce eye
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(35, -27);
      c.lineTo(54, -22);
      c.lineTo(50, -10);
      c.lineTo(36, -14);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: -27, gradY1: -10, texture: "lacquer", lineWidth: 1.8 }
  );
  ctx.fillStyle = "#1c0e08";
  ctx.beginPath();
  ctx.arc(47, -12, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * =========================================================================
 * MÀN 2: THÁNH GIÓNG — PHÙ ĐỔNG THIÊN VƯƠNG CƯỠI NGỰA SẮT
 * =========================================================================
 */
export function drawThanhGiongCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", recoil = 0 } = state;
  const wind = Math.sin(now * 0.009) * 7;
  const gallopA = Math.sin(runPhase * 1.15) * 0.52;
  const gallopB = Math.sin(runPhase * 1.15 + Math.PI) * 0.52;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // 1. Sculpted Iron Warhorse (NGỰA SẮT PHÙ ĐỔNG) with Glowing Flame Nostrils!
  ctx.save();
  ctx.translate(4, 16);
  // Fiery horse tail streaming behind
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-36, -6);
      c.quadraticCurveTo(-58, -14 + wind, -68, 4 + wind);
      c.quadraticCurveTo(-50, 8, -34, 4);
      c.closePath();
    },
    { colorTop: "#f97316", colorBottom: "#991b1b", gradY0: -14, gradY1: 8, texture: "paper", lineWidth: 2 }
  );
  // Galloping iron legs with brass joints
  for (const [lx, ang, col] of [
    [-22, gallopB, "#475569"],
    [20, gallopA, "#475569"],
    [-14, gallopA, "#64748b"],
    [28, gallopB, "#64748b"],
  ]) {
    ctx.save();
    ctx.translate(lx, 10);
    ctx.rotate(ang);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -5.5, -2, 11, 24, 4.5),
      { colorTop: col, colorBottom: "#1e293b", gradY0: -2, gradY1: 22, texture: "lacquer", lineWidth: 2.1 }
    );
    drawBrassJoint(ctx, 0, 10, 3.8);
    ctx.restore();
  }
  // Armored iron horse body + crimson saddle
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(0, 0, 38, 17, 0, 0, Math.PI * 2);
    },
    { colorTop: "#7c8fa3", colorMid: "#475569", colorBottom: "#1e293b", gradY0: -17, gradY1: 17, texture: "lacquer", lineWidth: 2.4 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -16, -18, 30, 14, 5),
    { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: -18, gradY1: -4, texture: "fabric", lineWidth: 2 }
  );
  // Fierce iron horse neck & head breathing embers!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(22, -8);
      c.lineTo(36, -34);
      c.lineTo(56, -24);
      c.lineTo(52, -12);
      c.lineTo(34, 4);
      c.closePath();
    },
    { colorTop: "#94a3b8", colorBottom: "#334155", gradY0: -34, gradY1: 4, texture: "lacquer", lineWidth: 2.3 }
  );
  // Glowing fiery horse eye & flame breath spark
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(42, -24, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fb923c";
  ctx.beginPath();
  ctx.moveTo(56, -18);
  ctx.quadraticCurveTo(68, -22 + wind * 0.4, 76, -16 + wind * 0.4);
  ctx.quadraticCurveTo(66, -10, 56, -14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Heroic Thánh Gióng Rider (lifted neatly atop saddle!)
  ctx.save();
  ctx.translate(-2, -16);
  // Flowing red warrior scarf
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-10, -24);
      c.quadraticCurveTo(-42, -34 + wind * 0.6, -72, -16 + wind);
      c.lineTo(-62, -2 + wind);
      c.quadraticCurveTo(-34, -14, -10, -12);
      c.closePath();
    },
    { colorTop: "#ef4444", colorBottom: "#851812", gradY0: -32, gradY1: -2, texture: "fabric", lineWidth: 2.2 }
  );
  // Iron-riveted warrior armor torso + Layered Iron Shoulder Pauldrons & Rivets!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-23, -27);
      c.lineTo(23, -27);
      c.lineTo(17, 11);
      c.lineTo(-17, 11);
      c.closePath();
    },
    { colorTop: "#64748b", colorMid: "#3f4e61", colorBottom: "#1e293b", gradY0: -27, gradY1: 11, texture: "lacquer", lineWidth: 2.5 }
  );
  // Riveted iron shoulder guards & crimson sash belt
  for (const sx of [-23, 23]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(sx, -19, 9.5, 7.5, sx < 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      },
      { colorTop: "#94a3b8", colorBottom: "#334155", gradY0: -26, gradY1: -12, texture: "lacquer", lineWidth: 2.1 }
    );
  }
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -19, 1, 38, 7.5, 3),
    { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: 1, gradY1: 8.5, texture: "fabric", lineWidth: 1.9 }
  );
  // Golden chest plate emblem
  drawSunStar(ctx, 0, -11, 9, 8, "#fde047", "#9a3412");

  // Head + Conical Iron War Helmet (Mũ Sắt Phù Đổng!)
  ctx.save();
  ctx.translate(2, -48);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1, skinTop: "#f0c495", skinMid: "#dfa773", skinBot: "#be804e" });
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-31, -10);
      c.quadraticCurveTo(-24, -38, 0, -44);
      c.quadraticCurveTo(24, -38, 31, -10);
      c.quadraticCurveTo(0, -18, -31, -10);
      c.closePath();
    },
    { colorTop: "#94a3b8", colorMid: "#526378", colorBottom: "#1e293b", gradY0: -44, gradY1: -10, texture: "lacquer", lineWidth: 2.4 }
  );
  // Crimson top iron crest tassel
  ctx.fillStyle = "#ef4444";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.quadraticCurveTo(-18, -56 + wind * 0.4, -34, -44 + wind * 0.6);
  ctx.quadraticCurveTo(-14, -40, 0, -39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawEyelet(ctx, 0, -47);
  ctx.restore();

  // Front Arm Wielding GOLDEN TRE ĐẰNG NGÀ (Ivory Bamboo Stalk) & IRON ROD!
  ctx.save();
  ctx.translate(12, -14);
  ctx.rotate(-0.28 + recoil * 0.7);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -6, 24, 12, 6),
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -6, gradY1: 6, texture: "lacquer", lineWidth: 2.1 }
  );
  // Golden-amber segmented bamboo stalk (Tre Đằng Ngà)
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -10, -4.5, 84, 9, 4),
    { colorTop: "#fde047", colorMid: "#ca8a04", colorBottom: "#713f12", gradY0: -4.5, gradY1: 4.5, texture: "wood", lineWidth: 2.2 }
  );
  // Bamboo node rings + crisp green bamboo leaves at tip!
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  for (const nx of [12, 34, 56]) {
    ctx.beginPath();
    ctx.moveTo(nx, -5);
    ctx.lineTo(nx, 5);
    ctx.stroke();
  }
  ctx.fillStyle = "#22c55e";
  for (const [ang, ly] of [
    [-0.5, -6],
    [0.45, 6],
    [-0.1, -2],
  ]) {
    ctx.save();
    ctx.translate(72, ly);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(8, 0, 10, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  drawWoodPuppetHand(ctx, 18, 0.5, 0, 0.94, true);
  ctx.restore();

  ctx.restore(); // end rider
  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -110, -20, 30, -28);
}

/**
 * =========================================================================
 * MÀN 3: AN DƯƠNG VƯƠNG — VUA THỤC PHÁN & NỎ THẦN CỔ LOA
 * =========================================================================
 */
export function drawAnDuongVuongCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", recoil = 0 } = state;
  const wind = Math.sin(now * 0.0075) * 7;
  const legA = Math.sin(runPhase) * 0.5;
  const legB = Math.sin(runPhase + Math.PI) * 0.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // Flowing royal emerald-and-gold Âu Lạc cape
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -28);
      c.bezierCurveTo(-40, -24 + wind * 0.6, -58, -6 + wind, -76, 8 + wind);
      c.lineTo(-60, 26 + wind * 0.8);
      c.quadraticCurveTo(-30, 14, -10, 10);
      c.closePath();
    },
    { colorTop: "#1c7a6e", colorBottom: "#0e3d3a", gradY0: -28, gradY1: 26, texture: "fabric", lineWidth: 2.3 }
  );

  // Articulated legs
  drawPaintedLimb(ctx, -7, 6, legB, 18, 17, "#7c4a1d", "#45250c", "#b87a35", "#6e4214", true, "#7c4218");
  drawPaintedLimb(ctx, 7, 6, legA, 18, 17, "#9c6028", "#593212", "#d49444", "#824e18", true, "#9c5622");

  // Broad Gold-Bronze Shoulder Pauldrons & Back Steadying Arm for An Dương Vương!
  drawPaintedLimb(ctx, -18, -20, -0.38, 13, 12, "#b8741c", "#6e3e0c", "#f0c294", "#c48a58", false, null);
  for (const sx of [-24, 24]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(sx, -20, 9.5, 7.5, sx < 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      },
      { colorTop: "#fef08a", colorBottom: "#9a520d", gradY0: -28, gradY1: -12, texture: "lacquer", lineWidth: 2.1 }
    );
  }
  // Royal Bronze-Gold Âu Lạc King Armor Torso
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-24, -29);
      c.lineTo(24, -29);
      c.lineTo(18, 10);
      c.lineTo(-18, 10);
      c.closePath();
    },
    { colorTop: "#e6a735", colorMid: "#b8741c", colorBottom: "#6e3e0c", gradY0: -29, gradY1: 10, texture: "lacquer", lineWidth: 2.5 }
  );
  // Cổ Loa golden spiral breastplate seal!
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -11, 9, 0, Math.PI * 1.85);
  ctx.stroke();
  drawDongSonBrocadeLine(ctx, -16, 16, 4, 6.5, "#fef08a");

  // Head + Grand Winged Âu Lạc Bronze Royal Crown
  ctx.save();
  ctx.translate(2, -53);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1, mustacheStyle: "general" });
  // Winged Golden Đông Sơn King Crown
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-32, -14);
      c.lineTo(-38, -34);
      c.lineTo(-18, -26);
      c.lineTo(0, -48);
      c.lineTo(18, -26);
      c.lineTo(38, -34);
      c.lineTo(32, -14);
      c.quadraticCurveTo(0, -20, -32, -14);
      c.closePath();
    },
    { colorTop: "#fef08a", colorMid: "#e5a229", colorBottom: "#9a520d", gradY0: -48, gradY1: -14, texture: "lacquer", lineWidth: 2.3 }
  );
  ctx.fillStyle = "#2dd4bf";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -25, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawEyelet(ctx, 0, -49);
  ctx.restore();

  // Front Arm Aiming NỎ THẦN LIÊN CHÂU (Golden Kim Quy Multi-Bolt Crossbow!)
  ctx.save();
  ctx.translate(12, -16);
  const rx = -recoil * 6;
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, rx - 4, -5.5, 24, 11, 5.5),
    { colorTop: "#c47d46", colorBottom: "#6e3e16", gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2.1 }
  );
  // Carved crossbow stock + wide gilded bow arc!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, rx + 8, -4.5, 50, 9, 3),
    { colorTop: "#8f5222", colorBottom: "#45230c", gradY0: -4.5, gradY1: 4.5, texture: "wood", lineWidth: 2.1 }
  );
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(rx + 46, -26);
  ctx.quadraticCurveTo(rx + 64, 0, rx + 46, 26);
  ctx.stroke();
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Bowstring + 3 glowing golden Liên Châu bronze arrows nocked!
  ctx.strokeStyle = "#fef9c3";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rx + 46, -25);
  ctx.lineTo(rx + 26, 0);
  ctx.lineTo(rx + 46, 25);
  ctx.stroke();
  for (const ay of [-5, 0, 5]) {
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(rx + 28, ay);
    ctx.lineTo(rx + 68, ay);
    ctx.stroke();
  }
  drawWoodPuppetHand(ctx, rx + 19, 1, 0, 0.94, true);
  ctx.restore();

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -102, -20, 32, -16);
}

/**
 * =========================================================================
 * MÀN 4: HAI BÀ TRƯNG — TRƯNG TRẮC & TRƯNG NHỊ CÙNG CƯỠI VOI CHIẾN MÊ LINH (Năm 40)
 * Both heroic sisters ride together in a gilded twin-seat wooden war howdah (`Bành Voi Chiến`)!
 *  - Rear Seat : Bà Trưng Nhị (Giáp Ngọc Bích viền vàng, tóc búi trâm phượng, phất cờ TRƯNG & song kiếm)
 *  - Front Seat: Bà Trưng Trắc (Giáp Đỏ Son dát vàng, Phượng Mão Trưng Vương, vung Bảo Kiếm dẫn trận)
 * =========================================================================
 */
export function drawHaiBaTrungCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", swordSlash = 0 } = state;
  const wind = Math.sin(now * 0.008) * 7;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // 1. Armored Carved-Wood War Elephant beneath BOTH Trưng Sisters!
  ctx.save();
  ctx.scale(1.06, 1.02);
  drawFolkWarElephant(ctx, now, runPhase, "#d93629", "#7a1410");
  ctx.restore();

  // Gilded Twin-Seat Wooden War Howdah Back-Rail (`Bành Voi Chiến Đôi`)
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -44, -15, 76, 15, 5),
    { colorTop: "#9a4f1b", colorMid: "#6b2e0e", colorBottom: "#381506", gradY0: -15, gradY1: 0, texture: "wood", lineWidth: 2.1 }
  );
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-40, -12, 68, 8);

  // ==================== 2. BÀ TRƯNG NHỊ (EM — REAR SEAT, JADE-GOLD ARMOR & TWIN BUNS!) ====================
  ctx.save();
  ctx.translate(-25, -24);
  ctx.scale(0.84, 0.84);

  // Iconic Back War Banner "TRƯNG" raised tall behind Trưng Nhị!
  drawHeroBackBanner(ctx, "TRƯNG", wind, { topCol: "#e63929", botCol: "#851412" });

  // Flowing jade-gold battle scarf
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-10, -22);
      c.bezierCurveTo(-34, -26 + wind * 0.6, -50, -8 + wind, -64, 6 + wind);
      c.lineTo(-52, 18 + wind * 0.8);
      c.quadraticCurveTo(-28, 6, -10, -6);
      c.closePath();
    },
    { colorTop: "#2dd4bf", colorBottom: "#0f766e", gradY0: -24, gradY1: 18, texture: "fabric", lineWidth: 2 }
  );

  // Raised Left Sword of Trưng Nhị gleaming clearly above her shoulder (Song Kiếm Hát Môn!)
  ctx.save();
  ctx.translate(-14, -22);
  ctx.rotate(-2.42 - Math.sin(swordSlash * Math.PI) * 0.55);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -4.5, 20, 9, 4.5),
    { colorTop: "#14b8a6", colorBottom: "#115e59", gradY0: -4.5, gradY1: 4.5, texture: "wood", lineWidth: 2 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(16, -3.6);
      c.lineTo(64, -1.6);
      c.lineTo(72, 0);
      c.lineTo(64, 1.6);
      c.lineTo(16, 3.6);
      c.closePath();
    },
    { colorTop: "#ffffff", colorMid: "#cbd5e1", colorBottom: "#64748b", gradY0: -4, gradY1: 4, texture: "lacquer", lineWidth: 2 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 13, -9, 5, 18, 2.5),
    { colorTop: "#fef08a", colorBottom: "#9a520d", gradY0: -9, gradY1: 9, texture: "lacquer", lineWidth: 1.7 }
  );
  drawWoodPuppetHand(ctx, 13, 0, 0, 0.86, true);
  ctx.restore();

  // Jade-Teal & Gold Lacquer Armor Torso for Trưng Nhị
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-19, -24);
      c.lineTo(19, -24);
      c.quadraticCurveTo(17, -4, 14, 13);
      c.lineTo(-14, 13);
      c.quadraticCurveTo(-17, -4, -19, -24);
      c.closePath();
    },
    { colorTop: "#14b8a6", colorMid: "#0f766e", colorBottom: "#134e4a", gradY0: -24, gradY1: 13, texture: "lacquer", lineWidth: 2.3 }
  );
  drawSunStar(ctx, 0, -9, 7, 8, "#fef08a", "#0f766e");
  drawDongSonBrocadeLine(ctx, -13, 13, 4, 6.5, "#fde047");

  // Trưng Nhị Head — Distinct Jade Silk Headband, High Twin Hair Buns & Golden Phoenix Hairpins!
  ctx.save();
  ctx.translate(1, -48);
  // Flowing ink hair braid behind
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-20, -4);
      c.quadraticCurveTo(-36, 10 + wind * 0.3, -30, 26 + wind * 0.4);
      c.quadraticCurveTo(-18, 22, -10, 8);
      c.closePath();
    },
    { colorTop: "#2e1a12", colorBottom: "#140a06", gradY0: -4, gradY1: 26, texture: "paper", lineWidth: 2.1 }
  );
  // High festive side hair buns (`Búi Tóc Cổ Truyền`)
  for (const bx of [-16, 14]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(bx, -26, 9.5, 0, Math.PI * 2);
      },
      { colorTop: "#331c14", colorBottom: "#140a06", gradY0: -35, gradY1: -17, texture: "paper", lineWidth: 2 }
    );
  }
  drawFolkHeroFace(ctx, {
    expression,
    now,
    faceDir: 1,
    skinTop: "#fce7cc",
    skinMid: "#f0c9a2",
    skinBot: "#d69f70",
    earringColor: "#5eead4",
    blushAlpha: 0.34,
    masculineJaw: false,
  });
  // Graceful parted bangs
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -5, 28, Math.PI * 1.04, Math.PI * 1.96);
      c.quadraticCurveTo(10, -10, 0, -15);
      c.quadraticCurveTo(-12, -8, -26, -4);
      c.closePath();
    },
    { colorTop: "#2e1a12", colorBottom: "#140a06", gradY0: -28, gradY1: -4, texture: "paper", lineWidth: 2 }
  );
  // Jade-Gold Silk Headband + Golden Lotus Hairpin Crest
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -15, 28.5, Math.PI * 1.08, Math.PI * 1.92);
      c.quadraticCurveTo(0, -10, -27, -15);
      c.closePath();
    },
    { colorTop: "#2dd4bf", colorBottom: "#0f766e", gradY0: -36, gradY1: -12, texture: "fabric", lineWidth: 2.1 }
  );
  // Twin Golden Phoenix Hairpins crossing behind top buns!
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, -34);
  ctx.lineTo(24, -22);
  ctx.moveTo(24, -34);
  ctx.lineTo(-24, -22);
  ctx.stroke();
  drawSunStar(ctx, 0, -28, 10, 8, "#fef08a", "#0f766e");
  ctx.restore(); // end Trưng Nhị head
  ctx.restore(); // end Trưng Nhị

  // ==================== 3. BÀ TRƯNG TRẮC (CHỊ — FRONT SEAT, CRIMSON PHOENIX CROWN!) ====================
  ctx.save();
  ctx.translate(14, -18);
  ctx.scale(0.92, 0.92);

  // Flowing golden-crimson queen battle ribbons
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-10, -22);
      c.bezierCurveTo(-30, -24 + wind * 0.5, -42, -8 + wind * 0.8, -54, 6 + wind * 0.8);
      c.lineTo(-44, 18 + wind * 0.6);
      c.quadraticCurveTo(-24, 6, -10, -6);
      c.closePath();
    },
    { colorTop: "#f7cb5e", colorBottom: "#b36b17", gradY0: -24, gradY1: 18, texture: "fabric", lineWidth: 2 }
  );

  // Sculpted Crimson-Gold Lacquer Queen Armor for Trưng Trắc
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-20, -26);
      c.lineTo(20, -26);
      c.quadraticCurveTo(18, -6, 15, 12);
      c.lineTo(-15, 12);
      c.quadraticCurveTo(-18, -6, -20, -26);
      c.closePath();
    },
    { colorTop: "#d93629", colorMid: "#a61c17", colorBottom: "#611010", gradY0: -26, gradY1: 12, texture: "lacquer", lineWidth: 2.4 }
  );
  drawSunStar(ctx, 0, -10, 8, 10, "#fef08a", "#991b1b");
  drawDongSonBrocadeLine(ctx, -14, 14, 5, 6.5, "#fde047");

  // Dignified Trưng Trắc Head + Golden Phượng Mão (Phoenix Crown) & Flowing Ink Hair!
  ctx.save();
  ctx.translate(2, -50);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-20, -6);
      c.quadraticCurveTo(-34, 6 + wind * 0.3, -28, 22 + wind * 0.4);
      c.quadraticCurveTo(-18, 18, -10, 8);
      c.closePath();
    },
    { colorTop: "#2e1a12", colorBottom: "#140a06", gradY0: -6, gradY1: 22, texture: "paper", lineWidth: 2.1 }
  );
  drawFolkHeroFace(ctx, {
    expression,
    now,
    faceDir: 1,
    skinTop: "#fce5c8",
    skinMid: "#f0c79e",
    skinBot: "#d49b6c",
    earringColor: "#fef08a",
    blushAlpha: 0.34,
    masculineJaw: false,
  });
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -5, 28.5, Math.PI * 1.04, Math.PI * 1.96);
      c.quadraticCurveTo(14, -10, 4, -15);
      c.quadraticCurveTo(-8, -8, -26, -4);
      c.closePath();
    },
    { colorTop: "#2e1a12", colorBottom: "#140a06", gradY0: -28, gradY1: -4, texture: "paper", lineWidth: 2.1 }
  );
  // Traditional Crimson-Gold Khăn Đóng + Tall Golden Phoenix Crown Crest (Phượng Mão Trưng Vương!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -16, 29, Math.PI * 1.06, Math.PI * 1.94);
      c.quadraticCurveTo(0, -11, -28, -16);
      c.closePath();
    },
    { colorTop: "#e63929", colorBottom: "#8a1612", gradY0: -40, gradY1: -14, texture: "fabric", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-22, -20);
      c.lineTo(-12, -36);
      c.lineTo(0, -45);
      c.lineTo(12, -36);
      c.lineTo(22, -20);
      c.quadraticCurveTo(0, -16, -22, -20);
      c.closePath();
    },
    { colorTop: "#fef08a", colorMid: "#e5a229", colorBottom: "#9a520d", gradY0: -45, gradY1: -18, texture: "lacquer", lineWidth: 2.1 }
  );
  drawEyelet(ctx, 0, -46);
  ctx.restore();

  // Front Sword Arm of Trưng Trắc Leading the Charge!
  ctx.save();
  ctx.translate(12, -14);
  ctx.rotate(-0.28 + Math.sin(swordSlash * Math.PI) * 1.0);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -5.5, 24, 11, 5.5),
    { colorTop: "#d93629", colorBottom: "#7a1410", gradY0: -5.5, gradY1: 5.5, texture: "wood", lineWidth: 2.1 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(22, -4);
      c.lineTo(74, -2);
      c.lineTo(84, 0);
      c.lineTo(74, 2);
      c.lineTo(22, 4);
      c.closePath();
    },
    { colorTop: "#ffffff", colorMid: "#cbd5e1", colorBottom: "#64748b", gradY0: -5, gradY1: 5, texture: "lacquer", lineWidth: 2.1 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 17, -10, 6, 20, 3),
    { colorTop: "#fef08a", colorBottom: "#9a520d", gradY0: -10, gradY1: 10, texture: "lacquer", lineWidth: 1.9 }
  );
  drawWoodPuppetHand(ctx, 16, 0.5, 0, 0.92, true);
  ctx.restore();

  ctx.restore(); // end Trưng Trắc

  // Front Gilded Howdah Balustrade Lip wrapping neatly over both sisters' waists!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -42, -9, 76, 11, 4.5),
    { colorTop: "#d9822b", colorMid: "#8a3e10", colorBottom: "#451a05", gradY0: -9, gradY1: 2, texture: "wood", lineWidth: 2 }
  );
  drawDongSonBrocadeLine(ctx, -36, 30, -3.5, 9, "#fef08a");

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -108, -28, 32, -26);
}

/**
 * =========================================================================
 * MÀN 6, 7, 8, 9: ĐINH BỘ LĨNH · LÝ THƯỜNG KIỆT · TRẦN HƯNG ĐẠO · LÊ LỢI
 * Each rendered with distinct royal headwear, robes/armor, facial age/beard & iconic weapon!
 * =========================================================================
 */
function drawDynastyCommander(ctx, state, now, cfg) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", swordSlash = 0 } = state;
  const wind = Math.sin(now * 0.008) * 7;
  const legA = Math.sin(runPhase) * 0.52;
  const legB = Math.sin(runPhase + Math.PI) * 0.52;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // 1. Iconic Back Banner (Cờ Bông Lau for Đinh Bộ Lĩnh; "LÝ", "TRẦN", "LAM SƠN" banners!)
  drawHeroBackBanner(ctx, cfg.bannerText, wind, {
    topCol: cfg.bannerTop,
    botCol: cfg.bannerBot,
    reedStyle: Boolean(cfg.reedBanner),
  });

  // 2. Flowing Multi-Fold Battle Cloak
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -26);
      c.bezierCurveTo(-36, -30 + wind * 0.5, -56, -12 + wind * 0.85, -76, 2 + wind);
      c.quadraticCurveTo(-66, 14 + wind * 0.85, -54, 22 + wind * 0.7);
      c.quadraticCurveTo(-28, 14, -10, 10);
      c.closePath();
    },
    { colorTop: cfg.cloakTop, colorBottom: cfg.cloakBot, gradY0: -26, gradY1: 22, texture: "fabric", lineWidth: 2.3 }
  );

  // 3. Articulated Armored Legs
  drawPaintedLimb(ctx, -7.5, 6, legB, 18, 17, cfg.armorTop, cfg.armorBot, "#526378", "#263140", false, "#334155");
  drawPaintedLimb(ctx, 7.5, 6, legA, 18, 17, cfg.armorTop, cfg.armorBot, "#6e8299", "#334155", false, "#475569");

  // Sculpted Back Arm holding Secondary Historical Prop (Scroll "Nam Quốc Sơn Hà" / "Hịch Tướng Sĩ" / Shield!)
  if (cfg.backScroll) {
    ctx.save();
    ctx.translate(-22, -16);
    ctx.rotate(-0.4);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -6, -16, 13, 30, 4),
      { colorTop: "#fef9c3", colorBottom: "#d99426", gradY0: -16, gradY1: 14, texture: "paper", lineWidth: 2 }
    );
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -1);
    ctx.lineTo(7, -1);
    ctx.stroke();
    drawWoodPuppetHand(ctx, 1, 2, -0.3, 0.85, true);
    ctx.restore();
  }

  // Broad Embossed Shoulder Pauldrons (Hổ Phù) for every Dynasty Commander!
  for (const sx of [-23, 23]) {
    const dir = sx < 0 ? -1 : 1;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(sx - dir * 5, -27);
        c.quadraticCurveTo(sx + dir * 12, -28, sx + dir * 11, -14);
        c.quadraticCurveTo(sx + dir * 5, -9, sx - dir * 5, -12);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#e5a229", colorBottom: "#9a520d", gradY0: -28, gradY1: -10, texture: "lacquer", lineWidth: 2.1 }
    );
  }

  // Sculpted Dynasty Armor Torso
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-23, -29);
      c.lineTo(23, -29);
      c.lineTo(18, 10);
      c.lineTo(-18, 10);
      c.closePath();
    },
    { colorTop: cfg.armorTop, colorMid: cfg.armorMid, colorBottom: cfg.armorBot, gradY0: -29, gradY1: 10, texture: "lacquer", lineWidth: 2.5 }
  );
  // Central Golden Dragon/Sun Chestplate
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -14, -23, 28, 21, 6),
    { colorTop: "#fef08a", colorMid: "#e5a229", colorBottom: "#9a520d", gradY0: -23, gradY1: -2, texture: "lacquer", lineWidth: 2 }
  );
  drawSunStar(ctx, 0, -12.5, 7, 10, cfg.emblemCol || "#991b1b", "#fde047");

  // Waist belt & armored tassets
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -21, 0, 42, 8.5, 3),
    { colorTop: "#e6ad3a", colorBottom: "#7a4a0e", gradY0: 0, gradY1: 8.5, texture: "lacquer", lineWidth: 2 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-15, 8.5);
      c.lineTo(15, 8.5);
      c.lineTo(17, 23);
      c.lineTo(0, 27);
      c.lineTo(-17, 23);
      c.closePath();
    },
    { colorTop: cfg.armorTop, colorBottom: cfg.armorBot, gradY0: 8.5, gradY1: 27, texture: "fabric", lineWidth: 2.1 }
  );
  drawDongSonBrocadeLine(ctx, -11, 11, 17, 6, "#fde047");

  // 5. Head + Unique Historical Headwear!
  ctx.save();
  ctx.translate(2, -53);
  drawFolkHeroFace(ctx, {
    expression,
    now,
    faceDir: 1,
    mustacheStyle: cfg.beard || "general",
  });

  // Silver-streaked noble long beard overlay for Trần Hưng Đạo!
  if (cfg.silverBeard) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-12, 13);
        c.quadraticCurveTo(2, 34, 14, 13);
        c.quadraticCurveTo(2, 19, -12, 13);
        c.closePath();
      },
      { colorTop: "#f1f5f9", colorBottom: "#94a3b8", gradY0: 13, gradY1: 32, texture: "paper", lineWidth: 1.9 }
    );
  }

  if (cfg.hatKind === "hoalu_band") {
    // Đinh Bộ Lĩnh: Cobalt-gold wrapped warrior headband + spiky top hair knot
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(0, -7, 29, Math.PI * 1.05, Math.PI * 1.95);
        c.lineTo(24, -14);
        c.lineTo(-24, -14);
        c.closePath();
      },
      { colorTop: "#2b1910", colorBottom: "#140a06", gradY0: -32, gradY1: -12, texture: "paper", lineWidth: 2.1 }
    );
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -29, -23, 58, 10, 4),
      { colorTop: "#2563eb", colorBottom: "#1e3a8a", gradY0: -23, gradY1: -13, texture: "fabric", lineWidth: 2.2 }
    );
    drawDongSonBrocadeLine(ctx, -20, 20, -18, 7, "#fde047");
    drawEyelet(ctx, 0, -37);
  } else if (cfg.hatKind === "ly_marshal") {
    // Lý Thường Kiệt: Authentic Winged Imperial Marshal Hat (Mũ Cánh Chuồn Nhà Lý!)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-28, -14);
        c.quadraticCurveTo(-24, -36, 0, -40);
        c.quadraticCurveTo(24, -36, 28, -14);
        c.closePath();
      },
      { colorTop: "#27272a", colorBottom: "#09090b", gradY0: -40, gradY1: -14, texture: "lacquer", lineWidth: 2.3 }
    );
    // Iconic horizontal winged marshal ear-fins (cánh chuồn vàng đen!)
    for (const s of [-1, 1]) {
      paintFolkShape(
        ctx,
        (c) => roundRectPath(c, s < 0 ? -48 : 24, -27, 24, 7.5, 3.5),
        { colorTop: "#fef08a", colorBottom: "#b36b17", gradY0: -27, gradY1: -19, texture: "lacquer", lineWidth: 1.9 }
      );
    }
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -28, -21, 56, 7.5, 3),
      { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: -21, gradY1: -13, texture: "lacquer", lineWidth: 1.9 }
    );
    drawEyelet(ctx, 0, -42);
  } else if (cfg.hatKind === "tran_crown") {
    // Trần Hưng Đạo: Tall Imperial Gold-Jade Trần Dynasty War Crown (Mũ Kim Quan!)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-30, -14);
        c.lineTo(-24, -38);
        c.lineTo(-10, -46);
        c.lineTo(10, -46);
        c.lineTo(24, -38);
        c.lineTo(30, -14);
        c.quadraticCurveTo(0, -19, -30, -14);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#d99426", colorBottom: "#854d0e", gradY0: -46, gradY1: -14, texture: "lacquer", lineWidth: 2.4 }
    );
    ctx.fillStyle = "#10b981";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -30, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawEyelet(ctx, 0, -48);
  } else {
    // Lê Lợi: Flat-Topped Royal Golden War-King Crown (Mũ Miện Chiến Vương Lam Sơn!)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-29, -14);
        c.lineTo(-22, -38);
        c.lineTo(22, -38);
        c.lineTo(29, -14);
        c.closePath();
      },
      { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: -38, gradY1: -14, texture: "fabric", lineWidth: 2.2 }
    );
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -34, -44, 68, 9, 3),
      { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: -44, gradY1: -35, texture: "lacquer", lineWidth: 2.1 }
    );
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -28, -21, 56, 7.5, 3),
      { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: -21, gradY1: -13, texture: "lacquer", lineWidth: 1.9 }
    );
    drawEyelet(ctx, 0, -46);
  }
  ctx.restore();

  // 6. Weapon Arm (Broad Đại Đao / Radiant Thuận Thiên Sword / Ngọc Kiếm!)
  ctx.save();
  ctx.translate(12, -16);
  ctx.rotate(-0.3 + Math.sin(swordSlash * Math.PI) * 1.05);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -6, 25, 12, 6),
    { colorTop: cfg.armorTop, colorBottom: cfg.armorBot, gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2.1 }
  );

  if (cfg.glowSword) {
    ctx.save();
    ctx.shadowColor = "#fde047";
    ctx.shadowBlur = 16;
  }
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      if (cfg.broadBlade) {
        c.moveTo(22, -4);
        c.lineTo(74, -14);
        c.lineTo(86, -2);
        c.quadraticCurveTo(64, 8, 22, 5);
      } else {
        c.moveTo(22, -4.5);
        c.quadraticCurveTo(56, -12, 86, -2);
        c.quadraticCurveTo(58, 6.5, 22, 4.5);
      }
      c.closePath();
    },
    {
      colorTop: cfg.glowSword ? "#fef9c3" : "#ffffff",
      colorMid: cfg.glowSword ? "#facc15" : "#cbd8e6",
      colorBottom: cfg.glowSword ? "#2dd4bf" : "#64748b",
      gradY0: -12,
      gradY1: 7,
      texture: "lacquer",
      lineWidth: 2.2,
    }
  );
  if (cfg.glowSword) ctx.restore();

  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 17, -11, 7, 22, 3),
    { colorTop: "#fef08a", colorBottom: "#9a520d", gradY0: -11, gradY1: 11, texture: "lacquer", lineWidth: 2 }
  );
  drawWoodPuppetHand(ctx, 16, 0.5, 0, 0.95, true);
  ctx.restore();

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -102, -22, 30, -16);
}

export function drawDinhBoLinhCartoon(ctx, state, now) {
  return drawDynastyCommander(ctx, state, now, {
    reedBanner: true,
    cloakTop: "#1d4ed8",
    cloakBot: "#1e3a8a",
    armorTop: "#b45309",
    armorMid: "#92400e",
    armorBot: "#451a03",
    emblemCol: "#1e3a8a",
    hatKind: "hoalu_band",
    beard: "none",
    broadBlade: true,
  });
}

export function drawLyThuongKietCartoon(ctx, state, now) {
  return drawDynastyCommander(ctx, state, now, {
    bannerText: "LÝ",
    bannerTop: "#f59e0b",
    bannerBot: "#92400e",
    cloakTop: "#f8fafc",
    cloakBot: "#cbd5e1",
    armorTop: "#f1f5f9",
    armorMid: "#e2e8f0",
    armorBot: "#94a3b8",
    emblemCol: "#b91c1c",
    hatKind: "ly_marshal",
    beard: "general",
    backScroll: true,
  });
}

export function drawTranHungDaoCartoon(ctx, state, now) {
  return drawDynastyCommander(ctx, state, now, {
    bannerText: "TRẦN",
    bannerTop: "#dc2626",
    bannerBot: "#7f1d1d",
    cloakTop: "#0f766e",
    cloakBot: "#113836",
    armorTop: "#b91c1c",
    armorMid: "#881313",
    armorBot: "#450a0a",
    emblemCol: "#0f766e",
    hatKind: "tran_crown",
    beard: "general",
    silverBeard: true,
    backScroll: true,
  });
}

export function drawLeLoiCartoon(ctx, state, now) {
  return drawDynastyCommander(ctx, state, now, {
    bannerText: "LÊ",
    bannerTop: "#d97706",
    bannerBot: "#78350f",
    cloakTop: "#15803d",
    cloakBot: "#14532d",
    armorTop: "#eab308",
    armorMid: "#ca8a04",
    armorBot: "#713f12",
    emblemCol: "#991b1b",
    hatKind: "le_crown",
    beard: "general",
    glowSword: true,
  });
}
