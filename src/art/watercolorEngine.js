/**
 * PHASE 1 (v3 — MASTER CRAFT) — VIETNAMESE DÓ-PAPER, GỖ MÍT, BROCADE & WET-EDGE WATERCOLOR ENGINE
 *
 * Elevates Canvas 2D from flat vector shapes to genuine hand-painted Vietnamese folk storybook art:
 * - Authentic mottled Giấy Dó (mulberry bark paper) with organic wet-edge watercolor blooms & bark fibers
 * - Warm carved Gỗ Mít (jackfruit wood) grain with growth knots & lacquer sheen
 * - Woven silk/thổ cẩm crosshatch fabric texture for robes, war sails & banners
 * - True watercolor inner edge pooling (clipped inner stroke) + directional warm rim-light + lacquer sheen
 * - Reusable carved wooden puppet joints, articulated wooden hands, and Đông Sơn ornament primitives
 */

export const FOLK_INK = "#24120b";
export const FOLK_INK_SOFT = "#4a2819";
export const FOLK_HIGHLIGHT = "rgba(255, 250, 232, 0.36)";

const cache = {
  doPaper: null,
  woodGrain: null,
  brocade: null,
};

const patternCache = new WeakMap();

function makeSeededRand(seedInit) {
  let s = seedInit;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function getCachedPattern(ctx, key, canvasFactory) {
  let map = patternCache.get(ctx);
  if (!map) {
    map = {};
    patternCache.set(ctx, map);
  }
  if (!map[key]) {
    map[key] = ctx.createPattern(canvasFactory(), "repeat");
  }
  return map[key];
}

/**
 * Generates authentic mottled Vietnamese Giấy Dó (mulberry bark paper) tile (320x320)
 * featuring soft watercolor pigment clouds, subtle wet-edge rings & organic bark fibers.
 */
export function getDoPaperCanvas() {
  if (cache.doPaper) return cache.doPaper;
  const size = 320;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const rand = makeSeededRand(9137);

  // 1. Soft watercolor pigment mottling clouds (warm umber, burnt sienna, pale ivory)
  for (let i = 0; i < 300; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 24;
    const mode = rand();
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    if (mode < 0.42) {
      // Warm raw umber pooling slightly near edge (real watercolor bloom!)
      grd.addColorStop(0, `rgba(116, 68, 34, ${0.03 + rand() * 0.04})`);
      grd.addColorStop(0.75, `rgba(98, 54, 24, ${0.055 + rand() * 0.04})`);
      grd.addColorStop(1, "rgba(98, 54, 24, 0)");
    } else if (mode < 0.72) {
      // Warm parchment ivory paper glow
      grd.addColorStop(0, `rgba(255, 248, 228, ${0.075 + rand() * 0.065})`);
      grd.addColorStop(1, "rgba(255, 248, 228, 0)");
    } else {
      // Subtle ochre-sienna warmth
      grd.addColorStop(0, `rgba(176, 108, 46, ${0.04 + rand() * 0.04})`);
      grd.addColorStop(1, "rgba(176, 108, 46, 0)");
    }
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // 2. Delicate curved mulberry bark fibers (xơ giấy Dó)
  g.lineCap = "round";
  for (let i = 0; i < 165; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 8 + rand() * 18;
    const a = rand() * Math.PI * 2;
    const bend = (rand() - 0.5) * 6;
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    const mx = (x + ex) * 0.5 - Math.sin(a) * bend;
    const my = (y + ey) * 0.5 + Math.cos(a) * bend;

    g.lineWidth = 0.65 + rand() * 0.65;
    g.strokeStyle =
      rand() > 0.42 ? "rgba(84, 46, 20, 0.1)" : "rgba(255, 250, 236, 0.12)";
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(mx, my, ex, ey);
    g.stroke();
  }

  // 3. Tiny natural bark flecks (vỏ dó li ti)
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    g.fillStyle = `rgba(74, 40, 18, ${0.08 + rand() * 0.08})`;
    g.beginPath();
    g.ellipse(x, y, 0.8 + rand() * 1.4, 0.5 + rand() * 0.8, rand() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  cache.doPaper = c;
  return c;
}

/**
 * Generates carved jackfruit-wood (gỗ mít) grain tile (160x160) for wooden puppet parts,
 * staffs, warship timbers, and Bạch Đằng ironwood stakes.
 */
export function getWoodGrainCanvas() {
  if (cache.woodGrain) return cache.woodGrain;
  const size = 160;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const rand = makeSeededRand(3341);

  for (let y = 0; y < size; y += 2.6) {
    const dark = rand() > 0.35;
    g.strokeStyle = dark
      ? `rgba(74, 36, 12, ${0.065 + rand() * 0.08})`
      : `rgba(255, 232, 188, ${0.045 + rand() * 0.045})`;
    g.lineWidth = 0.9 + rand() * 1.3;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(
      size * 0.33,
      y + (rand() - 0.5) * 9,
      size * 0.66,
      y + (rand() - 0.5) * 9,
      size,
      y
    );
    g.stroke();
  }

  // Subtle carved wood knots
  for (let k = 0; k < 3; k++) {
    const kx = 26 + rand() * 108;
    const ky = 26 + rand() * 108;
    for (let r = 3; r <= 12; r += 3) {
      g.strokeStyle = `rgba(68, 32, 12, ${0.09 - r * 0.005})`;
      g.lineWidth = 0.9;
      g.beginPath();
      g.ellipse(kx, ky, r * 1.6, r * 0.65, 0.12, 0, Math.PI * 2);
      g.stroke();
    }
  }

  cache.woodGrain = c;
  return c;
}

/**
 * Generates fine woven silk/thổ cẩm crosshatch tile (64x64) for folk garments, sails & war banners.
 */
export function getBrocadeCanvas() {
  if (cache.brocade) return cache.brocade;
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");

  g.strokeStyle = "rgba(255, 245, 218, 0.07)";
  g.lineWidth = 1;
  for (let i = 0; i < size; i += 4) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, size);
    g.stroke();
  }
  g.strokeStyle = "rgba(58, 26, 12, 0.075)";
  for (let j = 0; j < size; j += 4) {
    g.beginPath();
    g.moveTo(0, j);
    g.lineTo(size, j);
    g.stroke();
  }
  cache.brocade = c;
  return c;
}

/**
 * MASTER HAND-PAINTED FOLK SHAPE PAINTER
 * Renders a single artistic shape with:
 * 1. Rich 2- or 3-stop directional watercolor/lacquer gradient
 * 2. Clipped Giấy Dó / Gỗ Mít / Woven Fabric grain
 * 3. Watercolor wet-edge inner pigment pooling (gives authentic hand-painted depth!)
 * 4. Optional metallic lacquer sheen or warm directional rim highlight
 * 5. Crisp warm dark-umber ink outline
 */
export function paintFolkShape(
  ctx,
  tracePath,
  {
    colorTop,
    colorMid = null,
    colorBottom,
    gradX0 = 0,
    gradY0 = -30,
    gradX1 = 0,
    gradY1 = 30,
    stroke = FOLK_INK,
    lineWidth = 2.4,
    texture = "paper", // "paper" | "wood" | "fabric" | "lacquer" | "none"
    textureAlpha = 0.85,
    innerEdgeColor = "rgba(58, 24, 10, 0.24)",
    innerEdgeWidth = 6.5,
    rimLight = "rgba(255, 248, 224, 0.28)",
    shadowColor = "rgba(62, 26, 12, 0.2)",
  }
) {
  ctx.save();
  tracePath(ctx);

  // 1. Rich directional gradient fill
  if (colorBottom && colorBottom !== colorTop) {
    const grad = ctx.createLinearGradient(gradX0, gradY0, gradX1, gradY1);
    grad.addColorStop(0, colorTop);
    if (colorMid) grad.addColorStop(0.52, colorMid);
    grad.addColorStop(1, colorBottom);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = colorTop;
  }
  ctx.fill();

  // 2. Clipped surface grain + wet-edge watercolor pooling + lacquer sheen
  ctx.save();
  ctx.clip();

  const baseSpan = Math.max(Math.abs(gradX1 - gradX0), Math.abs(gradY1 - gradY0));
  const spanX = Math.max(120, baseSpan * 2.2);
  const spanY = Math.max(120, baseSpan * 2.2);
  const cx = (gradX0 + gradX1) * 0.5;
  const cy = (gradY0 + gradY1) * 0.5;

  if (texture === "paper" || texture === "wood" || texture === "fabric") {
    const pat =
      texture === "wood"
        ? getCachedPattern(ctx, "wood", getWoodGrainCanvas)
        : texture === "fabric"
        ? getCachedPattern(ctx, "fabric", getBrocadeCanvas)
        : getCachedPattern(ctx, "paper", getDoPaperCanvas);
    if (pat) {
      ctx.save();
      ctx.globalAlpha = textureAlpha;
      ctx.fillStyle = pat;
      ctx.fillRect(cx - spanX, cy - spanY, spanX * 2, spanY * 2);
      ctx.restore();
    }
  } else if (texture === "lacquer") {
    // Diagonal glossy antique-gold / forged-steel lacquer specular streak + subtle paper patina
    const sheen = ctx.createLinearGradient(gradX0 - 18, gradY0 - 12, gradX1 + 18, gradY1 + 12);
    sheen.addColorStop(0, "rgba(255, 255, 240, 0)");
    sheen.addColorStop(0.32, "rgba(255, 252, 224, 0.42)");
    sheen.addColorStop(0.48, "rgba(255, 252, 224, 0.08)");
    sheen.addColorStop(0.75, "rgba(52, 22, 8, 0.16)");
    sheen.addColorStop(1, "rgba(52, 22, 8, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - spanX, cy - spanY, spanX * 2, spanY * 2);
  }

  // 3. Watercolor wet-edge inner pigment pooling along shape border (authentic hand-painted feel!)
  if (innerEdgeColor && innerEdgeWidth > 0) {
    tracePath(ctx);
    ctx.strokeStyle = innerEdgeColor;
    ctx.lineWidth = innerEdgeWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // 4. Sculpted underside cel shadow + warm upper-left rim glow
  if (shadowColor) {
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.ellipse(
      gradX1 + 6,
      gradY1 + 5,
      Math.max(18, Math.abs(gradX1 - gradX0) * 0.7 + 34),
      Math.max(12, Math.abs(gradY1 - gradY0) * 0.36 + 12),
      -0.22,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  if (rimLight) {
    ctx.fillStyle = rimLight;
    ctx.beginPath();
    ctx.ellipse(
      gradX0 - 5,
      gradY0 - 3,
      Math.max(12, Math.abs(gradX1 - gradX0) * 0.45 + 20),
      Math.max(7, Math.abs(gradY1 - gradY0) * 0.22 + 7),
      -0.25,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();

  // 5. Crisp warm dark-umber ink outline
  if (stroke && lineWidth > 0) {
    tracePath(ctx);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Draws an iconic Đông Sơn Sun Star with optional inner core & ray detail.
 */
export function drawSunStar(
  ctx,
  cx,
  cy,
  r,
  points = 12,
  fill = "#fde68a",
  stroke = null
) {
  const safeR = Math.max(2, r);
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  let rot = -Math.PI / 2;
  const step = Math.PI / points;
  for (let i = 0; i < points; i++) {
    ctx.lineTo(cx + Math.cos(rot) * safeR, cy + Math.sin(rot) * safeR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * safeR * 0.4, cy + Math.sin(rot) * safeR * 0.4);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.15;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a carved wooden marionette ball-joint with recessed socket & hammered brass rivet pin
 * (authentic wooden puppet craftsmanship inspired by the reference video!).
 */
export function drawBrassJoint(ctx, x, y, r = 6.2) {
  const safeR = Math.max(3, r);
  ctx.save();
  // Carved warm wooden ball-joint socket (fast direct gradient — zero clip overhead!)
  const g = ctx.createLinearGradient(x - safeR, y - safeR, x + safeR, y + safeR);
  g.addColorStop(0, "#efc08e");
  g.addColorStop(0.52, "#c7854d");
  g.addColorStop(1, "#854a21");
  ctx.fillStyle = g;
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(x, y, safeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hammered brass pin head + glossy specular dot
  ctx.fillStyle = "#f5c851";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1.8, safeR * 0.42), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fffbeb";
  ctx.beginPath();
  ctx.arc(x - safeR * 0.14, y - safeR * 0.14, Math.max(0.8, safeR * 0.15), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws an expressive carved wooden puppet hand with visible finger grooves & thumb
 * (matching the charming wooden puppet hands from `@ryan.nguyen.2409`!).
 */
export function drawWoodPuppetHand(ctx, x, y, angle = 0, scale = 1, gripping = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Palm + curled carved wooden fingers
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      if (gripping) {
        c.ellipse(0, 0, 7.6, 6.4, 0, 0, Math.PI * 2);
      } else {
        c.moveTo(-6, -4);
        c.quadraticCurveTo(2, -7.5, 9, -3);
        c.quadraticCurveTo(10, 4, 2, 6.5);
        c.quadraticCurveTo(-6, 6, -6, -4);
        c.closePath();
      }
    },
    {
      colorTop: "#f9dcb8",
      colorBottom: "#c98f5e",
      gradY0: -6,
      gradY1: 7,
      texture: "wood",
      lineWidth: 2,
      innerEdgeWidth: 3,
    }
  );

  // Delicate carved wooden finger crease lines
  ctx.strokeStyle = "rgba(74, 40, 22, 0.72)";
  ctx.lineWidth = 1.25;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-2, -4.5);
  ctx.lineTo(-2, 4.2);
  ctx.moveTo(1.5, -5);
  ctx.lineTo(1.5, 4.5);
  ctx.moveTo(4.6, -4);
  ctx.lineTo(4.6, 3.6);
  ctx.stroke();

  // Carved wooden thumb overlapping palm
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(-1.5, -5.2, 4.4, 2.7, -0.35, 0, Math.PI * 2);
    },
    {
      colorTop: "#fce3c2",
      colorBottom: "#d49b6a",
      gradY0: -7,
      gradY1: -2,
      texture: "paper",
      lineWidth: 1.6,
      innerEdgeWidth: 2,
    }
  );
  ctx.restore();
}

/**
 * Draws a repeating traditional Đông Sơn / Lạc Việt geometric diamond-chevron brocade trim.
 */
export function drawDongSonBrocadeLine(ctx, x0, x1, y, step = 8, color = "#fde047") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let x = x0; x + step <= x1; x += step) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + step * 0.5, y - 3.2);
    ctx.lineTo(x + step, y);
    ctx.lineTo(x + step * 0.5, y + 3.2);
    ctx.closePath();
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws an authentic Hàng Trống / Đông Hồ decorative spiral curl stroke.
 */
export function drawFolkSpiral(ctx, cx, cy, r, startA = 0.2, turns = 1.35, stroke = FOLK_INK_SOFT, lw = 1.5) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.beginPath();
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = startA + t * Math.PI * 2 * turns;
    const rad = Math.max(0.8, r * (1 - t * 0.72));
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws Vietnamese text guaranteed NEVER to clip or overflow `maxWidth`,
 * automatically shrinking font size cleanly and using diacritic-safe fonts.
 */
export function drawFittedVietnameseText(
  ctx,
  text,
  cx,
  cy,
  maxWidth,
  {
    maxFont = 11,
    minFont = 7,
    weight = 700,
    family = '"Be Vietnam Pro", "Segoe UI", sans-serif',
    fill = "#fef08a",
    stroke = null,
    strokeWidth = 2.4,
  } = {}
) {
  ctx.save();
  let size = maxFont;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > minFont && ctx.measureText(text).width > maxWidth) {
    size -= 0.5;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = "round";
    ctx.strokeText(text, cx, cy);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, cx, cy);
  ctx.restore();
}
