import {
  FOLK_INK,
  FOLK_INK_SOFT,
  paintFolkShape,
  roundRectPath,
  drawSunStar,
  drawBrassJoint,
  drawWoodPuppetHand,
  drawDongSonBrocadeLine,
  drawFolkSpiral,
} from "./watercolorEngine.js";
import { drawCartoonEnemy } from "./cartoonEnemies.js";

export { drawCartoonEnemy };

/**
 * PHASE 1 (v3 — MASTER CRAFT) — VIETNAMESE FOLK-CARTOON WOODEN MARIONETTE HEROES
 *
 * Every hero has an unmistakable silhouette, authentic Vietnamese historical/mythological attire,
 * carved jackfruit-wood ball joints with brass pins, sculpted wooden hands, wet-edge Giấy Dó
 * watercolor shading, expressive multi-layered eyes, and genuine marionette eyelet anchors.
 */

export function drawEyelet(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = "#f7cb5e";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, 2.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#4a2510";
  ctx.beginPath();
  ctx.arc(x, y, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPaintedLimb(
  ctx,
  x,
  y,
  angle,
  upperLen,
  lowerLen,
  {
    upperTop,
    upperBot,
    lowerTop,
    lowerBot,
    hasRattanWrap = false,
    greaveHighlight = false,
    bootTop = null,
    bootBot = "#381c0e",
    handAngle = null,
  }
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Upper carved wood / armored thigh segment (tapered silhouette!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-7, -2);
      c.lineTo(7, -2);
      c.lineTo(5.6, upperLen + 2);
      c.lineTo(-5.6, upperLen + 2);
      c.closePath();
    },
    {
      colorTop: upperTop,
      colorBottom: upperBot,
      gradY0: -2,
      gradY1: upperLen + 2,
      texture: "wood",
      lineWidth: 2.2,
      innerEdgeWidth: 3.8,
    }
  );

  // Authentic carved wooden marionette ball-joint + hammered brass pin!
  drawBrassJoint(ctx, 0, upperLen, 5.8);

  // Lower segment
  ctx.translate(0, upperLen);
  ctx.rotate(0.22);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-5.8, 0);
      c.lineTo(5.8, 0);
      c.lineTo(4.6, lowerLen);
      c.lineTo(-4.6, lowerLen);
      c.closePath();
    },
    {
      colorTop: lowerTop,
      colorBottom: lowerBot,
      gradY0: 0,
      gradY1: lowerLen,
      texture: greaveHighlight ? "lacquer" : "wood",
      lineWidth: 2.2,
      innerEdgeWidth: 3.5,
    }
  );

  // Traditional woven rattan shin wraps (xà cạp cổ) for Sơn Tinh
  if (hasRattanWrap) {
    ctx.strokeStyle = "#f7d996";
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    for (let ry = 3; ry <= lowerLen - 5; ry += 5.5) {
      ctx.moveTo(-4.8, ry);
      ctx.lineTo(4.8, ry + 3.5);
      ctx.moveTo(4.8, ry);
      ctx.lineTo(-4.8, ry + 3.5);
    }
    ctx.stroke();
  }

  // Embossed gold knee-guard strip on imperial general armor
  if (greaveHighlight) {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, lowerLen - 3);
    ctx.stroke();
  }

  // Embroidered boot / mountain sandal
  if (bootTop) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-5.5, lowerLen - 2);
        c.quadraticCurveTo(4, lowerLen - 4, 12, lowerLen + 1.5);
        c.quadraticCurveTo(13, lowerLen + 6.5, 4, lowerLen + 6.5);
        c.lineTo(-6, lowerLen + 5.5);
        c.closePath();
      },
      {
        colorTop: bootTop,
        colorBottom: bootBot,
        gradY0: lowerLen - 4,
        gradY1: lowerLen + 7,
        texture: "wood",
        lineWidth: 2.1,
        innerEdgeWidth: 3,
      }
    );
    // Gold toe trim
    ctx.strokeStyle = "#f7cb5e";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(4, lowerLen + 0.5);
    ctx.lineTo(10.5, lowerLen + 2.5);
    ctx.stroke();
  } else if (handAngle !== null) {
    drawWoodPuppetHand(ctx, 0, lowerLen + 1, handAngle, 0.86, false);
  }
  ctx.restore();
}

/**
 * MASTER EXPRESSIVE CHIBI-FOLK FACE PAINTER
 * Warm mottled Dó-paper skin, forehead hair shadow, multi-layer dimensional eyes
 * (with Đông Sơn sun-iris flare on epic!), sculpted rosy cheeks, delicate lashes,
 * and character-defining brows & royal/mythic beards.
 */
export function drawFolkHeroFace(
  ctx,
  {
    expression = "happy",
    now = 0,
    faceDir = 1,
    skinTop = "#f0c89a",
    skinMid = "#e0ac79",
    skinBot = "#c28654",
    eyeColor = "#33190c",
    eyeGlow = false,
    tuongBrows = false,
    mustacheStyle = "none", // "none" | "water_lord" | "general"
    earringColor = null,
    blushAlpha = 0.24,
    masculineJaw = true,
  }
) {
  const blinkCycle = (now % 3600) / 3600;
  const isBlinking = expression === "happy" && blinkCycle > 0.962;

  // 1. Sculpted wooden puppet ears + optional traditional earring
  for (const side of [-1, 1]) {
    const ex = side < 0 ? -28 : 27;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(ex, 4, 7.2, 8.6, side * 0.14, 0, Math.PI * 2);
      },
      {
        colorTop: skinTop,
        colorBottom: skinBot,
        gradY0: -5,
        gradY1: 13,
        texture: "paper",
        lineWidth: 2.3,
        innerEdgeWidth: 3.2,
      }
    );
    ctx.strokeStyle = "rgba(110, 56, 28, 0.58)";
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(ex - side * 1.4, 4.5, 3.5, 0.35, Math.PI * 1.35);
    ctx.stroke();

    if (earringColor) {
      ctx.fillStyle = earringColor;
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(ex + side * 1.2, 12.2, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 2. Sculpted Masculine Chibi-Hero Head Contour (stronger jaw & confident heroic chin!)
  const headPath = (c) => {
    c.beginPath();
    c.moveTo(0, -27);
    c.bezierCurveTo(23, -27, 29.5, -13, 28.5, 4);
    if (masculineJaw) {
      c.bezierCurveTo(27.5, 17, 18, 25.5, 6, 27.5);
      c.lineTo(-6, 27.5);
      c.bezierCurveTo(-18, 25.5, -27.5, 17, -28.5, 4);
    } else {
      c.bezierCurveTo(28, 20, 16, 28, 0, 28);
      c.bezierCurveTo(-16, 28, -28, 20, -29, 4);
    }
    c.bezierCurveTo(-29.5, -13, -23, -27, 0, -27);
    c.closePath();
  };

  paintFolkShape(ctx, headPath, {
    colorTop: skinTop,
    colorMid: skinMid,
    colorBottom: skinBot,
    gradX0: -10 * faceDir,
    gradY0: -27,
    gradX1: 10 * faceDir,
    gradY1: 28,
    texture: "paper",
    textureAlpha: 0.92,
    lineWidth: 2.6,
    innerEdgeColor: "rgba(126, 62, 28, 0.25)",
    innerEdgeWidth: 6.5,
    rimLight: "rgba(255, 252, 238, 0.36)",
    shadowColor: "rgba(136, 68, 32, 0.16)",
  });

  // Subtle forehead cast shadow directly beneath hair bangs/helmet rim
  ctx.save();
  headPath(ctx);
  ctx.clip();
  const browShade = ctx.createLinearGradient(0, -26, 0, -6);
  browShade.addColorStop(0, "rgba(84, 38, 18, 0.26)");
  browShade.addColorStop(1, "rgba(84, 38, 18, 0)");
  ctx.fillStyle = browShade;
  ctx.fillRect(-32, -28, 64, 22);
  ctx.restore();

  // 3. Subtle Warm Healthy Warrior Cheek Tint (natural warm glow, NOT heavy anime-girl pink blush!)
  const drawBlush = (bx, by) => {
    const rg = ctx.createRadialGradient(bx, by, 1, bx, by, 8.5);
    rg.addColorStop(0, `rgba(208, 92, 68, ${blushAlpha})`);
    rg.addColorStop(0.65, `rgba(208, 102, 74, ${blushAlpha * 0.42})`);
    rg.addColorStop(1, "rgba(208, 92, 68, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(-15 + faceDir * 2.4, 9.5);
  drawBlush(15 + faceDir * 2.4, 9.5);

  // Subtle theatrical Tuồng crimson eye-corner makeup accent on Thủy Tinh
  if (tuongBrows) {
    ctx.save();
    ctx.strokeStyle = "rgba(196, 44, 32, 0.55)";
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-18, -1);
    ctx.quadraticCurveTo(-24, -4, -22, -9);
    ctx.moveTo(16, -1);
    ctx.quadraticCurveTo(22, -4, 20, -9);
    ctx.stroke();
    ctx.restore();
  }

  // Delicate cartoon nose curve + subtle bridge highlight
  ctx.strokeStyle = "rgba(110, 56, 26, 0.68)";
  ctx.lineWidth = 1.75;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(
    2.2 * faceDir,
    5.4,
    2.7,
    faceDir > 0 ? -0.5 : Math.PI - 0.65,
    faceDir > 0 ? 1.15 : Math.PI + 0.9
  );
  ctx.stroke();

  // 4. Expressive Multi-Layer Dimensional Eyes!
  const ex1 = -9.5 + faceDir * 3;
  const ex2 = 10.5 + faceDir * 3;
  const ey = 0.2;

  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";

  if (expression === "hurt") {
    ctx.beginPath();
    ctx.moveTo(ex1 - 4.8, ey - 4.2);
    ctx.lineTo(ex1 + 3.6, ey);
    ctx.lineTo(ex1 - 4.8, ey + 4.2);
    ctx.moveTo(ex2 + 4.8, ey - 4.2);
    ctx.lineTo(ex2 - 3.6, ey);
    ctx.lineTo(ex2 + 4.8, ey + 4.2);
    ctx.stroke();
  } else if (isBlinking) {
    ctx.beginPath();
    ctx.arc(ex1, ey + 1.2, 5.8, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex2, ey + 1.2, 5.8, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    const drawRichEye = (ex, side) => {
      // Strong Bold Masculine Hero Eyes (slightly sharper almond contour, NO girly cat-eye wing!)
      const scGrad = ctx.createLinearGradient(ex, ey - 6, ex, ey + 6);
      scGrad.addColorStop(0, "#e2d4bc");
      scGrad.addColorStop(0.32, "#fffdf6");
      scGrad.addColorStop(1, "#fffcf2");
      ctx.fillStyle = scGrad;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 6.2, 6.0, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris (Epic mode ignites a glowing Đông Sơn Sun Star inside the eye)
      if (expression === "epic" || eyeGlow) {
        const ig = ctx.createRadialGradient(ex, ey, 1, ex, ey, 4.9);
        ig.addColorStop(0, "#fffbeb");
        ig.addColorStop(0.5, "#facc15");
        ig.addColorStop(0.85, "#ea580c");
        ig.addColorStop(1, "#451a03");
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.arc(ex + faceDir * 0.7, ey, 4.8, 0, Math.PI * 2);
        ctx.fill();
        drawSunStar(ctx, ex + faceDir * 0.7, ey, 4.0, 10, "#fffdf2", "#b45309");
      } else {
        const ix = ex + faceDir * 1.1;
        const ig = ctx.createLinearGradient(ix, ey - 4.8, ix, ey + 4.8);
        ig.addColorStop(0, "#140804");
        ig.addColorStop(0.55, eyeColor);
        ig.addColorStop(1, "#8c5228");
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.ellipse(ix, ey + 0.2, 4.0, 4.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Deep resolute pupil
        ctx.fillStyle = "#120704";
        ctx.beginPath();
        ctx.arc(ix + faceDir * 0.2, ey + 0.2, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Crisp focused catchlight (single crisp highlight, avoiding overly sparkly shojo eyes!)
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ix + faceDir * 1.3, ey - 1.7, 1.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bold Straight-Top Masculine Upper Brow-Lid Line (NO curved feminine eyelash flick!)
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(ex - 6.6, ey - 1.2);
      ctx.quadraticCurveTo(ex, ey - 7.4, ex + 6.6, ey - 1.2);
      ctx.stroke();
      // Subtle lower eye rim
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 6.1, 6.0, 0, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    };

    drawRichEye(ex1, -1);
    drawRichEye(ex2, 1);
  }

  // 5. Stylized Eyebrows
  if (tuongBrows) {
    for (const [bx, s] of [
      [ex1, -1],
      [ex2, 1],
    ]) {
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(bx - s * 5.5, ey - 6);
          c.quadraticCurveTo(bx + s * 4, ey - 16.5, bx + s * 13, ey - 14);
          c.quadraticCurveTo(bx + s * 7.5, ey - 9, bx + s * 10, ey - 6);
          c.quadraticCurveTo(bx + s * 2, ey - 8, bx - s * 5, ey - 5);
          c.closePath();
        },
        {
          colorTop: "#ef4444",
          colorBottom: "#991b1b",
          gradY0: ey - 16,
          gradY1: ey - 5,
          texture: "paper",
          lineWidth: 1.6,
          innerEdgeWidth: 2,
        }
      );
      // Gold flame streak inside Tuồng brow
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx - s * 2, ey - 8);
      ctx.quadraticCurveTo(bx + s * 4, ey - 13, bx + s * 10, ey - 12);
      ctx.stroke();
    }
  } else {
    // Thick, Confident Masculine Sword-Shaped Eyebrows (Lông Mày Kiếm Rậm!)
    ctx.fillStyle = "#1c0e07";
    const fierce = expression === "battle" || expression === "epic";
    for (const [bx, s] of [
      [ex1, -1],
      [ex2, 1],
    ]) {
      ctx.beginPath();
      if (fierce) {
        ctx.moveTo(bx + s * 8.5, ey - 12.6);
        ctx.lineTo(bx - s * 6.2, ey - 7.8);
        ctx.lineTo(bx - s * 5.0, ey - 4.8);
        ctx.lineTo(bx + s * 9.0, ey - 8.6);
      } else {
        // Bold confident straight-angled heroic warrior brows even when smiling!
        ctx.moveTo(bx - s * 6.2, ey - 8.2);
        ctx.lineTo(bx + s * 8.0, ey - 11.4);
        ctx.lineTo(bx + s * 8.5, ey - 8.0);
        ctx.lineTo(bx - s * 5.5, ey - 5.6);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  // 6. Expressive Heroic Mouth
  const mx = 2 * faceDir;
  const my = 13.6;
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 2.3;
  if (expression === "hurt") {
    ctx.fillStyle = "#8a1c1c";
    ctx.beginPath();
    ctx.ellipse(mx, my + 1.5, 4.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === "battle" || expression === "epic") {
    ctx.fillStyle = "#9c221d";
    ctx.beginPath();
    ctx.arc(mx, my - 1.5, 7, 0.06 * Math.PI, 0.94 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fffdf7";
    ctx.fillRect(mx - 4.8, my - 1.2, 9.6, 2.6);
  } else {
    // Confident heroic asymmetric boyish grin (nụ cười hào sảng nam tính!)
    ctx.beginPath();
    ctx.moveTo(mx - 6.2, my - 0.2);
    ctx.quadraticCurveTo(mx + 1 * faceDir, my + 3.4, mx + 7.4 * faceDir, my - 2.4);
    ctx.stroke();
  }

  // 7. Character-Defining Royal Mustache / Mythic Beard!
  if (mustacheStyle === "general") {
    // Noble sweeping royal Vietnamese general mustache + sculpted imperial goatee (Ngô Quyền!)
    ctx.fillStyle = "#1f1009";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx, my - 3.8);
    ctx.bezierCurveTo(mx - 6, my - 5.5, mx - 12, my - 2, mx - 15.5, my + 3.2);
    ctx.quadraticCurveTo(mx - 8, my + 1.4, mx, my - 1.2);
    ctx.quadraticCurveTo(mx + 8, my + 1.4, mx + 15.5, my + 3.2);
    ctx.bezierCurveTo(mx + 12, my - 2, mx + 6, my - 5.5, mx, my - 3.8);
    ctx.closePath();
    ctx.fill();

    // Sculpted pointed general beard + subtle highlight strand
    ctx.beginPath();
    ctx.moveTo(mx - 5, my + 6.5);
    ctx.quadraticCurveTo(mx, my + 19, mx + 5, my + 6.5);
    ctx.quadraticCurveTo(mx, my + 9.2, mx - 5, my + 6.5);
    ctx.closePath();
    ctx.fill();
  } else if (mustacheStyle === "water_lord") {
    // Layered Hàng Trống curled sea-foam dragon beard & whiskers (Thủy Tinh!)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(mx - 20, my - 1);
        c.bezierCurveTo(mx - 25, my + 15, mx - 14, my + 27, mx - 3, my + 31);
        c.bezierCurveTo(mx + 10, my + 27, mx + 22, my + 16, mx + 20, my + 1);
        c.quadraticCurveTo(mx + 8, my + 10, mx - 2, my + 9);
        c.quadraticCurveTo(mx - 12, my + 8, mx - 20, my - 1);
        c.closePath();
      },
      {
        colorTop: "#f0fdff",
        colorMid: "#bae6fd",
        colorBottom: "#67b9cf",
        gradY0: my,
        gradY1: my + 31,
        texture: "paper",
        lineWidth: 2.2,
        innerEdgeWidth: 3.5,
      }
    );
    drawFolkSpiral(ctx, mx - 8, my + 18, 5.5, 0.3, 1.2, "#1c6b82", 1.3);
    drawFolkSpiral(ctx, mx + 7, my + 17, 5, 1.4, 1.2, "#1c6b82", 1.3);

    // Sweeping curling ocean-dragon mustache
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(mx, my - 4.5);
        c.bezierCurveTo(mx - 10, my - 6.5, mx - 18, my - 2, mx - 22, my + 5);
        c.quadraticCurveTo(mx - 10, my + 3, mx, my - 0.5);
        c.quadraticCurveTo(mx + 10, my + 3, mx + 20, my + 5);
        c.bezierCurveTo(mx + 16, my - 2, mx + 9, my - 6.5, mx, my - 4.5);
        c.closePath();
      },
      {
        colorTop: "#ffffff",
        colorBottom: "#a5e3f0",
        gradY0: my - 5,
        gradY1: my + 5,
        texture: "paper",
        lineWidth: 1.9,
        innerEdgeWidth: 2,
      }
    );
  }
}

/**
 * =========================================================================
 * 1. SƠN TINH — TẢN VIÊN SƠN THÁNH (Master Folk-Cartoon Wooden Marionette)
 * =========================================================================
 */
export function drawSonTinhCartoon(ctx, state, now) {
  const {
    x = 240,
    y = 320,
    scale = 1,
    tilt = 0,
    aimAngle = -0.1,
    runPhase = 0,
    squashX = 1,
    squashY = 1,
    expression = "happy",
    recoil = 0,
    staffPowered = false,
  } = state;

  const legA = Math.sin(runPhase) * 0.55;
  const legB = Math.sin(runPhase + Math.PI) * 0.55;
  const wind = Math.sin(now * 0.0075) * 7;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * squashX, scale * squashY);
  ctx.rotate(tilt);

  // 1. Flowing Double-Layer Crimson & Gold Brocade Scarf with Knotted Gold Tassels!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-10, -28);
      c.bezierCurveTo(-34, -42 + wind * 0.5, -56, -34 + wind * 0.8, -80, -20 + wind);
      c.lineTo(-70, -4 + wind);
      c.bezierCurveTo(-48, -16 + wind * 0.6, -28, -19 + wind * 0.3, -10, -14);
      c.closePath();
    },
    {
      colorTop: "#e64833",
      colorMid: "#c22b1e",
      colorBottom: "#7d1712",
      gradX0: -10,
      gradY0: -34,
      gradX1: -78,
      gradY1: -4,
      texture: "fabric",
      lineWidth: 2.4,
      innerEdgeWidth: 4.5,
    }
  );
  // Gold embroidered scarf border & dangling tassel knots
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, -24);
  ctx.quadraticCurveTo(-46, -32 + wind * 0.65, -74, -17 + wind * 0.92);
  ctx.stroke();

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -20);
      c.quadraticCurveTo(-38, -10 - wind * 0.5, -66, 5 - wind * 0.85);
      c.lineTo(-56, 13 - wind * 0.85);
      c.quadraticCurveTo(-30, -1 - wind * 0.4, -10, -10);
      c.closePath();
    },
    {
      colorTop: "#fae08c",
      colorBottom: "#b87018",
      gradY0: -18,
      gradY1: 13,
      texture: "fabric",
      lineWidth: 2,
      innerEdgeWidth: 3.2,
    }
  );

  // 2. Articulated Carved Jackfruit-Wood Legs with Rattan Shin Wraps (Xà Cạp) & Sandals
  drawPaintedLimb(ctx, -7.5, 6, legB, 18, 17, {
    upperTop: "#7d4f2a",
    upperBot: "#4a2a12",
    lowerTop: "#ad7342",
    lowerBot: "#6e421f",
    hasRattanWrap: true,
    bootTop: "#94572c",
  });
  drawPaintedLimb(ctx, 7.5, 6, legA, 18, 17, {
    upperTop: "#966136",
    upperBot: "#5c3619",
    lowerTop: "#c48752",
    lowerBot: "#7d4d24",
    hasRattanWrap: true,
    bootTop: "#ad6a38",
  });

  // 3. Back Carved-Wood Arm with Wooden Puppet Hand
  drawPaintedLimb(ctx, -17, -21, -0.44 + Math.sin(runPhase) * 0.24, 14, 13, {
    upperTop: "#8f5930",
    upperBot: "#5a3216",
    lowerTop: "#f0c294",
    lowerBot: "#c48a58",
    handAngle: 0.4,
  });

  // 4. Broad Athletic Masculine Lạc Việt Mountain-Warrior Torso (Strong Broad Shoulders!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-25, -29);
      c.lineTo(25, -29);
      c.lineTo(19, 9);
      c.lineTo(-19, 9);
      c.closePath();
    },
    {
      colorTop: "#2b8a7c",
      colorMid: "#1c6359",
      colorBottom: "#103b36",
      gradY0: -29,
      gradY1: 9,
      texture: "fabric",
      lineWidth: 2.6,
      innerEdgeWidth: 5,
    }
  );

  // Rugged Bronze-Leather Mountain Warrior Armor Vest (Áo Giáp Da Thợ Săn Núi Tản!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-21, -28);
      c.lineTo(21, -28);
      c.lineTo(16, 3);
      c.lineTo(-16, 3);
      c.closePath();
    },
    {
      colorTop: "#b8703b",
      colorMid: "#8c4e22",
      colorBottom: "#592d10",
      gradY0: -28,
      gradY1: 3,
      texture: "wood",
      lineWidth: 2.2,
      innerEdgeWidth: 3.8,
    }
  );
  // Diagonal cross-straps holding the Đông Sơn chest mirror
  ctx.strokeStyle = "#4d2712";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-15, -24);
  ctx.lineTo(14, 1);
  ctx.moveTo(15, -24);
  ctx.lineTo(-14, 1);
  ctx.stroke();

  // Embossed Antique Bronze Hộ Tâm Kính (Đông Sơn Sun Chest Mirror!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(1, -13, 10.2, 0, Math.PI * 2);
    },
    {
      colorTop: "#fef08a",
      colorMid: "#e6a735",
      colorBottom: "#9e5c12",
      gradX0: -8,
      gradY0: -22,
      gradX1: 10,
      gradY1: -3,
      texture: "lacquer",
      lineWidth: 2.1,
      innerEdgeWidth: 2.8,
    }
  );
  drawSunStar(ctx, 1, -13, 6.8, 10, "#852214", "#fde047");

  // Pleated Lạc Việt Brocade Waist Sash + Swaying War-Kilt Tassets & Golden Bell Charm!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -21, 0, 42, 8.5, 3.5),
    {
      colorTop: "#6b3818",
      colorBottom: "#381b0a",
      gradY0: 0,
      gradY1: 8.5,
      texture: "wood",
      lineWidth: 2.2,
      innerEdgeWidth: 2.8,
    }
  );
  drawDongSonBrocadeLine(ctx, -18, 18, 4.2, 7.2, "#fde047");

  // Side hip tassets + central crimson-gold brocade flap swaying subtly with stride
  const kiltSway = Math.sin(runPhase) * 2.5;
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-18, 8);
      c.lineTo(-7, 8);
      c.lineTo(-9, 19);
      c.lineTo(-20, 17);
      c.closePath();
    },
    { colorTop: "#278577", colorBottom: "#144f47", gradY0: 8, gradY1: 19, texture: "fabric", lineWidth: 1.9 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(7, 8);
      c.lineTo(18, 8);
      c.lineTo(20, 17);
      c.lineTo(9, 19);
      c.closePath();
    },
    { colorTop: "#278577", colorBottom: "#144f47", gradY0: 8, gradY1: 19, texture: "fabric", lineWidth: 1.9 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-7.5, 8);
      c.lineTo(8.5, 8);
      c.lineTo(7 + kiltSway * 0.5, 21);
      c.lineTo(0.5 + kiltSway, 26);
      c.lineTo(-6 + kiltSway * 0.5, 21);
      c.closePath();
    },
    {
      colorTop: "#e04431",
      colorBottom: "#851812",
      gradY0: 8,
      gradY1: 26,
      texture: "fabric",
      lineWidth: 2.1,
      innerEdgeWidth: 3.5,
    }
  );
  drawDongSonBrocadeLine(ctx, -4.5, 5.5, 16, 5, "#fde047");

  // Soft Mountain-Fur / Woven Leaf Mantle Draped Over Shoulders (Hùng Vương Era Touch!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-25, -24);
      c.quadraticCurveTo(-18, -33, 0, -32);
      c.quadraticCurveTo(18, -33, 25, -24);
      c.quadraticCurveTo(14, -18, 8, -21);
      c.quadraticCurveTo(0, -16, -8, -21);
      c.quadraticCurveTo(-14, -18, -25, -24);
      c.closePath();
    },
    {
      colorTop: "#f5e3be",
      colorMid: "#d9b782",
      colorBottom: "#a37846",
      gradY0: -33,
      gradY1: -16,
      texture: "paper",
      lineWidth: 2.2,
      innerEdgeWidth: 3.5,
    }
  );
  // Crimson scarf knot collar over mantle
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(0, -27.5, 16, 5.5, 0, 0, Math.PI * 2);
    },
    { colorTop: "#e34a36", colorBottom: "#941d15", gradY0: -32, gradY1: -22, texture: "fabric", lineWidth: 2 }
  );

  // 5. Handsome Masculine Warrior Head + Short Spiky Lạc Việt Hair & Bold Đông Sơn Crown!
  ctx.save();
  ctx.translate(2, -53);

  // Short Rugged Warrior Nape Hair Tufts (NO long feminine ponytail!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-24, -14);
      c.lineTo(-35, -7);
      c.lineTo(-28, -2);
      c.lineTo(-36, 4);
      c.lineTo(-24, 9);
      c.lineTo(-16, 4);
      c.closePath();
    },
    { colorTop: "#2e1b12", colorBottom: "#140a06", gradY0: -14, gradY1: 10, texture: "paper", lineWidth: 2.2 }
  );

  // 5 Bold Masculine Lạc Việt Eagle/Lạc Plumes (strong bronze-gold & deep emerald mountain warrior crest!)
  const feathers = [
    { ang: -0.68, len: 25, w: 6.4 },
    { ang: -0.34, len: 34, w: 7.8 },
    { ang: 0.0, len: 42, w: 9.2 },
    { ang: 0.34, len: 34, w: 7.8 },
    { ang: 0.68, len: 25, w: 6.4 },
  ];
  for (let fi = 0; fi < feathers.length; fi++) {
    const f = feathers[fi];
    const flutter = Math.sin(now * 0.006 + fi * 0.7) * 0.03;
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(f.ang + flutter);
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(0, 4);
        c.quadraticCurveTo(-f.w, -f.len * 0.56, 0, -f.len);
        c.quadraticCurveTo(f.w, -f.len * 0.56, 0, 4);
        c.closePath();
      },
      {
        colorTop: "#f7e3b5",
        colorMid: "#c9954c",
        colorBottom: "#7a491c",
        gradY0: -f.len,
        gradY1: 4,
        texture: "paper",
        lineWidth: 2.0,
        innerEdgeWidth: 2.8,
      }
    );
    ctx.strokeStyle = "#5c3412";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -f.len * 0.86);
    ctx.stroke();
    // Bold deep-teal warrior feather tip mark
    ctx.fillStyle = "#115e59";
    ctx.beginPath();
    ctx.ellipse(0, -f.len * 0.74, f.w * 0.44, f.len * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, -f.len * 0.74, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sun-kissed Masculine Mountain Warrior Face (NO earrings, subtle warm cheek tint, bold sword brows!)
  drawFolkHeroFace(ctx, {
    expression,
    now,
    faceDir: 1,
    skinTop: "#f0c495",
    skinMid: "#dfa773",
    skinBot: "#be804e",
    earringColor: null,
    blushAlpha: 0.2,
    masculineJaw: true,
  });

  // Short Spiky Dynamic Masculine Hair Bangs & Clean Sideburns (NO cheek-framing girl locks!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -6, 29, Math.PI * 1.04, Math.PI * 1.96);
      c.lineTo(27, -2);
      c.lineTo(22, -9);
      c.lineTo(15, -4);
      c.lineTo(9, -15);
      c.lineTo(0, -6);
      c.lineTo(-9, -16);
      c.lineTo(-17, -6);
      c.lineTo(-24, -10);
      c.lineTo(-27, -2);
      c.closePath();
    },
    { colorTop: "#2e1b12", colorBottom: "#140a06", gradY0: -29, gradY1: -2, texture: "paper", lineWidth: 2.2 }
  );

  // Embossed Winged Antique Bronze Đông Sơn Crown Diadem + Glowing Mountain-Jade Medallion!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-31, -17);
      c.lineTo(-27, -25);
      c.lineTo(27, -25);
      c.lineTo(31, -17);
      c.quadraticCurveTo(0, -13, -31, -17);
      c.closePath();
    },
    {
      colorTop: "#fef08a",
      colorMid: "#e6a735",
      colorBottom: "#9e5c12",
      gradY0: -25,
      gradY1: -14,
      texture: "lacquer",
      lineWidth: 2.2,
      innerEdgeWidth: 2.8,
    }
  );
  drawDongSonBrocadeLine(ctx, -22, 22, -19.5, 7.2, "#7c2d12");

  // Raised Central Crown Crest + Glowing Jade Jewel
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-8.5, -22);
      c.lineTo(2, -36);
      c.lineTo(12.5, -22);
      c.lineTo(2, -13);
      c.closePath();
    },
    {
      colorTop: "#fef08a",
      colorBottom: "#a86214",
      gradY0: -36,
      gradY1: -13,
      texture: "lacquer",
      lineWidth: 2.1,
    }
  );
  ctx.fillStyle = "#5eead4";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(2, -21.5, 4.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0.5, -23, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Brass marionette string eyelet atop crown peak
  drawEyelet(ctx, 2, -37.5);
  ctx.restore(); // end head

  // 6. Front Aiming Wooden Arm + Carved Wooden Hands Wielding GẬY NGỌC TẢN VIÊN!
  ctx.save();
  ctx.translate(11, -17);
  ctx.rotate(aimAngle - tilt);
  const rx = -recoil * 7.5;

  // Carved wooden forearm + brass shoulder & wrist joints
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, rx - 4, -6.5, 27, 13, 6.5),
    {
      colorTop: "#c98a52",
      colorBottom: "#7a461e",
      gradY0: -6.5,
      gradY1: 6.5,
      texture: "wood",
      lineWidth: 2.3,
      innerEdgeWidth: 3.5,
    }
  );
  drawBrassJoint(ctx, 0, 0, 4.8);

  // Flowing 3-strand crimson silk tassel hanging below dragon socket
  const ts = Math.sin(now * 0.011) * 5;
  ctx.lineCap = "round";
  for (let t = -1; t <= 1; t++) {
    ctx.strokeStyle = t === 0 ? "#ef4444" : "#b91c1c";
    ctx.lineWidth = t === 0 ? 3.2 : 2.1;
    ctx.beginPath();
    ctx.moveTo(rx + 37, 4);
    ctx.quadraticCurveTo(rx + 34 + ts + t * 3, 16, rx + 30 + ts * 1.3 + t * 5, 27);
    ctx.stroke();
  }
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(rx + 37, 5, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Carved Gnarled Mountain-Ironwood Staff Shaft bound with Gold Filigree Rings!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, rx - 16, -4, 62, 8, 3.6),
    {
      colorTop: "#94592a",
      colorBottom: "#4a270e",
      gradY0: -4,
      gradY1: 4,
      texture: "wood",
      lineWidth: 2.2,
      innerEdgeWidth: 2.6,
    }
  );
  // Gold filigree binding bands along shaft
  ctx.fillStyle = "#f7cb5e";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.3;
  for (const bx of [-8, 12, 31]) {
    ctx.fillRect(rx + bx, -4.4, 3.8, 8.8);
    ctx.strokeRect(rx + bx, -4.4, 3.8, 8.8);
  }

  // Ornate Sculpted Golden Dragon-Claw Socket clutching the Jade Crystal
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(rx + 35, -9.5);
      c.quadraticCurveTo(rx + 45, -14, rx + 51, -10.5);
      c.lineTo(rx + 46, -4);
      c.lineTo(rx + 46, 4);
      c.lineTo(rx + 51, 10.5);
      c.quadraticCurveTo(rx + 45, 14, rx + 35, 9.5);
      c.closePath();
    },
    {
      colorTop: "#fef08a",
      colorBottom: "#a86214",
      gradY0: -12,
      gradY1: 12,
      texture: "lacquer",
      lineWidth: 2.1,
    }
  );

  // Faceted Radiant Emerald Mountain Crystal Tip (Ngọc Tản Viên) + Orbiting Spirit Motes!
  ctx.save();
  if (staffPowered) {
    ctx.shadowColor = "#7ae5d3";
    ctx.shadowBlur = 20;
  }
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(rx + 46, -10.5);
      c.lineTo(rx + 70, 0);
      c.lineTo(rx + 46, 10.5);
      c.lineTo(rx + 40, 0);
      c.closePath();
    },
    {
      colorTop: "#ccfbf1",
      colorMid: "#2dd4bf",
      colorBottom: "#115e59",
      gradY0: -10.5,
      gradY1: 10.5,
      texture: "none",
      lineWidth: 2.2,
    }
  );
  // Crisp inner crystal facet gleam
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.moveTo(rx + 47, -6);
  ctx.lineTo(rx + 64, -0.5);
  ctx.lineTo(rx + 47, 0);
  ctx.closePath();
  ctx.fill();

  // Two delicate orbiting jade-gold spirit sparkles around staff gem
  for (let sp = 0; sp < 2; sp++) {
    const sa = now * 0.005 + sp * Math.PI;
    const sx = rx + 56 + Math.cos(sa) * 14;
    const sy = Math.sin(sa) * 12;
    ctx.fillStyle = sp === 0 ? "#fef08a" : "#99f6e4";
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Carved Wooden Puppet Hand gripping staff cleanly on top!
  drawWoodPuppetHand(ctx, rx + 21, 0.5, 0.06, 0.96, true);
  drawEyelet(ctx, rx + 20, -6.5);

  ctx.restore(); // end arm

  // Back shoulder eyelet
  drawEyelet(ctx, -18, -26);
  ctx.restore(); // end Sơn Tinh

  const localToWorld = (lx, ly) => {
    const sx = lx * scale * squashX;
    const sy = ly * scale * squashY;
    return {
      x: x + sx * Math.cos(tilt) - sy * Math.sin(tilt),
      y: y + sx * Math.sin(tilt) + sy * Math.cos(tilt),
    };
  };
  const sh = localToWorld(11, -17);
  const mDist = (70 - recoil * 7.5) * scale;
  return {
    headTop: localToWorld(4, -90),
    torsoBack: localToWorld(-18, -26),
    leftKnee: localToWorld(-7.5 + Math.sin(legB) * 18, 6 + Math.cos(legB) * 18),
    rightKnee: localToWorld(7.5 + Math.sin(legA) * 18, 6 + Math.cos(legA) * 18),
    weaponHand: { x: sh.x + Math.cos(aimAngle) * (22 * scale), y: sh.y + Math.sin(aimAngle) * (22 * scale) },
    muzzle: { x: sh.x + Math.cos(aimAngle) * mDist, y: sh.y + Math.sin(aimAngle) * mDist },
  };
}

/**
 * =========================================================================
 * 2. THỦY TINH — LONG VƯƠNG BIỂN ĐÔNG (Majestic Oceanic Boss Marionette)
 * =========================================================================
 */
export function drawThuyTinhCartoon(ctx, state, now) {
  const {
    x = 920,
    y = 260,
    scale = 1.15,
    expression = "battle",
    thrust = 0,
    staggered = false,
  } = state;

  const hover = Math.sin(now * 0.0042) * 6.5;
  const wave = Math.sin(now * 0.008) * 6;

  ctx.save();
  ctx.translate(x - thrust * 20, y + hover);
  ctx.scale(scale, scale);
  if (staggered) ctx.rotate(Math.sin(now * 0.028) * 0.12);

  // 1. Flowing Celestial Sea-Silk Ribbon (Dải Lụa Tiên Hải Vương) looping behind shoulders!
  ctx.save();
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-42, -16 + wave * 0.7);
  ctx.bezierCurveTo(-56, -68 - wave * 0.4, 58, -74 + wave * 0.5, 50, -8 - wave * 0.6);
  ctx.stroke();

  const ribGrad = ctx.createLinearGradient(-50, -68, 50, -8);
  ribGrad.addColorStop(0, "#7dd3fc");
  ribGrad.addColorStop(0.5, "#38bdf8");
  ribGrad.addColorStop(1, "#0ea5e9");
  ctx.strokeStyle = ribGrad;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  // 2. Sweeping Dynamic Pointed Hàng Trống Sea-Foam Hair Locks (NOT a round cloud puff!)
  const hairLocks = [
    { sy: -74, cx1: 38, cy1: -96 + wave, ex: 74, ey: -74 - wave * 0.6, cy2: -62 + wave * 0.5, top: "#f0fdff", bot: "#67b9cf" },
    { sy: -58, cx1: 42, cy1: -72 - wave * 0.5, ex: 80, ey: -48 + wave * 0.7, cy2: -40 - wave * 0.4, top: "#e0f7ff", bot: "#3898b8" },
    { sy: -42, cx1: 38, cy1: -48 + wave * 0.6, ex: 68, ey: -24 - wave * 0.6, cy2: -22 + wave * 0.3, top: "#cffafe", bot: "#257b9c" },
  ];
  for (const lk of hairLocks) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(6, lk.sy);
        c.quadraticCurveTo(lk.cx1, lk.cy1, lk.ex, lk.ey);
        c.quadraticCurveTo(lk.cx1 + 4, lk.cy2, 10, lk.sy + 18);
        c.closePath();
      },
      { colorTop: lk.top, colorBottom: lk.bot, gradY0: lk.sy - 16, gradY1: lk.sy + 24, texture: "paper", lineWidth: 2.3, innerEdgeWidth: 3.4 }
    );
    ctx.strokeStyle = "rgba(21, 94, 117, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(16, lk.sy + 6);
    ctx.quadraticCurveTo(lk.cx1, (lk.cy1 + lk.cy2) * 0.5, lk.ex - 10, lk.ey + 2);
    ctx.stroke();
  }

  // 3. Swirling 3D Conical Hàng Trống Sea-Storm Vortex Pedestal (tapering godlike sea spout!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-54, 28 + wave * 0.3);
      c.quadraticCurveTo(-40, 12 + wave * 0.3, -16, 20);
      c.quadraticCurveTo(0, 10 - wave * 0.3, 18, 20);
      c.quadraticCurveTo(42, 12 + wave * 0.3, 54, 28 - wave * 0.3);
      c.bezierCurveTo(44, 52, 20, 62, 4, 76);
      c.bezierCurveTo(-18, 62, -44, 52, -54, 28 + wave * 0.3);
      c.closePath();
    },
    {
      colorTop: "#38b2cf",
      colorMid: "#196787",
      colorBottom: "#0c283d",
      gradY0: 12,
      gradY1: 76,
      texture: "paper",
      lineWidth: 2.6,
      innerEdgeWidth: 5,
    }
  );
  // Sweeping dynamic swirling white foam ribbons wrapping the sea-vortex!
  ctx.strokeStyle = "#ecfeff";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-44, 30 + wave * 0.25);
  ctx.quadraticCurveTo(-10, 44, 42, 32 - wave * 0.25);
  ctx.moveTo(-30, 46 + wave * 0.2);
  ctx.quadraticCurveTo(0, 56, 28, 46 - wave * 0.2);
  ctx.stroke();
  ctx.strokeStyle = "#bae6fd";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, 60);
  ctx.quadraticCurveTo(2, 68, 16, 58);
  ctx.stroke();
  // Foaming crest curls flanking top edge of vortex
  drawFolkSpiral(ctx, -40, 26 + wave * 0.3, 8.5, 2.3, 1.25, "#ecfeff", 2.1);
  drawFolkSpiral(ctx, 40, 26 - wave * 0.3, 8.5, 1.1, 1.25, "#ecfeff", 2.1);

  // 4. Broad Sculpted Indigo-Teal Sea-Dragon Scale Cuirass (Grand Monarch Silhouette!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-27, -28);
      c.lineTo(27, -28);
      c.quadraticCurveTo(25, -4, 21, 24);
      c.quadraticCurveTo(0, 30, -21, 24);
      c.quadraticCurveTo(-25, -4, -27, -28);
      c.closePath();
    },
    {
      colorTop: "#267299",
      colorMid: "#184b6e",
      colorBottom: "#0d2842",
      gradY0: -28,
      gradY1: 28,
      texture: "lacquer",
      lineWidth: 2.6,
      innerEdgeWidth: 5.5,
    }
  );

  // Individually Shaded Overlapping Turquoise-Rim Dragon Scales!
  for (let row = 0; row < 4; row++) {
    const sy = -18 + row * 8.5;
    const off = (row % 2) * 5.5;
    for (let sx = -18 + off; sx <= 16; sx += 11) {
      ctx.fillStyle = row % 2 === 0 ? "rgba(56, 189, 248, 0.22)" : "rgba(45, 212, 191, 0.22)";
      ctx.strokeStyle = "rgba(153, 246, 228, 0.72)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx, sy, 5.4, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Crimson Sea-Silk Waist Sash + Embossed Gold Sea-Dragon Buckle & Wave Tassel
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -24, 5, 48, 9, 3.5),
    { colorTop: "#e0402f", colorBottom: "#7d1610", gradY0: 5, gradY1: 14, texture: "fabric", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(-2, 9.5, 8.2, 0, Math.PI * 2);
    },
    { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: 1, gradY1: 18, texture: "lacquer", lineWidth: 2 }
  );
  drawSunStar(ctx, -2, 9.5, 5, 8, "#0369a1");

  // Sculpted Roaring Golden Sea-Dragon Shoulder Pauldrons (Cầu Vai Đầu Rồng Vàng)
  for (const sx of [-26, 26]) {
    const dir = sx < 0 ? -1 : 1;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(sx - dir * 7, -26);
        c.quadraticCurveTo(sx + dir * 13, -29, sx + dir * 14, -14);
        c.quadraticCurveTo(sx + dir * 9, -7, sx - dir * 5, -10);
        c.closePath();
      },
      {
        colorTop: "#fef08a",
        colorMid: "#e5a229",
        colorBottom: "#9a520d",
        gradY0: -29,
        gradY1: -7,
        texture: "lacquer",
        lineWidth: 2.3,
        innerEdgeWidth: 3.2,
      }
    );
    // Glowing cyan dragon-eye stud on pauldron
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sx + dir * 4, -19, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 5. Fierce Expressive Head + Grand Branching Red Sea-Coral Antlers & Hanging Pearls!
  ctx.save();
  ctx.translate(-3, -53);

  const drawCoralAntler = (dir) => {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(dir * 10, -20);
        c.bezierCurveTo(dir * 26, -30, dir * 36, -42, dir * 40, -56);
        c.lineTo(dir * 31, -42);
        c.lineTo(dir * 38, -36);
        c.lineTo(dir * 26, -32);
        c.lineTo(dir * 22, -58);
        c.lineTo(dir * 15, -36);
        c.lineTo(dir * 4, -20);
        c.closePath();
      },
      {
        colorTop: "#fb614c",
        colorMid: "#d93223",
        colorBottom: "#801510",
        gradY0: -58,
        gradY1: -20,
        texture: "paper",
        lineWidth: 2.1,
        innerEdgeWidth: 3,
      }
    );
    // Hanging White Sea-Pearl Necklace draping gracefully between Coral Antler Branches!
    ctx.strokeStyle = "rgba(255, 250, 235, 0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(dir * 22, -56);
    ctx.quadraticCurveTo(dir * 31, -44, dir * 39, -54);
    ctx.stroke();
    ctx.fillStyle = "#fffdf7";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.3;
    for (const [px, py, pr] of [
      [dir * 22, -58, 3.5],
      [dir * 40, -56, 3.1],
      [dir * 31, -47, 2.5],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  };
  drawCoralAntler(-1);
  drawCoralAntler(1);

  drawFolkHeroFace(ctx, {
    expression: staggered ? "hurt" : expression,
    now,
    faceDir: -1,
    skinTop: "#f2cba2",
    skinMid: "#dfab78",
    skinBot: "#bd8150",
    eyeGlow: !staggered,
    tuongBrows: true,
    mustacheStyle: "water_lord",
    earringColor: "#fde047",
  });

  // Ornate Sea-Dragon Gold Crown Diadem + Glowing Ocean Sapphire
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -16);
      c.lineTo(-27, -26);
      c.lineTo(27, -26);
      c.lineTo(30, -16);
      c.quadraticCurveTo(0, -13, -30, -16);
      c.closePath();
    },
    {
      colorTop: "#fef08a",
      colorMid: "#e6a735",
      colorBottom: "#9a520d",
      gradY0: -26,
      gradY1: -14,
      texture: "lacquer",
      lineWidth: 2.2,
    }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-13, -23);
      c.lineTo(-3, -40);
      c.lineTo(7, -23);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: -40, gradY1: -23, texture: "lacquer", lineWidth: 2.1 }
  );
  ctx.fillStyle = "#38bdf8";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-3, -22, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-4.5, -23.6, 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end head

  // 6. Articulated Wooden Puppet Arms connecting Pauldrons cleanly to ĐINH BA BÁT BẢO!
  // Left (front) and right (rear) armored wooden forearms reaching to trident grip points
  for (const [shX, shY, grX, grY] of [
    [-25, -15, -28, -3],
    [25, -15, 16, 2],
  ]) {
    const ang = Math.atan2(grY - shY, grX - shX);
    const len = Math.hypot(grX - shX, grY - shY);
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(ang);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -2, -5.8, len + 4, 11.6, 5.5),
      { colorTop: "#24668a", colorBottom: "#0e2f47", gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2.1 }
    );
    drawBrassJoint(ctx, len * 0.45, 0, 4.4);
    // Golden sea-king wrist bracer
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, len - 7, -6.5, 6.5, 13, 2.5),
      { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: -6.5, gradY1: 6.5, texture: "lacquer", lineWidth: 1.7 }
    );
    ctx.restore();
  }

  // Ornate ĐINH BA BÁT BẢO (Sea-Dragon Trident) + Swirling Water Aura + Carved Wooden Hands!
  ctx.save();
  ctx.rotate(0.13);

  // Carved Jade-Bronze Trident Shaft
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -70, -4.2, 102, 8.4, 3.8),
    { colorTop: "#2ca39e", colorBottom: "#0f4247", gradY0: -4.2, gradY1: 4.2, texture: "wood", lineWidth: 2.3 }
  );

  // Sculpted Golden Dragon-Whisker Crossguard + Glowing Dạ Minh Châu Pearl
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-66, -21);
      c.lineTo(-92, -25);
      c.lineTo(-75, -8);
      c.lineTo(-102, 0);
      c.lineTo(-75, 8);
      c.lineTo(-92, 25);
      c.lineTo(-66, 21);
      c.lineTo(-57, 0);
      c.closePath();
    },
    {
      colorTop: "#ccfbf1",
      colorMid: "#38bdf8",
      colorBottom: "#155e75",
      gradY0: -24,
      gradY1: 24,
      texture: "lacquer",
      lineWidth: 2.4,
    }
  );
  // Luminous Night-Shining Sea Pearl at Trident Heart
  ctx.fillStyle = "#fef08a";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(-64, 0, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Translucent Swirling Water Stream coiling gently around Trident Prongs!
  const waterPhase = now * 0.006;
  ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-58, Math.sin(waterPhase) * 8);
  ctx.bezierCurveTo(-72, -16, -84, 16, -98, Math.cos(waterPhase) * 6);
  ctx.stroke();

  // Articulated Carved Wooden Puppet Hands with Golden Wrist Bracers!
  drawWoodPuppetHand(ctx, -28, 0.5, Math.PI, 1.0, true);
  drawWoodPuppetHand(ctx, 16, 0.5, Math.PI, 1.0, true);

  ctx.restore(); // end trident
  ctx.restore(); // end Thủy Tinh
}

/**
 * =========================================================================
 * 3. NGÔ QUYỀN — ĐỨC VƯƠNG ĐẠI THẮNG SÔNG BẠCH ĐẰNG (938)
 * Unmistakable Royal General Silhouette: Conical Steel-Gold Mũ Trụ + Crimson Plume,
 * Noble General Beard, Layered Crimson-Gold Lamellar Armor, Cờ Lệnh "NGÔ" Flame Banner,
 * Sweeping Cobalt Cloak & Engraved Curved Thanh Bảo Kiếm Bạch Đằng!
 * =========================================================================
 */
export function drawNgoQuyenCartoon(ctx, state, now) {
  const {
    x = 240,
    y = 320,
    scale = 1,
    tilt = 0,
    runPhase = 0,
    expression = "battle",
    swordSlash = 0,
  } = state;

  const legA = Math.sin(runPhase) * 0.54;
  const legB = Math.sin(runPhase + Math.PI) * 0.54;
  const wind = Math.sin(now * 0.0082) * 7.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // 1. Tall Iconic Royal Command Standard: CỜ LỆNH "NGÔ" (Raised HIGH & Clear of Helmet Plume!)
  ctx.save();
  ctx.translate(-22, -26);
  ctx.rotate(-0.34);
  // Gilded woodgrain spear-pole extending proudly high above helmet!
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 6.2;
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.lineTo(0, -112);
  ctx.stroke();
  ctx.strokeStyle = "#8a5226";
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Spearhead golden finial atop war banner pole
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-4, -111);
      c.lineTo(0, -125);
      c.lineTo(4, -111);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#b36b17", gradY0: -125, gradY1: -111, texture: "lacquer", lineWidth: 1.7 }
  );

  // Flowing Crimson Silk War Pennant with Serrated Golden Flame Border — 100% Unobstructed!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(0, -108);
      c.quadraticCurveTo(-30, -102 + wind * 0.55, -62, -82 + wind * 0.95);
      c.quadraticCurveTo(-32, -62 + wind * 0.45, 0, -54);
      c.closePath();
    },
    {
      colorTop: "#e63929",
      colorMid: "#b82218",
      colorBottom: "#73110e",
      gradY0: -108,
      gradY1: -54,
      texture: "fabric",
      lineWidth: 2.3,
      innerEdgeWidth: 4,
    }
  );
  // Golden flame edge border ribbon
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -104);
  ctx.quadraticCurveTo(-29, -98 + wind * 0.5, -56, -82 + wind * 0.9);
  ctx.quadraticCurveTo(-29, -66 + wind * 0.42, -2, -58);
  ctx.stroke();

  // Embossed golden sun disc behind bold calligraphic "NGÔ" (upright & 100% readable!)
  ctx.save();
  ctx.translate(-22, -81 + wind * 0.35);
  ctx.rotate(0.34);
  ctx.fillStyle = "rgba(253, 224, 71, 0.26)";
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.font = '800 11px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("NGÔ", 0, 1);
  ctx.restore();
  ctx.restore();

  // 2. Gracefully Billowing Multi-Fold Royal Cobalt-Indigo Battle Cloak with Crimson Lining!
  // Crimson inner lining fold peeking underneath
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-14, -18);
      c.bezierCurveTo(-40, -6 + wind * 0.7, -58, 12 + wind, -70, 26 + wind * 0.9);
      c.quadraticCurveTo(-40, 28 + wind * 0.5, -10, 12);
      c.closePath();
    },
    { colorTop: "#b91c1c", colorBottom: "#5c0f10", gradY0: -14, gradY1: 28, texture: "fabric", lineWidth: 2.1 }
  );
  // Flowing scalloped S-curve Cobalt outer cloak with soft cloth pleat creases
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-12, -26);
      c.bezierCurveTo(-34, -30 + wind * 0.5, -54, -14 + wind * 0.85, -78, -2 + wind * 1.05);
      c.quadraticCurveTo(-68, 8 + wind * 0.9, -72, 18 + wind * 0.95);
      c.quadraticCurveTo(-54, 14 + wind * 0.7, -42, 22 + wind * 0.6);
      c.quadraticCurveTo(-24, 14 + wind * 0.3, -10, 10);
      c.closePath();
    },
    {
      colorTop: "#2f6ab0",
      colorMid: "#1d4378",
      colorBottom: "#0e203d",
      gradY0: -28,
      gradY1: 24,
      texture: "fabric",
      lineWidth: 2.4,
      innerEdgeWidth: 5,
    }
  );
  // Delicate cloth fold shadow lines + embroidered gold hem
  ctx.strokeStyle = "rgba(12, 26, 54, 0.52)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-20, -14);
  ctx.quadraticCurveTo(-44, -6 + wind * 0.6, -66, 8 + wind * 0.85);
  ctx.stroke();
  ctx.strokeStyle = "#f7cb5e";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-71, 16 + wind * 0.92);
  ctx.quadraticCurveTo(-52, 12 + wind * 0.7, -42, 20 + wind * 0.6);
  ctx.quadraticCurveTo(-24, 12 + wind * 0.3, -12, 8);
  ctx.stroke();

  // 3. Articulated Armored Wooden Puppet Legs with Steel Greaves & War Boots
  drawPaintedLimb(ctx, -7.5, 6, legB, 18, 17, {
    upperTop: "#731b16",
    upperBot: "#400e0c",
    lowerTop: "#64748b",
    lowerBot: "#2c3847",
    greaveHighlight: true,
    bootTop: "#475569",
    bootBot: "#1e293b",
  });
  drawPaintedLimb(ctx, 7.5, 6, legA, 18, 17, {
    upperTop: "#94231c",
    upperBot: "#54130f",
    lowerTop: "#7c91a8",
    lowerBot: "#384759",
    greaveHighlight: true,
    bootTop: "#5b6f85",
    bootBot: "#1e293b",
  });

  // 4. Sculpted Imperial Crimson-Lacquer & Gold Lamellar Armor (Giáp Vảy Đồng!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-23, -28);
      c.lineTo(23, -28);
      c.quadraticCurveTo(22, -6, 18, 10);
      c.lineTo(-18, 10);
      c.quadraticCurveTo(-22, -6, -23, -28);
      c.closePath();
    },
    {
      colorTop: "#c92e20",
      colorMid: "#991c15",
      colorBottom: "#5c100d",
      gradY0: -28,
      gradY1: 10,
      texture: "lacquer",
      lineWidth: 2.6,
      innerEdgeWidth: 5,
    }
  );

  // Embossed Golden Cuirass Chestplate with Individual Lamellar Rows & Dragon Seal!
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -15, -24, 30, 23, 6),
    {
      colorTop: "#fef08a",
      colorMid: "#e5a229",
      colorBottom: "#9e5c12",
      gradY0: -24,
      gradY1: -1,
      texture: "lacquer",
      lineWidth: 2.1,
      innerEdgeWidth: 3.2,
    }
  );
  // Engraved horizontal lamellar armor seams + central royal emblem
  ctx.strokeStyle = "rgba(124, 45, 18, 0.55)";
  ctx.lineWidth = 1.2;
  for (const ly of [-17, -11, -5]) {
    ctx.beginPath();
    ctx.moveTo(-13, ly);
    ctx.lineTo(13, ly);
    ctx.stroke();
  }
  drawSunStar(ctx, 0, -13, 7.6, 10, "#991b1b", "#fde047");

  // Jade-Studded Imperial War Belt (Ngọc Đái) + Layered Armored Skirt Tassets (Hộ Đùi)
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -21, 0, 42, 8.5, 3.5),
    { colorTop: "#e6ad3a", colorBottom: "#7a4a0e", gradY0: 0, gradY1: 8.5, texture: "lacquer", lineWidth: 2.1 }
  );
  // Central emerald jade belt buckle
  ctx.fillStyle = "#2dd4bf";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(-4.5, 1.5, 9, 5.5);
  ctx.fill();
  ctx.stroke();

  // Layered Crimson-Gold Armored Thigh Tassets
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-15, 8.5);
      c.lineTo(15, 8.5);
      c.lineTo(18, 23);
      c.lineTo(0, 28);
      c.lineTo(-18, 23);
      c.closePath();
    },
    {
      colorTop: "#d43826",
      colorBottom: "#6e130f",
      gradY0: 8.5,
      gradY1: 28,
      texture: "lacquer",
      lineWidth: 2.2,
      innerEdgeWidth: 3.8,
    }
  );
  drawDongSonBrocadeLine(ctx, -12, 12, 18, 6, "#fde047");

  // Sculpted Gilded Hổ Phù (Tiger-Face) Broad Shoulder Pauldrons!
  for (const sx of [-23, 23]) {
    const dir = sx < 0 ? -1 : 1;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(sx - dir * 6, -27);
        c.quadraticCurveTo(sx + dir * 12, -28, sx + dir * 12, -14);
        c.quadraticCurveTo(sx + dir * 5, -9, sx - dir * 6, -12);
        c.closePath();
      },
      {
        colorTop: "#fef08a",
        colorMid: "#e6a735",
        colorBottom: "#9a520d",
        gradY0: -28,
        gradY1: -10,
        texture: "lacquer",
        lineWidth: 2.2,
      }
    );
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sx + dir * 3, -19, 3.2, 0.2, Math.PI * 1.4);
    ctx.stroke();
  }

  // 5. Dignified Heroic General Head + Iconic Conical Steel & Gold Mũ Trụ Kim Giáp!
  ctx.save();
  ctx.translate(2, -53);

  // Cascading Crimson Horsehair War-Plume (Chùm Lông Mã Vĩ Đỏ) billowing behind helmet!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-1, -43);
      c.bezierCurveTo(-30, -58 + wind * 0.45, -52, -46 + wind * 0.75, -58, -22 + wind * 0.9);
      c.quadraticCurveTo(-34, -29 + wind * 0.4, -10, -29);
      c.closePath();
    },
    {
      colorTop: "#ef4444",
      colorMid: "#c9261c",
      colorBottom: "#7a1410",
      gradY0: -52,
      gradY1: -20,
      texture: "fabric",
      lineWidth: 2.2,
      innerEdgeWidth: 3.5,
    }
  );
  // Flowing plume highlight strands
  ctx.strokeStyle = "rgba(254, 215, 170, 0.42)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-8, -42);
  ctx.quadraticCurveTo(-34, -46 + wind * 0.55, -50, -28 + wind * 0.8);
  ctx.stroke();

  // Articulated Lamellar Helmet Ear/Neck Guards (Hộ Hạng) flanking face!
  for (const side of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, side < 0 ? -32 : 23, -12, 9, 24, 3),
      { colorTop: "#64748b", colorBottom: "#2a3647", gradY0: -12, gradY1: 12, texture: "lacquer", lineWidth: 1.9 }
    );
  }

  // Dignified General Face with Sculpted Royal Mustache & Imperial Goatee!
  drawFolkHeroFace(ctx, {
    expression,
    now,
    faceDir: 1,
    skinTop: "#f7d9b5",
    skinMid: "#e8bb8c",
    skinBot: "#cf9766",
    mustacheStyle: "general",
  });

  // Faceted Blue-Steel & Gold Conical Royal War Helmet (Mũ Trụ Việt Cổ)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-31, -12);
      c.bezierCurveTo(-27, -34, -10, -43, 0, -45);
      c.bezierCurveTo(10, -43, 27, -34, 31, -12);
      c.quadraticCurveTo(0, -20, -31, -12);
      c.closePath();
    },
    {
      colorTop: "#94a9bf",
      colorMid: "#5b7188",
      colorBottom: "#293848",
      gradY0: -45,
      gradY1: -12,
      texture: "lacquer",
      lineWidth: 2.5,
      innerEdgeWidth: 4.5,
    }
  );
  // Vertical golden helmet reinforcing ribs
  ctx.strokeStyle = "#f7cb5e";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(0, -18);
  ctx.moveTo(-14, -36);
  ctx.quadraticCurveTo(-18, -26, -18, -16);
  ctx.moveTo(14, -36);
  ctx.quadraticCurveTo(18, -26, 18, -16);
  ctx.stroke();

  // Embossed Golden Dragon Brow-Visor + Tall Spear Spire Finial
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -29, -20, 58, 8.5, 4),
    { colorTop: "#fef08a", colorMid: "#e5a229", colorBottom: "#9a520d", gradY0: -20, gradY1: -11, texture: "lacquer", lineWidth: 2.1 }
  );
  drawDongSonBrocadeLine(ctx, -22, 22, -15.8, 7.2, "#852214");

  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-5, -40);
      c.lineTo(0, -54);
      c.lineTo(5, -40);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#a85e12", gradY0: -54, gradY1: -40, texture: "lacquer", lineWidth: 1.9 }
  );
  drawEyelet(ctx, 0, -55);
  ctx.restore(); // end head

  // 6. Commanding Armored Wooden Arm Wielding THANH BẢO KIẾM BẠCH ĐẰNG!
  ctx.save();
  ctx.translate(12, -16);
  // Dramatic wind-up & follow-through slash rotation when firing Ngô Quyền skills!
  const slashSwing = swordSlash > 0 ? Math.sin(swordSlash * Math.PI) * 1.15 - 0.35 : 0;
  const swordAngleLocal = -0.32 + slashSwing + Math.sin(now * 0.0048) * 0.06;
  ctx.rotate(swordAngleLocal);

  // Brief glowing crimson-gold melee blade-swing blur arc when slashing!
  if (swordSlash > 0.12) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, swordSlash * 0.9);
    const arcGrad = ctx.createLinearGradient(40, -60, 75, 40);
    arcGrad.addColorStop(0, "rgba(254, 240, 138, 0)");
    arcGrad.addColorStop(0.55, "rgba(254, 240, 138, 0.75)");
    arcGrad.addColorStop(1, "rgba(220, 38, 38, 0.85)");
    ctx.strokeStyle = arcGrad;
    ctx.lineWidth = 14 * swordSlash;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(16, 0, 62, -1.25, 0.25);
    ctx.stroke();
    ctx.restore();
  }

  // Crimson armored forearm + brass shoulder joint
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -6.2, 26, 12.4, 6),
    { colorTop: "#c92e20", colorBottom: "#6e130f", gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2.2 }
  );
  drawBrassJoint(ctx, 0, 0, 4.8);

  // Gleaming Engraved Curved Vietnamese General Sword (Thanh Bảo Kiếm Bạch Đằng!)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(23, -5);
      c.quadraticCurveTo(56, -15, 86, -4);
      c.quadraticCurveTo(60, 6.5, 23, 5);
      c.closePath();
    },
    {
      colorTop: "#ffffff",
      colorMid: "#cbd8e6",
      colorBottom: "#6d8399",
      gradY0: -13,
      gradY1: 6,
      texture: "lacquer",
      lineWidth: 2.3,
      innerEdgeWidth: 2.4,
    }
  );
  // Crisp sword fuller blood-groove & razor highlight
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(28, -2);
  ctx.quadraticCurveTo(56, -9, 79, -3.5);
  ctx.stroke();

  // Ornate Golden Dragon-Mouth Crossguard (Hộ Thủ Đầu Rồng) + Braided Crimson Pommel Tassel!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(17, -12.5);
      c.quadraticCurveTo(24, -14, 25.5, -5);
      c.lineTo(25.5, 5);
      c.quadraticCurveTo(24, 14, 17, 12.5);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#9a520d", gradY0: -13, gradY1: 13, texture: "lacquer", lineWidth: 2.1 }
  );
  // Flowing braided red-gold pommel tassel
  const ts = Math.sin(now * 0.01) * 4;
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(9, 4);
  ctx.quadraticCurveTo(4 + ts, 16, 0 + ts * 1.4, 25);
  ctx.stroke();
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(9, 4);
  ctx.quadraticCurveTo(6 + ts, 14, 3 + ts * 1.2, 22);
  ctx.stroke();

  // Carved Wooden Puppet Hand gripping the sword hilt!
  drawWoodPuppetHand(ctx, 16, 0.5, 0.05, 0.96, true);
  drawEyelet(ctx, 16, -6.5);

  ctx.restore(); // end sword arm
  drawEyelet(ctx, -20, -25);
  ctx.restore(); // end Ngô Quyền

  const localToWorld = (lx, ly) => {
    const sx = lx * scale;
    const sy = ly * scale;
    return {
      x: x + sx * Math.cos(tilt) - sy * Math.sin(tilt),
      y: y + sx * Math.sin(tilt) + sy * Math.cos(tilt),
    };
  };
  const swordWorldAngle = swordAngleLocal + tilt;
  const sh = localToWorld(12, -16);
  return {
    headTop: localToWorld(2, -108),
    torsoBack: localToWorld(-20, -25),
    leftKnee: localToWorld(-7.5 + Math.sin(legB) * 18, 6 + Math.cos(legB) * 18),
    rightKnee: localToWorld(7.5 + Math.sin(legA) * 18, 6 + Math.cos(legA) * 18),
    weaponHand: { x: sh.x + Math.cos(swordWorldAngle) * (20 * scale), y: sh.y + Math.sin(swordWorldAngle) * (20 * scale) },
    muzzle: { x: sh.x + Math.cos(swordWorldAngle) * (82 * scale), y: sh.y + Math.sin(swordWorldAngle) * (82 * scale) },
  };
}
