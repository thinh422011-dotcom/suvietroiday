import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawBrassJoint,
  drawWoodPuppetHand,
  drawDongSonBrocadeLine,
  drawFolkSpiral,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";
import {
  drawSpokedWarWheel,
  drawArticulatedVillainArm,
  drawEnemyWarStandard,
  drawTuongVillainHead,
  drawSandbagWall,
  drawBarbedWireCoils,
} from "./villainPrimitives.js";

/**
 * PHASE 1B (v3 — OPPONENTS MASTER CRAFT)
 * MUSEUM-GRADE BOSSES FOR ERAS IV–VI (Stages 10, 11, 12, 13, 14, 15, 16, 17, 18)
 */

// =========================================================================
// MÀN 10 BOSS — CHIẾN THUYỀN MŨI RỒNG VÀNG THỦY QUÂN XIÊM (Siamese Royal War Barge)
// =========================================================================
export function drawSiameseBargeBoss(ctx, x, y, scale, now) {
  const rock = Math.sin(now * 0.004) * 0.04;
  const oarDip = Math.sin(now * 0.008) * 7;
  const wind = Math.sin(now * 0.008) * 6;
  ctx.save();
  ctx.translate(x, y + 48);
  ctx.scale(scale, scale);
  ctx.rotate(rock);

  // 1. Tall Stern Pennant ("XIÊM")
  drawEnemyWarStandard(ctx, 52, -32, "XIÊM", now, {
    poleH: 88,
    tilt: 0.16,
    flagTop: "#b91c1c",
    flagBot: "#450a0a",
    border: "#fde047",
    textFill: "#fef08a",
  });

  // 2. Multi-Tiered Golden Spired Siamese Royal Roof Pavilion (`Lầu Mái Nhọn Xiêm`)!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -12, -46, 54, 34, 4),
    { colorTop: "#991b1b", colorMid: "#6e1312", colorBottom: "#380a0d", gradY0: -46, gradY1: -12, texture: "wood", lineWidth: 2.3 }
  );
  // Gilded pillars & Siamese commander standing inside pavilion
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.4;
  for (const px of [-4, 15, 34]) {
    ctx.beginPath();
    ctx.moveTo(px, -44);
    ctx.lineTo(px, -13);
    ctx.stroke();
  }
  drawTuongVillainHead(ctx, 14, -30, {
    skinTop: "#dfa874",
    skinMid: "#c48854",
    skinBot: "#8e5932",
    faceShape: "square",
    irisColor: "#29180e",
    browColor: "#1a110b",
    hairColor: "#1a110b",
    beardStyle: "siamese_trim",
    mouthStyle: "stern",
    noseStyle: "broad",
    jawW: 11,
    jawH: 11,
  });

  // Lower & Upper Sweeping Curved Spired Gold Roof Tiers (Chofa-style Thai/Siamese spire!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-26, -42);
      c.quadraticCurveTo(15, -62, 56, -42);
      c.quadraticCurveTo(15, -48, -26, -42);
      c.closePath();
    },
    { colorTop: "#fef08a", colorMid: "#eab308", colorBottom: "#854d0e", gradY0: -60, gradY1: -42, texture: "lacquer", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-14, -54);
      c.quadraticCurveTo(8, -74, 15, -96);
      c.quadraticCurveTo(22, -74, 44, -54);
      c.closePath();
    },
    { colorTop: "#fffbeb", colorMid: "#f59e0b", colorBottom: "#92400e", gradY0: -96, gradY1: -54, texture: "lacquer", lineWidth: 2.2 }
  );

  // 3. Brass Swivel Bow Cannon + Smoke Plume on Foredeck!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -66, -24, 42, 11, 4),
    { colorTop: "#eab308", colorMid: "#854d0e", colorBottom: "#422006", gradY0: -24, gradY1: -13, texture: "lacquer", lineWidth: 2.1 }
  );
  ctx.fillStyle = "rgba(241, 245, 249, 0.55)";
  ctx.beginPath();
  ctx.arc(-74, -22, 8 + Math.sin(now * 0.01) * 2, 0, Math.PI * 2);
  ctx.fill();

  // 4. Sweeping Gilded Long War-Barge Hull + Towering Carved Golden NAGA DRAGON PROW!
  // Dipping golden oars along hull
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 3.4;
  for (let ox = -36; ox <= 48; ox += 17) {
    ctx.beginPath();
    ctx.moveTo(ox, 10);
    ctx.lineTo(ox - 10, 34 + oarDip * (ox % 34 === 0 ? 1 : -1));
    ctx.stroke();
  }

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-88, -68);
      c.quadraticCurveTo(-76, -24, -46, -12);
      c.lineTo(66, -12);
      c.quadraticCurveTo(78, -32, 84, -52);
      c.lineTo(70, 20);
      c.lineTo(-50, 20);
      c.quadraticCurveTo(-78, 6, -88, -68);
      c.closePath();
    },
    { colorTop: "#facc15", colorMid: "#b45309", colorBottom: "#451a03", gradY0: -68, gradY1: 20, texture: "lacquer", lineWidth: 2.6 }
  );
  // Crimson-gold decorative hull inlay band
  ctx.fillStyle = "#991b1b";
  ctx.fillRect(-52, -4, 116, 9);
  drawDongSonBrocadeLine(ctx, -48, 60, 0.5, 8, "#fde047");

  // Ornate Carved Golden Naga-Dragon Head Crown & Crimson Hanging Tassel at Prow Tip!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-88, -68);
      c.lineTo(-104, -56);
      c.lineTo(-92, -48);
      c.lineTo(-102, -40);
      c.lineTo(-76, -42);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#a16207", gradY0: -68, gradY1: -40, texture: "lacquer", lineWidth: 2 }
  );
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(-90, -56, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-84, -42);
  ctx.quadraticCurveTo(-90 + wind * 0.4, -26, -82 + wind * 0.6, -12);
  ctx.stroke();

  ctx.restore();
}

// =========================================================================
// MÀN 11 BOSS — TƯỚNG THANH TÔN SĨ NGHỊ & ĐỒN LŨY NGỌC HỒI (Qing Palisade + Cannon)
// =========================================================================
export function drawTonSiNghiFortBoss(ctx, x, y, scale, now, thrust = 0) {
  const wind = Math.sin(now * 0.0085) * 6;
  ctx.save();
  ctx.translate(x, y + 30);
  ctx.scale(scale, scale);

  // 1. Tall Yellow-Bordered Qing Eight-Banners Standard ("THANH")!
  drawEnemyWarStandard(ctx, 42, -26, "THANH", now, {
    poleH: 118,
    flagTop: "#1e3a8a",
    flagBot: "#0f172a",
    border: "#fde047",
    textFill: "#fef08a",
  });

  // 2. Tướng Thanh Tôn Sĩ Nghị Standing Above Ngọc Hồi Palisade — Authentic Qing Armor & Peacock Feather Cap!
  // Embroidered Indigo-Gold Qing Eight-Banners Armor Torso
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -26, -44, 52, 50, 8),
    { colorTop: "#1d4ed8", colorMid: "#1e3a8a", colorBottom: "#0f172a", gradY0: -44, gradY1: 6, texture: "fabric", lineWidth: 2.4 }
  );
  // Gold embroidered Qing dragon chest medallion & studded brass rivets
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(-2, -20, 11, 0, Math.PI * 2);
    },
    { colorTop: "#fef08a", colorBottom: "#92400e", gradY0: -31, gradY1: -9, texture: "lacquer", lineWidth: 2 }
  );
  drawFolkSpiral(ctx, -2, -20, 6.5, 0.3, 1.4, "#991b1b", 1.8);
  for (const s of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(s * 27, -34, 11, 8, s * 0.25, 0, Math.PI * 2);
      },
      { colorTop: "#fde047", colorBottom: "#854d0e", gradY0: -42, gradY1: -26, texture: "lacquer", lineWidth: 2 }
    );
  }

  // Proud Full-Cheeked Qing Viceroy Human Face (natural dark eyes, aristocratic smirk, sweeping Manchu mustache!)
  drawTuongVillainHead(ctx, -2, -66, {
    skinTop: "#f4d4b0",
    skinMid: "#e0b68b",
    skinBot: "#b58258",
    faceShape: "round_proud",
    irisColor: "#261b14",
    browColor: "#1c1512",
    hairColor: "#1c1512",
    beardStyle: "qing_mandarin",
    mouthStyle: "smirk",
    noseStyle: "straight",
    ageLines: true,
    jawW: 22,
    jawH: 22,
  });

  // Authentic Manchu Fur-Rimmed Conical Mandarin Helmet + Red Coral Finial + Iridescent Peacock Feather!
  ctx.save();
  ctx.translate(-2, -66);
  // Fur-trimmed upturned brim
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -29, -18, 58, 9, 4),
    { colorTop: "#44403c", colorBottom: "#1c1917", gradY0: -18, gradY1: -9, texture: "paper", lineWidth: 2 }
  );
  // Conical red-tasseled dome
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-25, -18);
      c.lineTo(0, -44);
      c.lineTo(25, -18);
      c.closePath();
    },
    { colorTop: "#dc2626", colorMid: "#991b1b", colorBottom: "#450a0a", gradY0: -44, gradY1: -18, texture: "fabric", lineWidth: 2.2 }
  );
  // Gold finial spire + red coral button
  ctx.fillStyle = "#fde047";
  ctx.fillRect(-3, -52, 6, 10);
  ctx.fillStyle = "#ef4444";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -54, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Trailing Iridescent Green Peacock Feather with Eye-Spot (`Lông Công`)!
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(4, -44);
  ctx.quadraticCurveTo(28, -54, 46, -34 + wind * 0.5);
  ctx.stroke();
  ctx.fillStyle = "#0ea5e9";
  ctx.beginPath();
  ctx.ellipse(46, -34 + wind * 0.5, 5.5, 3.5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(46, -34 + wind * 0.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Articulated Arm Brandishing Curved Manchu Broad Saber (`Liễu Diệp Đao`)!
  const slash = Math.sin(now * 0.0055) * 0.1 - thrust * 0.28;
  ctx.save();
  ctx.translate(-14, -24);
  ctx.rotate(slash);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-16, -4);
      c.quadraticCurveTo(-56, -12, -88, -28);
      c.quadraticCurveTo(-76, -4, -18, 4);
      c.closePath();
    },
    { colorTop: "#ffffff", colorMid: "#cbd5e1", colorBottom: "#475569", gradY0: -28, gradY1: 4, texture: "lacquer", lineWidth: 2.2 }
  );
  ctx.restore();
  drawArticulatedVillainArm(ctx, -20, -28, {
    upperLen: 15,
    foreLen: 16,
    upperAngle: 2.4,
    foreAngle: 3.05,
    thickness: 10,
    colorTop: "#1e3a8a",
    colorBottom: "#0f172a",
    handScale: 0.88,
  });

  // 3. Fortified Ngọc Hồi Sharpened Oak Palisade Wall + Earth Rampart + Qing Siege Cannon + Cannonballs!
  for (let px = -58; px <= 58; px += 14) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(px - 6.5, 44);
        c.lineTo(px - 5.5, -2);
        c.lineTo(px, -16);
        c.lineTo(px + 5.5, -2);
        c.lineTo(px + 6.5, 44);
        c.closePath();
      },
      { colorTop: "#945a30", colorMid: "#693b1b", colorBottom: "#361c0b", gradY0: -16, gradY1: 44, texture: "wood", lineWidth: 2 }
    );
  }
  // Horizontal iron-bound timber crossbeams
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -64, 4, 128, 9, 3),
    { colorTop: "#5c3418", colorBottom: "#291408", gradY0: 4, gradY1: 13, texture: "wood", lineWidth: 2 }
  );

  // Heavy Qing Iron Siege Cannon on Wooden Carriage + Stacked Black Cannonballs!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-92, 10);
      c.lineTo(-26, 4);
      c.lineTo(-26, 22);
      c.lineTo(-92, 18);
      c.closePath();
    },
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#0f172a", gradY0: 4, gradY1: 22, texture: "lacquer", lineWidth: 2.4 }
  );
  // Gilded brass muzzle rings
  ctx.fillStyle = "#eab308";
  ctx.fillRect(-86, 9, 5, 10);
  ctx.fillRect(-52, 6, 5, 14);
  drawSpokedWarWheel(ctx, -40, 32, 15, now * 0.15, { spokes: 8 });
  // Pyramid of stacked iron cannonballs!
  for (const [bx, by] of [
    [12, 38],
    [24, 38],
    [36, 38],
    [18, 29],
    [30, 29],
    [24, 20],
  ]) {
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// =========================================================================
// MÀN 12 BOSS — ĐỒN GẠCH PHÁO BINH THỰC DÂN & SĨ QUAN (Yên Thế 1884–1913)
// =========================================================================
export function drawColonialBlockhouseBoss(ctx, x, y, scale, now) {
  ctx.save();
  ctx.translate(x, y + 32);
  ctx.scale(scale, scale);

  // 1. Two-Story Colonial Red-Brick & Ochre-Plaster Blockhouse with Terracotta Hip Roof!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -44, -76, 102, 100, 4),
    { colorTop: "#e2c8a2", colorMid: "#b89066", colorBottom: "#6b4d32", gradY0: -76, gradY1: 24, texture: "paper", lineWidth: 2.5 }
  );

  // Hand-painted weathered red brick masonry patches & cornice molding
  ctx.fillStyle = "rgba(154, 52, 18, 0.45)";
  for (const [bx, by] of [
    [-36, -64],
    [-18, -64],
    [28, -54],
    [38, -42],
    [-32, -16],
    [24, -10],
    [-12, 4],
  ]) {
    ctx.fillRect(bx, by, 13, 6);
  }
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -48, -32, 110, 7, 2),
    { colorTop: "#9a3412", colorBottom: "#451a03", gradY0: -32, gradY1: -25, texture: "paper", lineWidth: 1.9 }
  );

  // Terracotta Tiled Hip Roof with Ribbed Tiles & Timber Eaves!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-54, -74);
      c.lineTo(-28, -104);
      c.lineTo(42, -104);
      c.lineTo(68, -74);
      c.closePath();
    },
    { colorTop: "#ea580c", colorMid: "#b91c1c", colorBottom: "#5c1a10", gradY0: -104, gradY1: -74, texture: "paper", lineWidth: 2.5 }
  );
  ctx.strokeStyle = "rgba(58, 16, 8, 0.55)";
  ctx.lineWidth = 1.6;
  for (let tx = -40; tx <= 52; tx += 13) {
    ctx.beginPath();
    ctx.moveTo(tx, -75);
    ctx.lineTo(tx * 0.65 + 4, -103);
    ctx.stroke();
  }

  // Arched Colonial Firing Embrasures with Green Louvered Wood Shutters
  for (const lx of [-24, 6, 36]) {
    ctx.fillStyle = "#18181b";
    ctx.beginPath();
    ctx.arc(lx, -56, 7.5, Math.PI, Math.PI * 2);
    ctx.lineTo(lx + 7.5, -40);
    ctx.lineTo(lx - 7.5, -40);
    ctx.closePath();
    ctx.fill();
    // Wooden shutter slats flanking window
    ctx.fillStyle = "#166534";
    ctx.fillRect(lx - 12, -57, 4.5, 17);
    ctx.fillRect(lx + 7.5, -57, 4.5, 17);
  }

  // 2. Colonial Artillery Officer Puppet Standing on Sandbagged Balcony Aiming Saber!
  ctx.save();
  ctx.translate(-32, -8);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -12, -24, 24, 28, 5),
    { colorTop: "#334155", colorBottom: "#0f172a", gradY0: -24, gradY1: 4, texture: "fabric", lineWidth: 2 }
  );
  // Gold officer epaulets & cross-belt
  ctx.fillStyle = "#facc15";
  ctx.fillRect(-14, -24, 7, 4);
  ctx.fillRect(7, -24, 7, 4);
  drawTuongVillainHead(ctx, 0, -34, {
    skinTop: "#fae0ca",
    skinMid: "#e8be9e",
    skinBot: "#bf8f6c",
    faceShape: "western_long",
    irisColor: "#3b6998",
    browColor: "#5c3318",
    hairColor: "#6e4023",
    beardStyle: "french_handlebar",
    mouthStyle: "stern",
    noseStyle: "western",
    accessory: "monocle",
    jawW: 12,
    jawH: 12,
  });
  // White French Colonial Képi Hat!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -12, -52, 24, 11, 3),
    { colorTop: "#f8fafc", colorBottom: "#cbd5e1", gradY0: -52, gradY1: -41, texture: "fabric", lineWidth: 1.9 }
  );
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-17, -42, 24, 4);
  ctx.restore();

  // 3. Detailed French 75mm Brass Field Artillery Piece with Steel Gun-Shield & Spoked Wheels!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -104, -2, 68, 10, 3),
    { colorTop: "#f59e0b", colorMid: "#b45309", colorBottom: "#451a03", gradY0: -2, gradY1: 8, texture: "lacquer", lineWidth: 2.2 }
  );
  // Armored angled gun shield protecting breech
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-64, -18);
      c.lineTo(-50, -18);
      c.lineTo(-44, 16);
      c.lineTo(-60, 16);
      c.closePath();
    },
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -18, gradY1: 16, texture: "lacquer", lineWidth: 2.2 }
  );
  drawSpokedWarWheel(ctx, -48, 16, 19, now * 0.12, { rimColor: "#a16207", spokes: 10 });

  // Sandbag defense base & barbed wire out front!
  drawSandbagWall(ctx, -18, 22, 4, 2);
  drawBarbedWireCoils(ctx, -96, 22, 3, 9);

  ctx.restore();
}

// =========================================================================
// MÀN 13 BOSS — CỔNG ĐỒN KHO THÓC 1945 (Granary Iron Gate + Rice Sacks + Spotlight)
// =========================================================================
export function drawGarrison1945Boss(ctx, x, y, scale, now) {
  const sweep = Math.sin(now * 0.004) * 0.18;
  ctx.save();
  ctx.translate(x, y + 32);
  ctx.scale(scale, scale);

  // 1. Corrugated-Iron Granary Warehouse Behind Iron Gate + Stacked Golden Rice Sacks!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -52, -78, 112, 102, 4),
    { colorTop: "#78716c", colorMid: "#57534e", colorBottom: "#292524", gradY0: -78, gradY1: 24, texture: "paper", lineWidth: 2.5 }
  );
  // Concrete watchtower crenellation cornice
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -58, -86, 124, 12, 3),
    { colorTop: "#a8a29e", colorBottom: "#44403c", gradY0: -86, gradY1: -74, texture: "paper", lineWidth: 2.2 }
  );

  // Dark Granary Doorway Archway with Stacked Golden Rice Sacks (`Kho Thóc Cứu Đói`) Clearly Visible!
  ctx.fillStyle = "#1c1917";
  roundRectPath(ctx, -40, -34, 64, 58, 4);
  ctx.fill();
  drawSandbagWall(ctx, -28, 18, 3, 3); // golden stacked rice sacks inside gate!

  // Heavy Wrought-Iron Spiked Gate Bars & Padlock!
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2.8;
  for (let gx = -34; gx <= 18; gx += 10) {
    ctx.beginPath();
    ctx.moveTo(gx, -34);
    ctx.lineTo(gx, 24);
    ctx.stroke();
  }
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-40, -6);
  ctx.lineTo(24, -6);
  ctx.stroke();
  // Giant brass padlock chaining the granary gate!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -16, -10, 16, 15, 3),
    { colorTop: "#fde047", colorBottom: "#a16207", gradY0: -10, gradY1: 5, texture: "lacquer", lineWidth: 1.8 }
  );

  // 2. Sentry Guard Puppet on Tower Roof Behind Sandbags!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 16, -108, 24, 22, 5),
    { colorTop: "#6b6352", colorBottom: "#2e2a22", gradY0: -108, gradY1: -86, texture: "fabric", lineWidth: 2 }
  );
  drawTuongVillainHead(ctx, 28, -118, {
    skinTop: "#f0d2b0",
    skinMid: "#dab288",
    skinBot: "#af8058",
    faceShape: "lean",
    irisColor: "#1f1814",
    browColor: "#1c1714",
    hairColor: "#1c1714",
    beardStyle: "clean_stern",
    mouthStyle: "scowl",
    noseStyle: "straight",
    accessory: "round_glasses",
    jawW: 11,
    jawH: 11,
  });
  // Steel sentry helmet
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(28, -121, 13, Math.PI, Math.PI * 2);
      c.closePath();
    },
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -134, gradY1: -121, texture: "lacquer", lineWidth: 1.9 }
  );
  drawSandbagWall(ctx, -4, -84, 3, 1);

  // 3. Rotating Volumetric Yellow Garrison Searchlight Beam!
  ctx.save();
  ctx.translate(-44, -76);
  ctx.rotate(sweep);
  const beam = ctx.createLinearGradient(0, 0, -160, 44);
  beam.addColorStop(0, "rgba(254, 240, 138, 0.62)");
  beam.addColorStop(1, "rgba(254, 240, 138, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-160, 12);
  ctx.lineTo(-150, 74);
  ctx.closePath();
  ctx.fill();
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, 0, 9.5, 0, Math.PI * 2);
    },
    { colorTop: "#fef08a", colorBottom: "#b45309", gradY0: -9, gradY1: 9, texture: "lacquer", lineWidth: 2 }
  );
  ctx.restore();

  drawBarbedWireCoils(ctx, -84, 22, 3, 9);
  ctx.restore();
}

// =========================================================================
// MÀN 14 BOSS — TẬP ĐOÀN CỨ ĐIỂM HẦM ĐỜ CÁT – ĐỒI A1 (1954 Command Bunker)
// =========================================================================
export function drawHamDoCatBoss(ctx, x, y, scale, now) {
  const periSpin = Math.sin(now * 0.004) * 4;
  ctx.save();
  ctx.translate(x, y + 32);
  ctx.scale(scale, scale);

  // 1. Tall Lattice Steel Radio Antenna Tower + Guy Wires + Blinking Red Beacon!
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(22, -40);
  ctx.lineTo(30, -96);
  ctx.lineTo(38, -40);
  ctx.moveTo(24, -56);
  ctx.lineTo(36, -68);
  ctx.moveTo(36, -56);
  ctx.lineTo(24, -68);
  ctx.stroke();
  ctx.strokeStyle = "rgba(51, 65, 85, 0.55)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(30, -94);
  ctx.lineTo(66, -16);
  ctx.moveTo(30, -94);
  ctx.lineTo(-22, -42);
  ctx.stroke();
  const blink = 0.5 + Math.sin(now * 0.012) * 0.5;
  ctx.fillStyle = `rgba(239, 68, 68, ${0.4 + blink * 0.6})`;
  ctx.beginPath();
  ctx.arc(30, -98, 5, 0, Math.PI * 2);
  ctx.fill();

  // Rotating Steel Observation Periscope!
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, -46);
  ctx.lineTo(-12, -72);
  ctx.lineTo(-22 + periSpin, -72);
  ctx.stroke();
  ctx.fillStyle = "#7dd3fc";
  ctx.fillRect(-25 + periSpin, -75, 5, 6);

  // 2. Iconic Ribbed Corrugated-Steel Quonset Command Dome (`Vòm Tôn Uốn Lượn Hầm Đờ Cát`)!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, 12, 64, Math.PI, Math.PI * 2);
      c.lineTo(64, 22);
      c.lineTo(-64, 22);
      c.closePath();
    },
    { colorTop: "#94a3b8", colorMid: "#525e6e", colorBottom: "#232b36", gradY0: -52, gradY1: 22, texture: "lacquer", lineWidth: 2.7 }
  );
  // Corrugated steel arch ribs & rivets!
  ctx.strokeStyle = "rgba(15, 23, 42, 0.6)";
  ctx.lineWidth = 2.4;
  for (let rx = -48; rx <= 48; rx += 12) {
    const topY = 12 - Math.sqrt(Math.max(0, 62 * 62 - rx * rx));
    ctx.beginPath();
    ctx.moveTo(rx, 18);
    ctx.lineTo(rx, topY + 2);
    ctx.stroke();
  }

  // Heavy Overhead Blast-Timber Logs Crowned With Burlap Sandbags!
  drawSandbagWall(ctx, -40, -46, 5, 2);

  // Dark Shadowed Firing Embrasure + Heavy 105mm Howitzer Barrel & Recoil Sleeve!
  ctx.fillStyle = "#090d16";
  roundRectPath(ctx, -50, -14, 42, 18, 4);
  ctx.fill();
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -96, -12, 58, 11, 3),
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#0f172a", gradY0: -12, gradY1: -1, texture: "lacquer", lineWidth: 2.2 }
  );
  ctx.fillStyle = "#475569";
  ctx.fillRect(-58, -15, 20, 16);

  // Multi-row Layered Front Sandbag Breastwork & Tangled Barbed-Wire Entanglements!
  drawSandbagWall(ctx, -56, 22, 6, 2);
  drawBarbedWireCoils(ctx, -96, 20, 4, 10);

  ctx.restore();
}

// =========================================================================
// MÀN 15 BOSS — PHÁO ĐÀI BAY CHIẾN LƯỢC B-52 (8-Engine Strategic Bomber!)
// =========================================================================
export function drawB52Boss(ctx, x, y, scale, now) {
  const hover = Math.sin(now * 0.004) * 7;
  const jetFlicker = 10 + Math.sin(now * 0.065) * 5;
  ctx.save();
  ctx.translate(x, y - 26 + hover);
  ctx.scale(scale, scale);

  // 1. Far Swept High-Aspect Wing + 2 Far Twin-Engine Pods (4 engines on far wing!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-24, -8);
      c.lineTo(54, -56);
      c.lineTo(78, -50);
      c.lineTo(22, 0);
      c.closePath();
    },
    { colorTop: "#475569", colorBottom: "#1e293b", gradY0: -56, gradY1: 0, texture: "lacquer", lineWidth: 2.2 }
  );
  for (const [ex, ey] of [
    [16, -34],
    [42, -46],
  ]) {
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, ex - 10, ey - 4, 22, 8, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.moveTo(ex + 12, ey - 3);
    ctx.lineTo(ex + 12 + jetFlicker, ey);
    ctx.lineTo(ex + 12, ey + 3);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Iconic Towering Swept B-52 Vertical Tail Fin + Tail-Gunner Radar Dome!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(48, -8);
      c.lineTo(78, -54);
      c.lineTo(96, -50);
      c.lineTo(84, -2);
      c.closePath();
    },
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#0f172a", gradY0: -54, gradY1: -2, texture: "lacquer", lineWidth: 2.3 }
  );
  // Tail insignia band
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(72, -38, 16, 5);

  // 3. Long Strategic Heavy Bomber Fuselage (Dark Charcoal Top + Matte Night-Black Belly!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-102, 2);
      c.quadraticCurveTo(-84, -18, -28, -16);
      c.lineTo(86, -10);
      c.lineTo(94, 4);
      c.lineTo(-28, 16);
      c.quadraticCurveTo(-84, 16, -102, 2);
      c.closePath();
    },
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#090d16", gradY0: -18, gradY1: 16, texture: "lacquer", lineWidth: 2.6 }
  );
  // Riveted fuselage seam + bomb-bay door outline
  ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-66, 2);
  ctx.lineTo(82, 2);
  ctx.stroke();
  ctx.strokeRect(-26, 6, 48, 7);

  // Multi-Pane Illuminated Cockpit Windshield Reflecting Hanoi Searchlights!
  ctx.fillStyle = "#fef08a";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-84, -6);
  ctx.lineTo(-68, -12);
  ctx.lineTo(-58, -12);
  ctx.lineTo(-60, -4);
  ctx.lineTo(-84, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. Near Swept Wing + 2 Prominent Twin-Pod Jet Engine Nacelles (Roaring Orange-Gold Exhaust!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-22, 4);
      c.lineTo(48, 42);
      c.lineTo(72, 38);
      c.lineTo(18, 4);
      c.closePath();
    },
    { colorTop: "#475569", colorMid: "#1e293b", colorBottom: "#090d16", gradY0: 4, gradY1: 42, texture: "lacquer", lineWidth: 2.4 }
  );
  for (const [px, py] of [
    [2, 20],
    [32, 34],
  ]) {
    // Wing pylon strut
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(px - 2, py - 9, 8, 8);
    // Twin-barrel engine pod
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, px - 14, py - 5, 28, 11, 4),
      { colorTop: "#94a3b8", colorBottom: "#0f172a", gradY0: py - 5, gradY1: py + 6, texture: "lacquer", lineWidth: 1.9 }
    );
    // Roaring dual jet exhaust flame!
    const fg = ctx.createLinearGradient(px + 14, py, px + 26 + jetFlicker * 1.4, py);
    fg.addColorStop(0, "#fef08a");
    fg.addColorStop(0.55, "#f97316");
    fg.addColorStop(1, "rgba(220, 38, 38, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(px + 14, py - 4);
    ctx.lineTo(px + 26 + jetFlicker * 1.4, py);
    ctx.lineTo(px + 14, py + 4);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

// =========================================================================
// MÀN 16 BOSS — PHÒNG TUYẾN THIẾT GIÁP & LÔ CỐT CUỐI CÙNG (30/4/1975)
// =========================================================================
export function drawPhongTuyen1975Boss(ctx, x, y, scale, now) {
  ctx.save();
  ctx.translate(x, y + 32);
  ctx.scale(scale, scale);

  // 1. Beveled Octagonal Reinforced-Concrete Pillbox (`Lô Cốt Bê Tông 1975`)!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(4, 22);
      c.lineTo(4, -52);
      c.lineTo(18, -64);
      c.lineTo(64, -64);
      c.lineTo(78, -52);
      c.lineTo(78, 22);
      c.closePath();
    },
    { colorTop: "#cbd5e1", colorMid: "#64748b", colorBottom: "#334155", gradY0: -64, gradY1: 22, texture: "paper", lineWidth: 2.6 }
  );
  // Concrete bevel line, weathered shell cracks & sandbag roof cover!
  ctx.strokeStyle = "rgba(15, 23, 42, 0.5)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(18, -64);
  ctx.lineTo(18, 22);
  ctx.moveTo(64, -64);
  ctx.lineTo(64, 22);
  ctx.stroke();
  drawSandbagWall(ctx, 18, -66, 3, 1);

  // Shadowed machine-gun firing embrasure + protruding gun barrel
  ctx.fillStyle = "#090d16";
  roundRectPath(ctx, 12, -40, 48, 13, 3);
  ctx.fill();
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, -34);
  ctx.lineTo(-4, -34);
  ctx.stroke();

  // 2. Detailed Opposing Heavy Tank (M41/M48 Silhouette) Guarding the Gateway!
  // Whip radio antenna
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(12, -26);
  ctx.lineTo(24, -62);
  ctx.stroke();

  // Long Cannon Barrel with Bore Evacuator & Muzzle Brake!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -106, -21, 68, 8.5, 2),
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -21, gradY1: -12, texture: "lacquer", lineWidth: 2.1 }
  );
  // Bore evacuator & T-shaped muzzle brake
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-82, -23, 14, 12.5);
  ctx.strokeRect(-82, -23, 14, 12.5);
  ctx.fillRect(-110, -23, 8, 12.5);
  ctx.strokeRect(-110, -23, 8, 12.5);

  // Sloped Armored Cast Turret + Commander Cupola Hatch
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-48, -2);
      c.lineTo(-40, -28);
      c.lineTo(14, -28);
      c.lineTo(22, -2);
      c.closePath();
    },
    { colorTop: "#7c8369", colorMid: "#4d5442", colorBottom: "#23291d", gradY0: -28, gradY1: -2, texture: "lacquer", lineWidth: 2.5 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -12, -35, 22, 8, 3),
    { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -35, gradY1: -27, texture: "lacquer", lineWidth: 1.9 }
  );

  // Heavy Sloped Tank Glacis Hull + Armored Track Skirt + 5 Articulated Roadwheels!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-66, 4);
      c.lineTo(-54, -4);
      c.lineTo(32, -4);
      c.lineTo(38, 12);
      c.lineTo(-66, 12);
      c.closePath();
    },
    { colorTop: "#6b705c", colorMid: "#3f4435", colorBottom: "#1b1f16", gradY0: -4, gradY1: 12, texture: "lacquer", lineWidth: 2.4 }
  );
  // Steel track housing
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -64, 4, 98, 22, 10),
    { colorTop: "#334155", colorBottom: "#090d16", gradY0: 4, gradY1: 26, texture: "lacquer", lineWidth: 2.4 }
  );
  for (let i = 0; i < 5; i++) {
    drawSpokedWarWheel(ctx, -50 + i * 18, 15, 7.2, now * 0.4, { rimColor: "#6b705c", spokes: 5 });
  }

  // 3. Riveted Steel Czech-Hedgehog Anti-Tank Barriers (`Chông Sắt Chống Tăng`)!
  for (const hx of [-96, -74]) {
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(hx - 12, 24);
    ctx.lineTo(hx + 12, -2);
    ctx.moveTo(hx + 12, 24);
    ctx.lineTo(hx - 12, -2);
    ctx.stroke();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  ctx.restore();
}

// =========================================================================
// MÀN 17 BOSS — TÀU VỎ SẮT XÂM PHẠM & VÒI RỒNG (Biển Đông – Trường Sa)
// =========================================================================
export function drawSteelAggressorShipBoss(ctx, x, y, scale, now) {
  const rock = Math.sin(now * 0.0038) * 0.038;
  const radarW = Math.max(4, Math.abs(Math.cos(now * 0.004)) * 26);
  ctx.save();
  ctx.translate(x, y + 18);
  ctx.scale(scale, scale);
  ctx.rotate(rock);

  // 1. Tall Rotating Lattice Steel Radar Mast & Communication Domes!
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -64);
  ctx.lineTo(24, -108);
  ctx.lineTo(34, -64);
  ctx.moveTo(16, -78);
  ctx.lineTo(32, -90);
  ctx.moveTo(32, -78);
  ctx.lineTo(16, -90);
  ctx.stroke();
  // Spinning radar scanner bar
  ctx.fillStyle = "#e2e8f0";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, 24 - radarW / 2, -112, radarW, 5.5, 2);
  ctx.fill();
  ctx.stroke();
  // White satellite radar dome
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(24, -74, 8, 0, Math.PI * 2);
    },
    { colorTop: "#ffffff", colorBottom: "#94a3b8", gradY0: -82, gradY1: -66, texture: "lacquer", lineWidth: 1.8 }
  );

  // 2. Multi-Deck Armored Bridge Superstructure + Bridge Windows + Orange Lifebuoy!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -14, -66, 68, 52, 4),
    { colorTop: "#cbd5e1", colorMid: "#64748b", colorBottom: "#334155", gradY0: -66, gradY1: -14, texture: "lacquer", lineWidth: 2.5 }
  );
  // Tinted panoramic bridge windows
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-10, -56, 36, 10);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-10, -56, 36, 10);
  // Lower deck portholes & bright orange lifebuoy ring
  ctx.fillStyle = "#1e293b";
  for (const px of [-2, 14, 30]) {
    ctx.beginPath();
    ctx.arc(px, -30, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(44, -30, 5.5, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Active Bow-Mounted High-Pressure Water-Cannon Turret Spraying Mist!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -56, -30, 22, 15, 4),
    { colorTop: "#94a3b8", colorBottom: "#334155", gradY0: -30, gradY1: -15, texture: "lacquer", lineWidth: 2 }
  );
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-52, -24);
  ctx.lineTo(-74, -34);
  ctx.stroke();
  // Pressurized mist spray jet puff
  ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-76, -35);
  ctx.quadraticCurveTo(-96, -42, -110, -28 + Math.sin(now * 0.02) * 5);
  ctx.stroke();

  // 4. Raked Heavy Steel Aggressor Hull + Diagonal Warning Stripes + Crashing Bow Foam!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-90, -18);
      c.lineTo(78, -18);
      c.lineTo(68, 22);
      c.lineTo(-66, 22);
      c.closePath();
    },
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#0f172a", gradY0: -18, gradY1: 22, texture: "lacquer", lineWidth: 2.7 }
  );
  // Crimson waterline band + diagonal bow stripes + anchor hawsepipe
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(-74, 8, 146, 8);
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.moveTo(-68, -16);
  ctx.lineTo(-56, -16);
  ctx.lineTo(-44, 6);
  ctx.lineTo(-56, 6);
  ctx.closePath();
  ctx.fill();
  // White crashing bow wake
  ctx.fillStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.moveTo(-96, 22);
  ctx.quadraticCurveTo(-82, 8, -68, 16);
  ctx.quadraticCurveTo(-56, 6, -44, 22);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// =========================================================================
// MÀN 18 SHOWSTOPPER BOSS — SIÊU VIRUS DEEPFAKE & BÓNG MA RANSOMWARE (Cyber-Tuồng Puppet!)
// =========================================================================
export function drawRansomwareDeepfakeBoss(ctx, x, y, scale, now) {
  const hover = Math.sin(now * 0.0046) * 8;
  const glitch = Math.sin(now * 0.028) > 0.78 ? Math.sin(now * 0.14) * 3 : 0;

  ctx.save();
  ctx.translate(x + glitch, y + hover);
  ctx.scale(scale, scale);

  // 1. 4 Segmented Animated Fiber-Optic Malware Tentacles with Snapping Mechanical Pincers!
  for (let i = 0; i < 4; i++) {
    const a = -0.85 + i * 0.52 + Math.sin(now * 0.006 + i * 1.4) * 0.16;
    ctx.save();
    ctx.rotate(a);
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 11.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.bezierCurveTo(44, -22, 62, 22, 86, -4);
    ctx.stroke();
    ctx.strokeStyle = i % 2 === 0 ? "#dc2626" : "#9333ea";
    ctx.lineWidth = 6.2;
    ctx.stroke();
    // Glowing cyan fiber-optic pulse nodes along tentacle
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    // Snapping mechanical claw pincer at tentacle tip!
    ctx.fillStyle = "#f43f5e";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(82, -4);
    ctx.lineTo(96, -12);
    ctx.lineTo(90, -4);
    ctx.lineTo(96, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Dark Obsidian-Lacquer Glitching Puppet Cloak with Glowing Neon Circuit Veins!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-38, -32);
      c.lineTo(38, -32);
      c.quadraticCurveTo(48, 16, 28, 58);
      c.lineTo(10, 42);
      c.lineTo(-2, 64);
      c.lineTo(-18, 44);
      c.lineTo(-36, 58);
      c.quadraticCurveTo(-48, 16, -38, -32);
      c.closePath();
    },
    { colorTop: "#4c1d95", colorMid: "#1e1236", colorBottom: "#070512", gradY0: -32, gradY1: 64, texture: "lacquer", lineWidth: 2.7 }
  );
  // Glowing neon-cyan & crimson PCB circuit traces across cloak
  ctx.strokeStyle = "rgba(45, 212, 191, 0.58)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-28, -22);
  ctx.lineTo(-28, 18);
  ctx.lineTo(-18, 28);
  ctx.moveTo(28, -22);
  ctx.lineTo(28, 16);
  ctx.lineTo(18, 28);
  ctx.stroke();

  // Jagged Cyber Shoulder Pauldrons
  for (const s of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(s * 24, -34);
        c.lineTo(s * 48, -42);
        c.lineTo(s * 44, -18);
        c.lineTo(s * 26, -18);
        c.closePath();
      },
      { colorTop: "#f43f5e", colorBottom: "#4c0519", gradY0: -42, gradY1: -18, texture: "lacquer", lineWidth: 2.2 }
    );
  }

  // 3. Articulated Cyber-Wooden Puppet Arms Wielding Digital Ransomware Chains!
  const armWave = Math.sin(now * 0.006) * 0.14;
  const leftArm = drawArticulatedVillainArm(ctx, -32, -22, {
    upperLen: 20,
    foreLen: 22,
    upperAngle: 2.5 + armWave,
    foreAngle: 3.1 - armWave,
    thickness: 10.5,
    colorTop: "#6b21a8",
    colorBottom: "#1e0b36",
    cuffColor: "#2dd4bf",
    handScale: 0.96,
  });
  const rightArm = drawArticulatedVillainArm(ctx, 32, -22, {
    upperLen: 20,
    foreLen: 22,
    upperAngle: 0.65 - armWave,
    foreAngle: 0.1 + armWave,
    thickness: 10.5,
    colorTop: "#6b21a8",
    colorBottom: "#1e0b36",
    cuffColor: "#2dd4bf",
    handScale: 0.96,
  });

  // Glowing Golden-Crimson Digital Lock-Chain Spanning Between Both Hands Across Chest Padlock!
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3.2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(leftArm.hand.x, leftArm.hand.y);
  ctx.quadraticCurveTo(0, 26, rightArm.hand.x, rightArm.hand.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. Ornate Glowing Crimson-Gold RANSOMWARE VAULT PADLOCK Chest Core!
  ctx.save();
  ctx.translate(0, 6);
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(0, -12, 11.5, Math.PI, Math.PI * 2);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -18, -12, 36, 28, 6),
    { colorTop: "#ef4444", colorMid: "#b91c1c", colorBottom: "#450a0a", gradY0: -12, gradY1: 16, texture: "lacquer", lineWidth: 2.4 }
  );
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-2, 1, 4, 9);
  ctx.restore();

  // 5. Iconic SPLIT TWO-FACED HÁT TUỒNG / WIREFRAME-GLITCH MASK HEAD!
  ctx.save();
  ctx.translate(0, -56);
  // Crown of jagged glitch-horn antennas
  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 16, -24);
    ctx.lineTo(s * 30, -40);
    ctx.lineTo(s * 24, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Left half: Smooth Theatrical Hát Tuồng Porcelain Mask (Deceptive Friendly Smile!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, 0, 30, Math.PI * 0.5, Math.PI * 1.5);
      c.closePath();
    },
    { colorTop: "#fffbeb", colorMid: "#fde68a", colorBottom: "#c9a675", gradY0: -30, gradY1: 30, texture: "paper", lineWidth: 2.5 }
  );
  // Traditional Tuồng painted red cheek rouge & graceful smiling eye
  ctx.fillStyle = "rgba(220, 38, 38, 0.35)";
  ctx.beginPath();
  ctx.arc(-15, 7, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-12, -4, 6, Math.PI * 1.1, Math.PI * 1.9);
  ctx.moveTo(-17, 13);
  ctx.quadraticCurveTo(-8, 19, -2, 14);
  ctx.stroke();

  // Right half: Jagged Neon-Violet Cyber-Skull Wireframe Glitch Face!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, 0, 30, -Math.PI * 0.5, Math.PI * 0.5);
      c.closePath();
    },
    { colorTop: "#a855f7", colorMid: "#581c87", colorBottom: "#140726", gradY0: -30, gradY1: 30, texture: "lacquer", lineWidth: 2.5 }
  );
  // Glowing red cyber-scanner eye + glitch teeth bars
  ctx.fillStyle = "#ff2a55";
  ctx.beginPath();
  ctx.ellipse(13, -4, 7.5, 4.8, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(13, -4, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2dd4bf";
  ctx.fillRect(5, 10, 16, 2.5);
  ctx.fillRect(8, 15, 11, 2.5);

  // Glowing jagged crimson crack splitting the two masks!
  ctx.strokeStyle = "#f43f5e";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(-4, -10);
  ctx.lineTo(5, 6);
  ctx.lineTo(0, 30);
  ctx.stroke();

  // Crisp Vector Warning Pill Badge ("DEEPFAKE" — ZERO broken emojis!)
  ctx.fillStyle = "#991b1b";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2;
  roundRectPath(ctx, -38, -54, 76, 18, 7);
  ctx.fill();
  ctx.stroke();
  drawFittedVietnameseText(ctx, "DEEPFAKE", 0, -45, 66, {
    maxFont: 10,
    minFont: 7.5,
    weight: 800,
    fill: "#fef08a",
  });
  ctx.restore();

  // 6. Orbiting Holographic Scam Envelopes
  for (let o = 0; o < 2; o++) {
    const ang = now * 0.0032 + o * Math.PI;
    const ox = Math.cos(ang) * 72;
    const oy = -18 + Math.sin(ang) * 26;
    ctx.save();
    ctx.translate(ox, oy);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -14, -9, 28, 18, 3),
      { colorTop: "#fef2f2", colorBottom: "#f87171", gradY0: -9, gradY1: 9, texture: "paper", lineWidth: 1.9 }
    );
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-13, -8);
    ctx.lineTo(0, 2);
    ctx.lineTo(13, -8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}
