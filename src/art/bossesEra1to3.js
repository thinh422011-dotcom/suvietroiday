import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawBrassJoint,
  drawWoodPuppetHand,
  drawSunStar,
  drawDongSonBrocadeLine,
  drawFolkSpiral,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";
import {
  drawSpokedWarWheel,
  drawArticulatedVillainArm,
  drawArticulatedVillainLeg,
  drawLamellarSkirt,
  drawEnemyWarStandard,
  drawTuongVillainHead,
} from "./villainPrimitives.js";

/**
 * PHASE 1B (v3 — OPPONENTS MASTER CRAFT)
 * MUSEUM-GRADE BOSSES FOR ERAS I–III (Stages 2, 3, 4, 6, 7, 8, 9)
 * Every Boss has bespoke historical architecture/mount, unique Hát Tuồng facial art,
 * articulated wooden marionette limbs with brass pins, and zero-clip Vietnamese war flags!
 */

// =========================================================================
// MÀN 2 BOSS — ĐẠI TƯỚNG ÂN THẠCH LINH (Colossal Bronze-Age Giant + Lang Nha Bổng)
// =========================================================================
export function drawThachLinhBoss(ctx, x, y, scale, now, thrust = 0) {
  const breathe = Math.sin(now * 0.0045) * 3;
  const wind = Math.sin(now * 0.008) * 6;
  ctx.save();
  ctx.translate(x, y + 10 + breathe);
  ctx.scale(scale, scale);

  // 1. Tall Bronze-Age War Standard ("ÂN")
  drawEnemyWarStandard(ctx, 36, -18, "ÂN", now, {
    poleH: 118,
    flagTop: "#451a03",
    flagBot: "#1c0a02",
    border: "#f59e0b",
    textFill: "#fef08a",
  });

  // 2. Tattered Crimson-Charcoal Giant War-Cape
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(14, -36);
      c.bezierCurveTo(46, -28 + wind * 0.6, 68, -4 + wind, 78, 30 + wind);
      c.lineTo(54, 24);
      c.lineTo(44, 38);
      c.lineTo(22, 26);
      c.closePath();
    },
    { colorTop: "#7f1d1d", colorMid: "#450a0a", colorBottom: "#180507", gradY0: -36, gradY1: 38, texture: "fabric", lineWidth: 2.3 }
  );

  // 3. Articulated Heavy Armored Giant Legs + Fur Greaves
  drawArticulatedVillainLeg(ctx, 14, 24, -0.1, { len: 30, clothTop: "#451a03", clothBot: "#1c0a02", bootTop: "#78716c", bootBot: "#292524" });
  drawArticulatedVillainLeg(ctx, -14, 24, 0.14, { len: 30, clothTop: "#572308", clothBot: "#240e03", bootTop: "#78716c", bootBot: "#292524" });

  // 4. Layered Bronze-Age Lamellar Skirt + Massive Thao Thiết Beast Breastplate!
  drawLamellarSkirt(ctx, 0, 16, 56, 20, { colorTop: "#7c2d12", colorBottom: "#290d06", trim: "#f59e0b", plates: 5 });

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-34, -34);
      c.lineTo(34, -34);
      c.lineTo(28, 22);
      c.lineTo(-28, 22);
      c.closePath();
    },
    { colorTop: "#78350f", colorMid: "#451a03", colorBottom: "#1c0a02", gradY0: -34, gradY1: 22, texture: "lacquer", lineWidth: 2.6 }
  );
  // Sculpted Bronze Thao Thiết Monster-Mask Chest Plate!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-22, -24);
      c.lineTo(20, -24);
      c.lineTo(16, 4);
      c.lineTo(-1, 12);
      c.lineTo(-18, 4);
      c.closePath();
    },
    { colorTop: "#f59e0b", colorMid: "#b45309", colorBottom: "#451a03", gradY0: -24, gradY1: 12, texture: "lacquer", lineWidth: 2.1 }
  );
  // Glowing red Thao Thiết beast eyes on armor chest
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.ellipse(-9, -11, 4.5, 2.6, 0.2, 0, Math.PI * 2);
  ctx.ellipse(7, -11, 4.5, 2.6, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Spiked Bronze Pauldrons + Fur Collar Mantle
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -38, -39, 76, 13, 6),
    { colorTop: "#a8a29e", colorBottom: "#44403c", gradY0: -39, gradY1: -26, texture: "paper", lineWidth: 2.1 }
  );
  for (const s of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(s * 34, -24, 14, 11, s * 0.28, 0, Math.PI * 2);
      },
      { colorTop: "#f59e0b", colorBottom: "#78350f", gradY0: -35, gradY1: -13, texture: "lacquer", lineWidth: 2.2 }
    );
    // Bronze shoulder spike
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(s * 38, -32);
    ctx.lineTo(s * 50, -44);
    ctx.lineTo(s * 44, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 5. Powerful Bronze-Age Human Warlord Face (broad square jaw, brow scar, natural espresso eyes, NO fangs!)
  drawTuongVillainHead(ctx, -2, -62, {
    skinTop: "#ddb084",
    skinMid: "#c28a5c",
    skinBot: "#8e5934",
    faceShape: "square",
    irisColor: "#3b2314",
    browColor: "#1f120b",
    hairColor: "#1c120d",
    beardStyle: "broad_general",
    mouthStyle: "grit",
    noseStyle: "broad",
    accessory: "brow_scar",
    jawW: 25,
    jawH: 24,
  });

  // Ornate Shang Bronze Bull-Horn War Crown!
  ctx.save();
  ctx.translate(-2, -62);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-31, -12);
      c.quadraticCurveTo(-22, -40, 0, -45);
      c.quadraticCurveTo(22, -40, 31, -12);
      c.quadraticCurveTo(0, -20, -31, -12);
      c.closePath();
    },
    { colorTop: "#57534e", colorMid: "#292524", colorBottom: "#0c0a09", gradY0: -45, gradY1: -12, texture: "lacquer", lineWidth: 2.5 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -29, -18, 58, 7.5, 3),
    { colorTop: "#fde047", colorBottom: "#92400e", gradY0: -18, gradY1: -10, texture: "lacquer", lineWidth: 2 }
  );
  // Massive curving ridged bronze ox horns!
  for (const s of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(s * 18, -24);
        c.bezierCurveTo(s * 44, -30, s * 52, -52, s * 38, -66);
        c.quadraticCurveTo(s * 34, -46, s * 14, -36);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#d97706", colorBottom: "#78350f", gradY0: -66, gradY1: -24, texture: "lacquer", lineWidth: 2.2 }
    );
  }
  ctx.restore();

  // 6. Articulated Giant Wooden Arm Wielding Flaming Spiked Lang Nha Bổng Mace!
  const swing = Math.sin(now * 0.0055) * 0.12 - thrust * 0.35;
  ctx.save();
  ctx.translate(-14, -18);
  ctx.rotate(swing);
  // Giant iron-studded mace shaft
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(22, 10);
  ctx.lineTo(-90, -14);
  ctx.stroke();
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Blazing aura behind Lang Nha Bổng mace head
  const fg = ctx.createRadialGradient(-92, -14, 6, -92, -14, 34);
  fg.addColorStop(0, "rgba(254, 240, 138, 0.72)");
  fg.addColorStop(0.55, "rgba(234, 88, 12, 0.45)");
  fg.addColorStop(1, "rgba(220, 38, 38, 0)");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(-92, -14, 34, 0, Math.PI * 2);
  ctx.fill();

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(-92, -14, 21, 0, Math.PI * 2);
    },
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#0f172a", gradY0: -35, gradY1: 7, texture: "lacquer", lineWidth: 2.5 }
  );
  // 8 Tapered Iron-Gold Spikes around the mace!
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8 + now * 0.001;
    ctx.save();
    ctx.translate(-92 + Math.cos(a) * 19, -14 + Math.sin(a) * 19);
    ctx.rotate(a);
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  drawArticulatedVillainArm(ctx, -26, -20, {
    upperLen: 18,
    foreLen: 20,
    upperAngle: 2.35 + swing * 0.4,
    foreAngle: 2.9 + swing * 0.7,
    thickness: 12,
    colorTop: "#78350f",
    colorBottom: "#290d06",
    cuffColor: "#f59e0b",
    handScale: 0.96,
  });

  ctx.restore();
}

// =========================================================================
// MÀN 3 BOSS — TƯỚNG TRIỆU ĐÀ & THÁP CÔNG THÀNH 3 TẦNG (Siege Tower + Ram)
// =========================================================================
export function drawTrieuDaSiegeBoss(ctx, x, y, scale, now) {
  const ramSwing = Math.sin(now * 0.0065) * 9;
  ctx.save();
  ctx.translate(x, y + 36);
  ctx.scale(scale, scale);

  // 1. Tall "NAM VIỆT" Siege Banner Flying Above Top Deck
  drawEnemyWarStandard(ctx, 34, -84, "NAM VIỆT", now, {
    poleH: 76,
    tilt: 0.14,
    flagTop: "#581c87",
    flagBot: "#1e1b4b",
    border: "#fde047",
    textFill: "#fef08a",
  });

  // 2. Massive 3-Tier Timber & Rawhide Siege Tower Body!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-54, 34);
      c.lineTo(-38, -94);
      c.lineTo(42, -94);
      c.lineTo(56, 34);
      c.closePath();
    },
    { colorTop: "#9a6035", colorMid: "#693c1e", colorBottom: "#331a0a", gradY0: -94, gradY1: 34, texture: "wood", lineWidth: 2.6 }
  );

  // Horizontal Deck Dividers + Diagonal Timber Bracing Beams!
  ctx.strokeStyle = "#2b1407";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-48, -14);
  ctx.lineTo(48, -14);
  ctx.moveTo(-43, -54);
  ctx.lineTo(45, -54);
  ctx.moveTo(-46, 26);
  ctx.lineTo(40, -52);
  ctx.moveTo(46, 26);
  ctx.lineTo(-40, -52);
  ctx.stroke();

  // Mid-Tier Rawhide-Reinforced Archer Slits & Protruding Bronze Arrows!
  for (const ax of [-24, 0, 24]) {
    ctx.fillStyle = "#180d07";
    roundRectPath(ctx, ax - 7, -44, 14, 20, 3);
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, -34);
    ctx.lineTo(ax - 22, -32);
    ctx.stroke();
  }

  // Hanging Round Bronze Assault Shields Along Tower Side
  for (const sx of [-28, 2, 32]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(sx, -70, 11, 0, Math.PI * 2);
      },
      { colorTop: "#d97706", colorBottom: "#78350f", gradY0: -81, gradY1: -59, texture: "lacquer", lineWidth: 2 }
    );
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(sx, -70, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Lower Bay Recessed Arch + Swinging Bronze Ram's-Head Battering Ram on Chains!
  ctx.fillStyle = "#1a0d07";
  roundRectPath(ctx, -46, -6, 62, 34, 8);
  ctx.fill();

  ctx.save();
  ctx.translate(ramSwing, 0);
  // Iron hanging chains
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-36, -6);
  ctx.lineTo(-36, 10);
  ctx.moveTo(-4, -6);
  ctx.lineTo(-4, 10);
  ctx.stroke();
  // Heavy iron-banded oak ram log
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -86, 4, 84, 17, 5),
    { colorTop: "#7c4724", colorBottom: "#381c0a", gradY0: 4, gradY1: 21, texture: "wood", lineWidth: 2.3 }
  );
  // Sculpted Bronze Ram's Head Finial at Tip!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-76, 2);
      c.quadraticCurveTo(-96, 2, -102, 13);
      c.quadraticCurveTo(-94, 24, -76, 22);
      c.closePath();
    },
    { colorTop: "#f59e0b", colorMid: "#b45309", colorBottom: "#451a03", gradY0: 2, gradY1: 24, texture: "lacquer", lineWidth: 2.2 }
  );
  drawFolkSpiral(ctx, -84, 12, 6, 0.2, 1.3, "#fef08a", 1.8);
  ctx.restore();

  // 4. Top Crenelated Red-Lacquer Battlement Balcony + Articulated Tướng Triệu Đà Puppet!
  // Triệu Đà Commander standing behind parapet drawing giant bronze siege crossbow
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -22, -124, 34, 30, 6),
    { colorTop: "#7f1d1d", colorBottom: "#290a0d", gradY0: -124, gradY1: -94, texture: "lacquer", lineWidth: 2.2 }
  );
  drawTuongVillainHead(ctx, -5, -138, {
    skinTop: "#efd0ab",
    skinMid: "#dbb285",
    skinBot: "#b07f52",
    faceShape: "angular_elder",
    irisColor: "#2d2016",
    browColor: "#64748b",
    hairColor: "#94a3b8",
    beardStyle: "silver_elder",
    mouthStyle: "stern",
    noseStyle: "aquiline",
    ageLines: true,
    jawW: 15,
    jawH: 15,
  });
  // Qin/Nam Việt iron general cap with twin crest ribbons
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-21, -145);
      c.lineTo(-5, -162);
      c.lineTo(11, -145);
      c.closePath();
    },
    { colorTop: "#475569", colorBottom: "#0f172a", gradY0: -162, gradY1: -145, texture: "lacquer", lineWidth: 2 }
  );
  // Mounted Giant Siege Crossbow protruding LEFT from balcony!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -68, -114, 52, 8, 3),
    { colorTop: "#b45309", colorBottom: "#451a03", gradY0: -114, gradY1: -106, texture: "wood", lineWidth: 2 }
  );
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(-58, -110, 16, Math.PI * 0.65, Math.PI * 1.35);
  ctx.stroke();

  // Crenelated wooden parapet teeth
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-46, -86);
      c.lineTo(-46, -104);
      c.lineTo(-28, -104);
      c.lineTo(-28, -96);
      c.lineTo(-10, -96);
      c.lineTo(-10, -104);
      c.lineTo(12, -104);
      c.lineTo(12, -96);
      c.lineTo(30, -96);
      c.lineTo(30, -104);
      c.lineTo(48, -104);
      c.lineTo(48, -86);
      c.closePath();
    },
    { colorTop: "#991b1b", colorBottom: "#450a0a", gradY0: -104, gradY1: -86, texture: "wood", lineWidth: 2.3 }
  );

  // 5. Three Heavy Iron-Rimmed Siege Wheels!
  drawSpokedWarWheel(ctx, -36, 38, 17, now, { spokes: 8 });
  drawSpokedWarWheel(ctx, 2, 38, 17, now, { spokes: 8 });
  drawSpokedWarWheel(ctx, 38, 38, 17, now, { spokes: 8 });

  ctx.restore();
}

// =========================================================================
// MÀN 4 BOSS — THÁI THÚ TÔ ĐỊNH & CHIẾN XA NHÀ HÁN (Han Imperial Chariot)
// =========================================================================
export function drawToDinhChariotBoss(ctx, x, y, scale, now, thrust = 0) {
  const rumble = Math.sin(now * 0.012) * 2;
  const wind = Math.sin(now * 0.0085) * 6;
  ctx.save();
  ctx.translate(x, y + 26 + rumble);
  ctx.scale(scale, scale);

  // 1. Tall "HÁN" Imperial Banner (shifted clear of canopy umbrella so "HÁN" is 100% unobstructed!)
  drawEnemyWarStandard(ctx, 58, -18, "HÁN", now, {
    poleH: 112,
    flagTop: "#7f1d1d",
    flagBot: "#29080a",
    border: "#fde047",
    textFill: "#fef08a",
  });

  // 2. Curved Crimson-Gold Imperial Silk Canopy Umbrella (`Lọng Che Thái Thú`)!
  ctx.strokeStyle = "#5c3418";
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(28, 12);
  ctx.lineTo(28, -102);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -96);
      c.bezierCurveTo(-4, -124, 52, -124, 78, -96);
      c.quadraticCurveTo(24, -104, -30, -96);
      c.closePath();
    },
    { colorTop: "#dc2626", colorMid: "#991b1b", colorBottom: "#450a0a", gradY0: -120, gradY1: -94, texture: "fabric", lineWidth: 2.3 }
  );
  // Gilded canopy finial + swaying golden silk tassels!
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(24, -118, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.2;
  for (let tx = -22; tx <= 70; tx += 15) {
    ctx.beginPath();
    ctx.moveTo(tx, -96);
    ctx.lineTo(tx + wind * 0.35, -83);
    ctx.stroke();
  }

  // 3. Thái Thú Tô Định Standing Inside Chariot — Ornate Han Lamellar General Armor!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-25, -34);
      c.lineTo(25, -34);
      c.lineTo(22, 10);
      c.lineTo(-22, 10);
      c.closePath();
    },
    { colorTop: "#991b1b", colorMid: "#5c1112", colorBottom: "#29080a", gradY0: -34, gradY1: 10, texture: "lacquer", lineWidth: 2.4 }
  );
  drawDongSonBrocadeLine(ctx, -18, 18, -22, 6, "#fde047");
  // Gilded circular breast mirror & sculpted shoulder guards
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(-2, -12, 9, 0, Math.PI * 2);
    },
    { colorTop: "#fef08a", colorBottom: "#92400e", gradY0: -21, gradY1: -3, texture: "lacquer", lineWidth: 1.9 }
  );
  for (const s of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(s * 26, -25, 11, 8, s * 0.25, 0, Math.PI * 2);
      },
      { colorTop: "#f59e0b", colorBottom: "#78350f", gradY0: -33, gradY1: -17, texture: "lacquer", lineWidth: 2 }
    );
  }

  // Lean Aristocratic Scheming Han Governor Face (sharp cheekbones, sly smirk, thin court mustache, dark eyes!)
  drawTuongVillainHead(ctx, -2, -56, {
    skinTop: "#f7e0c2",
    skinMid: "#e3c39e",
    skinBot: "#bc946c",
    faceShape: "lean",
    irisColor: "#2b1c14",
    browColor: "#1c1512",
    hairColor: "#1c1512",
    beardStyle: "thin_court",
    mouthStyle: "smirk",
    noseStyle: "aquiline",
    jawW: 21,
    jawH: 22,
  });

  // Ornate Eastern Han Winged Official-General Crown (`Mũ Quan Tướng Nhà Hán`)
  ctx.save();
  ctx.translate(-2, -56);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-25, -10);
      c.lineTo(-20, -34);
      c.lineTo(20, -34);
      c.lineTo(25, -10);
      c.closePath();
    },
    { colorTop: "#334155", colorBottom: "#0f172a", gradY0: -34, gradY1: -10, texture: "lacquer", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -23, -18, 46, 7, 3),
    { colorTop: "#fde047", colorBottom: "#a16207", gradY0: -18, gradY1: -11, texture: "lacquer", lineWidth: 1.8 }
  );
  // Twin pheasant-tail feathers arching back from Han crown!
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(22, -58, 44, -48 + wind * 0.5);
  ctx.moveTo(-4, -34);
  ctx.quadraticCurveTo(-24, -56, -40, -44);
  ctx.stroke();
  ctx.restore();

  // Articulated Wooden Arm Wielding Ornate Han Crescent Halberd (`Phương Thiên Kích`)!
  const aim = Math.sin(now * 0.005) * 0.08 - thrust * 0.25;
  ctx.save();
  ctx.translate(-12, -16);
  ctx.rotate(aim);
  ctx.strokeStyle = "#3f2212";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(16, 4);
  ctx.lineTo(-82, -12);
  ctx.stroke();
  // Gleaming steel halberd spear tip + crescent side-blade + red tassel
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-76, -12);
      c.lineTo(-104, -17);
      c.lineTo(-78, -6);
      c.closePath();
    },
    { colorTop: "#ffffff", colorBottom: "#64748b", gradY0: -18, gradY1: -5, texture: "lacquer", lineWidth: 2 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-72, -12);
      c.quadraticCurveTo(-88, -2, -74, 12);
      c.quadraticCurveTo(-66, 0, -64, -10);
      c.closePath();
    },
    { colorTop: "#e2e8f0", colorBottom: "#475569", gradY0: -12, gradY1: 12, texture: "lacquer", lineWidth: 2 }
  );
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(-68, -10, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawArticulatedVillainArm(ctx, -20, -20, {
    upperLen: 15,
    foreLen: 17,
    upperAngle: 2.4 + aim * 0.4,
    foreAngle: 3.0 + aim * 0.7,
    thickness: 10,
    colorTop: "#991b1b",
    colorBottom: "#380a0d",
    handScale: 0.88,
  });

  // 4. Opulent Lacquered Red-and-Gold Eastern Han Chariot Box + Bronze Shield Guard + Spoked Wheels!
  // Curved forward chariot draft-beam yoke pointing LEFT
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-48, 22);
  ctx.quadraticCurveTo(-76, 16, -86, 2);
  ctx.stroke();
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-58, 2);
      c.lineTo(52, 2);
      c.lineTo(46, 36);
      c.lineTo(-48, 36);
      c.closePath();
    },
    { colorTop: "#b91c1c", colorMid: "#7f1d1d", colorBottom: "#380a0d", gradY0: 2, gradY1: 36, texture: "wood", lineWidth: 2.6 }
  );
  // Gilded Han cloud-scroll panel trim & rivets
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2;
  ctx.strokeRect(-44, 9, 86, 20);
  drawFolkSpiral(ctx, -24, 19, 7, 0.2, 1.3, "#fde047", 1.7);
  drawFolkSpiral(ctx, 22, 19, 7, 1.2, 1.3, "#fde047", 1.7);

  // Huge 10-Spoke Gilded Chariot Wheels with Bronze Scythe Hub!
  drawSpokedWarWheel(ctx, -22, 38, 22, now, { rimColor: "#eab308", spokes: 10 });
  drawSpokedWarWheel(ctx, 28, 38, 22, now, { rimColor: "#eab308", spokes: 10 });

  ctx.restore();
}

// =========================================================================
// MÀN 6 BOSS — LIÊN MINH ĐỦ 12 SỨ QUÂN CÁT CỨ (12 Warlord Banners + 12 Distinct Human Warlords!)
// =========================================================================
function drawMiniSuQuanWarrior(ctx, x, y, { tunicTop, tunicBot, hatKind, skinTop = "#ecc196", skinBot = "#b37c4d", hasShield = false, shieldCol = "#b91c1c", spearSide = -1, now = 0 }) {
  ctx.save();
  ctx.translate(x, y);

  // Raised warlord spear / halberd
  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(spearSide * 8, 8);
  ctx.lineTo(spearSide * 10, -24 + Math.sin(now * 0.007 + x) * 1.5);
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(spearSide * 10, -30);
  ctx.lineTo(spearSide * 7, -22);
  ctx.lineTo(spearSide * 13, -22);
  ctx.closePath();
  ctx.fill();

  // Distinct clan warlord armor tunic
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -9, -2, 18, 16, 4),
    { colorTop: tunicTop, colorBottom: tunicBot, gradY0: -2, gradY1: 14, texture: "fabric", lineWidth: 1.5 }
  );

  // Clean natural human face (dark eyes, varied mustache/brow — ZERO demon look!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -10, 7.5, 0, Math.PI * 2);
    },
    { colorTop: skinTop, colorBottom: skinBot, gradY0: -18, gradY1: -2, texture: "paper", lineWidth: 1.5 }
  );
  ctx.fillStyle = "#1f120b";
  ctx.beginPath();
  ctx.arc(-3, -10.5, 1.15, 0, Math.PI * 2);
  ctx.arc(1.8, -10.5, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-5.2, -13);
  ctx.lineTo(-1.2, -12.2);
  ctx.moveTo(3.8, -13);
  ctx.lineTo(0.2, -12.2);
  ctx.stroke();
  // Subtle human stern mouth
  ctx.strokeStyle = "#5c2a1d";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-3.2, -6.5);
  ctx.lineTo(1.2, -6.5);
  ctx.stroke();

  // 4 Distinct Vietnamese Feudal Warlord Headgear Styles!
  if (hatKind === 0) {
    // Iron conical helmet
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-10, -14);
        c.lineTo(0, -23);
        c.lineTo(10, -14);
        c.closePath();
      },
      { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -23, gradY1: -14, texture: "lacquer", lineWidth: 1.4 }
    );
  } else if (hatKind === 1) {
    // Traditional wrapped cloth battle turban (`Khăn Đóng Sứ Quân`)
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -9.5, -19, 19, 6.5, 3),
      { colorTop: tunicTop, colorBottom: tunicBot, gradY0: -19, gradY1: -12, texture: "fabric", lineWidth: 1.4 }
    );
  } else if (hatKind === 2) {
    // Bronze domed war cap with plume
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(0, -14, 8.5, Math.PI, Math.PI * 2);
        c.closePath();
      },
      { colorTop: "#d97706", colorBottom: "#78350f", gradY0: -22, gradY1: -14, texture: "lacquer", lineWidth: 1.4 }
    );
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(0, -23, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Wide-brimmed bamboo-lacquer soldier hat (`Nón Lính Cổ`)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-12, -14);
        c.quadraticCurveTo(0, -24, 12, -14);
        c.closePath();
      },
      { colorTop: "#b45309", colorBottom: "#451a03", gradY0: -22, gradY1: -14, texture: "wood", lineWidth: 1.4 }
    );
  }

  // Optional round painted clan shield!
  if (hasShield) {
    ctx.fillStyle = shieldCol;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-8, 6, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(-8, 6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSuQuanWarlordBoss(ctx, x, y, scale, now, thrust = 0) {
  const breathe = Math.sin(now * 0.005) * 2.5;
  const wind = Math.sin(now * 0.008) * 5.5;
  ctx.save();
  ctx.translate(x, y + 22);
  ctx.scale(scale, scale);

  // ==================== 1. EXACTLY 12 DISTINCT CLAN BANNERS (1–12 SỨ QUÂN!) ====================
  const clanColors = [
    ["#dc2626", "#7f1d1d"], ["#2563eb", "#1e3a8a"], ["#d97706", "#78350f"], ["#0d9488", "#134e4a"],
    ["#7c3aed", "#4c1d95"], ["#059669", "#064e3b"], ["#e11d48", "#881337"], ["#ca8a04", "#713f12"],
    ["#475569", "#1e293b"], ["#ea580c", "#7c2d12"], ["#0284c7", "#0c4a6e"], ["#9333ea", "#581c87"],
  ];
  // Back upper fan of 12 numbered warlord pennants (`1`..`12`) waving cleanly ABOVE all 5 upper-tier warlords!
  for (let i = 0; i < 12; i++) {
    const isUpper = i < 6;
    const bx = isUpper ? -76 + i * 28 : -86 + (i - 6) * 32;
    const baseY = isUpper ? -60 : -48;
    const poleTopY = isUpper ? -136 - (i % 2) * 7 : -110 - (i % 2) * 5;
    const wave = Math.sin(now * 0.0075 + i * 0.7) * 4;
    const [cTop, cBot] = clanColors[i];

    ctx.strokeStyle = "#3f2212";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(bx, baseY);
    ctx.lineTo(bx, poleTopY);
    ctx.stroke();

    // Waving triangular/notched feudal warlord clan pennant
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx, poleTopY + 2);
    ctx.quadraticCurveTo(bx + 12, poleTopY + 4 + wave * 0.5, bx + 24, poleTopY + 8 + wave);
    ctx.lineTo(bx + 18, poleTopY + 13 + wave * 0.8);
    ctx.lineTo(bx + 23, poleTopY + 18 + wave);
    ctx.quadraticCurveTo(bx + 11, poleTopY + 19 + wave * 0.4, bx, poleTopY + 19);
    ctx.closePath();
    const fg = ctx.createLinearGradient(bx, poleTopY, bx, poleTopY + 20);
    fg.addColorStop(0, cTop);
    fg.addColorStop(1, cBot);
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Crisp clan number (1..12) on each pennant!
    ctx.fillStyle = "#fef9c3";
    ctx.font = '800 8px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1), bx + 10, poleTopY + 11 + wave * 0.35);
    ctx.restore();
  }

  // ==================== 2. UPPER TIMBER RAMPART + 5 DISTINCT WARLORDS (#1..#5) ====================
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -80, -60, 160, 42, 5),
    { colorTop: "#7c4a26", colorMid: "#573116", colorBottom: "#2b160a", gradY0: -60, gradY1: -18, texture: "wood", lineWidth: 2.2 }
  );
  // 5 warlord commanders manning the upper wooden stockade wall
  for (let i = 0; i < 5; i++) {
    const wx = -62 + i * 31;
    drawMiniSuQuanWarrior(ctx, wx, -60, {
      tunicTop: clanColors[i][0],
      tunicBot: clanColors[i][1],
      hatKind: i % 4,
      skinTop: i % 2 === 0 ? "#f0c89c" : "#e3b384",
      skinBot: "#a87144",
      spearSide: i < 2 ? -1 : 1,
      now,
    });
  }
  // Upper notched log crenellations
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -84, -56, 168, 11, 3),
    { colorTop: "#945a30", colorBottom: "#42220d", gradY0: -56, gradY1: -45, texture: "wood", lineWidth: 2 }
  );

  // ==================== 3. MID-TIER FLANKING FORT + 6 DISTINCT WARLORDS (#6..#11) ====================
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -94, -18, 188, 52, 6),
    { colorTop: "#6b4022", colorMid: "#472712", colorBottom: "#211108", gradY0: -18, gradY1: 34, texture: "wood", lineWidth: 2.3 }
  );
  // 3 left-flank warlords (#6, #7, #8) + 3 right-flank warlords (#9, #10, #11) with clan shields!
  const midPositions = [-78, -56, -34, 34, 56, 78];
  for (let i = 0; i < 6; i++) {
    const colIdx = 5 + i;
    drawMiniSuQuanWarrior(ctx, midPositions[i], -12 + (i % 2) * 3, {
      tunicTop: clanColors[colIdx][0],
      tunicBot: clanColors[colIdx][1],
      hatKind: (i + 1) % 4,
      skinTop: i % 2 === 0 ? "#edd0a8" : "#dfb184",
      skinBot: "#a66d42",
      hasShield: true,
      shieldCol: clanColors[colIdx][0],
      spearSide: i < 3 ? -1 : 1,
      now,
    });
  }

  // Timber front bastion beam with "12 SỨ QUÂN" wooden carved plaque!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -96, 14, 192, 22, 5),
    { colorTop: "#854d27", colorMid: "#573014", colorBottom: "#291408", gradY0: 14, gradY1: 36, texture: "wood", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -46, 17, 92, 16, 4),
    { colorTop: "#29150b", colorBottom: "#140905", gradY0: 17, gradY1: 33, texture: "lacquer", lineWidth: 1.5 }
  );
  drawFittedVietnameseText(ctx, "12 SỨ QUÂN", 0, 25.5, 84, {
    maxFont: 10,
    minFont: 7.5,
    weight: 800,
    fill: "#fef08a",
  });

  // ==================== 4. FRONT LEAD WARLORD (#12 — THỦ LĨNH SỨ QUÂN, FULL HUMAN GENERAL!) ====================
  ctx.save();
  ctx.translate(0, -10 + breathe);
  ctx.scale(0.84, 0.84);

  // Flowing dark slate warlord cloak
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(14, -26);
      c.bezierCurveTo(42, -20 + wind * 0.5, 56, 2 + wind, 62, 26 + wind);
      c.quadraticCurveTo(36, 30, 16, 18);
      c.closePath();
    },
    { colorTop: "#3f3f46", colorBottom: "#18181b", gradY0: -26, gradY1: 30, texture: "fabric", lineWidth: 2.1 }
  );

  // Heavy Iron-Studded Brigandine & Lamellar Armor
  drawLamellarSkirt(ctx, 0, 14, 48, 16, { colorTop: "#52525b", colorBottom: "#18181b", trim: "#eab308", plates: 5 });
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -28, -30, 56, 46, 9),
    { colorTop: "#64748b", colorMid: "#3f3f46", colorBottom: "#18181b", gradY0: -30, gradY1: 16, texture: "lacquer", lineWidth: 2.4 }
  );
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-22, -26);
  ctx.lineTo(22, 12);
  ctx.moveTo(22, -26);
  ctx.lineTo(-22, 12);
  ctx.stroke();
  drawBrassJoint(ctx, 0, -7, 7.8);

  // Rugged Human Warlord Face (warm human eyes, trimmed stubble beard, subtle healed cheek scar!)
  drawTuongVillainHead(ctx, -2, -52, {
    skinTop: "#ecc196",
    skinMid: "#d49c6e",
    skinBot: "#a36c42",
    faceShape: "square",
    irisColor: "#3d2516",
    browColor: "#24160e",
    hairColor: "#241812",
    beardStyle: "scar_stubble",
    mouthStyle: "scowl",
    noseStyle: "broad",
    accessory: "cheek_scar",
    jawW: 22,
    jawH: 22,
  });

  // Traditional Feudal Iron-Rimmed Warlord Cap with Crimson Plume (authentic human general helm!)
  ctx.save();
  ctx.translate(-2, -52);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -13, 25, Math.PI, Math.PI * 2);
      c.closePath();
    },
    { colorTop: "#52525b", colorBottom: "#18181b", gradY0: -38, gradY1: -13, texture: "lacquer", lineWidth: 2.3 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -26, -16, 52, 6, 3),
    { colorTop: "#eab308", colorBottom: "#854d0e", gradY0: -16, gradY1: -10, texture: "lacquer", lineWidth: 1.7 }
  );
  ctx.fillStyle = "#dc2626";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, -38);
  ctx.quadraticCurveTo(8, -54 + wind * 0.4, 20, -42 + wind * 0.4);
  ctx.quadraticCurveTo(8, -42, 4, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Articulated Arm Swinging Twin-Bladed Battle Axe (`Phủ Việt Hai Lưỡi`)!
  const swing = Math.sin(now * 0.0055) * 0.12 - thrust * 0.3;
  ctx.save();
  ctx.translate(-12, -14);
  ctx.rotate(swing);
  ctx.strokeStyle = "#3f2212";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(16, 10);
  ctx.lineTo(-82, -14);
  ctx.stroke();

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-70, -12);
      c.quadraticCurveTo(-82, -40, -55, -43);
      c.quadraticCurveTo(-70, -24, -62, -10);
      c.quadraticCurveTo(-70, 5, -55, 24);
      c.quadraticCurveTo(-84, 20, -70, -12);
      c.closePath();
    },
    { colorTop: "#f8fafc", colorMid: "#94a3b8", colorBottom: "#334155", gradY0: -43, gradY1: 24, texture: "lacquer", lineWidth: 2.3 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-74, -12);
      c.quadraticCurveTo(-92, -35, -102, -31);
      c.quadraticCurveTo(-90, -12, -102, 10);
      c.quadraticCurveTo(-92, 14, -74, -12);
      c.closePath();
    },
    { colorTop: "#f8fafc", colorMid: "#cbd5e1", colorBottom: "#475569", gradY0: -35, gradY1: 14, texture: "lacquer", lineWidth: 2.3 }
  );
  ctx.restore();

  drawArticulatedVillainArm(ctx, -22, -16, {
    upperLen: 15,
    foreLen: 17,
    upperAngle: 2.35 + swing * 0.4,
    foreAngle: 2.95 + swing * 0.7,
    thickness: 10.5,
    colorTop: "#52525b",
    colorBottom: "#18181b",
    handScale: 0.9,
  });

  ctx.restore(); // end Lead Warlord #12
  ctx.restore();
}

// =========================================================================
// MÀN 7 BOSS — TƯỚNG TỐNG QUÁCH QUỲ & CHIẾN BÈ SÔNG CẦU (Armored Pontoon Barge)
// =========================================================================
export function drawQuachQuyBargeBoss(ctx, x, y, scale, now, thrust = 0) {
  const rock = Math.sin(now * 0.004) * 0.035;
  const oarDip = Math.sin(now * 0.008) * 8;
  ctx.save();
  ctx.translate(x, y + 36);
  ctx.scale(scale, scale);
  ctx.rotate(rock);

  // 1. Tall Song Dynasty "TỐNG" Command Standard
  drawEnemyWarStandard(ctx, 44, -22, "TỐNG", now, {
    poleH: 112,
    flagTop: "#1e3a8a",
    flagBot: "#0f172a",
    border: "#fde047",
    textFill: "#fef08a",
  });

  // 2. Đại Tướng Quách Quỳ Standing on Command Deck — Authentic Blue-Steel Song Armor!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -26, -42, 52, 48, 8),
    { colorTop: "#475569", colorMid: "#2a3c54", colorBottom: "#111b2b", gradY0: -42, gradY1: 6, texture: "lacquer", lineWidth: 2.4 }
  );
  // Song dynasty vertical scale ribs + gold waist sash
  ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
  ctx.lineWidth = 1.4;
  for (let rx = -16; rx <= 16; rx += 8) {
    ctx.beginPath();
    ctx.moveTo(rx, -36);
    ctx.lineTo(rx, 0);
    ctx.stroke();
  }
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -26, -6, 52, 8, 3),
    { colorTop: "#fde047", colorBottom: "#854d0e", gradY0: -6, gradY1: 2, texture: "lacquer", lineWidth: 1.8 }
  );

  // Austere Aged Song Dynasty Strategist Face (natural dark-hazel eyes, salt-and-pepper 3-strand beard & age lines!)
  drawTuongVillainHead(ctx, -2, -64, {
    skinTop: "#f1d3af",
    skinMid: "#dab287",
    skinBot: "#ad7e54",
    faceShape: "angular_elder",
    irisColor: "#332218",
    browColor: "#4b5563",
    hairColor: "#52525b",
    beardStyle: "three_tuft_grey",
    mouthStyle: "stern",
    noseStyle: "straight",
    ageLines: true,
    jawW: 22,
    jawH: 22,
  });
  // Song Steel Winged Ear-Guard Helmet (`Mũ Tướng Nhà Tống`)!
  ctx.save();
  ctx.translate(-2, -64);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-28, -10);
      c.quadraticCurveTo(-20, -38, 0, -44);
      c.quadraticCurveTo(20, -38, 28, -10);
      c.lineTo(31, 6);
      c.lineTo(20, 4);
      c.lineTo(18, -12);
      c.lineTo(-18, -12);
      c.lineTo(-20, 4);
      c.lineTo(-31, 6);
      c.closePath();
    },
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#0f172a", gradY0: -44, gradY1: 6, texture: "lacquer", lineWidth: 2.3 }
  );
  // Crimson top finial spire
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(-4, -44);
  ctx.lineTo(0, -58);
  ctx.lineTo(4, -44);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Articulated Arm Wielding Long Song Crescent Glaive (`Đại Đao Tống`)
  const aim = Math.sin(now * 0.005) * 0.07 - thrust * 0.25;
  ctx.save();
  ctx.translate(-14, -22);
  ctx.rotate(aim);
  ctx.strokeStyle = "#3f2212";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(16, 4);
  ctx.lineTo(-76, -12);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-64, -12);
      c.quadraticCurveTo(-86, -28, -102, -16);
      c.quadraticCurveTo(-86, -2, -64, -5);
      c.closePath();
    },
    { colorTop: "#f8fafc", colorMid: "#cbd5e1", colorBottom: "#475569", gradY0: -28, gradY1: -2, texture: "lacquer", lineWidth: 2.2 }
  );
  ctx.restore();
  drawArticulatedVillainArm(ctx, -20, -26, {
    upperLen: 15,
    foreLen: 16,
    upperAngle: 2.4,
    foreAngle: 3.0,
    thickness: 10,
    colorTop: "#475569",
    colorBottom: "#1e293b",
    handScale: 0.88,
  });

  // 3. Heavy Armored Timber Pontoon River Barge + Shield Breastwork + Iron Prow Spikes + Oars!
  // Dipping Rowing Oars
  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 4;
  for (let ox = -44; ox <= 44; ox += 22) {
    ctx.beginPath();
    ctx.moveTo(ox, 20);
    ctx.lineTo(ox - 10, 46 + oarDip * (ox % 44 === 0 ? 1 : -1));
    ctx.stroke();
  }

  // Timber breastwork wall behind shields
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -64, -10, 128, 24, 4),
    { colorTop: "#7c4724", colorBottom: "#381c0a", gradY0: -10, gradY1: 14, texture: "wood", lineWidth: 2.3 }
  );

  // Lashed Floating Pontoon Logs Hull + Iron Ramming Spikes on Left Prow!
  for (let i = 0; i < 4; i++) {
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -72 + i * 2, 12 + i * 6, 144 - i * 4, 10, 5),
      { colorTop: i % 2 === 0 ? "#9c6234" : "#784621", colorBottom: "#361b0a", gradY0: 12 + i * 6, gradY1: 22 + i * 6, texture: "wood", lineWidth: 2 }
    );
  }
  // Iron prow spikes jutting LEFT
  ctx.fillStyle = "#cbd5e1";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  for (const py of [14, 24]) {
    ctx.beginPath();
    ctx.moveTo(-72, py - 4);
    ctx.lineTo(-92, py);
    ctx.lineTo(-72, py + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 5 Riveted Round Blue-Steel Song Shields Mounted Along Breastwork!
  for (let sx = -48; sx <= 48; sx += 24) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(sx, 2, 11.5, 0, Math.PI * 2);
      },
      { colorTop: "#94a3b8", colorMid: "#475569", colorBottom: "#1e293b", gradY0: -10, gradY1: 14, texture: "lacquer", lineWidth: 2 }
    );
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(sx, 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// =========================================================================
// MÀN 8 BOSS — ĐÔ ĐỐC NGUYÊN MÔNG Ô MÃ NHI & SOÁI HẠM ĐẦU SÓI (Wolf Flagship + Catapult)
// =========================================================================
export function drawOMaNhiFlagshipBoss(ctx, x, y, scale, now) {
  const rock = Math.sin(now * 0.0036) * 0.04;
  const wind = Math.sin(now * 0.0075) * 7;
  const catSwing = Math.sin(now * 0.005) * 0.22;
  ctx.save();
  ctx.translate(x, y + 48);
  ctx.scale(scale, scale);
  ctx.rotate(rock);

  // 1. Towering Mast & Bamboo-Battened Dark-Obsidian Mongol War Sail ("NGUYÊN")!
  ctx.strokeStyle = "#291409";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(4, -8);
  ctx.lineTo(4, -124);
  ctx.stroke();
  // Rigging ropes
  ctx.strokeStyle = "rgba(42, 24, 14, 0.72)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, -122);
  ctx.lineTo(-68, -14);
  ctx.moveTo(4, -122);
  ctx.lineTo(68, -22);
  ctx.stroke();

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-24, -112);
      c.quadraticCurveTo(8, -118, 36, -108);
      c.quadraticCurveTo(46 + wind * 0.4, -64, 34, -16);
      c.lineTo(-34, -16);
      c.quadraticCurveTo(-24 + wind * 0.3, -64, -24, -112);
      c.closePath();
    },
    { colorTop: "#475569", colorMid: "#1e293b", colorBottom: "#090d16", gradY0: -116, gradY1: -16, texture: "fabric", lineWidth: 2.5 }
  );
  // Horizontal bamboo sail battens + crimson Mongol war-border!
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 2.4;
  for (const by of [-94, -74, -54, -34]) {
    ctx.beginPath();
    ctx.moveTo(-26, by);
    ctx.lineTo(36, by);
    ctx.stroke();
  }
  drawFittedVietnameseText(ctx, "NGUYÊN", 4, -64, 54, {
    maxFont: 13,
    minFont: 9,
    weight: 800,
    family: '"Be Vietnam Pro", "Segoe UI", sans-serif',
    fill: "#fef08a",
    stroke: "#0f172a",
    strokeWidth: 2.6,
  });

  // 2. Foredeck Counterweight Trebuchet / Catapult (`Máy Bắn Đá`) Loaded with Flaming Boulder!
  ctx.save();
  ctx.translate(-42, -16);
  // Timber A-frame base
  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(0, -24);
  ctx.lineTo(14, 0);
  ctx.stroke();
  // Throwing arm + glowing fire boulder
  ctx.save();
  ctx.translate(0, -20);
  ctx.rotate(-0.45 + catSwing);
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();
  ctx.fillStyle = "#f97316";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(24, -6, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(24, -6, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // 3. Stern Quarterdeck + Articulated Mongol Admiral Ô Mã Nhi Puppet!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 22, -40, 48, 28, 4),
    { colorTop: "#7f1d1d", colorBottom: "#29080a", gradY0: -40, gradY1: -12, texture: "wood", lineWidth: 2.2 }
  );
  // Ô Mã Nhi Fur-Trimmed Mongol Coat + Articulated Saber Arm
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 32, -68, 28, 30, 6),
    { colorTop: "#991b1b", colorBottom: "#380a0d", gradY0: -68, gradY1: -38, texture: "lacquer", lineWidth: 2.1 }
  );
  drawTuongVillainHead(ctx, 45, -80, {
    skinTop: "#e3b385",
    skinMid: "#c99262",
    skinBot: "#9a6338",
    faceShape: "square",
    irisColor: "#382214",
    browColor: "#24160e",
    hairColor: "#1f1510",
    beardStyle: "mongol_braid",
    mouthStyle: "scowl",
    noseStyle: "broad",
    jawW: 13,
    jawH: 13,
  });
  // Iconic Fur-Rimmed Conical Mongol Iron Helmet + Red Crest
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(30, -87);
      c.lineTo(45, -104);
      c.lineTo(60, -87);
      c.closePath();
    },
    { colorTop: "#475569", colorBottom: "#0f172a", gradY0: -104, gradY1: -87, texture: "lacquer", lineWidth: 2 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 29, -90, 32, 6, 3),
    { colorTop: "#f1f5f9", colorBottom: "#94a3b8", gradY0: -90, gradY1: -84, texture: "paper", lineWidth: 1.6 }
  );
  // Curved Mongol War Saber Raised Cleanly at Stern (never blocks "NGUYÊN" sail text!)
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(56, -56);
  ctx.quadraticCurveTo(74, -74, 70, -96);
  ctx.stroke();
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4. Colossal Heavy Timber Warship Hull + Carved Snarling IRON WOLF FIGUREHEAD at Prow!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-78, -22);
      c.lineTo(-56, -12);
      c.lineTo(74, -12);
      c.lineTo(64, 24);
      c.lineTo(-56, 24);
      c.closePath();
    },
    { colorTop: "#6b4428", colorMid: "#472916", colorBottom: "#211208", gradY0: -22, gradY1: 24, texture: "wood", lineWidth: 2.7 }
  );
  // Bronze rivets + iron-bound oar ports + dipping oars
  ctx.strokeStyle = "#3f2212";
  ctx.lineWidth = 3.5;
  for (let ox = -36; ox <= 48; ox += 17) {
    drawBrassJoint(ctx, ox, 4, 4);
    ctx.beginPath();
    ctx.moveTo(ox, 12);
    ctx.lineTo(ox - 12, 34);
    ctx.stroke();
  }

  // Sculpted Snarling Iron Wolf Figurehead at Left Prow!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-62, -16);
      c.lineTo(-82, -36);
      c.lineTo(-88, -24);
      c.lineTo(-104, -14);
      c.lineTo(-86, -6);
      c.lineTo(-98, 2);
      c.lineTo(-68, 4);
      c.closePath();
    },
    { colorTop: "#94a3b8", colorMid: "#475569", colorBottom: "#0f172a", gradY0: -36, gradY1: 4, texture: "lacquer", lineWidth: 2.3 }
  );
  // Glowing amber wolf eye + white fangs
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(-84, -18, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(-94, -10);
  ctx.lineTo(-92, -4);
  ctx.lineTo(-88, -10);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// =========================================================================
// MÀN 9 BOSS — TỔNG BINH MINH LIỄU THĂNG & CHIẾN MÃ THIẾT GIÁP
// =========================================================================
export function drawLieuThangCavalryBoss(ctx, x, y, scale, now, thrust = 0) {
  const gallop = Math.sin(now * 0.0085) * 0.42;
  const bounce = Math.abs(Math.sin(now * 0.0085)) * 4.5;
  const wind = Math.sin(now * 0.009) * 6;
  ctx.save();
  ctx.translate(x, y + 20 - bounce);
  ctx.scale(scale, scale);

  // 1. Tall "MINH" War Banner
  drawEnemyWarStandard(ctx, 36, -24, "MINH", now, {
    poleH: 112,
    flagTop: "#991b1b",
    flagBot: "#380a0d",
    border: "#fde047",
    textFill: "#fef08a",
  });

  // 2. Fully Articulated Rearing Ming Armored Warhorse Charger!
  // Flowing black warhorse tail
  ctx.strokeStyle = "#18181b";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(42, 16);
  ctx.quadraticCurveTo(64, 14 + wind * 0.5, 72, 34 + wind * 0.5);
  ctx.stroke();

  // 4 Articulated Armored Wooden Warhorse Legs with Brass Knee Joints!
  for (const [lx, rot, dark] of [
    [-26, gallop, false],
    [26, -gallop, false],
    [-14, -gallop * 0.85, true],
    [34, gallop * 0.85, true],
  ]) {
    ctx.save();
    ctx.translate(lx, 30);
    ctx.rotate(rot);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -5.5, -2, 11, 26, 4),
      { colorTop: dark ? "#334155" : "#475569", colorBottom: "#0f172a", gradY0: 0, gradY1: 24, texture: "lacquer", lineWidth: 2 }
    );
    drawBrassJoint(ctx, 0, 12, 3.8);
    ctx.restore();
  }

  // Warhorse Torso Draped in Embroidered Ming Crimson-Gold Barding (`Giáp Ngựa`)!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(4, 22, 46, 21, 0, 0, Math.PI * 2);
    },
    { colorTop: "#991b1b", colorMid: "#6e1312", colorBottom: "#29080a", gradY0: 2, gradY1: 43, texture: "fabric", lineWidth: 2.5 }
  );
  drawDongSonBrocadeLine(ctx, -30, 38, 30, 8, "#fde047");

  // Sculpted Horse Neck + Steel Chamfron Face-Armor (`Mã Diện`) + Red Horse Plume!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-24, 16);
      c.lineTo(-42, -20);
      c.lineTo(-68, -4);
      c.lineTo(-56, 12);
      c.lineTo(-36, 8);
      c.lineTo(-28, 28);
      c.closePath();
    },
    { colorTop: "#475569", colorMid: "#334155", colorBottom: "#0f172a", gradY0: -20, gradY1: 28, texture: "lacquer", lineWidth: 2.4 }
  );
  // Gilded chamfron brow boss & flaring scarlet plume
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(-50, -8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(-42, -20);
  ctx.quadraticCurveTo(-30, -38, -22, -24);
  ctx.closePath();
  ctx.fill();

  // 3. Tổng Binh Liễu Thăng — Ming Mountain-Pattern Armor (`Sơn Văn Giáp`)!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -24, -36, 48, 46, 9),
    { colorTop: "#b91c1c", colorMid: "#7f1d1d", colorBottom: "#29080a", gradY0: -36, gradY1: 10, texture: "lacquer", lineWidth: 2.4 }
  );
  // Gilded Ming brass mirror & riveted bronze pauldrons
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(-2, -16, 9.5, 0, Math.PI * 2);
    },
    { colorTop: "#fef08a", colorBottom: "#a16207", gradY0: -26, gradY1: -6, texture: "lacquer", lineWidth: 2 }
  );
  for (const s of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(s * 26, -26, 11, 8.5, s * 0.25, 0, Math.PI * 2);
      },
      { colorTop: "#f59e0b", colorBottom: "#78350f", gradY0: -34, gradY1: -18, texture: "lacquer", lineWidth: 2 }
    );
  }

  // Proud Imperial Ming General Human Face (warm dark eyes, broad chevron mustache + trimmed royal goatee!)
  drawTuongVillainHead(ctx, -2, -58, {
    skinTop: "#f2c89d",
    skinMid: "#dea878",
    skinBot: "#b07446",
    faceShape: "square",
    irisColor: "#2f1e14",
    browColor: "#1f140d",
    hairColor: "#1c130e",
    beardStyle: "ming_chevron",
    mouthStyle: "grit",
    noseStyle: "straight",
    jawW: 22,
    jawH: 22,
  });

  // Iconic Wide-Brimmed Ming Steel Helmet with Tall Scarlet Horsehair Plume!
  ctx.save();
  ctx.translate(-2, -58);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-34, -12);
      c.quadraticCurveTo(0, -22, 34, -12);
      c.lineTo(22, -24);
      c.quadraticCurveTo(0, -44, -22, -24);
      c.closePath();
    },
    { colorTop: "#64748b", colorMid: "#334155", colorBottom: "#0f172a", gradY0: -44, gradY1: -10, texture: "lacquer", lineWidth: 2.3 }
  );
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.quadraticCurveTo(22, -58, 42, -38 + wind * 0.5);
  ctx.stroke();
  ctx.restore();

  // 4. Articulated Wooden Arm Couching Heavy Ming Dragon-Lance!
  const aim = Math.sin(now * 0.006) * 0.07 - thrust * 0.25;
  ctx.save();
  ctx.translate(-12, -16);
  ctx.rotate(aim);
  ctx.strokeStyle = "#3f2212";
  ctx.lineWidth = 5.8;
  ctx.beginPath();
  ctx.moveTo(22, 6);
  ctx.lineTo(-92, -14);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-80, -24);
      c.lineTo(-114, -15);
      c.lineTo(-80, -4);
      c.closePath();
    },
    { colorTop: "#ffffff", colorMid: "#cbd5e1", colorBottom: "#475569", gradY0: -24, gradY1: -4, texture: "lacquer", lineWidth: 2.1 }
  );
  ctx.restore();

  drawArticulatedVillainArm(ctx, -20, -22, {
    upperLen: 15,
    foreLen: 17,
    upperAngle: 2.35,
    foreAngle: 2.95,
    thickness: 10.5,
    colorTop: "#b91c1c",
    colorBottom: "#450a0a",
    handScale: 0.9,
  });

  ctx.restore();
}
