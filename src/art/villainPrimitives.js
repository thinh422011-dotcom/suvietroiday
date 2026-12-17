import {
  FOLK_INK,
  FOLK_INK_SOFT,
  paintFolkShape,
  roundRectPath,
  drawBrassJoint,
  drawWoodPuppetHand,
  drawDongSonBrocadeLine,
  drawFolkSpiral,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";

/**
 * PHASE 1B (v3 — OPPONENTS MASTER CRAFT)
 * SHARED MUSEUM-GRADE VILLAIN MARIONETTE, HÁT TUỒNG FACE & ARCHITECTURE PRIMITIVES
 *
 * Brings all 16 newer Bosses & all 13 Minion classes up to the exact Giấy Dó · Gỗ Mít · Sơn Mài
 * wooden marionette quality of Thủy Tinh & Soái Thuyền Nam Hán.
 */

export function drawSpokedWarWheel(ctx, cx, cy, r, now, { rimColor = "#b87a35", ironBand = true, spokes = 8 } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-now * 0.0038);

  // Outer forged-iron tire rim
  if (ironBand) {
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = Math.max(4.5, r * 0.34);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = Math.max(2.6, r * 0.22);
    ctx.stroke();
  }

  // Carved wooden felloe inner ring
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = Math.max(2.2, r * 0.16);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  ctx.stroke();

  // Tapered wooden spokes
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = Math.max(2.4, r * 0.14);
  for (let i = 0; i < spokes; i++) {
    const a = (Math.PI * 2 * i) / spokes;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
    ctx.stroke();
  }
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = Math.max(1.4, r * 0.08);
  for (let i = 0; i < spokes; i++) {
    const a = (Math.PI * 2 * i) / spokes;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
    ctx.stroke();
  }

  // Brass axle hubcap
  drawBrassJoint(ctx, 0, 0, Math.max(4.2, r * 0.34));
  ctx.restore();
}

/**
 * Draws a two-segment articulated wooden puppet arm with brass shoulder/elbow joints
 * & carved wooden puppet hand (matching Thủy Tinh & Sơn Tinh!).
 */
export function drawArticulatedVillainArm(
  ctx,
  sx,
  sy,
  {
    upperLen = 22,
    foreLen = 22,
    upperAngle = 2.5,
    foreAngle = 2.9,
    thickness = 11,
    colorTop = "#64748b",
    colorBottom = "#1e293b",
    cuffColor = "#eab308",
    handScale = 0.92,
    gripping = true,
  } = {}
) {
  const ex = sx + Math.cos(upperAngle) * upperLen;
  const ey = sy + Math.sin(upperAngle) * upperLen;
  const hx = ex + Math.cos(foreAngle) * foreLen;
  const hy = ey + Math.sin(foreAngle) * foreLen;

  const drawSeg = (x0, y0, x1, y1, w, tex) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ang = Math.atan2(y1 - y0, x1 - x0);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(ang);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -w * 0.35, -w * 0.5, len + w * 0.7, w, w * 0.45),
      {
        colorTop,
        colorBottom,
        gradY0: -w * 0.5,
        gradY1: w * 0.5,
        texture: tex,
        lineWidth: 2.1,
        innerEdgeWidth: 3,
      }
    );
    ctx.restore();
  };

  drawSeg(sx, sy, ex, ey, thickness, "fabric");
  drawSeg(ex, ey, hx, hy, thickness * 0.88, "lacquer");

  // Ornate bracer cuff near wrist
  if (cuffColor) {
    ctx.save();
    ctx.translate(hx - Math.cos(foreAngle) * 5, hy - Math.sin(foreAngle) * 5);
    ctx.rotate(foreAngle);
    ctx.fillStyle = cuffColor;
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, -3, -thickness * 0.48, 6, thickness * 0.96, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawBrassJoint(ctx, sx, sy, Math.max(3.8, thickness * 0.44));
  drawBrassJoint(ctx, ex, ey, Math.max(3.4, thickness * 0.38));
  drawWoodPuppetHand(ctx, hx, hy, foreAngle, handScale, gripping);

  return { elbow: { x: ex, y: ey }, hand: { x: hx, y: hy } };
}

/**
 * Draws an articulated wooden puppet leg with knee rivet & war boot.
 */
export function drawArticulatedVillainLeg(
  ctx,
  hx,
  hy,
  swing = 0,
  { len = 24, clothTop = "#334155", clothBot = "#0f172a", bootTop = "#7c2d12", bootBot = "#290d06" } = {}
) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(swing);
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -5.5, -2, 11, len * 0.65, 4),
    { colorTop: clothTop, colorBottom: clothBot, gradY0: -2, gradY1: len * 0.65, texture: "fabric", lineWidth: 2 }
  );
  drawBrassJoint(ctx, 0, len * 0.58, 3.8);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-5.5, len * 0.56);
      c.lineTo(5.5, len * 0.56);
      c.lineTo(6, len);
      c.lineTo(-10, len + 2);
      c.quadraticCurveTo(-12, len - 4, -5.5, len - 5);
      c.closePath();
    },
    { colorTop: bootTop, colorBottom: bootBot, gradY0: len * 0.56, gradY1: len + 2, texture: "wood", lineWidth: 2 }
  );
  ctx.restore();
}

/**
 * Draws layered lamellar war-skirt tassets (giáp vảy cá nhiều tầng) with gilded trim!
 */
export function drawLamellarSkirt(ctx, x, y, w, h, { colorTop = "#7f1d1d", colorBottom = "#290a0d", trim = "#eab308", plates = 5 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  const pw = w / plates;
  for (let i = 0; i < plates; i++) {
    const px = -w / 2 + i * pw;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(px + 1, 0);
        c.lineTo(px + pw - 1, 0);
        c.lineTo(px + pw + 1, h - 4);
        c.quadraticCurveTo(px + pw * 0.5, h + 3, px - 1, h - 4);
        c.closePath();
      },
      { colorTop, colorBottom, gradY0: 0, gradY1: h + 2, texture: "lacquer", lineWidth: 1.8, innerEdgeWidth: 2.5 }
    );
    // Horizontal rivet band
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px + 2, h - 5);
    ctx.lineTo(px + pw - 2, h - 5);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws an ornate flowing historical enemy war standard (cờ lệnh địch) with carved spear finial,
 * silk tassel, inner embroidered frame & guaranteed ZERO-clip `drawFittedVietnameseText`.
 */
export function drawEnemyWarStandard(
  ctx,
  x,
  y,
  text,
  now,
  {
    tilt = 0.2,
    poleH = 112,
    flagTop = "#3b111a",
    flagBot = "#140609",
    border = "#f87171",
    textFill = "#fef08a",
    tassel = "#dc2626",
  } = {}
) {
  const wind = Math.sin(now * 0.0085) * 6;
  const fw = text && text.length > 5 ? 76 : text && text.length > 3 ? 64 : 56;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Lacquered timber pole
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(0, -poleH);
  ctx.stroke();
  ctx.strokeStyle = "#6e3d1e";
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Gilded bronze spear finial + crimson silk tassel
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(0, -poleH - 16);
      c.lineTo(5.5, -poleH - 2);
      c.lineTo(0, -poleH + 2);
      c.lineTo(-5.5, -poleH - 2);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#92400e", gradY0: -poleH - 16, gradY1: -poleH + 2, texture: "lacquer", lineWidth: 1.7 }
  );
  ctx.fillStyle = tassel;
  ctx.beginPath();
  ctx.moveTo(0, -poleH + 1);
  ctx.quadraticCurveTo(-8, -poleH + 10, -5, -poleH + 18);
  ctx.lineTo(5, -poleH + 16);
  ctx.closePath();
  ctx.fill();

  // Flowing multi-pointed pennant cloth
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(1, -poleH + 6);
      c.quadraticCurveTo(fw * 0.52, -poleH + 10 + wind * 0.5, fw, -poleH + 18 + wind);
      c.lineTo(fw - 8, -poleH + 34 + wind * 0.9);
      c.lineTo(fw, -poleH + 49 + wind * 0.85);
      c.quadraticCurveTo(fw * 0.5, -poleH + 51 + wind * 0.4, 1, -poleH + 54);
      c.closePath();
    },
    { colorTop: flagTop, colorBottom: flagBot, gradY0: -poleH + 6, gradY1: -poleH + 54, texture: "fabric", lineWidth: 2.2 }
  );

  // Inner embroidered frame line
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(6, -poleH + 12);
  ctx.lineTo(fw - 14, -poleH + 21 + wind * 0.7);
  ctx.lineTo(fw - 14, -poleH + 43 + wind * 0.7);
  ctx.lineTo(6, -poleH + 48);
  ctx.closePath();
  ctx.stroke();

  if (text) {
    ctx.save();
    ctx.translate(fw * 0.43, -poleH + 31 + wind * 0.38);
    ctx.rotate(-tilt);
    drawFittedVietnameseText(ctx, text, 0, 0, fw * 0.72, {
      maxFont: 10.5,
      minFont: 7.5,
      weight: 800,
      family: '"Be Vietnam Pro", "Segoe UI", sans-serif',
      fill: textFill,
      stroke: "#180608",
      strokeWidth: 2.2,
    });
    ctx.restore();
  }
  ctx.restore();
}

/**
 * EXPRESSIVE VIETNAMESE FOLK-CARTOON HUMAN VILLAIN HEAD PAINTER (v4 — 100% HUMAN & DISTINCT!)
 *
 * Key craft upgrades:
 *  1. Strictly proportional coordinate scaling (`s = jawW / 24`) -> ZERO overflowing eyes/beards on smaller deck commanders!
 *  2. 100% natural HUMAN eyes (warm espresso, hazel, obsidian, steely grey-blue — ZERO blood-red demon eyes!).
 *  3. ZERO vampire fangs, ZERO monstrous facepaint blobs!
 *  4. Genuine individuality per historical antagonist: distinct jaw silhouettes, nose shapes, age lines,
 *     eyelid expression, hair/beard colors (black, silver-grey, chestnut, clean-shaven), scar, monocle, spectacles!
 */
export function drawTuongVillainHead(
  ctx,
  x,
  y,
  {
    skinTop = "#f4cfa6",
    skinMid = "#e2b181",
    skinBot = "#bd8352",
    faceShape = "square", // "square" | "lean" | "round_proud" | "angular_elder" | "western_long" | "youth_stern"
    tuongStyle = "veteran", // Legacy/character archetype selector for subtle human traits
    irisColor = "#3b2314", // Always warm natural human iris (never demon red!)
    browColor = "#24160e",
    hairColor = "#1f1510",
    beardStyle = "none", // "broad_general" | "silver_elder" | "thin_court" | "scar_stubble" | "three_tuft_grey" | "mongol_braid" | "ming_chevron" | "siamese_trim" | "qing_mandarin" | "french_handlebar" | "clean_stern" | "none"
    mouthStyle = "stern", // "stern" | "smirk" | "grit" | "scowl"
    noseStyle = "straight", // "broad" | "aquiline" | "straight" | "western"
    accessory = "none", // "monocle" | "round_glasses" | "cheek_scar" | "brow_scar" | "none"
    ageLines = false,
    jawW = 24,
    jawH = 24,
  } = {}
) {
  ctx.save();
  ctx.translate(x, y);
  // Proportionally scale ALL internal facial details from canonical 24px head radius!
  const scX = jawW / 24;
  const scY = jawH / 24;
  ctx.scale(scX, scY);

  // Backwards-compatible mapping if a caller uses older style tokens
  const safeIris =
    irisColor === "#ef4444" || irisColor === "#dc2626" || irisColor === "#b91c1c" || irisColor === "#991b1b"
      ? "#3b2314"
      : irisColor;

  // 1. Natural Carved Human Ears (with subtle inner ear crease!)
  for (const side of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(side * 24, 2, 5.2, 6.8, 0, 0, Math.PI * 2);
      },
      { colorTop: skinTop, colorBottom: skinBot, gradY0: -5, gradY1: 9, texture: "paper", lineWidth: 2 }
    );
    ctx.strokeStyle = "rgba(92, 50, 26, 0.42)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(side * 23.2, 2.2, 2.6, side > 0 ? -1.1 : 2.0, side > 0 ? 1.1 : 4.2);
    ctx.stroke();
  }

  // 2. Distinct Human Jaw & Face Contour!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      if (faceShape === "lean") {
        // Sharp tapered aristocratic cheekbones & pointed chin (Tô Định)
        c.moveTo(0, -24);
        c.bezierCurveTo(21, -23, 24, -8, 21, 5);
        c.bezierCurveTo(18, 17, 9, 25, -1, 25.5);
        c.bezierCurveTo(-11, 25, -19, 17, -22, 5);
        c.bezierCurveTo(-24, -8, -21, -23, 0, -24);
      } else if (faceShape === "round_proud") {
        // Full, proud, heavier imperial courtier cheeks (Tôn Sĩ Nghị)
        c.moveTo(0, -23);
        c.bezierCurveTo(24, -22, 27, -4, 25.5, 9);
        c.bezierCurveTo(24, 22, 13, 25, 0, 25);
        c.bezierCurveTo(-13, 25, -24, 22, -25.5, 9);
        c.bezierCurveTo(-27, -4, -24, -22, 0, -23);
      } else if (faceShape === "western_long") {
        // Longer angular European face with defined chin (Toàn Quyền Pháp)
        c.moveTo(0, -25);
        c.bezierCurveTo(20, -24, 22, -9, 21, 7);
        c.bezierCurveTo(19, 19, 10, 26, 0, 26.5);
        c.bezierCurveTo(-10, 26, -19, 19, -21, 7);
        c.bezierCurveTo(-22, -9, -20, -24, 0, -25);
      } else if (faceShape === "angular_elder") {
        // Lean weathered strategist face with pronounced cheek structure (Quách Quỳ / Triệu Đà)
        c.moveTo(0, -24);
        c.bezierCurveTo(22, -23, 24, -7, 22, 6);
        c.bezierCurveTo(19, 18, 11, 24, 0, 24.5);
        c.bezierCurveTo(-11, 24, -19, 18, -22, 6);
        c.bezierCurveTo(-24, -7, -22, -23, 0, -24);
      } else {
        // Strong square-jawed human military commander (Thạch Linh / Sứ Quân / Liễu Thăng / Ô Mã Nhi)
        c.moveTo(0, -24);
        c.bezierCurveTo(22, -23, 25, -8, 24, 7);
        c.bezierCurveTo(23, 19, 15, 24, 0, 24.5);
        c.bezierCurveTo(-15, 24, -23, 19, -24, 7);
        c.bezierCurveTo(-25, -8, -22, -23, 0, -24);
      }
      c.closePath();
    },
    { colorTop: skinTop, colorMid: skinMid, colorBottom: skinBot, gradY0: -24, gradY1: 26, texture: "paper", lineWidth: 2.3 }
  );

  // Subtle warm natural cheek flush & temple sideburns so every face reads unmistakably human!
  ctx.fillStyle = "rgba(186, 102, 74, 0.16)";
  ctx.beginPath();
  ctx.ellipse(-14, 5.5, 5.2, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(9.5, 5.5, 5.2, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural human sideburns framing temples
  ctx.fillStyle = hairColor;
  ctx.fillRect(-23.2, -9, 3.4, 11);
  ctx.fillRect(19.8, -9, 3.4, 11);

  // Subtle human character details (age lines, laugh/frown creases, battle scars — NEVER monster runes!)
  if (ageLines) {
    ctx.strokeStyle = "rgba(92, 54, 30, 0.42)";
    ctx.lineWidth = 1.3;
    ctx.lineCap = "round";
    ctx.beginPath();
    // Forehead creases
    ctx.moveTo(-9, -15.5);
    ctx.quadraticCurveTo(-2, -14.2, 5, -15.5);
    // Nasolabial lines
    ctx.moveTo(-11, 5);
    ctx.quadraticCurveTo(-13, 10, -11, 14);
    ctx.moveTo(5, 5);
    ctx.quadraticCurveTo(7, 10, 5, 14);
    ctx.stroke();
  }

  if (accessory === "cheek_scar" || tuongStyle === "scarred_rebel") {
    ctx.strokeStyle = "#9a4438";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-17, -3);
    ctx.lineTo(-10, 8);
    ctx.stroke();
    ctx.strokeStyle = "#f5d0c5";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(-12.5, -1.5);
    ctx.moveTo(-13.5, 4);
    ctx.lineTo(-11, 2.5);
    ctx.stroke();
  } else if (accessory === "brow_scar") {
    ctx.strokeStyle = "#9a4438";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(6, -13);
    ctx.lineTo(10, -3);
    ctx.stroke();
  }

  // 3. Expressive Natural HUMAN Eyes (white sclera + warm human iris + upper eyelid crease + catchlight!)
  const isNarrow = faceShape === "lean" || faceShape === "angular_elder" || tuongStyle === "schemer";
  const eyeRy = isNarrow ? 3.9 : 4.8;
  for (const ex of [-10.5, 4.8]) {
    ctx.fillStyle = "#fffdf6";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.ellipse(ex, -1.5, 5.2, eyeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Natural human iris looking LEFT toward the Vietnamese Hero!
    ctx.fillStyle = safeIris;
    ctx.beginPath();
    ctx.arc(ex - 1.3, -1.4, Math.min(3.1, eyeRy * 0.72), 0, Math.PI * 2);
    ctx.fill();
    // Crisp pupil
    ctx.fillStyle = "#120c08";
    ctx.beginPath();
    ctx.arc(ex - 1.5, -1.4, 1.55, 0, Math.PI * 2);
    ctx.fill();
    // Bright human specular life highlight!
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 2.5, -2.7, 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Subtle upper eyelid line & heavy-lidded glare for expressive human personality
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ex - 5.4, -1.5 - eyeRy * 0.52);
    ctx.quadraticCurveTo(ex, -1.5 - eyeRy * 1.15, ex + 5.4, -1.5 - eyeRy * 0.45);
    ctx.stroke();
  }

  // Optional Monocle (French Colonial Officer) or Round Wire Spectacles (1945 Japanese Officer)!
  if (accessory === "monocle") {
    ctx.save();
    ctx.fillStyle = "rgba(186, 230, 253, 0.25)";
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-10.5, -1.5, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Thin golden monocle chain draping to ear
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-17, 1);
    ctx.quadraticCurveTo(-20, 11, -15, 19);
    ctx.stroke();
    ctx.restore();
  } else if (accessory === "round_glasses") {
    ctx.save();
    ctx.fillStyle = "rgba(226, 232, 240, 0.22)";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.6;
    for (const gx of [-10.5, 4.8]) {
      ctx.beginPath();
      ctx.arc(gx, -1.5, 6.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-4.1, -1.8);
    ctx.lineTo(-1.6, -1.8);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Individualized Human Eyebrows
  ctx.strokeStyle = browColor;
  ctx.lineWidth = faceShape === "square" ? 3.3 : 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (faceShape === "lean") {
    // High arched scheming courtier brows (Tô Định)
    ctx.moveTo(-17, -7.5);
    ctx.quadraticCurveTo(-11, -12, -4.5, -6.5);
    ctx.moveTo(12, -8.5);
    ctx.quadraticCurveTo(5.5, -12.5, -1, -6.5);
  } else if (faceShape === "western_long") {
    // Stern horizontal aristocrat brows (Toàn Quyền Pháp)
    ctx.moveTo(-17, -8.5);
    ctx.lineTo(-4.5, -7);
    ctx.moveTo(11.5, -8.5);
    ctx.lineTo(-0.8, -7);
  } else if (faceShape === "round_proud") {
    // Raised arrogant imperial brows (Tôn Sĩ Nghị)
    ctx.moveTo(-16.5, -8.5);
    ctx.quadraticCurveTo(-10.5, -11.5, -4.5, -7);
    ctx.moveTo(11, -9);
    ctx.quadraticCurveTo(5, -11.5, -1, -7);
  } else {
    // Focused stern military eyebrows
    ctx.moveTo(-17, -9.5);
    ctx.lineTo(-4.5, -6.2);
    ctx.moveTo(11.5, -9.5);
    ctx.lineTo(-0.8, -6.2);
  }
  ctx.stroke();

  // 5. Varied Human Nose Geometry
  ctx.strokeStyle = "rgba(82, 42, 22, 0.72)";
  ctx.lineWidth = 1.65;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (noseStyle === "broad") {
    ctx.moveTo(-3.2, -3);
    ctx.lineTo(-6, 4.2);
    ctx.quadraticCurveTo(-3, 6.2, 0.2, 4.2);
  } else if (noseStyle === "aquiline" || noseStyle === "western") {
    ctx.moveTo(-2.5, -4);
    ctx.quadraticCurveTo(-6.2, 0.5, -6.6, 4.5);
    ctx.lineTo(-2.2, 5.4);
  } else {
    ctx.moveTo(-3, -2.5);
    ctx.lineTo(-5.2, 4);
    ctx.lineTo(-1.6, 4.8);
  }
  ctx.stroke();

  // 6. Natural Human Mouth Expressions (ZERO giant red blobs or fangs!)
  if (mouthStyle === "smirk") {
    ctx.strokeStyle = "#5c2a1d";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-9, 13.5);
    ctx.quadraticCurveTo(-2.5, 11.5, 3.8, 10);
    ctx.stroke();
  } else if (mouthStyle === "grit") {
    // Human gritted determination (clean flat white teeth band, ZERO fangs!)
    ctx.fillStyle = "#fffdf5";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, -9.5, 10.5, 13, 4.8, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(62, 34, 18, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, 12.9);
    ctx.lineTo(3, 12.9);
    ctx.stroke();
  } else if (mouthStyle === "scowl") {
    ctx.strokeStyle = "#5c2a1d";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-9.5, 14.2);
    ctx.quadraticCurveTo(-3, 10.2, 3.2, 14.2);
    ctx.stroke();
  } else {
    // Stern dignified human lips
    ctx.strokeStyle = "#5c2a1d";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-8.5, 12.5);
    ctx.quadraticCurveTo(-3, 11.4, 2.5, 12.8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(92, 42, 29, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5.5, 15.2);
    ctx.lineTo(-0.5, 15.2);
    ctx.stroke();
  }

  // 7. Distinct Human Mustaches & Beards (10 unique historical silhouettes!)
  ctx.fillStyle = hairColor;
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;

  if (beardStyle === "broad_general" || beardStyle === "wild_fang") {
    // Full sculpted warrior beard & mustache (Thạch Linh — powerful human bronze-age general, NO tusks!)
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.quadraticCurveTo(-19, 25, -3, 29);
    ctx.quadraticCurveTo(13, 25, 14, 8);
    ctx.quadraticCurveTo(6, 16, -3, 16.5);
    ctx.quadraticCurveTo(-12, 16, -18, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Shaped full upper mustache
    ctx.beginPath();
    ctx.moveTo(-3, 8.2);
    ctx.quadraticCurveTo(-13, 7.5, -17, 13.5);
    ctx.quadraticCurveTo(-10, 11.5, -3, 10.6);
    ctx.quadraticCurveTo(4, 11.5, 11, 13.5);
    ctx.quadraticCurveTo(7, 7.5, -3, 8.2);
    ctx.closePath();
    ctx.fill();
  } else if (beardStyle === "silver_elder") {
    // Long flowing dignified silver-grey conqueror beard (Triệu Đà!)
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(-14, 9);
    ctx.quadraticCurveTo(-3, 12, 9, 9);
    ctx.quadraticCurveTo(10, 26, -2.5, 32);
    ctx.quadraticCurveTo(-15, 26, -14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, 14);
    ctx.lineTo(-6, 26);
    ctx.moveTo(2, 14);
    ctx.lineTo(1, 26);
    ctx.stroke();
  } else if (beardStyle === "thin_court" || beardStyle === "thin_whisker") {
    // Refined long thin Han governor mustache & small neat chin goatee (Tô Định!)
    ctx.strokeStyle = hairColor;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-3, 9.2);
    ctx.quadraticCurveTo(-13, 9.5, -18, 19);
    ctx.moveTo(-3, 9.2);
    ctx.quadraticCurveTo(7, 9.5, 12, 19);
    ctx.stroke();
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-5.5, 18.5);
    ctx.lineTo(-2.8, 27);
    ctx.lineTo(0.2, 18.5);
    ctx.closePath();
    ctx.fill();
  } else if (beardStyle === "scar_stubble") {
    // Rugged short trimmed warlord beard framing strong jaw (Thủ Lĩnh 12 Sứ Quân!)
    ctx.fillStyle = "rgba(44, 28, 18, 0.36)";
    ctx.beginPath();
    ctx.moveTo(-20, 7);
    ctx.bezierCurveTo(-18, 22, -9, 25, 0, 25);
    ctx.bezierCurveTo(9, 25, 18, 22, 19, 7);
    ctx.quadraticCurveTo(0, 17, -20, 7);
    ctx.closePath();
    ctx.fill();
    // Short rough mustache
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-12, 10.5);
    ctx.quadraticCurveTo(-3, 7.2, 6, 10.5);
    ctx.quadraticCurveTo(-3, 9.8, -12, 10.5);
    ctx.closePath();
    ctx.fill();
  } else if (beardStyle === "three_tuft_grey" || beardStyle === "split_mandarin") {
    // Dignified Song Dynasty salt-and-pepper 3-strand strategist beard (Quách Quỳ!)
    ctx.fillStyle = "#52525b";
    ctx.beginPath();
    ctx.moveTo(-13, 10);
    ctx.quadraticCurveTo(-3, 13, 8, 10);
    ctx.lineTo(6, 25);
    ctx.lineTo(1, 20);
    ctx.lineTo(-2.5, 29);
    ctx.lineTo(-6, 20);
    ctx.lineTo(-11, 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (beardStyle === "mongol_braid") {
    // Distinct Mongol warrior twin drooping braided mustache & neat chin tuft (Ô Mã Nhi!)
    ctx.strokeStyle = hairColor;
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-3, 9);
    ctx.bezierCurveTo(-12, 9, -17, 15, -16, 24);
    ctx.moveTo(-3, 9);
    ctx.bezierCurveTo(6, 9, 11, 15, 10, 24);
    ctx.stroke();
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.ellipse(-3, 21, 3.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (beardStyle === "ming_chevron") {
    // Classic Ming General broad chevron mustache + trimmed royal chin beard (Liễu Thăng!)
    ctx.beginPath();
    ctx.moveTo(-3, 8.2);
    ctx.quadraticCurveTo(-13, 8, -16, 14.5);
    ctx.quadraticCurveTo(-8, 11.8, -3, 11);
    ctx.quadraticCurveTo(2, 11.8, 10, 14.5);
    ctx.quadraticCurveTo(7, 8, -3, 8.2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, 18.5);
    ctx.quadraticCurveTo(-3, 27, 3, 18.5);
    ctx.closePath();
    ctx.fill();
  } else if (beardStyle === "siamese_trim") {
    // Clean-cut dark naval commander mustache (Tướng Thủy Quân Xiêm!)
    ctx.beginPath();
    ctx.moveTo(-11, 10.6);
    ctx.quadraticCurveTo(-3, 7.6, 5, 10.6);
    ctx.lineTo(4, 12.2);
    ctx.quadraticCurveTo(-3, 10, -10, 12.2);
    ctx.closePath();
    ctx.fill();
  } else if (beardStyle === "qing_mandarin" || beardStyle === "qing_mustache") {
    // Aristocratic Manchu Qing sweeping mustache + tidy imperial soul patch (Tôn Sĩ Nghị!)
    ctx.beginPath();
    ctx.moveTo(-3, 8.5);
    ctx.quadraticCurveTo(-15, 8.5, -18.5, 18);
    ctx.quadraticCurveTo(-11, 14.2, -3, 11.4);
    ctx.quadraticCurveTo(5, 14.2, 12.5, 18);
    ctx.quadraticCurveTo(9, 8.5, -3, 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-3, 18.5, 3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (beardStyle === "french_handlebar" || beardStyle === "waxed_colonial") {
    // Curled chestnut French colonial officer handlebar mustache!
    ctx.strokeStyle = hairColor || "#6b3e22";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-3, 9.8);
    ctx.bezierCurveTo(-10, 12.5, -16, 11, -18, 6.2);
    ctx.moveTo(-3, 9.8);
    ctx.bezierCurveTo(4, 12.5, 10, 11, 12, 6.2);
    ctx.stroke();
  }
  // "clean_stern" / "none" -> cleanly shaven human jaw (e.g. 1945 Officer!)

  ctx.restore();
}

/**
 * Draws stacked hand-painted burlap sandbags with seam lines (bao cát chiến hào!)
 */
export function drawSandbagWall(ctx, startX, y, count = 6, rows = 2) {
  for (let r = rows - 1; r >= 0; r--) {
    const rowY = y - r * 11;
    const offset = r % 2 === 1 ? 10 : 0;
    const n = count - (r % 2);
    for (let i = 0; i < n; i++) {
      const bx = startX + offset + i * 21;
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.ellipse(bx, rowY, 13, 7, 0, 0, Math.PI * 2);
        },
        { colorTop: "#d9c298", colorMid: "#b39464", colorBottom: "#6e5536", gradY0: rowY - 7, gradY1: rowY + 7, texture: "fabric", lineWidth: 1.9, innerEdgeWidth: 2.4 }
      );
      // Center seam crease
      ctx.strokeStyle = "rgba(62, 34, 14, 0.4)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(bx - 7, rowY);
      ctx.lineTo(bx + 7, rowY);
      ctx.stroke();
    }
  }
}

/**
 * Draws tangled spiral barbed wire coils (dây thép gai cứ điểm!)
 */
export function drawBarbedWireCoils(ctx, startX, y, coils = 4, r = 11) {
  ctx.save();
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 2;
  for (let i = 0; i < coils; i++) {
    const cx = startX + i * (r * 1.45);
    ctx.beginPath();
    ctx.arc(cx, y, r, 0, Math.PI * 2);
    ctx.stroke();
    // Little X barbs on coil rim
    for (let b = 0; b < 3; b++) {
      const a = b * 2.1 + i;
      const bx = cx + Math.cos(a) * r;
      const by = y + Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(bx - 2.5, by - 2.5);
      ctx.lineTo(bx + 2.5, by + 2.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export { drawDongSonBrocadeLine, drawFolkSpiral };
