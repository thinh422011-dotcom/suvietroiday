import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawSunStar,
  drawBrassJoint,
  drawWoodPuppetHand,
  drawDongSonBrocadeLine,
} from "./watercolorEngine.js";
import { drawEyelet, drawPaintedLimb, drawFolkHeroFace } from "./cartoonPuppets.js";
import { drawHeroBackBanner, drawFolkWarElephant } from "./heroesAncient.js";

/**
 * PHASE 1B — 9 TÂY SƠN, MODERN INDEPENDENCE & CYBERSPACE FOLK MARIONETTE HEROES
 * Màn 10: Nguyễn Huệ · Màn 11: Hoàng Đế Quang Trung (Voi Chiến)
 * Màn 12: Hoàng Hoa Thám (Yên Thế) · Màn 13: Chiến Sĩ Việt Minh (1945)
 * Màn 14: Chiến Sĩ Điện Biên Phủ (1954) · Màn 15: Chiến Sĩ Phòng Không SAM-2 (1972)
 * Màn 16: Chiến Sĩ & Xe Tăng 390 (30/4/1975) · Màn 17: Hải Quân Trường Sa
 * Màn 18: Rối Chiến Binh Không Gian Số (An Ninh Mạng 2026)
 */

function makeAnchors(x, y, scale, tilt, headY = -96, backX = -20, handX = 30, handY = -18) {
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

function drawFivePointStar(ctx, cx, cy, r, fill = "#facc15", stroke = null) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  let rot = -Math.PI / 2;
  const step = Math.PI / 5;
  for (let i = 0; i < 5; i++) {
    ctx.lineTo(cx + Math.cos(rot) * r, cy + Math.sin(rot) * r);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * r * 0.42, cy + Math.sin(rot) * r * 0.42);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Helper: Fluttering Rectangular Vietnamese Flag (Red-Gold Star OR Half-Red/Half-Blue Liberation Flag!)
 */
function drawVietnameseFlagPole(ctx, x, y, wind, mode = "red_star", poleH = 104) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.28);

  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(0, -poleH);
  ctx.stroke();
  ctx.strokeStyle = "#8a5226";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  const fw = 58;
  const fh = 38;
  const fy = -poleH + 2;

  if (mode === "liberation_30_4") {
    // Iconic 30/4/1975 Flag: Top half Crimson Red, Bottom half Sky Blue, Gold Star in center!
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(0, fy);
        c.quadraticCurveTo(-fw * 0.5, fy - 4 + wind * 0.5, -fw, fy + 2 + wind * 0.8);
        c.lineTo(-fw, fy + fh * 0.5 + wind * 0.8);
        c.quadraticCurveTo(-fw * 0.5, fy + fh * 0.5 - 3 + wind * 0.4, 0, fy + fh * 0.5);
        c.closePath();
      },
      { colorTop: "#e63929", colorBottom: "#b91c1c", gradY0: fy, gradY1: fy + fh * 0.5, texture: "fabric", lineWidth: 2 }
    );
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(0, fy + fh * 0.5);
        c.quadraticCurveTo(-fw * 0.5, fy + fh * 0.5 - 3 + wind * 0.4, -fw, fy + fh * 0.5 + wind * 0.8);
        c.lineTo(-fw, fy + fh + wind * 0.8);
        c.quadraticCurveTo(-fw * 0.5, fy + fh - 3 + wind * 0.4, 0, fy + fh);
        c.closePath();
      },
      { colorTop: "#38bdf8", colorBottom: "#0284c7", gradY0: fy + fh * 0.5, gradY1: fy + fh, texture: "fabric", lineWidth: 2 }
    );
  } else {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(0, fy);
        c.quadraticCurveTo(-fw * 0.5, fy - 4 + wind * 0.5, -fw, fy + 2 + wind * 0.8);
        c.lineTo(-fw, fy + fh + wind * 0.8);
        c.quadraticCurveTo(-fw * 0.5, fy + fh - 4 + wind * 0.4, 0, fy + fh);
        c.closePath();
      },
      { colorTop: "#e63929", colorBottom: "#991b1b", gradY0: fy, gradY1: fy + fh, texture: "fabric", lineWidth: 2.1 }
    );
  }

  drawFivePointStar(ctx, -fw * 0.5, fy + fh * 0.5 + wind * 0.35, 10.5, "#fef08a", "#92400e");
  ctx.restore();
}

function drawWoodenRifle(ctx, recoil = 0, hasBayonet = true) {
  const rx = -recoil * 6;
  // Wooden rifle stock & barrel
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(rx - 10, -2);
      c.lineTo(rx + 46, -4);
      c.lineTo(rx + 46, 3);
      c.lineTo(rx + 14, 4);
      c.lineTo(rx - 8, 9);
      c.closePath();
    },
    { colorTop: "#8f5222", colorBottom: "#45230c", gradY0: -4, gradY1: 9, texture: "wood", lineWidth: 2 }
  );
  // Steel barrel + bayonet
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(rx + 28, -5.5, 42, 4);
  ctx.strokeRect(rx + 28, -5.5, 42, 4);
  if (hasBayonet) {
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(rx + 64, -1.5);
    ctx.lineTo(rx + 84, 0.5);
    ctx.lineTo(rx + 64, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

/**
 * =========================================================================
 * MÀN 10: BẮC BÌNH VƯƠNG NGUYỄN HUỆ (Rạch Gầm – Xoài Mút 1785)
 * =========================================================================
 */
export function drawNguyenHueCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", swordSlash = 0 } = state;
  const wind = Math.sin(now * 0.0085) * 7.5;
  const legA = Math.sin(runPhase) * 0.54;
  const legB = Math.sin(runPhase + Math.PI) * 0.54;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  drawHeroBackBanner(ctx, "TÂY SƠN", wind, { topCol: "#ef4444", botCol: "#851412" });

  // Flowing crimson-gold West Mountain battle cloak
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -26);
      c.bezierCurveTo(-36, -30 + wind * 0.5, -56, -12 + wind, -76, 4 + wind);
      c.lineTo(-60, 22 + wind * 0.8);
      c.quadraticCurveTo(-28, 12, -10, 8);
      c.closePath();
    },
    { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: -26, gradY1: 22, texture: "fabric", lineWidth: 2.3 }
  );

  drawPaintedLimb(ctx, -7, 6, legB, 18, 17, "#7f1d1d", "#450a0a", "#92400e", "#451a03", true, "#5c3418");
  drawPaintedLimb(ctx, 7, 6, legA, 18, 17, "#991b1b", "#5c0f0f", "#b45309", "#5c3418", true, "#78421b");

  // Sculpted bronze shoulder pauldrons & battle sash for Nguyễn Huệ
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

  // Crimson Tây Sơn warrior tunic + bronze chest straps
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
    { colorTop: "#e63929", colorMid: "#b82218", colorBottom: "#6e130f", gradY0: -29, gradY1: 10, texture: "fabric", lineWidth: 2.5 }
  );
  drawSunStar(ctx, 0, -12, 8.5, 10, "#fde047", "#7c2d12");
  drawDongSonBrocadeLine(ctx, -16, 16, 4, 6.5, "#fde047");

  // Head + Iconic Crimson Tây Sơn Warrior Head-Turban (Khăn Đỏ Cột Đầu!)
  ctx.save();
  ctx.translate(2, -53);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1, skinTop: "#f0c495", skinMid: "#dfa773", skinBot: "#be804e" });
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -10, 29.5, Math.PI * 1.02, Math.PI * 1.98);
      c.quadraticCurveTo(0, -14, -29, -10);
      c.closePath();
    },
    { colorTop: "#ef4444", colorBottom: "#851412", gradY0: -38, gradY1: -10, texture: "fabric", lineWidth: 2.3 }
  );
  // Streaming red bandana tails behind head
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-26, -16);
      c.quadraticCurveTo(-48, -22 + wind * 0.5, -56, -4 + wind * 0.8);
      c.lineTo(-46, 2 + wind * 0.8);
      c.quadraticCurveTo(-36, -10, -24, -10);
      c.closePath();
    },
    { colorTop: "#ef4444", colorBottom: "#991b1b", gradY0: -22, gradY1: 2, texture: "fabric", lineWidth: 2 }
  );
  drawEyelet(ctx, 0, -40);
  ctx.restore();

  // Heavy Curved Tây Sơn Đại Đao
  ctx.save();
  ctx.translate(12, -16);
  ctx.rotate(-0.32 + Math.sin(swordSlash * Math.PI) * 1.1);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -6, 24, 12, 6),
    { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2.1 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(22, -4);
      c.lineTo(74, -15);
      c.lineTo(86, -2);
      c.quadraticCurveTo(64, 9, 22, 5);
      c.closePath();
    },
    { colorTop: "#ffffff", colorMid: "#cbd8e6", colorBottom: "#64748b", gradY0: -14, gradY1: 8, texture: "lacquer", lineWidth: 2.2 }
  );
  drawWoodPuppetHand(ctx, 16, 0.5, 0, 0.95, true);
  ctx.restore();

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -98, -20, 32, -16);
}

/**
 * =========================================================================
 * MÀN 11: HOÀNG ĐẾ QUANG TRUNG CƯỠI VOI CHIẾN (Ngọc Hồi – Đống Đa 1789)
 * =========================================================================
 */
export function drawQuangTrungCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", swordSlash = 0 } = state;
  const wind = Math.sin(now * 0.0085) * 7.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // Armored Tây Sơn War Elephant with Royal Gold-Crimson Howdah Cloth!
  drawFolkWarElephant(ctx, now, runPhase, "#eab308", "#92400e");

  ctx.save();
  ctx.translate(-2, -18);
  drawHeroBackBanner(ctx, "TÂY SƠN", wind, { topCol: "#dc2626", botCol: "#7f1d1d" });

  // Gilded Imperial Dragon Shoulder Pauldrons for Hoàng Đế Quang Trung
  for (const sx of [-22, 22]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(sx, -19, 9.5, 7.5, sx < 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      },
      { colorTop: "#fef08a", colorBottom: "#9a520d", gradY0: -26, gradY1: -12, texture: "lacquer", lineWidth: 2.1 }
    );
  }

  // Imperial Golden Hoàng Bào Chiến Giáp (with heroic dark gunpowder smudge accent!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-22, -27);
      c.lineTo(22, -27);
      c.lineTo(17, 11);
      c.lineTo(-17, 11);
      c.closePath();
    },
    { colorTop: "#facc15", colorMid: "#d97706", colorBottom: "#78350f", gradY0: -27, gradY1: 11, texture: "lacquer", lineWidth: 2.4 }
  );
  drawSunStar(ctx, 0, -10, 8.5, 10, "#991b1b", "#fef08a");

  ctx.save();
  ctx.translate(2, -50);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1, mustacheStyle: "general" });
  // Imperial Crimson-Gold Dragon Battle Helmet-Crown
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -12);
      c.quadraticCurveTo(-24, -38, 0, -45);
      c.quadraticCurveTo(24, -38, 30, -12);
      c.quadraticCurveTo(0, -18, -30, -12);
      c.closePath();
    },
    { colorTop: "#ef4444", colorMid: "#b91c1c", colorBottom: "#611010", gradY0: -45, gradY1: -12, texture: "lacquer", lineWidth: 2.3 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -28, -20, 56, 8, 3),
    { colorTop: "#fef08a", colorBottom: "#9a520d", gradY0: -20, gradY1: -12, texture: "lacquer", lineWidth: 2 }
  );
  drawEyelet(ctx, 0, -47);
  ctx.restore();

  // Front Sword Arm
  ctx.save();
  ctx.translate(12, -14);
  ctx.rotate(-0.3 + Math.sin(swordSlash * Math.PI) * 1.1);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -6, 24, 12, 6),
    { colorTop: "#eab308", colorBottom: "#854d0e", gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2.1 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(22, -4);
      c.lineTo(76, -14);
      c.lineTo(88, -2);
      c.quadraticCurveTo(64, 8, 22, 5);
      c.closePath();
    },
    { colorTop: "#ffffff", colorBottom: "#64748b", gradY0: -14, gradY1: 8, texture: "lacquer", lineWidth: 2.2 }
  );
  drawWoodPuppetHand(ctx, 16, 0.5, 0, 0.94, true);
  ctx.restore();

  ctx.restore();
  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -116, -22, 32, -26);
}

/**
 * =========================================================================
 * MÀN 12: HOÀNG HOA THÁM — HÙM THIÊNG YÊN THẾ (1884–1913)
 * =========================================================================
 */
export function drawDeThamCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", recoil = 0 } = state;
  const wind = Math.sin(now * 0.007) * 6;
  const legA = Math.sin(runPhase) * 0.5;
  const legB = Math.sin(runPhase + Math.PI) * 0.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  drawHeroBackBanner(ctx, "ĐỀ THÁM", wind, { topCol: "#991b1b", botCol: "#450a0a" });

  // Forest Mã Tấu machete sheath strapped diagonally behind Đề Thám's back!
  ctx.save();
  ctx.rotate(-0.65);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -44, 8, 56, 3),
    { colorTop: "#5c3418", colorBottom: "#2b1608", gradY0: -44, gradY1: 12, texture: "wood", lineWidth: 1.9 }
  );
  ctx.restore();

  drawPaintedLimb(ctx, -7, 6, legB, 18, 17, "#4a3320", "#291b0f", "#7a5838", "#422d1a", true, "#382312");
  drawPaintedLimb(ctx, 7, 6, legA, 18, 17, "#5e4129", "#362314", "#946b45", "#523821", true, "#4a2e18");

  // Traditional Northern Brown/Indigo Guerrilla Tunic (Áo Chàm Nâu Rừng Yên Thế) + Leather Bandolier!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-23, -29);
      c.lineTo(23, -29);
      c.lineTo(18, 12);
      c.lineTo(-18, 12);
      c.closePath();
    },
    { colorTop: "#6b4428", colorMid: "#4d2f1a", colorBottom: "#2b190d", gradY0: -29, gradY1: 12, texture: "fabric", lineWidth: 2.4 }
  );
  // Cross-chest ammo bandolier + brass cartridges!
  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-18, -26);
  ctx.lineTo(16, 8);
  ctx.stroke();
  ctx.fillStyle = "#fde047";
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(-13 + i * 6.5, -21 + i * 6.5, 3, 5);
  }

  // Head + Traditional Northern Black Wrapped Turban (Khăn Xếp Đen Đề Thám!)
  ctx.save();
  ctx.translate(2, -53);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1, mustacheStyle: "general" });
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -11);
      c.quadraticCurveTo(-28, -36, 0, -39);
      c.quadraticCurveTo(28, -36, 30, -11);
      c.quadraticCurveTo(0, -17, -30, -11);
      c.closePath();
    },
    { colorTop: "#332c2a", colorMid: "#1f1a18", colorBottom: "#0c0a09", gradY0: -39, gradY1: -11, texture: "fabric", lineWidth: 2.3 }
  );
  // Signature folded cross-pleats of Vietnamese khăn xếp!
  ctx.strokeStyle = "rgba(255, 240, 210, 0.25)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.quadraticCurveTo(0, -28, 24, -18);
  ctx.moveTo(-20, -26);
  ctx.quadraticCurveTo(0, -34, 20, -26);
  ctx.stroke();
  drawEyelet(ctx, 0, -40);
  ctx.restore();

  // Aiming Forest Rifle
  ctx.save();
  ctx.translate(12, -16);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -5.5, 24, 11, 5.5),
    { colorTop: "#6b4428", colorBottom: "#382112", gradY0: -5.5, gradY1: 5.5, texture: "wood", lineWidth: 2.1 }
  );
  drawWoodenRifle(ctx, recoil, false);
  drawWoodPuppetHand(ctx, 17, 0.5, 0, 0.94, true);
  ctx.restore();

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -95, -20, 30, -16);
}

/**
 * =========================================================================
 * MÀN 13, 14, 15: CHIẾN SĨ VIỆT MINH 1945 · ĐIỆN BIÊN PHỦ 1954 · PHÒNG KHÔNG 1972
 * Paying direct artistic homage to `@ryan.nguyen.2409`'s beloved Vietnamese soldier puppet!
 * =========================================================================
 */
function drawRevolutionSoldier(ctx, state, now, variant = "dienbien") {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", recoil = 0 } = state;
  const wind = Math.sin(now * 0.008) * 6.5;
  const legA = Math.sin(runPhase) * 0.52;
  const legB = Math.sin(runPhase + Math.PI) * 0.52;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // Fluttering Red-Gold Star Flag behind shoulder!
  drawVietnameseFlagPole(ctx, -20, -22, wind, "red_star", 104);

  const uniTop = variant === "vietminh" ? "#8c6d46" : "#567042";
  const uniBot = variant === "vietminh" ? "#4d3922" : "#2e4022";

  drawPaintedLimb(ctx, -7, 6, legB, 18, 17, uniTop, uniBot, "#63523a", "#332a1d", true, "#292524");
  drawPaintedLimb(ctx, 7, 6, legA, 18, 17, uniTop, uniBot, "#786448", "#3d3324", true, "#3f3834");

  // Uniform Torso
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-23, -29);
      c.lineTo(23, -29);
      c.lineTo(18, 11);
      c.lineTo(-18, 11);
      c.closePath();
    },
    { colorTop: uniTop, colorBottom: uniBot, gradY0: -29, gradY1: 11, texture: "fabric", lineWidth: 2.5 }
  );

  // Iconic Quilted Áo Trấn Thủ (padded Dien Bien Phu vest!) for 1954
  if (variant === "dienbien") {
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -18, -26, 36, 32, 6),
      { colorTop: "#6d8551", colorBottom: "#3d4d2c", gradY0: -26, gradY1: 6, texture: "fabric", lineWidth: 2 }
    );
    // Authentic diamond quilt stitching on Áo Trấn Thủ!
    ctx.strokeStyle = "rgba(36, 48, 24, 0.55)";
    ctx.lineWidth = 1.25;
    for (let sx = -12; sx <= 12; sx += 8) {
      ctx.beginPath();
      ctx.moveTo(sx, -24);
      ctx.lineTo(sx + 8, 4);
      ctx.moveTo(sx + 8, -24);
      ctx.lineTo(sx, 4);
      ctx.stroke();
    }
  }

  // Canvas field satchel & metal water canteen hanging at waist (Authentic 1945/1954/1972 gear!)
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -22, 4, 13, 14, 3),
    { colorTop: "#9c8356", colorBottom: "#59482c", gradY0: 4, gradY1: 18, texture: "fabric", lineWidth: 1.8 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(17, 10, 6.5, 8, 0.15, 0, Math.PI * 2);
    },
    { colorTop: "#6d8551", colorBottom: "#364527", gradY0: 2, gradY1: 18, texture: "lacquer", lineWidth: 1.8 }
  );

  // Leather army belt + brass star buckle
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -20, 1, 40, 7.5, 3),
    { colorTop: "#6e3f1d", colorBottom: "#381e0c", gradY0: 1, gradY1: 8.5, texture: "wood", lineWidth: 2 }
  );
  ctx.fillStyle = "#fde047";
  ctx.fillRect(-4, 2.2, 8, 5);

  // Head + Iconic Vietnamese Military Hat (Mũ Ca-Lô 1945 / Mũ Cối Lưới Lá 1954 / Mũ Cối Tai Nghe 1972!)
  ctx.save();
  ctx.translate(2, -52);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1 });

  if (variant === "vietminh") {
    // Iconic 1945 Mũ Ca-Lô Sao Vàng (Directly echoing `@ryan.nguyen.2409` ref #3!)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-29, -12);
        c.lineTo(-24, -34);
        c.lineTo(24, -34);
        c.lineTo(29, -12);
        c.closePath();
      },
      { colorTop: "#6d7d47", colorBottom: "#3d4a26", gradY0: -34, gradY1: -12, texture: "fabric", lineWidth: 2.3 }
    );
  } else {
    // Iconic Olive-Green Mũ Cối (Pith Helmet)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-34, -12);
        c.quadraticCurveTo(-28, -38, 0, -40);
        c.quadraticCurveTo(28, -38, 34, -12);
        c.quadraticCurveTo(0, -16, -34, -12);
        c.closePath();
      },
      { colorTop: "#6c874d", colorMid: "#4d6336", colorBottom: "#2b3a1d", gradY0: -40, gradY1: -12, texture: "paper", lineWidth: 2.4 }
    );

    if (variant === "dienbien") {
      // Camouflage Rope Netting (Lưới Ngụy Trang) + Tucked Tây Bắc Jungle Leaves!
      ctx.strokeStyle = "rgba(44, 34, 20, 0.55)";
      ctx.lineWidth = 1.2;
      for (let nx = -22; nx <= 22; nx += 11) {
        ctx.beginPath();
        ctx.moveTo(nx, -36);
        ctx.lineTo(nx + 10, -14);
        ctx.moveTo(nx + 10, -36);
        ctx.lineTo(nx, -14);
        ctx.stroke();
      }
      // Fresh green camouflage leaves tucked into helmet net!
      ctx.fillStyle = "#22c55e";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.5;
      for (const [lx, ly, rot] of [
        [-22, -26, -0.7],
        [20, -28, 0.6],
        [-14, -36, -0.35],
      ]) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (variant === "phongkhong") {
      // Radio Air-Defense Operator Ear-Cups & Mic Boom (1972 SAM-2 Commander!)
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-28, 4, 5.5, 8.5, 0, 0, Math.PI * 2);
      ctx.ellipse(27, 4, 5.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-25, 10);
      ctx.quadraticCurveTo(-12, 16, 4, 13);
      ctx.stroke();
    }
  }

  // Red-and-Gold Five-Point Star Cap Emblem!
  ctx.fillStyle = "#dc2626";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -22, 6.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawFivePointStar(ctx, 0, -22, 5.4, "#fef08a");
  drawEyelet(ctx, 0, -42);
  ctx.restore();

  // Front Weapon (Rifle + Bayonet for 1945/1954; Glowing Radar Scope & SAM-2 Launcher for 1972!)
  ctx.save();
  ctx.translate(12, -16);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -5.5, 24, 11, 5.5),
    { colorTop: uniTop, colorBottom: uniBot, gradY0: -5.5, gradY1: 5.5, texture: "wood", lineWidth: 2.1 }
  );
  if (variant === "phongkhong") {
    // Glowing Radar Command Scope + Miniature SAM-2 Launcher Pod!
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, 16, -12, 34, 24, 5),
      { colorTop: "#475569", colorBottom: "#1e293b", gradY0: -12, gradY1: 12, texture: "lacquer", lineWidth: 2.1 }
    );
    ctx.fillStyle = "#064e3b";
    ctx.beginPath();
    ctx.arc(33, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(33, 0);
    ctx.lineTo(33 + Math.cos(now * 0.005) * 8, Math.sin(now * 0.005) * 8);
    ctx.stroke();
  } else {
    drawWoodenRifle(ctx, recoil, true);
  }
  drawWoodPuppetHand(ctx, 17, 0.5, 0, 0.94, true);
  ctx.restore();

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -96, -20, 30, -16);
}

export function drawVietMinh1945Cartoon(ctx, state, now) {
  return drawRevolutionSoldier(ctx, state, now, "vietminh");
}
export function drawDienBien1954Cartoon(ctx, state, now) {
  return drawRevolutionSoldier(ctx, state, now, "dienbien");
}
export function drawPhongKhong1972Cartoon(ctx, state, now) {
  return drawRevolutionSoldier(ctx, state, now, "phongkhong");
}

/**
 * =========================================================================
 * MÀN 16: CHIẾN SĨ & XE TĂNG 390 — ĐẠI THẮNG MÙA XUÂN 30/4/1975
 * Hand-painted Dó-paper & carved-wood T-54 Tank "390" with Tanker Puppet waving Liberation Flag!
 * =========================================================================
 */
export function drawXeTang390Cartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "happy", recoil = 0 } = state;
  const wind = Math.sin(now * 0.0085) * 7;
  const rx = -recoil * 7;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // 1. Iconic Liberation Flag (Half Red / Half Blue / Gold Star) planted firmly into Tank 390 Turret!
  drawVietnameseFlagPole(ctx, -24, -18, wind, "liberation_30_4", 98);

  // 2. Heroic Tank Commander Puppet emerging SOLIDLY from Open T-54 Turret Hatch (with BOTH arms!)
  ctx.save();
  ctx.translate(-2, -18);

  // Open circular steel turret hatch lid flipped upright behind commander!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(-26, -12, 6, 15, -0.25, 0, Math.PI * 2);
    },
    { colorTop: "#4d6636", colorBottom: "#1e2914", gradY0: -26, gradY1: 2, texture: "lacquer", lineWidth: 2.2 }
  );

  // Left Articulated Wooden Arm gripping Liberation Flagpole firmly!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -16);
      c.lineTo(-26, -12);
      c.lineTo(-24, -2);
      c.lineTo(-10, -6);
      c.closePath();
    },
    { colorTop: "#5c7544", colorBottom: "#2a3b1c", gradY0: -16, gradY1: -2, texture: "wood", lineWidth: 2 }
  );
  drawBrassJoint(ctx, -14, -11, 4.2);

  // Commander Olive Tunic Torso extending solidly down inside turret!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -17, -22, 34, 30, 7),
    { colorTop: "#65824b", colorMid: "#4d6636", colorBottom: "#263619", gradY0: -22, gradY1: 8, texture: "fabric", lineWidth: 2.3 }
  );
  // Leather shoulder strap & collar lapels
  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, -21);
  ctx.lineTo(10, 0);
  ctx.stroke();

  // Left carved wooden hand gripping flagpole!
  drawWoodPuppetHand(ctx, -23, -8, -0.35, 0.88, true);

  // Head + Ribbed Quilted Tanker Helmet (`Mũ Công Tác Xe Tăng`)!
  ctx.save();
  ctx.translate(2, -42);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1 });
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -8, 29, Math.PI * 0.96, Math.PI * 2.04);
      c.quadraticCurveTo(0, -16, -29, -8);
      c.closePath();
    },
    { colorTop: "#334155", colorMid: "#1e293b", colorBottom: "#0f172a", gradY0: -38, gradY1: -8, texture: "fabric", lineWidth: 2.3 }
  );
  ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
  ctx.lineWidth = 2;
  for (const bx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(bx, -36);
    ctx.lineTo(bx, -15);
    ctx.stroke();
  }
  drawFivePointStar(ctx, 0, -21, 5.2, "#fde047");
  drawEyelet(ctx, 0, -39);
  ctx.restore();

  // Right Articulated Wooden Arm raised heroically forward signaling the charge!
  ctx.save();
  ctx.translate(14, -14);
  ctx.rotate(-0.32 + Math.sin(now * 0.006) * 0.06);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -3, -5, 22, 10, 4.5),
    { colorTop: "#65824b", colorBottom: "#2a3b1c", gradY0: -5, gradY1: 5, texture: "wood", lineWidth: 2 }
  );
  drawBrassJoint(ctx, 0, 0, 4.4);
  drawWoodPuppetHand(ctx, 19, 0, 0, 0.9, false);
  ctx.restore();
  ctx.restore();

  // 3. Hand-Painted Folk-Cartoon XE TĂNG 390 (Carved Wood & Olive Lacquer!)
  ctx.save();
  ctx.translate(4, 16);

  // Main Cannon Barrel recoiling cleanly!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 22 + rx, -28, 70, 9, 3),
    { colorTop: "#5e7844", colorBottom: "#2d3d1f", gradY0: -28, gradY1: -19, texture: "lacquer", lineWidth: 2.2 }
  );
  ctx.fillStyle = "#2d3d1f";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(68 + rx, -30, 12, 13);
  ctx.strokeRect(68 + rx, -30, 12, 13);

  // Rounded Dome Turret with Iconic Stenciled White "390"!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-34, -8);
      c.quadraticCurveTo(-30, -38, 2, -38);
      c.quadraticCurveTo(32, -38, 36, -8);
      c.closePath();
    },
    { colorTop: "#6d8c4f", colorMid: "#4d6636", colorBottom: "#2a3b1c", gradY0: -38, gradY1: -8, texture: "wood", lineWidth: 2.5 }
  );
  ctx.fillStyle = "#fef9c3";
  ctx.font = '800 13px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("390", 3, -15);

  // Armored Sloped Tank Hull
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-56, -8);
      c.lineTo(54, -8);
      c.lineTo(66, 8);
      c.lineTo(-50, 8);
      c.closePath();
    },
    { colorTop: "#5c7544", colorBottom: "#2a3b1c", gradY0: -8, gradY1: 8, texture: "wood", lineWidth: 2.5 }
  );

  // Armored Tread Housing + 5 Animated Brass-Pinned Roadwheels!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -56, 6, 118, 24, 12),
    { colorTop: "#334155", colorBottom: "#0f172a", gradY0: 6, gradY1: 30, texture: "lacquer", lineWidth: 2.5 }
  );
  for (let i = 0; i < 5; i++) {
    const wx = -40 + i * 21;
    ctx.save();
    ctx.translate(wx, 18);
    ctx.rotate(runPhase * 2);
    drawBrassJoint(ctx, 0, 0, 8.2);
    ctx.restore();
  }
  ctx.restore();

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -100, -24, 30, -36);
}

/**
 * =========================================================================
 * MÀN 17: CHIẾN SĨ HẢI QUÂN & TÀU TUẦN TRA BIỂN ĐÔNG (Trường Sa)
 * Sailor stands SOLIDLY inside the patrol boat deck behind the bridge & railing,
 * gripping the Vietnam Flag with his left hand and holding Brass Binoculars with his right!
 * =========================================================================
 */
export function drawHaiQuanCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, expression = "happy" } = state;
  const wind = Math.sin(now * 0.0085) * 7;
  const rock = Math.sin(now * 0.005) * 0.036;
  const radarSpin = Math.max(4, Math.abs(Math.cos(now * 0.0045)) * 18);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt + rock);

  // 1. Rear Patrol Boat Bridge Cabin & Spinning Radar Mast (BEHIND Sailor & Flag!)
  ctx.save();
  // Radar mast atop bridge cabin
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-36, -24);
  ctx.lineTo(-36, -46);
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, -36 - radarSpin / 2, -49, radarSpin, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  // White-Steel Wheelhouse Bridge Cabin
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-52, 10);
      c.lineTo(-48, -24);
      c.lineTo(-16, -24);
      c.lineTo(-10, 10);
      c.closePath();
    },
    { colorTop: "#f8fafc", colorMid: "#e2e8f0", colorBottom: "#94a3b8", gradY0: -24, gradY1: 10, texture: "lacquer", lineWidth: 2.3 }
  );
  // Tinted navy bridge glass window + bridge overhang roof
  ctx.fillStyle = "#0f172a";
  roundRectPath(ctx, -44, -18, 24, 9, 2);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-42, -16, 10, 3);
  ctx.restore();

  // 2. Vietnam National Flag Pole Planted Directly Into Boat Deck Socket (y = +14)!
  drawVietnameseFlagPole(ctx, -26, -6, wind, "red_star", 98);

  // 3. Naval Sailor Puppet Standing SOLIDLY Inside Patrol Boat Deck (ZERO floating gap!)
  ctx.save();
  ctx.translate(4, -6);

  // Left Articulated Wooden Arm reaching back-left to GRIP the Flagpole firmly!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-14, -18);
      c.lineTo(-30, -14);
      c.lineTo(-28, -4);
      c.lineTo(-12, -7);
      c.closePath();
    },
    { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: -18, gradY1: -4, texture: "wood", lineWidth: 2.1 }
  );
  drawBrassJoint(ctx, -16, -13, 4.4);

  // Sailor Torso extending solidly DOWN into the boat deck (`y = +18`, overlapped by railing & hull!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-21, -25);
      c.lineTo(21, -25);
      c.lineTo(18, 19);
      c.lineTo(-18, 19);
      c.closePath();
    },
    { colorTop: "#ffffff", colorBottom: "#dbeafe", gradY0: -25, gradY1: 19, texture: "fabric", lineWidth: 2.4 }
  );
  // Iconic horizontal navy-blue stripes across sailor tunic!
  ctx.strokeStyle = "#1d4ed8";
  ctx.lineWidth = 3;
  for (const sy of [-15, -7, 1, 9]) {
    ctx.beginPath();
    ctx.moveTo(-18.5, sy);
    ctx.lineTo(18.5, sy);
    ctx.stroke();
  }
  // Navy sailor V-collar flap with white trim
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-19, -25);
      c.lineTo(19, -25);
      c.lineTo(0, -10);
      c.closePath();
    },
    { colorTop: "#1e40af", colorBottom: "#1e3a8a", gradY0: -25, gradY1: -10, texture: "fabric", lineWidth: 1.9 }
  );
  // Left carved wooden hand wrapping right around the flagpole!
  drawWoodPuppetHand(ctx, -28, -10, -0.35, 0.9, true);

  // Head + White Vietnamese Navy Sailor Cap with Fluttering Ribbons!
  ctx.save();
  ctx.translate(2, -46);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1 });
  // Trailing dark-blue sailor cap ribbons
  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-26, -16);
  ctx.quadraticCurveTo(-44, -18 + wind * 0.6, -54, -6 + wind);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -14);
      c.lineTo(-34, -30);
      c.quadraticCurveTo(0, -38, 34, -30);
      c.lineTo(30, -14);
      c.closePath();
    },
    { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: -38, gradY1: -14, texture: "fabric", lineWidth: 2.3 }
  );
  ctx.fillStyle = "#1e3a8a";
  ctx.fillRect(-29, -19, 58, 6);
  drawFivePointStar(ctx, 0, -25, 4.8, "#eab308");
  drawEyelet(ctx, 0, -39);
  ctx.restore();

  // Right Articulated Wooden Arm Holding Brass Naval Binoculars / Pointing Command Forward!
  ctx.save();
  ctx.translate(16, -14);
  ctx.rotate(-0.18 + Math.sin(now * 0.005) * 0.05);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -3, -5, 22, 10, 4.5),
    { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: -5, gradY1: 5, texture: "wood", lineWidth: 2.1 }
  );
  drawBrassJoint(ctx, 0, 0, 4.4);
  // Brass Naval Binoculars (`Ống Nhòm Hải Quân`) held cleanly in wooden hand!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 15, -7, 17, 7, 2.5),
    { colorTop: "#facc15", colorBottom: "#854d0e", gradY0: -7, gradY1: 0, texture: "lacquer", lineWidth: 1.7 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 15, 0, 17, 7, 2.5),
    { colorTop: "#eab308", colorBottom: "#713f12", gradY0: 0, gradY1: 7, texture: "lacquer", lineWidth: 1.7 }
  );
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(30, -6, 3, 12);
  drawWoodPuppetHand(ctx, 18, 0.5, 0, 0.9, true);
  ctx.restore();
  ctx.restore();

  // 4. Detailed Vietnamese Navy / Coast Guard Patrol Boat Hull + Deck Railing + Water-Cannon Turret!
  ctx.save();
  ctx.translate(4, 16);

  // White Steel Front Deck Handrail (`Lan Can Boong Tàu`) enclosing the sailor's waist cleanly!
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-18, -16);
  ctx.lineTo(36, -16);
  for (const px of [-16, 2, 20, 35]) {
    ctx.moveTo(px, -16);
    ctx.lineTo(px, -6);
  }
  ctx.stroke();
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Bow-Mounted High-Pressure Water-Cannon Turret (`Súng Phun Vòi Rồng`) on Steel Pedestal!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 36, -16, 14, 10, 3),
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -16, gradY1: -6, texture: "lacquer", lineWidth: 1.9 }
  );
  drawBrassJoint(ctx, 43, -15, 4);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 42, -21, 24, 7.5, 3),
    { colorTop: "#38bdf8", colorMid: "#0284c7", colorBottom: "#0c4a6e", gradY0: -21, gradY1: -13.5, texture: "lacquer", lineWidth: 1.9 }
  );

  // Sculpted White-Steel Patrol Boat Hull!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-58, -8);
      c.lineTo(54, -8);
      c.lineTo(78, -17);
      c.lineTo(56, 20);
      c.lineTo(-48, 20);
      c.closePath();
    },
    { colorTop: "#ffffff", colorMid: "#e2e8f0", colorBottom: "#64748b", gradY0: -17, gradY1: 20, texture: "lacquer", lineWidth: 2.6 }
  );
  // Crisp Sovereign Red & Cobalt Patrol Stripes + Dark Keel Waterline!
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(-50, 1, 108, 5);
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(-46, 6, 100, 4);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(-46, 14, 102, 5);

  // Bright Orange Lifebuoy Ring & Bow Anchor Hawsepipe!
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(-28, 3, 5.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(54, -4, 3, 0, Math.PI * 2);
  ctx.fill();

  // Churning White Sea Foam Wake Cushioning Hull Bottom!
  ctx.fillStyle = "rgba(224, 242, 254, 0.9)";
  ctx.strokeStyle = "#0369a1";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-54, 20);
  ctx.quadraticCurveTo(-34, 13, -14, 18);
  ctx.quadraticCurveTo(10, 11, 32, 18);
  ctx.quadraticCurveTo(56, 10, 74, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  // Exact marionette string anchor alignment: cap eyelet, left flag hand, deck railing, right binocular hand!
  return makeAnchors(x, y, scale, tilt, -91, -24, 38, -24);
}

/**
 * =========================================================================
 * MÀN 18: RỐI CHIẾN BINH KHÔNG GIAN SỐ (An Ninh Mạng Việt Nam 2026)
 * Fusion of Carved Gỗ Mít + Giấy Dó Folk Puppet with Glowing Đông Sơn Golden-Jade Circuits!
 * =========================================================================
 */
export function drawChienSiSoCartoon(ctx, state, now) {
  const { x = 240, y = 320, scale = 1, tilt = 0, runPhase = 0, expression = "battle", recoil = 0 } = state;
  const wind = Math.sin(now * 0.009) * 7;
  const legA = Math.sin(runPhase) * 0.54;
  const legB = Math.sin(runPhase + Math.PI) * 0.54;
  const pulse = 0.72 + Math.sin(now * 0.008) * 0.25;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // 1. Flowing Translucent Holographic Data-Ribbon Cape etched with Golden Đông Sơn Circuitry!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -26);
      c.bezierCurveTo(-38, -30 + wind * 0.6, -58, -12 + wind, -78, 4 + wind);
      c.lineTo(-64, 22 + wind * 0.85);
      c.quadraticCurveTo(-30, 12, -10, 8);
      c.closePath();
    },
    { colorTop: "#0f766e", colorMid: "#1e3a8a", colorBottom: "#0f172a", gradY0: -28, gradY1: 22, texture: "fabric", lineWidth: 2.3 }
  );
  ctx.strokeStyle = `rgba(122, 229, 211, ${pulse})`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-16, -16);
  ctx.lineTo(-42, -12 + wind * 0.4);
  ctx.lineTo(-54, 4 + wind * 0.7);
  ctx.lineTo(-68, 8 + wind * 0.85);
  ctx.stroke();

  // 2. Articulated Carved Wood & Cyber-Lacquer Legs with Glowing Jade Brass Joints
  drawPaintedLimb(ctx, -7.5, 6, legB, 18, 17, "#1e293b", "#0f172a", "#334155", "#0f172a", false, "#0f766e");
  drawPaintedLimb(ctx, 7.5, 6, legA, 18, 17, "#334155", "#0f172a", "#475569", "#1e293b", false, "#14b8a6");

  // 3. Sculpted Cyber-Wood Shoulder Pauldrons & Back Holographic Mini-Shield + Carved Armor Torso!
  for (const sx of [-24, 24]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(sx, -20, 9.5, 7.5, sx < 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      },
      { colorTop: "#334e80", colorBottom: "#0f172a", gradY0: -28, gradY1: -12, texture: "wood", lineWidth: 2.1 }
    );
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sx, -20, 4.5, 0, Math.PI * 1.4);
    ctx.stroke();
  }

  // Carved Lacquer-Wood Cyber Armor Torso traced with Glowing Đông Sơn Golden Circuits!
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
    { colorTop: "#273b66", colorMid: "#182547", colorBottom: "#0c132b", gradY0: -29, gradY1: 10, texture: "wood", lineWidth: 2.5 }
  );
  // Glowing Golden-Turquoise Đông Sơn Digital Sun Core on Chest!
  ctx.save();
  ctx.shadowColor = "#2dd4bf";
  ctx.shadowBlur = 12;
  drawSunStar(ctx, 0, -11, 10, 12, "#fde047", "#2dd4bf");
  ctx.restore();
  drawDongSonBrocadeLine(ctx, -16, 16, 4.5, 6.5, "#2dd4bf");

  // 4. Head + Sleek Folk-Cyber Visor projecting a Glowing Đông Sơn HUD + Spiky Warrior Hair!
  ctx.save();
  ctx.translate(2, -53);
  drawFolkHeroFace(ctx, { expression, now, faceDir: 1, skinTop: "#f2c89c", skinMid: "#dfa976", skinBot: "#be8352" });

  // Spiky modern Vietnamese youth hero hair
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -6, 29, Math.PI * 1.02, Math.PI * 1.98);
      c.lineTo(27, -2);
      c.lineTo(18, -12);
      c.lineTo(8, -5);
      c.lineTo(-2, -16);
      c.lineTo(-14, -6);
      c.lineTo(-26, -2);
      c.closePath();
    },
    { colorTop: "#1e293b", colorBottom: "#090d1a", gradY0: -32, gradY1: -2, texture: "paper", lineWidth: 2.2 }
  );

  // Sleek Carved-Wood & Glowing Jade-Gold Cyber-Headset Visor (semi-transparent so his heroic eyes shine through!)
  ctx.save();
  ctx.fillStyle = "rgba(45, 212, 191, 0.32)";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.1;
  roundRectPath(ctx, -25, -7.5, 52, 14, 6);
  ctx.fill();
  ctx.stroke();
  // Cyber headset band & brass ear-nodes
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -6, 30, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  drawBrassJoint(ctx, -28, 2, 5.2);
  drawBrassJoint(ctx, 28, 2, 5.2);
  ctx.restore();

  drawEyelet(ctx, 0, -38);
  ctx.restore();

  // 5. Front Arm Wielding HOLOGRAPHIC DATA-LANCE / ANTI-MALWARE SCANNER BLADE!
  ctx.save();
  ctx.translate(12, -16);
  const rx = -recoil * 6;
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, rx - 4, -6, 24, 12, 6),
    { colorTop: "#273b66", colorBottom: "#0f172a", gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2.1 }
  );
  ctx.save();
  ctx.shadowColor = "#2dd4bf";
  ctx.shadowBlur = 16;
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(rx + 22, -6);
      c.lineTo(rx + 74, -2);
      c.lineTo(rx + 84, 0);
      c.lineTo(rx + 74, 2);
      c.lineTo(rx + 22, 6);
      c.closePath();
    },
    { colorTop: "#ccfbf1", colorMid: "#2dd4bf", colorBottom: "#0284c7", gradY0: -6, gradY1: 6, texture: "none", lineWidth: 2 }
  );
  ctx.restore();
  drawWoodPuppetHand(ctx, rx + 17, 0.5, 0, 0.94, true);
  ctx.restore();

  ctx.restore();
  return makeAnchors(x, y, scale, tilt, -94, -20, 32, -16);
}
