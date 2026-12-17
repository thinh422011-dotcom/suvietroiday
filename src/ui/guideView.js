import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawBrassJoint,
  drawSunStar,
} from "../art/watercolorEngine.js";

/**
 * PHASE 2 — CẨM NANG HƯỚNG DẪN ĐIỀU KHIỂN MINH HỌA (GIẤY DÓ & GỖ MÍT)
 *
 * Renders authentic folk-painted carved wooden hand diagrams for:
 *  - Left Hand: Puppeteer crossbar & glowing strings moving hero up/down/left/right
 *  - Right Hand 4 Gestures: Pinch (Chiêu 1), Peace V-Sign (Chiêu 2), Open Palm (Chiêu 3), Fist (Hào Quang)
 */

function drawFinger(ctx, x, y, len, w, angle, { curled = false, highlight = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const actualLen = curled ? len * 0.44 : len;
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -w / 2, -actualLen, w, actualLen, w * 0.48),
    {
      colorTop: highlight ? "#fef08a" : "#fae0bc",
      colorMid: highlight ? "#f59e0b" : "#dfb17e",
      colorBottom: highlight ? "#b45309" : "#b37744",
      gradY0: -actualLen,
      gradY1: 0,
      texture: "wood",
      lineWidth: 2,
      innerEdgeWidth: 2.6,
    }
  );
  // Subtle knuckle joint crease
  if (!curled) {
    ctx.strokeStyle = "rgba(62, 30, 12, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, -actualLen * 0.52);
    ctx.lineTo(w * 0.34, -actualLen * 0.52);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPalmBase(ctx, cx, cy, w = 44, h = 42) {
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, cx - w / 2, cy - h / 2, w, h, 14),
    {
      colorTop: "#f9dcb8",
      colorMid: "#dda974",
      colorBottom: "#b07442",
      gradY0: cy - h / 2,
      gradY1: cy + h / 2,
      texture: "wood",
      lineWidth: 2.3,
    }
  );
  // Wooden marionette wrist joint & brass rivet
  drawBrassJoint(ctx, cx, cy + h * 0.54, 6.5);
}

function drawLeftPuppetDiagram(canvas) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Scale cleanly to any canvas size from canonical 240x150 design space
  const sc = Math.min(w / 240, h / 150);
  ctx.save();
  ctx.translate((w - 240 * sc) * 0.5, (h - 150 * sc) * 0.5);
  ctx.scale(sc, sc);

  // Warm parchment-gold aura circle
  const g = ctx.createRadialGradient(120, 66, 12, 120, 66, 82);
  g.addColorStop(0, "rgba(254, 240, 138, 0.55)");
  g.addColorStop(1, "rgba(254, 240, 138, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 240, 150);

  // Up / Down / Left / Right movement guide arrows
  ctx.strokeStyle = "#b91c1c";
  ctx.fillStyle = "#b91c1c";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  // Up/Down arrow left of hand
  ctx.beginPath();
  ctx.moveTo(28, 32);
  ctx.lineTo(28, 108);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, 22); ctx.lineTo(22, 34); ctx.lineTo(34, 34); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, 118); ctx.lineTo(22, 106); ctx.lineTo(34, 106); ctx.closePath(); ctx.fill();

  // Left/Right arrow right of hand
  ctx.beginPath();
  ctx.moveTo(156, 70);
  ctx.lineTo(206, 70);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(148, 70); ctx.lineTo(160, 64); ctx.lineTo(160, 76); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(214, 70); ctx.lineTo(202, 64); ctx.lineTo(202, 76); ctx.closePath(); ctx.fill();

  // Glowing golden marionette strings descending from left fingers!
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 1.9;
  for (const sx of [72, 92, 112, 128]) {
    ctx.beginPath();
    ctx.moveTo(sx, 78);
    ctx.lineTo(sx + (sx - 100) * 0.25, 142);
    ctx.stroke();
  }

  // Carved wooden puppeteer crossbar held by Left Hand
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, 62, 66, 76, 10, 4),
    { colorTop: "#9c6234", colorBottom: "#42210c", gradY0: 66, gradY1: 76, texture: "wood", lineWidth: 2 }
  );

  // Left Hand hovering above crossbar pulling puppet strings
  drawFinger(ctx, 76, 56, 30, 10, -0.18, { highlight: true });
  drawFinger(ctx, 92, 52, 34, 10.5, -0.04, { highlight: true });
  drawFinger(ctx, 108, 53, 32, 10, 0.08);
  drawFinger(ctx, 122, 58, 26, 9, 0.22);
  drawPalmBase(ctx, 100, 70, 46, 34);
  drawFinger(ctx, 124, 72, 24, 10, 0.95);
  ctx.restore();
}

function drawGestureDiagram(canvas, kind) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const sc = Math.min(w / 180, h / 145);
  ctx.save();
  ctx.translate((w - 180 * sc) * 0.5, (h - 145 * sc) * 0.5);
  ctx.scale(sc, sc);

  const accent =
    kind === "pinch" ? "#0d9488" : kind === "peace" ? "#ea580c" : kind === "open" ? "#ca8a04" : "#b91c1c";

  // Soft Đông Sơn halo behind hand
  const g = ctx.createRadialGradient(90, 72, 8, 90, 72, 68);
  g.addColorStop(0, "rgba(254, 240, 138, 0.55)");
  g.addColorStop(1, "rgba(254, 240, 138, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 180, 145);

  const cx = 94;
  const cy = 90;

  if (kind === "pinch") {
    // Glowing jade energy spark right between thumb & index finger!
    drawFinger(ctx, cx + 6, cy - 16, 34, 9.5, 0.14);
    drawFinger(ctx, cx + 17, cy - 14, 30, 9, 0.28);
    drawFinger(ctx, cx + 25, cy - 8, 24, 8.5, 0.42);
    drawPalmBase(ctx, cx, cy, 42, 38);
    // Index & Thumb pinching together cleanly on the left!
    drawFinger(ctx, cx - 10, cy - 14, 36, 10.5, -0.52, { highlight: true });
    drawFinger(ctx, cx - 22, cy + 4, 30, 11, -0.92, { highlight: true });
    drawSunStar(ctx, cx - 34, cy - 30, 14, 8, "#5eead4", FOLK_INK);
  } else if (kind === "peace") {
    // Classic V-Sign: Index & Middle raised wide & glowing gold; Ring & Pinky curled!
    drawFinger(ctx, cx - 12, cy - 16, 42, 10.5, -0.22, { highlight: true });
    drawFinger(ctx, cx + 4, cy - 18, 44, 10.5, 0.18, { highlight: true });
    drawFinger(ctx, cx + 14, cy - 10, 28, 9.5, 0.12, { curled: true });
    drawFinger(ctx, cx + 22, cy - 6, 24, 9, 0.22, { curled: true });
    drawPalmBase(ctx, cx, cy, 42, 38);
    drawFinger(ctx, cx - 18, cy + 2, 26, 10.5, 0.72, { curled: true });
    // Glowing V-arc above fingertips
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 42, 24, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (kind === "open") {
    // All 5 fingers spread wide radiating golden sunburst!
    drawSunStar(ctx, cx, cy - 16, 56, 12, "rgba(250, 204, 21, 0.24)");
    drawFinger(ctx, cx - 18, cy - 14, 36, 10, -0.34, { highlight: true });
    drawFinger(ctx, cx - 6, cy - 18, 42, 10, -0.1, { highlight: true });
    drawFinger(ctx, cx + 7, cy - 18, 41, 10, 0.12, { highlight: true });
    drawFinger(ctx, cx + 18, cy - 13, 33, 9.5, 0.34, { highlight: true });
    drawPalmBase(ctx, cx, cy, 44, 38);
    drawFinger(ctx, cx - 22, cy + 4, 28, 10.5, -1.05, { highlight: true });
  } else if (kind === "fist") {
    // Tightly clenched glowing shield fist!
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    drawPalmBase(ctx, cx, cy, 48, 42);
    // 4 tightly folded knuckle pads across fist top
    for (let i = 0; i < 4; i++) {
      const fx = cx - 16 + i * 10.5;
      paintFolkShape(
        ctx,
        (c) => roundRectPath(c, fx - 5.2, cy - 22, 10.4, 18, 4.5),
        { colorTop: "#fef08a", colorBottom: "#ca8a04", gradY0: cy - 22, gradY1: cy - 4, texture: "wood", lineWidth: 1.9 }
      );
    }
    // Thumb wrapped firmly across folded knuckles
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, cx - 22, cy - 8, 28, 11, 5),
      { colorTop: "#fde68a", colorBottom: "#b45309", gradY0: cy - 8, gradY1: cy + 3, texture: "wood", lineWidth: 2 }
    );
  }
  ctx.restore();
}

export function initGuideView(callbacks) {
  const leftCanvas = document.getElementById("guideLeftHandCanvas");
  if (leftCanvas) drawLeftPuppetDiagram(leftCanvas);

  const gestureMap = [
    ["guidePinchCanvas", "pinch"],
    ["guidePeaceCanvas", "peace"],
    ["guideOpenCanvas", "open"],
    ["guideFistCanvas", "fist"],
  ];
  for (const [id, kind] of gestureMap) {
    const c = document.getElementById(id);
    if (c) drawGestureDiagram(c, kind);
  }

  const btnGoDojo = document.getElementById("btnGuideGoDojo");
  const btnBackLobby = document.getElementById("btnGuideBackLobby");
  if (btnGoDojo && callbacks.onEnterDojo) {
    btnGoDojo.addEventListener("click", () => callbacks.onEnterDojo());
  }
  if (btnBackLobby && callbacks.onBackLobby) {
    btnBackLobby.addEventListener("click", () => callbacks.onBackLobby());
  }
}
