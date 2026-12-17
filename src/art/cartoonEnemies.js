import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawFolkSpiral,
} from "./watercolorEngine.js";

/**
 * PHASE 1 (v3 — MASTER CRAFT) — VIETNAMESE FOLK ENEMIES, WAR JUNKS & BOSS FLAGSHIP
 *
 * Includes:
 * - `ca_chep`            : Hàng Trống Demon Carp (sinuous curved body, layered scales, silk fan fins, golden whiskers)
 * - `cua_da`             : Moss-Rock Armored Sea Crab (6 multi-jointed legs, twin serrated pincers, barnacle shell)
 * - `thuyen_nam_han`     : Imperial Nam Hán War Junk (beast prow, twin battened sails, deck cabin, shields & oars)
 * - `soai_thuyen_nam_han`: Stage 2 Boss Flagship of Admiral Lưu Hoằng Tháo (double-tier pagoda deck, war banner & admiral!)
 */

function drawCarpEnemy(ctx, now) {
  const finWave = Math.sin(now * 0.013) * 0.34;
  const bodyFlex = Math.sin(now * 0.008) * 3;

  // 1. Flowing Silk-Fan Crimson-Gold Tail Fin with delicate fin rays
  ctx.save();
  ctx.translate(22, bodyFlex * 0.4);
  ctx.rotate(finWave);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(0, -2);
      c.bezierCurveTo(10, -22, 24, -22, 30, -14);
      c.quadraticCurveTo(18, -2, 20, 1);
      c.quadraticCurveTo(22, 16, 26, 20);
      c.bezierCurveTo(14, 22, 6, 12, 0, 3);
      c.closePath();
    },
    {
      colorTop: "#f97316",
      colorMid: "#dc2626",
      colorBottom: "#7f1d1d",
      gradY0: -20,
      gradY1: 20,
      texture: "fabric",
      lineWidth: 2.1,
      innerEdgeWidth: 3.2,
    }
  );
  ctx.strokeStyle = "rgba(254, 240, 138, 0.55)";
  ctx.lineWidth = 1.1;
  for (const ang of [-0.55, -0.25, 0.2, 0.52]) {
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(2 + Math.cos(ang) * 21, Math.sin(ang) * 21);
    ctx.stroke();
  }
  ctx.restore();

  // 2. High Serrated Vermilion-Gold Hàng Trống Dorsal Fin
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -12);
      c.quadraticCurveTo(-4, -30, 8, -24);
      c.quadraticCurveTo(16, -28, 22, -15);
      c.lineTo(14, -6);
      c.closePath();
    },
    {
      colorTop: "#fbbf24",
      colorMid: "#ea580c",
      colorBottom: "#991b1b",
      gradY0: -28,
      gradY1: -6,
      texture: "paper",
      lineWidth: 2,
      innerEdgeWidth: 2.8,
    }
  );

  // 3. Sinuous Arched Hàng Trống Carp Body (pale warm ivory belly fading up into teal-jade back!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-29, 2);
      c.bezierCurveTo(-26, -16, -4, -20, 14, -12);
      c.quadraticCurveTo(24, -7, 26, 1);
      c.quadraticCurveTo(22, 11, 10, 14);
      c.bezierCurveTo(-8, 18, -25, 13, -29, 2);
      c.closePath();
    },
    {
      colorTop: "#228ea6",
      colorMid: "#2db3ba",
      colorBottom: "#f5e3be",
      gradY0: -18,
      gradY1: 16,
      texture: "paper",
      lineWidth: 2.4,
      innerEdgeWidth: 4.5,
    }
  );

  // Overlapping Scalloped Hàng Trống Folk Carp Scales
  ctx.strokeStyle = "rgba(255, 248, 224, 0.65)";
  ctx.lineWidth = 1.35;
  for (let row = 0; row < 2; row++) {
    const sy = -4 + row * 7;
    for (let sx = -4 + row * 3; sx <= 15; sx += 7.5) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4.4, -0.55, 1.35);
      ctx.stroke();
    }
  }

  // Gill crescent & fluttering side pectoral fin
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-8, 1, 7.5, -0.7, 0.8);
  ctx.stroke();

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-6, 7);
      c.quadraticCurveTo(4, 18, 12, 16);
      c.quadraticCurveTo(4, 10, 1, 6);
      c.closePath();
    },
    { colorTop: "#f59e0b", colorBottom: "#b91c1c", gradY0: 6, gradY1: 18, texture: "paper", lineWidth: 1.8 }
  );

  // Fierce Stylized Demon-Carp Eye + Angry Brow
  ctx.fillStyle = "#fef9c3";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-16, -3.5, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#b91c1c";
  ctx.beginPath();
  ctx.arc(-17.5, -3.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#140905";
  ctx.beginPath();
  ctx.arc(-18, -3.5, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-18.8, -5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22, -10.5);
  ctx.lineTo(-9, -6.5);
  ctx.stroke();

  // Twin Flowing Golden Dragon-Carp Barbels (Râu Cá Chép Hóa Rồng!)
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.bezierCurveTo(-36, 10, -34, 21, -22, 19);
  ctx.stroke();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-25, 7);
  ctx.quadraticCurveTo(-31, 15, -24, 22);
  ctx.stroke();
}

function drawCrabEnemy(ctx, now) {
  const snap = Math.sin(now * 0.011) * 4.5;

  // 1. 6 Multi-Jointed Articulated Walking Crab Legs (3 left, 3 right!)
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const baseX = side * (9 + i * 7.5);
      const step = Math.sin(now * 0.012 + i * 1.5 + (side > 0 ? Math.PI : 0)) * 3.5;
      const kneeX = baseX + side * 8;
      const kneeY = 12 + i * 1.4;
      const footX = baseX + side * 12;
      const footY = 23 + step;

      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(baseX, 8);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(footX, footY);
      ctx.stroke();

      ctx.strokeStyle = "#b83525";
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }

  // 2. Raised Back Guard Claw
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(28, -9 - snap * 0.5, 9.5, -Math.PI * 0.65, Math.PI * 0.65);
      c.lineTo(25, -9 - snap * 0.5);
      c.closePath();
    },
    { colorTop: "#ef5e44", colorBottom: "#8f1d16", gradY0: -18, gradY1: 0, texture: "paper", lineWidth: 2.2 }
  );

  // 3. Jagged Basalt-and-Crimson Armored Rock Carapace!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-29, 10);
      c.quadraticCurveTo(-31, -10, -16, -18);
      c.lineTo(-9, -23);
      c.lineTo(1, -26);
      c.lineTo(11, -21);
      c.lineTo(20, -17);
      c.quadraticCurveTo(31, -8, 29, 10);
      c.quadraticCurveTo(0, 16, -29, 10);
      c.closePath();
    },
    {
      colorTop: "#e65239",
      colorMid: "#b82d20",
      colorBottom: "#661412",
      gradY0: -26,
      gradY1: 15,
      texture: "paper",
      lineWidth: 2.6,
      innerEdgeWidth: 5,
    }
  );

  // Hanging sea-moss rock ridges & pale sea-barnacle dots on carapace!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-4, -22);
      c.quadraticCurveTo(6, -19, 17, -14);
      c.quadraticCurveTo(10, -8, 2, -11);
      c.quadraticCurveTo(-6, -12, -4, -22);
      c.closePath();
    },
    { colorTop: "#4f9a72", colorBottom: "#24543d", gradY0: -22, gradY1: -8, texture: "paper", lineWidth: 1.7 }
  );
  ctx.fillStyle = "#efe3c8";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.1;
  for (const [bx, by, br] of [
    [-16, -8, 2.5],
    [-11, -12, 1.9],
    [15, -4, 2.2],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 4. Oversized Serrated Front Crushing Pincer!
  ctx.save();
  ctx.translate(-32, -4 + snap);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, 0, 14, 0.42, Math.PI * 1.62);
      c.lineTo(-3, 2);
      c.lineTo(-1, -2);
      c.lineTo(3, 1);
      c.closePath();
    },
    { colorTop: "#f97052", colorMid: "#d93629", colorBottom: "#7f1d1d", gradY0: -14, gradY1: 14, texture: "paper", lineWidth: 2.4 }
  );
  ctx.restore();

  // 5. Angry Stalked Cartoon Eyes
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.lineTo(-13, -25);
  ctx.moveTo(5, -14);
  ctx.lineTo(7, -25);
  ctx.stroke();
  for (const [ex, s] of [
    [-13, -1],
    [7, 1],
  ]) {
    ctx.fillStyle = "#fffdf7";
    ctx.beginPath();
    ctx.arc(ex, -26, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = FOLK_INK;
    ctx.beginPath();
    ctx.arc(ex - 1, -26, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(ex - 2, -27.5, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Angry slanted crab eyebrow
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ex - s * 5, -30);
    ctx.lineTo(ex + s * 5, -33);
    ctx.stroke();
  }
}

/**
 * Shared Imperial Nam Hán Wooden War Junk Renderer
 * Supports both regular escort warship (`isFlagship = false`) and
 * Stage 2 Boss Flagship of Admiral Lưu Hoằng Tháo (`isFlagship = true`)!
 */
function drawNamHanWarship(ctx, now, isFlagship = false) {
  const rock = Math.sin(now * (isFlagship ? 0.0034 : 0.0045)) * (isFlagship ? 0.042 : 0.056);
  const oar = Math.sin(now * 0.01) * 0.36;
  const wind = Math.sin(now * 0.008) * 5;
  ctx.rotate(rock);

  // 1. Rear Pagoda Deck Command Cabin (Double-tier ornate tower on Flagship!)
  const cabinH = isFlagship ? 44 : 24;
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 12, -12 - cabinH, isFlagship ? 44 : 34, cabinH, 4),
    {
      colorTop: isFlagship ? "#69191b" : "#8f3227",
      colorBottom: "#380d10",
      gradY0: -12 - cabinH,
      gradY1: -12,
      texture: "wood",
      lineWidth: 2.3,
    }
  );
  // Warm amber glowing cabin window panes
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(22, -26, 10, 9);
  ctx.strokeRect(22, -26, 10, 9);
  if (isFlagship) {
    ctx.fillRect(38, -26, 10, 9);
    ctx.strokeRect(38, -26, 10, 9);
    ctx.fillRect(26, -46, 16, 10);
    ctx.strokeRect(26, -46, 16, 10);
  }

  // Curved Upturned Dark-Tile Pagoda Cabin Roof!
  const roofY = -12 - cabinH;
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(6, roofY + 3);
      c.quadraticCurveTo(isFlagship ? 34 : 29, roofY - 14, isFlagship ? 62 : 52, roofY + 3);
      c.quadraticCurveTo(isFlagship ? 34 : 29, roofY - 2, 6, roofY + 3);
      c.closePath();
    },
    { colorTop: "#334155", colorBottom: "#0f172a", gradY0: roofY - 12, gradY1: roofY + 4, texture: "paper", lineWidth: 2 }
  );

  // Enemy Fluttering Nam Hán War Pennant atop Stern Cabin!
  ctx.strokeStyle = "#4a2510";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(isFlagship ? 44 : 38, roofY - 4);
  ctx.lineTo(isFlagship ? 44 : 38, roofY - 38);
  ctx.stroke();
  paintFolkShape(
    ctx,
    (c) => {
      const fx = isFlagship ? 44 : 38;
      c.beginPath();
      c.moveTo(fx, roofY - 36);
      c.quadraticCurveTo(fx + 18, roofY - 32 + wind * 0.5, fx + 34, roofY - 24 + wind);
      c.quadraticCurveTo(fx + 18, roofY - 18 + wind * 0.4, fx, roofY - 14);
      c.closePath();
    },
    {
      colorTop: isFlagship ? "#261621" : "#991b1b",
      colorBottom: "#140b12",
      gradY0: roofY - 36,
      gradY1: roofY - 14,
      texture: "fabric",
      lineWidth: 1.9,
    }
  );
  if (isFlagship) {
    ctx.fillStyle = "#f87171";
    ctx.font = '700 8.5px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("HÁN", 57, roofY - 22 + wind * 0.4);
  }

  // 2. Tall Main + Fore Bamboo-Battened War Sails (Buồm Cánh Dơi!)
  // Mast poles & rigging lines
  ctx.strokeStyle = "#4a2812";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-6, isFlagship ? -96 : -80);
  ctx.moveTo(-34, -12);
  ctx.lineTo(-34, isFlagship ? -62 : -52);
  ctx.stroke();

  // Secondary Fore Sail
  paintFolkShape(
    ctx,
    (c) => {
      const topY = isFlagship ? -58 : -48;
      c.beginPath();
      c.moveTo(-34, topY);
      c.quadraticCurveTo(-18, (topY - 14) * 0.5, -22, -14);
      c.lineTo(-42, -14);
      c.quadraticCurveTo(-40, (topY - 14) * 0.5, -34, topY);
      c.closePath();
    },
    { colorTop: "#9e251e", colorBottom: "#4f1110", gradY0: -58, gradY1: -14, texture: "fabric", lineWidth: 2.1 }
  );

  // Main Towering War Sail
  const sailTop = isFlagship ? -92 : -78;
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-6, sailTop);
      c.bezierCurveTo(22, sailTop + 20, 28, -36, 18, -12);
      c.lineTo(-24, -12);
      c.bezierCurveTo(-20, -40, -16, sailTop + 20, -6, sailTop);
      c.closePath();
    },
    {
      colorTop: isFlagship ? "#47141f" : "#c22f23",
      colorMid: isFlagship ? "#2d0d17" : "#8f1d18",
      colorBottom: "#240c10",
      gradY0: sailTop,
      gradY1: -12,
      texture: "fabric",
      lineWidth: 2.5,
      innerEdgeWidth: 4.5,
    }
  );
  // Horizontal bamboo sail batten ribs
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.7;
  for (let ry = sailTop + 18; ry <= -24; ry += 15) {
    ctx.beginPath();
    ctx.moveTo(-18, ry);
    ctx.lineTo(17, ry + 2.5);
    ctx.stroke();
  }
  // Painted emblem on main sail (golden dragon coil on Flagship, bronze ring on escort)
  if (isFlagship) {
    drawFolkSpiral(ctx, -1, -50, 13, 0.2, 1.5, "#facc15", 2.4);
  } else {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2, -45, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 3. Detailed Boss Admiral LƯU HOẰNG THÁO standing commandingly on Flagship Upper Deck!
  if (isFlagship) {
    ctx.save();
    ctx.translate(27, -64);
    // Flowing dark-crimson admiral battle cloak
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(4, -7);
        c.bezierCurveTo(18, -8 + wind * 0.5, 28, 2 + wind * 0.7, 25, 16 + wind * 0.6);
        c.quadraticCurveTo(16, 12, 9, 14);
        c.closePath();
      },
      { colorTop: "#991b1b", colorBottom: "#380a0d", gradY0: -8, gradY1: 16, texture: "fabric", lineWidth: 1.7 }
    );
    // Dark iron & gold-trimmed Nam Hán lamellar armor torso + red command sash
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -9, -9, 18, 19, 5),
      { colorTop: "#526378", colorBottom: "#1e293b", gradY0: -9, gradY1: 10, texture: "lacquer", lineWidth: 1.9 }
    );
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, -2);
    ctx.lineTo(7, -2);
    ctx.moveTo(-7, 3);
    ctx.lineTo(7, 3);
    ctx.stroke();
    // Gilded bronze shoulder guards
    ctx.fillStyle = "#d99426";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-9, -6, 4.2, 3.6, -0.3, 0, Math.PI * 2);
    ctx.ellipse(9, -6, 4.2, 3.6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fierce Admiral Head + Slanted Brows + Dark General Beard!
    ctx.fillStyle = "#eec599";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-1, -17, 9.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Fierce glowing eyes + angry slanted brows + dark goatee looking left at Ngô Quyền!
    ctx.fillStyle = "#140905";
    ctx.beginPath();
    ctx.arc(-5.5, -17, 1.5, 0, Math.PI * 2);
    ctx.arc(0.5, -17, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, -20.5);
    ctx.lineTo(-3, -18.5);
    ctx.moveTo(3, -20.5);
    ctx.lineTo(-1, -18.5);
    ctx.stroke();
    // Pointed dark beard
    ctx.fillStyle = "#1c0e08";
    ctx.beginPath();
    ctx.moveTo(-5, -11);
    ctx.lineTo(-2.5, -6);
    ctx.lineTo(0.5, -11);
    ctx.closePath();
    ctx.fill();

    // Ornate Iron-Gold Nam Hán Admiral Helmet + Tall Crimson Crest Plume!
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-11, -20);
        c.quadraticCurveTo(-1, -33, 9, -20);
        c.closePath();
      },
      { colorTop: "#64748b", colorBottom: "#1e293b", gradY0: -32, gradY1: -20, texture: "lacquer", lineWidth: 1.8 }
    );
    ctx.fillStyle = "#dc2626";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-1, -29);
    ctx.quadraticCurveTo(9, -37 + wind * 0.4, 15, -28 + wind * 0.4);
    ctx.quadraticCurveTo(6, -28, -1, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long Curved Nam Hán War Halberd (Phương Thiên Họa Kích) raised boldly CLEAR of the main sail!
    ctx.strokeStyle = "#4a2510";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-14, -44);
    ctx.stroke();
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-14, -44);
        c.lineTo(-16, -56);
        c.lineTo(-10, -45);
        c.quadraticCurveTo(-22, -44, -22, -33);
        c.quadraticCurveTo(-16, -37, -13, -38);
        c.closePath();
      },
      { colorTop: "#f8fafc", colorBottom: "#64748b", gradY0: -56, gradY1: -33, texture: "lacquer", lineWidth: 1.5 }
    );
    ctx.restore();
  }

  // 4. Heavy Layered Timber Warship Hull + Carved Beast Prow Figurehead!
  const hullW = isFlagship ? 62 : 52;
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-hullW - 10, -22);
      c.lineTo(-hullW + 6, -12);
      c.lineTo(hullW, -12);
      c.lineTo(hullW - 10, 18);
      c.lineTo(-hullW + 14, 18);
      c.quadraticCurveTo(-hullW - 2, 10, -hullW - 10, -22);
      c.closePath();
    },
    {
      colorTop: isFlagship ? "#754326" : "#8f5934",
      colorMid: "#5c331a",
      colorBottom: "#30180b",
      gradY0: -18,
      gradY1: 18,
      texture: "wood",
      lineWidth: 2.6,
      innerEdgeWidth: 5,
    }
  );
  // Horizontal timber hull plank seams
  ctx.strokeStyle = "rgba(36, 18, 11, 0.55)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-hullW + 6, 0);
  ctx.lineTo(hullW - 4, 0);
  ctx.moveTo(-hullW + 10, 9);
  ctx.lineTo(hullW - 7, 9);
  ctx.stroke();

  // Carved Fierce Dragon/Beast Prow Head at the Bow!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-hullW + 4, -12);
      c.quadraticCurveTo(-hullW - 14, -16, -hullW - 18, -26);
      c.quadraticCurveTo(-hullW - 6, -24, -hullW + 2, -18);
      c.closePath();
    },
    {
      colorTop: isFlagship ? "#fde047" : "#c97a2e",
      colorBottom: "#7c3f12",
      gradY0: -26,
      gradY1: -12,
      texture: "lacquer",
      lineWidth: 2,
    }
  );
  // Fierce glowing prow eye
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(-hullW - 6, -19, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 5. Embossed Round Bronze Shields along Gunwale + Synchronized Rowing Oars!
  const shieldStart = isFlagship ? -34 : -26;
  const shieldEnd = isFlagship ? 34 : 24;
  for (let sx = shieldStart; sx <= shieldEnd; sx += 16) {
    // Animated wooden rowing oar dipping into water
    ctx.save();
    ctx.translate(sx, 11);
    ctx.rotate(oar + sx * 0.008);
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 4.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-9, 24);
    ctx.stroke();
    ctx.strokeStyle = "#7a4a24";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // Embossed bronze war shield
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(sx, 0, 6.8, 0, Math.PI * 2);
      },
      {
        colorTop: "#fef08a",
        colorMid: "#d99426",
        colorBottom: "#7c470c",
        gradY0: -7,
        gradY1: 7,
        texture: "lacquer",
        lineWidth: 1.9,
      }
    );
    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.arc(sx, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawCartoonEnemy(ctx, kind, x, y, now, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (kind === "ca_chep") {
    drawCarpEnemy(ctx, now);
  } else if (kind === "cua_da") {
    drawCrabEnemy(ctx, now);
  } else if (kind === "thuyen_nam_han") {
    drawNamHanWarship(ctx, now, false);
  } else if (kind === "soai_thuyen_nam_han") {
    drawNamHanWarship(ctx, now, true);
  }

  ctx.restore();
}
