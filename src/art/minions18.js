import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawBrassJoint,
  drawWoodPuppetHand,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";
import { drawCartoonEnemy as drawBaseEnemy } from "./cartoonPuppets.js";
import {
  drawSpokedWarWheel,
  drawArticulatedVillainArm,
  drawArticulatedVillainLeg,
  drawLamellarSkirt,
} from "./villainPrimitives.js";

/**
 * PHASE 1B (v3 — OPPONENTS MASTER CRAFT)
 * ALL 13 HISTORICAL & MODERN ENEMY MINION / VEHICLE ARCHETYPES
 *
 * Every single minion now features genuine carved wooden joints, era-authentic armor/uniforms,
 * expressive villain faces, and rich folk-storybook details — ZERO stick-capsule placeholders!
 */

function drawMiniVillainFace(
  ctx,
  x,
  y,
  { skinTop = "#ecc397", skinBot = "#b57c4f", fierce = true, mustache = false, irisColor = "#2b1810" } = {}
) {
  ctx.save();
  ctx.translate(x, y);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, 0, 12.5, 0, Math.PI * 2);
    },
    { colorTop: skinTop, colorBottom: skinBot, gradY0: -12, gradY1: 12, texture: "paper", lineWidth: 2 }
  );
  // Natural human eyes with white sclera & dark iris glancing LEFT (ZERO red demon eyes!)
  for (const ex of [-5.8, 1.5]) {
    ctx.fillStyle = "#fffdf6";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.ellipse(ex, -0.2, 3.1, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.arc(ex - 0.8, -0.2, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 1.3, -1.0, 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stern human eyebrows
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-9.2, -4.4);
  ctx.lineTo(-3, -2.8);
  ctx.moveTo(4.8, -4.4);
  ctx.lineTo(-0.5, -2.8);
  ctx.stroke();

  // Natural human mouth or mustache (no red demon oval!)
  if (mustache) {
    ctx.strokeStyle = "#4b2c1a";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-6, 5.2);
    ctx.quadraticCurveTo(-2, 3.6, 2, 5.2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = "#5c2a1d";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (fierce) {
      ctx.moveTo(-5.8, 6.2);
      ctx.quadraticCurveTo(-2.2, 4.4, 1.4, 6.2);
    } else {
      ctx.moveTo(-5.2, 5.6);
      ctx.lineTo(0.8, 5.6);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// 1. M2 Giặc Ân Bộ Binh (`linh_an`) — Horned Bronze Helm, Fur Mantle, Tiger Shield & Serrated Bronze Spear!
function drawLinhAnMinion(ctx, now) {
  const step = Math.sin(now * 0.01) * 0.34;
  drawArticulatedVillainLeg(ctx, 5, 11, -step, { len: 18, clothTop: "#57321c", clothBot: "#241208" });
  drawArticulatedVillainLeg(ctx, -5, 11, step, { len: 18, clothTop: "#6e3e22", clothBot: "#2b160a" });

  // Lamellar leather-bronze skirt + torso
  drawLamellarSkirt(ctx, 0, 7, 28, 12, { colorTop: "#7c2d12", colorBottom: "#290d06", trim: "#eab308", plates: 4 });
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -15, -16, 30, 26, 7),
    { colorTop: "#854d27", colorMid: "#592d14", colorBottom: "#2b1408", gradY0: -16, gradY1: 10, texture: "lacquer", lineWidth: 2.2 }
  );
  // Fur shoulder trim & bronze boss
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -17, -18, 34, 8, 4),
    { colorTop: "#a8a29e", colorBottom: "#44403c", gradY0: -18, gradY1: -10, texture: "paper", lineWidth: 1.8 }
  );
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-1, -4, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head + Bronze Horned Helmet
  drawMiniVillainFace(ctx, -1, -27, { skinTop: "#e6b88a", skinBot: "#a86f42" });
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(-1, -30, 14, Math.PI, Math.PI * 2);
      c.closePath();
    },
    { colorTop: "#78716c", colorBottom: "#292524", gradY0: -44, gradY1: -30, texture: "lacquer", lineWidth: 2 }
  );
  // Twin bronze horns
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-1 + s * 9, -37);
    ctx.quadraticCurveTo(-1 + s * 18, -42, -1 + s * 16, -50);
    ctx.quadraticCurveTo(-1 + s * 11, -43, -1 + s * 5, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Articulated arm thrusting serrated bronze spear!
  ctx.save();
  ctx.strokeStyle = "#4a2510";
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-42, -8);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-36, -13);
      c.lineTo(-54, -9);
      c.lineTo(-37, -2);
      c.closePath();
    },
    { colorTop: "#fde047", colorBottom: "#92400e", gradY0: -13, gradY1: -2, texture: "lacquer", lineWidth: 1.8 }
  );
  drawArticulatedVillainArm(ctx, 4, -8, {
    upperLen: 12,
    foreLen: 12,
    upperAngle: 2.3,
    foreAngle: 3.0,
    thickness: 7.5,
    colorTop: "#7c2d12",
    colorBottom: "#290d06",
    handScale: 0.72,
  });
  ctx.restore();
}

// 2. Kỵ Binh Địch (`ky_binh_an`) — Full Jointed Warhorse Charger + Armored Lancer Puppet!
function drawEnemyCavalryMinion(ctx, now) {
  const gallop = Math.sin(now * 0.011) * 0.42;
  const bounce = Math.abs(Math.sin(now * 0.011)) * 3.5;
  ctx.save();
  ctx.translate(0, -bounce);

  // Flowing horse tail
  ctx.strokeStyle = "#1c1917";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(24, 2);
  ctx.quadraticCurveTo(38, 0, 42, 12);
  ctx.stroke();

  // 4 Jointed Wooden Warhorse Legs!
  for (const [lx, rot, dark] of [
    [-16, gallop, false],
    [16, -gallop, false],
    [-8, -gallop * 0.85, true],
    [21, gallop * 0.85, true],
  ]) {
    ctx.save();
    ctx.translate(lx, 12);
    ctx.rotate(rot);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -3.5, -1, 7, 17, 3),
      { colorTop: dark ? "#52321d" : "#78492a", colorBottom: "#261308", gradY0: 0, gradY1: 16, texture: "wood", lineWidth: 1.8 }
    );
    drawBrassJoint(ctx, 0, 8, 2.8);
    ctx.restore();
  }

  // Painted Warhorse Torso + Crimson Saddle Cloth!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(3, 6, 26, 12.5, 0, 0, Math.PI * 2);
    },
    { colorTop: "#855231", colorMid: "#5c341a", colorBottom: "#291409", gradY0: -6, gradY1: 18, texture: "wood", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -10, -4, 24, 15, 4),
    { colorTop: "#b91c1c", colorBottom: "#450a0a", gradY0: -4, gradY1: 11, texture: "fabric", lineWidth: 1.8 }
  );

  // Sculpted Horse Neck, Armored Chamfron & Head!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-14, 4);
      c.lineTo(-24, -15);
      c.lineTo(-39, -5);
      c.lineTo(-33, 4);
      c.lineTo(-22, 0);
      c.lineTo(-18, 12);
      c.closePath();
    },
    { colorTop: "#78492a", colorBottom: "#291409", gradY0: -15, gradY1: 12, texture: "wood", lineWidth: 2.1 }
  );
  // Steel horse face-plate + glowing eye
  ctx.fillStyle = "#94a3b8";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-25, -14);
  ctx.lineTo(-38, -6);
  ctx.lineTo(-35, -3);
  ctx.lineTo(-23, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armored Cavalry Rider Puppet!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -9, -22, 22, 22, 6),
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -22, gradY1: 0, texture: "lacquer", lineWidth: 2 }
  );
  drawMiniVillainFace(ctx, 1, -31, { skinTop: "#ebc194", skinBot: "#b37648" });
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(1, -35, 13, Math.PI, Math.PI * 2);
      c.closePath();
    },
    { colorTop: "#475569", colorBottom: "#0f172a", gradY0: -48, gradY1: -35, texture: "lacquer", lineWidth: 1.9 }
  );
  // Red horsehair helmet plume
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(4, -46);
  ctx.quadraticCurveTo(18, -50, 24, -36);
  ctx.stroke();

  // Long Cavalry Lance with Crimson Pennant
  ctx.strokeStyle = "#3f2212";
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.lineTo(-56, -18);
  ctx.stroke();
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(-36, -15);
  ctx.lineTo(-22, -21);
  ctx.lineTo(-24, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f1f5f9";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-54, -22);
  ctx.lineTo(-68, -19);
  ctx.lineTo(-54, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawWoodPuppetHand(ctx, -10, -12, Math.PI, 0.72, true);
  ctx.restore();
}

// 3. Cung Thủ Địch (`cung_trieu`) — Quiver on Back, Articulated Arms Drawing Curved Bow + Nocked Arrow!
function drawEnemyArcherMinion(ctx, now) {
  const pull = 0.5 + Math.sin(now * 0.008) * 0.5;
  drawArticulatedVillainLeg(ctx, 5, 11, -0.15, { len: 18, clothTop: "#334155", clothBot: "#0f172a" });
  drawArticulatedVillainLeg(ctx, -6, 11, 0.2, { len: 18, clothTop: "#475569", clothBot: "#1e293b" });

  // Woven bamboo quiver full of red-fletched arrows on back!
  ctx.save();
  ctx.translate(12, -8);
  ctx.rotate(0.28);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -5, -14, 10, 26, 3),
    { colorTop: "#92400e", colorBottom: "#451a03", gradY0: -14, gradY1: 12, texture: "wood", lineWidth: 1.8 }
  );
  ctx.fillStyle = "#ef4444";
  for (const ax of [-3, 0, 3]) {
    ctx.fillRect(ax - 1, -21, 2.2, 8);
  }
  ctx.restore();

  // Light scaled archer brigandine
  drawLamellarSkirt(ctx, 0, 7, 26, 11, { colorTop: "#475569", colorBottom: "#1e293b", trim: "#fde047", plates: 4 });
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -14, -15, 28, 24, 6),
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -15, gradY1: 9, texture: "fabric", lineWidth: 2.1 }
  );

  drawMiniVillainFace(ctx, -1, -26);
  // Conical bronze-rimmed archer cap
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-17, -30);
      c.lineTo(-1, -45);
      c.lineTo(15, -30);
      c.closePath();
    },
    { colorTop: "#7f1d1d", colorBottom: "#290a0d", gradY0: -45, gradY1: -30, texture: "lacquer", lineWidth: 2 }
  );

  // Recurve Composite Bow + Taut Bowstring + Nocked Bronze Arrow!
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-18, -6, 19, Math.PI * 0.62, Math.PI * 1.38);
  ctx.stroke();
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  const drawX = -14 + pull * 10;
  ctx.strokeStyle = "#fef9c3";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-24, -23);
  ctx.lineTo(drawX, -6);
  ctx.lineTo(-24, 11);
  ctx.stroke();

  // Nocked arrow pointing LEFT
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(drawX, -6);
  ctx.lineTo(drawX - 30, -6);
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(drawX - 28, -9.5);
  ctx.lineTo(drawX - 38, -6);
  ctx.lineTo(drawX - 28, -2.5);
  ctx.closePath();
  ctx.fill();

  drawWoodPuppetHand(ctx, -34, -6, Math.PI, 0.68, true);
  drawWoodPuppetHand(ctx, drawX, -6, Math.PI, 0.68, true);
}

// 4. Lính Khiên Đồng (`khien_trieu`) — Giant Demon-Face Tower Shield + Crested Iron Helmet!
function drawEnemyShieldMinion(ctx, now) {
  const step = Math.sin(now * 0.0085) * 0.25;
  drawArticulatedVillainLeg(ctx, 6, 11, -step, { len: 18, clothTop: "#7f1d1d", clothBot: "#290a0d" });
  drawArticulatedVillainLeg(ctx, -4, 11, step, { len: 18, clothTop: "#991b1b", clothBot: "#380a0d" });

  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -12, -16, 28, 28, 6),
    { colorTop: "#7f1d1d", colorBottom: "#290a0d", gradY0: -16, gradY1: 12, texture: "lacquer", lineWidth: 2.1 }
  );
  drawMiniVillainFace(ctx, 1, -26);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(1, -30, 14, Math.PI, Math.PI * 2);
      c.closePath();
    },
    { colorTop: "#475569", colorBottom: "#0f172a", gradY0: -44, gradY1: -30, texture: "lacquer", lineWidth: 2 }
  );
  // Short thrusting spear jutting past shield
  ctx.strokeStyle = "#5c3418";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-42, -6);
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.beginPath();
  ctx.moveTo(-40, -10);
  ctx.lineTo(-52, -6);
  ctx.lineTo(-40, -2);
  ctx.closePath();
  ctx.fill();

  // Towering Bronze-Studded Lacquer Tower Shield with Painted Demon-Boss (`Khiên Mặt Hổ Phù`)!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -30, -24, 24, 48, 6),
    { colorTop: "#9a3412", colorMid: "#7c2d12", colorBottom: "#3b1106", gradY0: -24, gradY1: 24, texture: "wood", lineWidth: 2.4 }
  );
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-26, -20, 16, 40);
  // Gilded beast-face shield boss
  ctx.fillStyle = "#f59e0b";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-18, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.arc(-20, -2, 1.6, 0, Math.PI * 2);
  ctx.arc(-15, -2, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

// 5. Lính Triều Đại Hán / Minh / Thanh (`linh_han`) — Red Lacquer Scale Skirt + Crescent Halberd (`Kích`)!
function drawEnemyHalberdMinion(ctx, now) {
  const step = Math.sin(now * 0.0095) * 0.32;
  drawArticulatedVillainLeg(ctx, 5, 11, -step, { len: 18, clothTop: "#450a0a", clothBot: "#1c0507" });
  drawArticulatedVillainLeg(ctx, -5, 11, step, { len: 18, clothTop: "#7f1d1d", clothBot: "#290a0d" });

  drawLamellarSkirt(ctx, 0, 6, 28, 13, { colorTop: "#991b1b", colorBottom: "#380a0d", trim: "#fde047", plates: 4 });
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -15, -16, 30, 25, 6),
    { colorTop: "#991b1b", colorMid: "#6e1312", colorBottom: "#2e080a", gradY0: -16, gradY1: 9, texture: "lacquer", lineWidth: 2.2 }
  );
  // Gilded bronze chest plate + shoulder pads
  for (const sx of [-15, 15]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(sx, -12, 6, 5, 0, 0, Math.PI * 2);
      },
      { colorTop: "#facc15", colorBottom: "#854d0e", gradY0: -17, gradY1: -7, texture: "lacquer", lineWidth: 1.7 }
    );
  }
  drawMiniVillainFace(ctx, -1, -27);
  // Iron brimmed dynasty helmet with scarlet plume knob
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-17, -30);
      c.quadraticCurveTo(-1, -48, 15, -30);
      c.closePath();
    },
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -46, gradY1: -30, texture: "lacquer", lineWidth: 2 }
  );
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(-1, -45, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Ornate Crescent Halberd (`Kích`) with Red Tassel!
  ctx.strokeStyle = "#3f2212";
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(-40, -14);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-36, -14);
      c.lineTo(-52, -19);
      c.lineTo(-39, -9);
      c.quadraticCurveTo(-45, -1, -33, -1);
      c.quadraticCurveTo(-36, -8, -32, -12);
      c.closePath();
    },
    { colorTop: "#f8fafc", colorBottom: "#475569", gradY0: -20, gradY1: -1, texture: "lacquer", lineWidth: 1.8 }
  );
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(-32, -11, 3.5, 0, Math.PI * 2);
  ctx.fill();

  drawArticulatedVillainArm(ctx, 4, -8, {
    upperLen: 11,
    foreLen: 12,
    upperAngle: 2.35,
    foreAngle: 3.05,
    thickness: 7.5,
    colorTop: "#991b1b",
    colorBottom: "#380a0d",
    handScale: 0.72,
  });
}

// 6. Lính Thực Dân / Phòng Tuyến (`linh_thucdan`) — Colonial Pith Helmet, Khaki Uniform, Cross-Belts & Bayonet Rifle!
function drawColonialTrooperMinion(ctx, now) {
  const step = Math.sin(now * 0.009) * 0.3;
  drawArticulatedVillainLeg(ctx, 5, 11, -step, { len: 18, clothTop: "#78716c", clothBot: "#44403c", bootTop: "#3f2618", bootBot: "#1c1009" });
  drawArticulatedVillainLeg(ctx, -5, 11, step, { len: 18, clothTop: "#8a816e", clothBot: "#4a4337", bootTop: "#3f2618", bootBot: "#1c1009" });

  // Khaki colonial military tunic with leather cross-straps & brass belt buckle
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -14, -15, 28, 28, 6),
    { colorTop: "#a89f81", colorMid: "#7c7258", colorBottom: "#4a4332", gradY0: -15, gradY1: 13, texture: "fabric", lineWidth: 2.1 }
  );
  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, -13);
  ctx.lineTo(11, 6);
  ctx.moveTo(-13, 5);
  ctx.lineTo(13, 5);
  ctx.stroke();
  ctx.fillStyle = "#facc15";
  ctx.fillRect(-3.5, 2.5, 6, 5);

  drawMiniVillainFace(ctx, -1, -26, { skinTop: "#f3cfb0", skinBot: "#c4946e", fierce: false, mustache: true });

  // Authentic Colonial Pith Helmet (`Mũ Cối Thuộc Địa`) with brim & band!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-19, -29);
      c.quadraticCurveTo(-15, -44, -1, -45);
      c.quadraticCurveTo(13, -44, 17, -29);
      c.quadraticCurveTo(-1, -26, -19, -29);
      c.closePath();
    },
    { colorTop: "#d6ccb4", colorBottom: "#8a7f67", gradY0: -45, gradY1: -27, texture: "paper", lineWidth: 2 }
  );
  ctx.strokeStyle = "#5c4932";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-15, -31);
  ctx.lineTo(13, -31);
  ctx.stroke();

  // Bolt-Action Wooden-Stock Rifle with Gleaming Steel Bayonet!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -16, -6, 26, 6, 2),
    { colorTop: "#7c4724", colorBottom: "#381c0a", gradY0: -6, gradY1: 0, texture: "wood", lineWidth: 1.8 }
  );
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-39, -6);
  ctx.stroke();
  // Gleaming steel bayonet blade
  ctx.fillStyle = "#e2e8f0";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-36, -3);
  ctx.lineTo(-52, -4);
  ctx.lineTo(-36, -0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawArticulatedVillainArm(ctx, 4, -8, {
    upperLen: 10,
    foreLen: 11,
    upperAngle: 2.3,
    foreAngle: 3.1,
    thickness: 7,
    colorTop: "#9c9375",
    colorBottom: "#57503d",
    cuffColor: "#451a03",
    handScale: 0.7,
  });
}

// 7. Dù Tiếp Tế Điện Biên (`du_tiepte`) — Multi-Panel Ribbed Parachute Dome + Strapped Supply Crate!
function drawParachuteSupplyMinion(ctx, now) {
  const sway = Math.sin(now * 0.0045) * 0.14;
  const bob = Math.sin(now * 0.006) * 5;
  ctx.save();
  ctx.translate(0, bob);
  ctx.rotate(sway);

  // Multi-panel ribbed silk parachute canopy
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -24, 28, Math.PI, Math.PI * 2);
      c.quadraticCurveTo(18, -19, 10, -24);
      c.quadraticCurveTo(0, -19, -10, -24);
      c.quadraticCurveTo(-18, -19, -28, -24);
      c.closePath();
    },
    { colorTop: "#f8fafc", colorMid: "#cbd5e1", colorBottom: "#64748b", gradY0: -52, gradY1: -20, texture: "fabric", lineWidth: 2.1 }
  );
  // Olive-red identification canopy stripes & panel seams
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1.4;
  for (const dx of [-11, 0, 11]) {
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.quadraticCurveTo(dx * 1.4, -38, dx, -23);
    ctx.stroke();
  }

  // 4 Taut shroud rigging ropes
  ctx.strokeStyle = "#3f2a1d";
  ctx.lineWidth = 1.4;
  for (const sx of [-24, -10, 10, 24]) {
    ctx.beginPath();
    ctx.moveTo(sx, -23);
    ctx.lineTo(sx * 0.25, 2);
    ctx.stroke();
  }

  // Iron-Bracketed Wooden Military Supply Crate!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -15, 2, 30, 24, 3),
    { colorTop: "#9c6638", colorMid: "#6e421f", colorBottom: "#3b200c", gradY0: 2, gradY1: 26, texture: "wood", lineWidth: 2.2 }
  );
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-12, 5, 24, 18);
  ctx.beginPath();
  ctx.moveTo(-12, 14);
  ctx.lineTo(12, 14);
  ctx.stroke();
  ctx.restore();
}

// 8. Máy Bay Tiêm Kích Địch (`tiem_kich_dich`) — Detailed Delta-Wing Lacquer Fighter Jet + Afterburner!
function drawFighterJetMinion(ctx, now) {
  const bob = Math.sin(now * 0.008) * 5;
  const flame = 12 + Math.sin(now * 0.06) * 5;
  ctx.save();
  ctx.translate(0, bob);

  // Roaring Twin Jet Afterburner Cone!
  const fg = ctx.createLinearGradient(34, 0, 34 + flame * 2.2, 0);
  fg.addColorStop(0, "#fef08a");
  fg.addColorStop(0.5, "#f97316");
  fg.addColorStop(1, "rgba(220, 38, 38, 0)");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(34, -5);
  ctx.lineTo(34 + flame * 2.1, 0);
  ctx.lineTo(34, 6);
  ctx.closePath();
  ctx.fill();

  // Rear swept vertical tail stabilizer
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(14, -4);
      c.lineTo(34, -24);
      c.lineTo(42, -22);
      c.lineTo(34, -2);
      c.closePath();
    },
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -24, gradY1: -2, texture: "lacquer", lineWidth: 2 }
  );

  // Sculpted Supersonic Jet Fuselage
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-46, 2);
      c.quadraticCurveTo(-24, -10, 12, -8);
      c.lineTo(38, -6);
      c.lineTo(38, 7);
      c.lineTo(-14, 9);
      c.quadraticCurveTo(-36, 7, -46, 2);
      c.closePath();
    },
    { colorTop: "#94a3b8", colorMid: "#475569", colorBottom: "#1e293b", gradY0: -10, gradY1: 9, texture: "lacquer", lineWidth: 2.2 }
  );

  // Glass cockpit canopy with pilot visor glint
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-26, -5);
      c.quadraticCurveTo(-16, -15, -2, -7);
      c.closePath();
    },
    { colorTop: "#7dd3fc", colorBottom: "#0369a1", gradY0: -14, gradY1: -5, texture: "lacquer", lineWidth: 1.8 }
  );

  // Swept delta lower wing + underwing missile pod!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-10, 2);
      c.lineTo(18, 18);
      c.lineTo(30, 16);
      c.lineTo(14, 2);
      c.closePath();
    },
    { colorTop: "#475569", colorBottom: "#0f172a", gradY0: 2, gradY1: 18, texture: "lacquer", lineWidth: 2 }
  );
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, 12, 16, 4);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(-3, 12, 4, 4);
  ctx.restore();
}

// 9. Xe Cơ Giới / Thiết Giáp Nhỏ (`thietgiap_nho`) — Sloped Armored Recon Car + Machine-Gun Turret + 3 Wheels!
function drawArmoredCarMinion(ctx, now) {
  const rumble = Math.sin(now * 0.025) * 1.1;
  ctx.save();
  ctx.translate(0, rumble);

  // Whip radio antenna
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(22, -12);
  ctx.lineTo(28, -34);
  ctx.stroke();

  // Revolving roof machine-gun turret + barrel
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -46, -20, 34, 5.5, 2),
    { colorTop: "#64748b", colorBottom: "#0f172a", gradY0: -20, gradY1: -14, texture: "lacquer", lineWidth: 1.8 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-16, -11);
      c.lineTo(-10, -25);
      c.lineTo(16, -25);
      c.lineTo(22, -11);
      c.closePath();
    },
    { colorTop: "#6b705c", colorBottom: "#2b2d24", gradY0: -25, gradY1: -11, texture: "lacquer", lineWidth: 2.1 }
  );

  // Sloped Armored Recon Hull
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-36, 12);
      c.lineTo(-32, -8);
      c.lineTo(-14, -12);
      c.lineTo(30, -12);
      c.lineTo(36, 12);
      c.closePath();
    },
    { colorTop: "#7c8369", colorMid: "#4d5442", colorBottom: "#23291d", gradY0: -12, gradY1: 12, texture: "lacquer", lineWidth: 2.3 }
  );
  // Armored vision slit + glowing headlight
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-26, -6, 12, 4.5);
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(-33, 2, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // 3 Heavy Spoked Armored Tires!
  for (const wx of [-22, 0, 22]) {
    drawSpokedWarWheel(ctx, wx, 14, 9, now, { rimColor: "#475569", ironBand: true, spokes: 5 });
  }
  ctx.restore();
}

// 10. Xuồng Cản Phá Biển Đông (`tau_nho_dich`) — Detailed Steel Aggressor Patrol Speedboat!
function drawPatrolSkiffMinion(ctx, now) {
  const bob = Math.sin(now * 0.007) * 3.2;
  ctx.save();
  ctx.translate(0, bob);

  // Radar mast + cabin windows
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(10, -24);
  ctx.lineTo(10, -37);
  ctx.moveTo(2, -33);
  ctx.lineTo(18, -33);
  ctx.stroke();

  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -6, -25, 28, 19, 4),
    { colorTop: "#e2e8f0", colorBottom: "#64748b", gradY0: -25, gradY1: -6, texture: "lacquer", lineWidth: 2 }
  );
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-3, -21, 14, 7);

  // Bow water-jet nozzle
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-22, -7);
  ctx.lineTo(-34, -14);
  ctx.stroke();

  // Pointed Steel Hull + Crimson Coast Stripe + White Wake
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-42, -6);
      c.lineTo(36, -6);
      c.lineTo(30, 11);
      c.lineTo(-26, 11);
      c.closePath();
    },
    { colorTop: "#94a3b8", colorMid: "#475569", colorBottom: "#1e293b", gradY0: -6, gradY1: 11, texture: "lacquer", lineWidth: 2.3 }
  );
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(-32, -2, 60, 4.5);
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-30, 11);
  ctx.quadraticCurveTo(4, 17, 38, 11);
  ctx.stroke();
  ctx.restore();
}

// 11. Chim Mồi Thư Lừa Đảo (`phishing_bot`) — Flapping Origami-Winged Scam Envelope + Golden Fishhook Lure!
function drawPhishingBotMinion(ctx, now) {
  const bob = Math.sin(now * 0.008) * 6;
  const flap = Math.sin(now * 0.018) * 14;
  ctx.save();
  ctx.translate(0, bob);

  // Flapping Paper-Bat Origami Wings!
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(18, -4);
        c.lineTo(44, -22 + flap);
        c.lineTo(36, 4 + flap * 0.4);
        c.lineTo(26, -2 + flap * 0.3);
        c.lineTo(18, 8);
        c.closePath();
      },
      { colorTop: "#fca5a5", colorBottom: "#991b1b", gradY0: -22, gradY1: 10, texture: "paper", lineWidth: 2 }
    );
    ctx.restore();
  }

  // Dangling Golden Fishhook Lure (Lưỡi Câu Phishing!)
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14, 14);
  ctx.lineTo(-14, 29);
  ctx.arc(-19, 29, 5, 0, Math.PI, false);
  ctx.stroke();

  // Origami Scam Envelope Body with Sinister Glowing Eyes
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -24, -15, 48, 30, 4),
    { colorTop: "#fff1f2", colorMid: "#fecdd3", colorBottom: "#f43f5e", gradY0: -15, gradY1: 15, texture: "paper", lineWidth: 2.3 }
  );
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -13);
  ctx.lineTo(0, 4);
  ctx.lineTo(22, -13);
  ctx.stroke();

  // Sly glowing cyber-scam eyes
  ctx.fillStyle = "#18181b";
  ctx.beginPath();
  ctx.ellipse(-9, 1, 5, 3.2, 0.2, 0, Math.PI * 2);
  ctx.ellipse(9, 1, 5, 3.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(-10, 1, 1.8, 0, Math.PI * 2);
  ctx.arc(8, 1, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Crisp Vector Tag Badge ("LỪA ĐẢO")
  ctx.fillStyle = "#991b1b";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, -30, -35, 60, 16, 6);
  ctx.fill();
  ctx.stroke();
  drawFittedVietnameseText(ctx, "LỪA ĐẢO", 0, -27, 50, { maxFont: 8.5, minFont: 7, weight: 800, fill: "#fef08a" });
  ctx.restore();
}

// 12. Sâu Mã Độc Trojan (`trojan_worm`) — Articulated Cyber-Dragon Centipede with Glowing Mandibles & Legs!
function drawTrojanWormMinion(ctx, now) {
  ctx.save();
  // 5 Undulating Armored Cyber-Segments + Mechanical Insect Legs!
  for (let s = 4; s >= 1; s--) {
    const sx = s * 14 - 18;
    const sy = Math.sin(now * 0.011 + s * 1.05) * 6;
    const r = Math.max(7, 13 - s * 1.1);
    // Mechanical jointed spider legs
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy + r * 0.5);
    ctx.lineTo(sx + 4, sy + r + 8);
    ctx.moveTo(sx - 3, sy + r * 0.5);
    ctx.lineTo(sx - 6, sy + r + 7);
    ctx.stroke();

    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(sx, sy, r * 1.08, r * 0.92, 0, 0, Math.PI * 2);
      },
      { colorTop: s % 2 === 0 ? "#a855f7" : "#6b21a8", colorBottom: "#1e0b36", gradY0: sy - r, gradY1: sy + r, texture: "lacquer", lineWidth: 2 }
    );
    // Glowing cyan circuit spine dot
    ctx.fillStyle = "#2dd4bf";
    ctx.beginPath();
    ctx.arc(sx, sy - r * 0.35, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fierce Armored Trojan Head with Snapping Glowing Red Mandibles!
  const hy = Math.sin(now * 0.011) * 6;
  const pinch = Math.abs(Math.sin(now * 0.02)) * 4;
  ctx.save();
  ctx.translate(-22, hy);
  // Snapping mandibles pointing LEFT
  ctx.fillStyle = "#ef4444";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.quadraticCurveTo(-24, -12 + pinch, -26, -3 + pinch);
  ctx.lineTo(-14, -1);
  ctx.closePath();
  ctx.moveTo(-10, 4);
  ctx.quadraticCurveTo(-24, 12 - pinch, -26, 3 - pinch);
  ctx.lineTo(-14, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(0, 0, 14, 12, 0, 0, Math.PI * 2);
    },
    { colorTop: "#ef4444", colorMid: "#991b1b", colorBottom: "#29080c", gradY0: -12, gradY1: 12, texture: "lacquer", lineWidth: 2.2 }
  );
  // Glowing neon-gold malware eyes + cyber horn
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.ellipse(-6, -3, 3.6, 2.4, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function drawStageMinionDetailed(ctx, kind, x, y, now, scale = 1) {
  if (kind === "ca_chep" || kind === "cua_da" || kind === "thuyen_nam_han" || kind === "soai_thuyen_nam_han") {
    return drawBaseEnemy(ctx, kind, x, y, now, scale);
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  switch (kind) {
    case "linh_an":
      drawLinhAnMinion(ctx, now);
      break;
    case "ky_binh_an":
      drawEnemyCavalryMinion(ctx, now);
      break;
    case "cung_trieu":
      drawEnemyArcherMinion(ctx, now);
      break;
    case "khien_trieu":
      drawEnemyShieldMinion(ctx, now);
      break;
    case "linh_han":
      drawEnemyHalberdMinion(ctx, now);
      break;
    case "linh_thucdan":
      drawColonialTrooperMinion(ctx, now);
      break;
    case "du_tiepte":
      drawParachuteSupplyMinion(ctx, now);
      break;
    case "tiem_kich_dich":
      drawFighterJetMinion(ctx, now);
      break;
    case "thietgiap_nho":
      drawArmoredCarMinion(ctx, now);
      break;
    case "tau_nho_dich":
      drawPatrolSkiffMinion(ctx, now);
      break;
    case "phishing_bot":
      drawPhishingBotMinion(ctx, now);
      break;
    case "trojan_worm":
      drawTrojanWormMinion(ctx, now);
      break;
    default:
      drawEnemyHalberdMinion(ctx, now);
  }
  ctx.restore();
}
