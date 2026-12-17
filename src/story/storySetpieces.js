import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawSunStar,
  drawDongSonBrocadeLine,
  drawFolkSpiral,
  drawBrassJoint,
  drawFittedVietnameseText,
} from "../art/watercolorEngine.js";

/**
 * PHASE 3 — AUTHENTIC VIETNAMESE FOLK-CARTOON STORY SETPIECES & CHARACTERS
 *
 * Paints genuine, richly staged animated backdrops & story characters in the exact
 * Giấy Dó · Gỗ Mít · Sơn Mài · Đông Sơn folk-cartoon style of "Sử Việt Rối Dây":
 *  - Điện Rồng Vua Hùng (Vua Hùng thứ 18 + Công chúa Mỵ Nương!)
 *  - Sính Lễ Voi Chín Ngà, Gà Chín Cựa, Ngựa Chín Hồng Mao + Mâm Bánh Chưng!
 *  - Đỉnh Tản Viên Sum Vầy (Sơn Tinh & Mỵ Nương!)
 *  - Làng Phù Đổng & Lò Rèn Thánh Gióng
 *  - Hồ Cổ Loa & Thần Kim Quy hiện lên trao móng rùa
 *  - Đàn Tế Lời Thề Sông Hát (Hai Bà Trưng)
 *  - Bãi Cọc Bịt Sắt Sông Bạch Đằng
 *  - Cờ Bông Lau Hoa Lư / Lũy Tre Yên Thế
 *  - Đêm Thơ Thần Nam Quốc Sơn Hà & Hịch Tướng Sĩ
 *  - Hồ Gươm & Thần Rùa Trao Gươm Thuận Thiên
 *  - Hành Quân Thần Tốc Tây Sơn & Cành Hoa Đào Xuân Kỷ Dậu
 *  - Nóc Hầm Đờ Cát & Lá Cờ Quyết Chiến Điện Biên Phủ 1954
 *  - Cổng Sắt Dinh Độc Lập 30/4/1975
 *  - Hải Đăng & Cột Mốc Chủ Quyền Trường Sa
 *  - Không Gian Số & Tường Lửa Trống Đồng Việt Nam
 */

// ==================== SHARED GROUNDING SHADOW HELPER ====================

function drawGroundContactShadow(ctx, x, y, rx, ry = 5.5, alpha = 0.34) {
  ctx.save();
  ctx.fillStyle = `rgba(28, 12, 6, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ==================== SHARED STORY CHARACTERS: VUA HÙNG & CÔNG CHÚA MỴ NƯƠNG ====================

export function drawHungKingPuppet(ctx, x, y, scale, now) {
  const breathe = Math.sin(now * 0.0035) * 1.8;
  ctx.save();
  ctx.translate(x, y + breathe);
  ctx.scale(scale, scale);

  // Carved Lacquer & Gold Dragon Throne (`Ngai Vàng Vua Hùng`)
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -48, -86, 96, 114, 14),
    { colorTop: "#991b1b", colorMid: "#6b110d", colorBottom: "#2e0808", gradY0: -86, gradY1: 28, texture: "wood", lineWidth: 2.6 }
  );
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.2;
  ctx.strokeRect(-41, -78, 82, 98);
  // Twin gilded dragon armrests
  for (const s of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, s * 42 - 9, -10, 18, 36, 6),
      { colorTop: "#facc15", colorBottom: "#92400e", gradY0: -10, gradY1: 26, texture: "lacquer", lineWidth: 2 }
    );
  }

  // Golden Imperial Brocade Robe (`Long Bào Lạc Việt`)
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-30, -24);
      c.lineTo(30, -24);
      c.lineTo(36, 30);
      c.lineTo(-36, 30);
      c.closePath();
    },
    { colorTop: "#fef08a", colorMid: "#eab308", colorBottom: "#a16207", gradY0: -24, gradY1: 30, texture: "fabric", lineWidth: 2.4 }
  );
  drawSunStar(ctx, 0, -2, 12, 12, "#b91c1c", "#fef08a");
  drawDongSonBrocadeLine(ctx, -28, 28, 22, 8, "#991b1b");

  // Dignified King Hung XVIII Head with Long Silky White Beard & Lạc Việt Feathered Crown!
  ctx.save();
  ctx.translate(0, -48);
  // Warm aged regal human face
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, 0, 22, 0, Math.PI * 2);
    },
    { colorTop: "#fce2c4", colorMid: "#e8bc8e", colorBottom: "#c48d5e", gradY0: -22, gradY1: 22, texture: "paper", lineWidth: 2.3 }
  );
  // Kind wise eyes
  for (const ex of [-8, 8]) {
    ctx.fillStyle = "#fffdf6";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ex, -2, 4.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2b1810";
    ctx.beginPath();
    ctx.arc(ex, -2, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 0.8, -3, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  // White wise eyebrows + warm smile
  ctx.strokeStyle = "#f1f5f9";
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-14, -8); ctx.quadraticCurveTo(-8, -11, -3, -8);
  ctx.moveTo(3, -8); ctx.quadraticCurveTo(8, -11, 14, -8);
  ctx.stroke();
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 6, 5.5, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Flowing Snowy-White Royal Beard & Mustache
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-14, 10);
      c.quadraticCurveTo(0, 15, 14, 10);
      c.quadraticCurveTo(13, 34, 0, 40);
      c.quadraticCurveTo(-13, 34, -14, 10);
      c.closePath();
    },
    { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: 10, gradY1: 40, texture: "paper", lineWidth: 1.9 }
  );

  // Tall Golden Đông Sơn Feathered Crown (`Mũ Lông Chim Lạc Vua Hùng`)!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-24, -14);
      c.lineTo(-18, -42);
      c.lineTo(-8, -32);
      c.lineTo(0, -52);
      c.lineTo(8, -32);
      c.lineTo(18, -42);
      c.lineTo(24, -14);
      c.closePath();
    },
    { colorTop: "#fef08a", colorMid: "#eab308", colorBottom: "#92400e", gradY0: -52, gradY1: -14, texture: "lacquer", lineWidth: 2.2 }
  );
  drawSunStar(ctx, 0, -25, 7, 8, "#dc2626", "#fef08a");
  ctx.restore();

  // Jade Royal Scepter (`Hốt Ngọc`) held neatly in center
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -4, -12, 8, 28, 3.5),
    { colorTop: "#5eead4", colorBottom: "#0f766e", gradY0: -12, gradY1: 16, texture: "lacquer", lineWidth: 1.8 }
  );
  ctx.restore();
}

export function drawMyNuongPrincess(ctx, x, footY, scale, now, faceDir = -1) {
  const breathe = Math.sin(now * 0.004) * 1.1;
  const fanWave = Math.sin(now * 0.006) * 0.14;
  // Grounded soft contact shadow right underneath her slippers (ZERO floating!)
  drawGroundContactShadow(ctx, x, footY, 27 * scale, 5.2 * scale, 0.36);

  ctx.save();
  ctx.translate(x, footY - 42 * scale);
  ctx.scale(scale, scale);

  // Two dainty traditional embroidered lotus slippers (`Hài Thêu`) planted firmly on footY!
  for (const fx of [-11, 11]) {
    paintFolkShape(
      ctx,
      (c) => { c.beginPath(); c.ellipse(fx, 40, 7.5, 4.2, 0, 0, Math.PI * 2); },
      { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: 36, gradY1: 44, texture: "fabric", lineWidth: 1.6 }
    );
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(fx + faceDir * 2.5, 39.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Graceful Flowing Peach-Lotus Silk Gown (`Áo Tứ Thân Lạc Việt`) draping cleanly down to her slippers!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-16, -23 + breathe * 0.4);
      c.lineTo(16, -23 + breathe * 0.4);
      c.quadraticCurveTo(25, 12, 29, 38);
      c.quadraticCurveTo(0, 42, -29, 38);
      c.quadraticCurveTo(-25, 12, -16, -23 + breathe * 0.4);
      c.closePath();
    },
    { colorTop: "#fbcfe8", colorMid: "#ec4899", colorBottom: "#9d174d", gradY0: -24, gradY1: 42, texture: "fabric", lineWidth: 2.2 }
  );
  // Golden silk waist sash & lotus hem embroidery
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -18, -5 + breathe * 0.3, 36, 8, 4),
    { colorTop: "#fef08a", colorBottom: "#d97706", gradY0: -6, gradY1: 3, texture: "fabric", lineWidth: 1.7 }
  );
  drawDongSonBrocadeLine(ctx, -23, 23, 31, 6.5, "#fef08a");

  // Sculpted Folk-Puppet Sleeves (Natural draping sleeves instead of detached yellow sticks!)
  const fanSide = faceDir < 0 ? -1 : 1;
  const calmSide = -fanSide;
  // Calm arm resting gracefully beside waist
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(calmSide * 15, -18 + breathe * 0.4);
      c.quadraticCurveTo(calmSide * 25, -4, calmSide * 22, 12);
      c.quadraticCurveTo(calmSide * 15, 14, calmSide * 14, 2);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#eab308", gradY0: -18, gradY1: 14, texture: "fabric", lineWidth: 1.8 }
  );
  // Warm little hand resting calmly at sleeve cuff
  paintFolkShape(
    ctx,
    (c) => { c.beginPath(); c.arc(calmSide * 18, 12, 4.2, 0, Math.PI * 2); },
    { colorTop: "#fff0dc", colorBottom: "#daa67a", gradY0: 8, gradY1: 16, texture: "paper", lineWidth: 1.5 }
  );

  // Princess Head + Graceful Lotus Crown & Twin Hairpins!
  ctx.save();
  ctx.translate(0, -47 + breathe);
  // Long black flowing hair behind back
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-22, -6);
      c.quadraticCurveTo(-28, 16, -22, 34);
      c.lineTo(22, 34);
      c.quadraticCurveTo(28, 16, 22, -6);
      c.closePath();
    },
    { colorTop: "#2c1912", colorBottom: "#120805", gradY0: -6, gradY1: 34, texture: "paper", lineWidth: 2 }
  );
  // Expressive sweet folk-princess face (gentle curved eyes, soft lashes & warm rosy smile!)
  ctx.save();
  ctx.scale(0.84, 0.84);
  // Subtle rounded ears + gold pearl earrings
  for (const side of [-1, 1]) {
    paintFolkShape(
      ctx,
      (c) => { c.beginPath(); c.ellipse(side * 25.5, 4, 6.2, 7.6, side * 0.12, 0, Math.PI * 2); },
      { colorTop: "#fff0dc", colorBottom: "#daa67a", gradY0: -4, gradY1: 12, texture: "paper", lineWidth: 2.1 }
    );
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(side * 26.5, 11.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Soft oval porcelain folk face
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(0, -26);
      c.bezierCurveTo(22, -26, 27, -11, 25.5, 4);
      c.bezierCurveTo(24, 18, 12, 26, 0, 26.5);
      c.bezierCurveTo(-12, 26, -24, 18, -25.5, 4);
      c.bezierCurveTo(-27, -11, -22, -26, 0, -26);
      c.closePath();
    },
    { colorTop: "#fff2e0", colorMid: "#f8d8ba", colorBottom: "#dfb088", gradY0: -26, gradY1: 27, texture: "paper", lineWidth: 2.3 }
  );
  // Warm rosy cheeks
  for (const cx of [-14, 14]) {
    ctx.fillStyle = "rgba(244, 114, 182, 0.36)";
    ctx.beginPath();
    ctx.ellipse(cx, 9, 6.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gentle expressive almond eyes with sparkling highlights & soft delicate lashes
  for (const side of [-1, 1]) {
    const ex = side * 10;
    const ey = 0;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 5.4, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3b1d12";
    ctx.beginPath();
    ctx.arc(ex + faceDir * 1.1, ey + 0.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex + faceDir * 0.2 - 1.2, ey - 1.6, 1.5, 0, Math.PI * 2);
    ctx.fill();
    // Delicate winged lash & soft thin willow eyebrow (`lông mày lá liễu`)
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ex - side * 4.5, ey - 4.2);
    ctx.quadraticCurveTo(ex, ey - 6.8, ex + side * 6.5, ey - 4.6);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ex - 4.5, ey - 9.5);
    ctx.quadraticCurveTo(ex, ey - 12.2, ex + 4.8, ey - 9.8);
    ctx.stroke();
  }
  // Tiny delicate nose & warm gentle smile
  ctx.strokeStyle = "#8c4d2e";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 5.5, 1.8, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.strokeStyle = "#be185d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 11.5, 5.2, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  // Soft arched black hair fringe
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -5, 28, Math.PI * 1.05, Math.PI * 1.95);
      c.quadraticCurveTo(10, -10, 0, -14);
      c.quadraticCurveTo(-10, -10, -26, -5);
      c.closePath();
    },
    { colorTop: "#2e1a12", colorBottom: "#140a06", gradY0: -28, gradY1: -4, texture: "paper", lineWidth: 2 }
  );
  // High traditional chignon hair bun + pink lotus blossom + golden hairpin!
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(0, -34, 12, 0, Math.PI * 2);
    },
    { colorTop: "#2e1a12", colorBottom: "#140a06", gradY0: -46, gradY1: -22, texture: "paper", lineWidth: 2 }
  );
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-26, -30);
  ctx.lineTo(26, -38);
  ctx.stroke();
  drawSunStar(ctx, 0, -36, 11, 8, "#fbcfe8", "#be185d");
  ctx.restore();
  ctx.restore();

  // Sculpted Fan-Holding Sleeve + Little Hand ACTUALLY Holding the Silk Fan (`Quạt Lụa Sen`)!
  const handX = fanSide * 19;
  const handY = 2 + breathe * 0.5;
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(fanSide * 14, -18 + breathe * 0.4);
      c.quadraticCurveTo(fanSide * 25, -8, handX, handY);
      c.lineTo(fanSide * 11, handY + 3);
      c.quadraticCurveTo(fanSide * 15, -6, fanSide * 10, -14 + breathe * 0.4);
      c.closePath();
    },
    { colorTop: "#fef08a", colorBottom: "#eab308", gradY0: -18, gradY1: handY + 4, texture: "fabric", lineWidth: 1.8 }
  );
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(fanSide * 0.25 + fanWave);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 17, -Math.PI * 0.82, -Math.PI * 0.18);
      c.closePath();
    },
    { colorTop: "#fef9c3", colorBottom: "#f472b6", gradY0: -17, gradY1: 0, texture: "paper", lineWidth: 1.6 }
  );
  // Warm hand gripping the fan pivot cleanly!
  paintFolkShape(
    ctx,
    (c) => { c.beginPath(); c.arc(0, 0, 4.3, 0, Math.PI * 2); },
    { colorTop: "#fff0dc", colorBottom: "#daa67a", gradY0: -4, gradY1: 4, texture: "paper", lineWidth: 1.5 }
  );
  ctx.restore();

  ctx.restore();
}

// ==================== MYTHICAL WEDDING GIFTS (MÀN 1 CẢNH 2!) ====================

function drawNineTuskElephant(ctx, x, footY, scale, now) {
  const breathe = Math.sin(now * 0.0055) * 1.4;
  drawGroundContactShadow(ctx, x + 2, footY, 44 * scale, 6.5 * scale, 0.36);

  ctx.save();
  ctx.translate(x, footY - 34 * scale);
  ctx.scale(scale, scale);

  // Festive Elephant Legs PLANTED SOLIDLY on footY (zero floating!)
  for (const lx of [-24, -10, 14, 26]) {
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, lx - 6, 8, 12, 26, 4),
      { colorTop: "#94a3b8", colorBottom: "#475569", gradY0: 8, gradY1: 34, texture: "paper", lineWidth: 2 }
    );
  }
  ctx.save();
  ctx.translate(0, breathe);
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(0, 0, 40, 23, 0, 0, Math.PI * 2);
    },
    { colorTop: "#cbd5e1", colorMid: "#94a3b8", colorBottom: "#475569", gradY0: -23, gradY1: 23, texture: "paper", lineWidth: 2.3 }
  );
  // Crimson-gold wedding brocade saddle blanket
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -22, -22, 42, 24, 6),
    { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: -22, gradY1: 2, texture: "fabric", lineWidth: 2 }
  );
  drawDongSonBrocadeLine(ctx, -18, 16, -6, 6, "#fef08a");

  // Elephant Head + Raised Trunk
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(36, -8, 17, 0, Math.PI * 2);
    },
    { colorTop: "#cbd5e1", colorBottom: "#64748b", gradY0: -25, gradY1: 10, texture: "paper", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(48, -6);
      c.quadraticCurveTo(66, -12, 62, -28);
      c.quadraticCurveTo(54, -26, 54, -18);
      c.quadraticCurveTo(55, -8, 44, 2);
      c.closePath();
    },
    { colorTop: "#cbd5e1", colorBottom: "#64748b", gradY0: -28, gradY1: 4, texture: "paper", lineWidth: 2 }
  );
  // NINE GLEAMING CURVED IVORY TUSKS (`VOI CHÍN NGÀ` — visibly fanned in a golden collar!)
  for (let i = 0; i < 9; i++) {
    const ang = -0.72 + i * 0.18;
    ctx.save();
    ctx.translate(45, 2);
    ctx.rotate(ang);
    ctx.fillStyle = "#fffef5";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(16, -3, 24 + (i % 2) * 3, -9);
    ctx.quadraticCurveTo(14, 1, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#1c0e08";
  ctx.beginPath();
  ctx.arc(41, -11, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawFittedVietnameseText(ctx, "Voi Chín Ngà", 8, -36, 110, { maxFont: 11.5, minFont: 9.5, weight: 800, fill: "#fef08a", stroke: FOLK_INK, strokeWidth: 3.2 });
  ctx.restore();
}

function drawNineSpurRooster(ctx, x, footY, scale, now) {
  const strut = Math.sin(now * 0.008) * 1.4;
  drawGroundContactShadow(ctx, x, footY, 31 * scale, 5.2 * scale, 0.36);

  ctx.save();
  ctx.translate(x, footY - 31 * scale);
  ctx.scale(scale, scale);

  // Golden ceremonial pedestal tray PLANTED SOLIDLY on footY (zero bouncing pedestal!)
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -28, 22, 56, 9, 4),
    { colorTop: "#facc15", colorBottom: "#92400e", gradY0: 22, gradY1: 31, texture: "lacquer", lineWidth: 1.9 }
  );
  // Legs with NINE GLEAMING GOLDEN SPURS (`GÀ CHÍN CỰA` — 5 on back leg, 4 on front leg!)
  ctx.strokeStyle = "#ca8a04";
  ctx.lineWidth = 3.2;
  for (const [lx, spurs] of [[-6, 5], [7, 4]]) {
    ctx.beginPath();
    ctx.moveTo(lx, 4);
    ctx.lineTo(lx, 22);
    ctx.stroke();
    for (let s = 0; s < spurs; s++) {
      const sy = 8 + s * 3.1;
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx, sy);
      ctx.lineTo(lx - 9, sy - 2.5);
      ctx.lineTo(lx, sy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.translate(0, strut);
  // Flowing Iridescent Emerald-Gold Tail Plumes
  for (let t = 0; t < 4; t++) {
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-12, -2);
        c.bezierCurveTo(-34, -26 + t * 6, -42, -8 + t * 8, -28, 8 + t * 3);
        c.closePath();
      },
      { colorTop: t % 2 === 0 ? "#10b981" : "#facc15", colorBottom: "#065f46", gradY0: -26, gradY1: 12, texture: "fabric", lineWidth: 1.7 }
    );
  }
  // Proud Rooster Body + Crimson Comb + Beak
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(0, -2, 18, 13, -0.2, 0, Math.PI * 2);
    },
    { colorTop: "#f97316", colorMid: "#dc2626", colorBottom: "#7f1d1d", gradY0: -15, gradY1: 11, texture: "paper", lineWidth: 2.1 }
  );
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.arc(14, -18, 10, 0, Math.PI * 2);
    },
    { colorTop: "#fef08a", colorBottom: "#ea580c", gradY0: -28, gradY1: -8, texture: "paper", lineWidth: 2 }
  );
  // Crimson comb & golden beak
  ctx.fillStyle = "#dc2626";
  ctx.strokeStyle = FOLK_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(11, -28, 4.5, 0, Math.PI * 2);
  ctx.arc(16, -29, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.moveTo(23, -19); ctx.lineTo(31, -16); ctx.lineTo(23, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#1c0e08";
  ctx.beginPath(); ctx.arc(17, -19, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  drawFittedVietnameseText(ctx, "Gà Chín Cựa", 2, -40, 100, { maxFont: 11.5, minFont: 9.5, weight: 800, fill: "#fef08a", stroke: FOLK_INK, strokeWidth: 3.2 });
  ctx.restore();
}

function drawNineManeHorse(ctx, x, footY, scale, now) {
  const breathe = Math.sin(now * 0.0065) * 1.4;
  const wind = Math.sin(now * 0.009) * 5;
  drawGroundContactShadow(ctx, x + 2, footY, 38 * scale, 5.8 * scale, 0.36);

  ctx.save();
  ctx.translate(x, footY - 34 * scale);
  ctx.scale(scale, scale);

  // Prancing White Stallion Legs PLANTED solidly on footY!
  for (const [lx, rot, lift] of [[-20, 0.14, 0], [-10, -0.1, 0], [14, -0.12, 0], [23, 0.16, Math.max(0, Math.sin(now * 0.007)) * 2.5]]) {
    ctx.save();
    ctx.translate(lx, 10 - lift);
    ctx.rotate(rot);
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -4.5, 0, 9, 24, 4),
      { colorTop: "#fffdf5", colorBottom: "#cbd5e1", gradY0: 0, gradY1: 24, texture: "paper", lineWidth: 1.9 }
    );
    ctx.restore();
  }
  ctx.save();
  ctx.translate(0, breathe);
  // Flowing Crimson Tail
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(-28, -4);
      c.quadraticCurveTo(-50, -8 + wind, -56, 12 + wind);
      c.quadraticCurveTo(-40, 12, -26, 4);
      c.closePath();
    },
    { colorTop: "#ef4444", colorBottom: "#991b1b", gradY0: -8, gradY1: 14, texture: "fabric", lineWidth: 1.9 }
  );
  // Snow-White Horse Body + Gold Saddle
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.ellipse(0, 0, 32, 16, 0, 0, Math.PI * 2);
    },
    { colorTop: "#ffffff", colorMid: "#f1f5f9", colorBottom: "#cbd5e1", gradY0: -16, gradY1: 16, texture: "paper", lineWidth: 2.2 }
  );
  paintFolkShape(
    ctx,
    (c) => roundRectPath(c, -12, -16, 24, 14, 4),
    { colorTop: "#facc15", colorBottom: "#b45309", gradY0: -16, gradY1: -2, texture: "fabric", lineWidth: 1.8 }
  );
  // Horse Neck & Head
  paintFolkShape(
    ctx,
    (c) => {
      c.beginPath();
      c.moveTo(18, -6);
      c.lineTo(30, -34);
      c.lineTo(48, -24);
      c.lineTo(44, -14);
      c.lineTo(28, 2);
      c.closePath();
    },
    { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: -34, gradY1: 2, texture: "paper", lineWidth: 2.1 }
  );
  // NINE RADIANT CRIMSON-GOLD FLAMING MANE LOCKS (`NGỰA CHÍN HỒNG MAO`!)
  for (let m = 0; m < 9; m++) {
    const mx = 29 - m * 2.2;
    const my = -33 + m * 3.1;
    ctx.fillStyle = m % 2 === 0 ? "#ef4444" : "#f97316";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(mx - 14, my - 5 + wind * 0.4, mx - 18, my + 2 + wind * 0.4);
    ctx.quadraticCurveTo(mx - 8, my + 4, mx, my + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#1c0e08";
  ctx.beginPath(); ctx.arc(36, -24, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); // end upper horse breathe

  drawFittedVietnameseText(ctx, "Ngựa Chín Hồng Mao", 6, -42, 145, { maxFont: 11.5, minFont: 9.5, weight: 800, fill: "#fef08a", stroke: FOLK_INK, strokeWidth: 3.2 });
  ctx.restore();
}

// ==================== MASTER SETPIECE BACKDROP RENDERER ====================

export function drawStorySetpieceBackdrop(ctx, rect, setpieceId, stageSpec, now, diorama, scroll) {
  const W = rect.w;
  const H = rect.h;

  // 1. Điện Rồng Vua Hùng (Màn 1 Cảnh 1 — Full Royal Palace Interior!)
  if (setpieceId === "phong_chau_palace") {
    const wall = ctx.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, "#3b0d11");
    wall.addColorStop(0.55, "#5c1718");
    wall.addColorStop(1, "#2a0c0e");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, H);

    // Rotating Giant Golden Đông Sơn Sun-Drum Emblem centered behind Throne!
    ctx.save();
    ctx.translate(W * 0.5, H * 0.42);
    ctx.rotate(now * 0.00018);
    ctx.globalAlpha = 0.28;
    drawSunStar(ctx, 0, 0, 175, 16, "#fde047");
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 148, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Lacquer Palace Floor + Royal Red-Gold Carpet
    paintFolkShape(
      ctx,
      (c) => { c.beginPath(); c.rect(0, H - 150, W, 150); },
      { colorTop: "#7c421e", colorMid: "#4d240d", colorBottom: "#240e04", gradY0: H - 150, gradY1: H, texture: "wood", lineWidth: 2 }
    );
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(W * 0.34, H - 150);
        c.lineTo(W * 0.66, H - 150);
        c.lineTo(W * 0.78, H);
        c.lineTo(W * 0.22, H);
        c.closePath();
      },
      { colorTop: "#b91c1c", colorBottom: "#6b110d", gradY0: H - 150, gradY1: H, texture: "fabric", lineWidth: 2.2 }
    );
    // Raised Royal Throne Dais Steps
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, W * 0.36, H - 174, W * 0.28, 30, 5),
      { colorTop: "#eab308", colorBottom: "#854d0e", gradY0: H - 174, gradY1: H - 144, texture: "wood", lineWidth: 2.2 }
    );

    // 4 Carved Vermilion-Gold Dragon Palace Pillars
    for (const px of [90, 210, W - 210, W - 90]) {
      paintFolkShape(
        ctx,
        (c) => roundRectPath(c, px - 18, 12, 36, H - 156, 4),
        { colorTop: "#dc2626", colorMid: "#991b1b", colorBottom: "#450a0a", gradY0: 12, gradY1: H - 144, texture: "wood", lineWidth: 2.2 }
      );
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      for (let py = 60; py < H - 180; py += 68) {
        drawFolkSpiral(ctx, px, py, 10, 0.2, 1.3, "#fde047", 1.8);
      }
    }

    // Palace Horizontal Calligraphic Plaque ("ĐIỆN PHONG CHÂU")
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, W * 0.5 - 125, 36, 250, 38, 8),
      { colorTop: "#7f1d1d", colorBottom: "#380a0d", gradY0: 36, gradY1: 74, texture: "wood", lineWidth: 2.4 }
    );
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(W * 0.5 - 119, 41, 238, 28);
    drawFittedVietnameseText(ctx, "ĐIỆN RỒNG PHONG CHÂU", W * 0.5, 55.5, 224, { maxFont: 15, minFont: 11, weight: 800, fill: "#fef08a" });

    // Vua Hùng XVIII seated on raised Dragon Throne dais & Princess Mỵ Nương standing gracefully beside!
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, W * 0.5 - 92, H - 178, 184, 24, 5),
      { colorTop: "#b91c1c", colorBottom: "#450a0a", gradY0: H - 178, gradY1: H - 154, texture: "wood", lineWidth: 2.2 }
    );
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(W * 0.5 - 86, H - 174, 172, 16);
    // Glowing Crimson Palace Lanterns hanging cleanly between pillars
    for (const lx of [150, W - 150]) {
      const lsway = Math.sin(now * 0.003 + lx) * 3;
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(lx, 24); ctx.lineTo(lx + lsway, 84); ctx.stroke();
      paintFolkShape(
        ctx,
        (c) => { c.beginPath(); c.ellipse(lx + lsway, 102, 15, 20, 0, 0, Math.PI * 2); },
        { colorTop: "#fef08a", colorMid: "#ef4444", colorBottom: "#991b1b", gradY0: 82, gradY1: 122, texture: "paper", lineWidth: 2 }
      );
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx + lsway, 122); ctx.lineTo(lx + lsway, 140); ctx.stroke();
    }
    drawHungKingPuppet(ctx, W * 0.5, H - 208, 1.08, now);
    drawMyNuongPrincess(ctx, W * 0.5 + 114, H - 132, 0.94, now, -1);
    return true;
  }

  // 2. Sính Lễ Voi Chín Ngà, Gà Chín Cựa, Ngựa Chín Hồng Mao (Màn 1 Cảnh 2!)
  if (setpieceId === "wedding_gifts") {
    diorama.drawBehindActors(ctx, rect, { themeId: "sontinh", stageSpec, scroll: scroll * 0.4, altitudeNorm: 0.06, waterLevel: 0.02, now });
    const floorY = diorama.getGroundY(rect) + diorama.camY * 0.85;
    // Princess Mỵ Nương standing firmly ON the golden wooden stage planks (`floorY + 7`)!
    drawMyNuongPrincess(ctx, W * 0.30, floorY + 7, 0.94, now, -1);
    // Green Bánh Chưng Ceremonial Wooden Stand (`Mâm Bồng Bánh Chưng`) planted SOLIDLY on floorY + 8!
    const trayX = W * 0.405;
    const trayBaseY = floorY + 8;
    drawGroundContactShadow(ctx, trayX, trayBaseY, 32, 5, 0.38);
    // Carved wooden pedestal legs touching the stage floor
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, trayX - 16, trayBaseY - 9, 32, 9, 3),
      { colorTop: "#92400e", colorBottom: "#451a03", gradY0: trayBaseY - 9, gradY1: trayBaseY, texture: "wood", lineWidth: 1.7 }
    );
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, trayX - 30, trayBaseY - 17, 60, 10, 4),
      { colorTop: "#facc15", colorBottom: "#854d0e", gradY0: trayBaseY - 17, gradY1: trayBaseY - 7, texture: "wood", lineWidth: 1.8 }
    );
    for (const bx of [-16, 0, 16]) {
      paintFolkShape(
        ctx,
        (c) => roundRectPath(c, trayX + bx - 8.5, trayBaseY - 35, 17, 18, 2),
        { colorTop: "#22c55e", colorBottom: "#14532d", gradY0: trayBaseY - 35, gradY1: trayBaseY - 17, texture: "paper", lineWidth: 1.6 }
      );
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(trayX + bx, trayBaseY - 35); ctx.lineTo(trayX + bx, trayBaseY - 17);
      ctx.moveTo(trayX + bx - 8.5, trayBaseY - 26); ctx.lineTo(trayX + bx + 8.5, trayBaseY - 26);
      ctx.stroke();
    }
    // All 3 Legendary Gifts planted SOLIDLY onto the exact stage floor planks (`floorY + 8`)!
    drawNineTuskElephant(ctx, W * 0.555, floorY + 8, 1.0, now);
    drawNineSpurRooster(ctx, W * 0.715, floorY + 8, 1.0, now);
    drawNineManeHorse(ctx, W * 0.865, floorY + 8, 1.0, now);
    return false;
  }

  // 3. Sơn Tinh & Mỵ Nương Sum Vầy Trên Đỉnh Tản Viên (Màn 1 Hồi Kết 2!)
  if (setpieceId === "tanvien_reunion") {
    diorama.drawBehindActors(ctx, rect, { themeId: "sontinh", stageSpec, scroll: scroll * 0.25, altitudeNorm: 0.28, waterLevel: 0.0, now });
    const floorY = diorama.getGroundY(rect) + diorama.camY * 0.85;
    // Grounded broad temple shadow across the golden stage floor!
    drawGroundContactShadow(ctx, W * 0.5, floorY + 6, 164, 9, 0.36);
    // Authentic Vietnamese Pagoda Pavilion (`Đền Thượng Núi Tản`) seated FLUSH on the stage floor (`floorY + 5`)!
    ctx.save();
    ctx.translate(W * 0.5, floorY + 5);
    // Carved stone terrace foundation & steps flush on floor!
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -150, -18, 300, 18, 4),
      { colorTop: "#e7e5e4", colorBottom: "#78716c", gradY0: -18, gradY1: 0, texture: "paper", lineWidth: 2 }
    );
    // Warm sunlit open-air wooden pavilion interior shadow
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -124, -104, 248, 86, 4),
      { colorTop: "#5c1512", colorBottom: "#2b0809", gradY0: -104, gradY1: -18, texture: "wood", lineWidth: 2 }
    );
    // Warm interior golden sun medallion
    drawSunStar(ctx, 0, -64, 30, 12, "rgba(254, 240, 138, 0.35)", "rgba(180, 83, 9, 0.45)");
    // 4 Red Lacquer Wooden Pillars + Gilded Balustrade
    for (const px of [-114, -56, 56, 114]) {
      paintFolkShape(
        ctx,
        (c) => roundRectPath(c, px - 7, -104, 14, 86, 2),
        { colorTop: "#dc2626", colorMid: "#991b1b", colorBottom: "#450a0a", gradY0: -104, gradY1: -18, texture: "wood", lineWidth: 1.9 }
      );
    }
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
    ctx.strokeRect(-118, -36, 236, 16);
    // Lower Curved Pagoda Eaves
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-162, -96);
        c.quadraticCurveTo(-80, -128, 0, -138);
        c.quadraticCurveTo(80, -128, 162, -96);
        c.quadraticCurveTo(0, -108, -162, -96);
        c.closePath();
      },
      { colorTop: "#facc15", colorMid: "#d97706", colorBottom: "#78350f", gradY0: -138, gradY1: -96, texture: "lacquer", lineWidth: 2.3 }
    );
    // Upper Tiered Roof Crest + Golden Lotus Finial
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-104, -132);
        c.quadraticCurveTo(0, -172, 104, -132);
        c.quadraticCurveTo(0, -142, -104, -132);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#eab308", colorBottom: "#92400e", gradY0: -172, gradY1: -132, texture: "lacquer", lineWidth: 2.2 }
    );
    drawSunStar(ctx, 0, -172, 9, 8, "#fef08a", "#b45309");
    // Hanging Red Lanterns under the eaves
    for (const lx of [-132, 132]) {
      paintFolkShape(
        ctx,
        (c) => { c.beginPath(); c.ellipse(lx, -76, 9, 13, 0, 0, Math.PI * 2); },
        { colorTop: "#fef08a", colorMid: "#ef4444", colorBottom: "#991b1b", gradY0: -89, gradY1: -63, texture: "paper", lineWidth: 1.7 }
      );
    }
    // Calligraphic Plaque cleanly centered on upper fascia
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -64, -126, 128, 22, 5),
      { colorTop: "#7f1d1d", colorBottom: "#380a0d", gradY0: -126, gradY1: -104, texture: "wood", lineWidth: 1.8 }
    );
    drawFittedVietnameseText(ctx, "ĐỈNH TẢN VIÊN", 0, -115, 118, { maxFont: 12, minFont: 9, weight: 800, fill: "#fef08a" });
    ctx.restore();
    // Princess Mỵ Nương standing firmly on the temple stone terrace (`floorY + 3`)!
    drawMyNuongPrincess(ctx, W * 0.57, floorY + 3, 0.96, now, -1);
    return false;
  }

  // 4. Default Rich Diorama + Era-Specific Historical Story Setpiece Overlay!
  const waterLv = setpieceId === "diorama_storm" ? Math.max(0.68, stageSpec.defaultWater) : setpieceId === "diorama_victory" ? Math.min(0.18, stageSpec.defaultWater) : stageSpec.defaultWater;
  diorama.drawBehindActors(ctx, rect, {
    themeId: stageSpec.stageKind,
    stageSpec,
    scroll: scroll * (setpieceId === "diorama_faceoff" ? 1.1 : 0.45),
    altitudeNorm: setpieceId === "diorama_victory" ? 0.12 : 0.06,
    waterLevel: waterLv,
    now,
  });

  const floorY = diorama.getGroundY(rect) + diorama.camY * 0.85;
  const waterY = diorama.getWaterSurfaceY(rect, waterLv, stageSpec.stageKind, stageSpec);

  // Add bespoke story landmarks/props GROUNDED cleanly onto the 2.5D floor / riverbanks / island reefs!
  if (setpieceId === "giong_village") {
    // Glowing Blacksmith Forge + Rice Baskets (`7 Nong Cơm & Lò Rèn Ngựa Sắt`) planted SOLIDLY on floorY + 7!
    const fy = floorY + 7;
    drawGroundContactShadow(ctx, W * 0.64 + 65, fy, 74, 7, 0.36);
    paintFolkShape(ctx, (c) => roundRectPath(c, W * 0.64, fy - 56, 130, 56, 8), { colorTop: "#57534e", colorBottom: "#1c1917", gradY0: fy - 56, gradY1: fy, texture: "paper", lineWidth: 2.2 });
    const glow = ctx.createRadialGradient(W * 0.64 + 65, fy - 24, 6, W * 0.64 + 65, fy - 24, 54);
    glow.addColorStop(0, "#fef08a"); glow.addColorStop(0.5, "#f97316"); glow.addColorStop(1, "rgba(220,38,38,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(W * 0.64 + 65, fy - 24, 54, 0, Math.PI * 2); ctx.fill();
    // Steaming golden rice baskets planted on floorY + 7
    for (const bx of [W * 0.5, W * 0.56]) {
      drawGroundContactShadow(ctx, bx, fy, 24, 5, 0.34);
      paintFolkShape(ctx, (c) => { c.beginPath(); c.ellipse(bx, fy - 7, 22, 10, 0, 0, Math.PI * 2); }, { colorTop: "#d97706", colorBottom: "#78350f", gradY0: fy - 17, gradY1: fy + 3, texture: "wood", lineWidth: 1.9 });
      paintFolkShape(ctx, (c) => { c.beginPath(); c.arc(bx, fy - 11, 17, Math.PI, Math.PI * 2); c.closePath(); }, { colorTop: "#ffffff", colorBottom: "#e2e8f0", gradY0: fy - 28, gradY1: fy - 11, texture: "paper", lineWidth: 1.7 });
    }
  } else if (setpieceId === "kimquy_lake" || setpieceId === "hoguom_sword") {
    // Giant Golden Turtle Deity (`Thần Kim Quy` / `Cụ Rùa Hồ Gươm`) swimming IN the water surface (`waterY + 4`)!
    const tx = W * 0.68;
    const ty = waterY + 4 + Math.sin(now * 0.004) * 3;
    ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(tx, ty + 14, 72 + Math.sin(now * 0.005) * 6, 12, 0, 0, Math.PI * 2); ctx.stroke();
    // Golden hexagonal turtle shell
    paintFolkShape(ctx, (c) => { c.beginPath(); c.arc(tx, ty + 10, 44, Math.PI, Math.PI * 2); c.closePath(); }, { colorTop: "#fef08a", colorMid: "#eab308", colorBottom: "#854d0e", gradY0: ty - 34, gradY1: ty + 10, texture: "lacquer", lineWidth: 2.4 });
    // Noble Turtle Head facing Hero
    paintFolkShape(ctx, (c) => { c.beginPath(); c.ellipse(tx - 54, ty - 6, 17, 13, -0.2, 0, Math.PI * 2); }, { colorTop: "#fde047", colorBottom: "#a16207", gradY0: ty - 19, gradY1: ty + 7, texture: "lacquer", lineWidth: 2.2 });
    ctx.fillStyle = "#1c0e08"; ctx.beginPath(); ctx.arc(tx - 60, ty - 9, 2.5, 0, Math.PI * 2); ctx.fill();
    if (setpieceId === "hoguom_sword") {
      // Glowing Thuận Thiên Sword rising vertically above Golden Turtle!
      ctx.save();
      ctx.translate(tx - 56, ty - 42 + Math.sin(now * 0.006) * 5);
      paintFolkShape(ctx, (c) => { c.beginPath(); c.moveTo(-5, 28); c.lineTo(-4, -38); c.lineTo(0, -52); c.lineTo(4, -38); c.lineTo(5, 28); c.closePath(); }, { colorTop: "#ffffff", colorMid: "#fef08a", colorBottom: "#eab308", gradY0: -52, gradY1: 28, texture: "lacquer", lineWidth: 2 });
      paintFolkShape(ctx, (c) => roundRectPath(c, -15, 24, 30, 7, 3), { colorTop: "#fde047", colorBottom: "#92400e", gradY0: 24, gradY1: 31, texture: "lacquer", lineWidth: 1.8 });
      ctx.restore();
    } else {
      // Glowing Golden Dragon-Claw Trigger floating above Kim Quy!
      drawSunStar(ctx, tx - 56, ty - 34, 16, 8, "#fef08a", "#b45309");
    }
  } else if (setpieceId === "hatmon_oath") {
    // Ceremonial Red-Gold Oath Altar (`Đàn Tế Sông Hát`) planted SOLIDLY on floorY + 8!
    const ax = W * 0.68;
    const ay = floorY + 8;
    drawGroundContactShadow(ctx, ax, ay, 72, 7, 0.36);
    paintFolkShape(ctx, (c) => roundRectPath(c, ax - 64, ay - 44, 128, 44, 5), { colorTop: "#b91c1c", colorBottom: "#450a0a", gradY0: ay - 44, gradY1: ay, texture: "wood", lineWidth: 2.3 });
    paintFolkShape(ctx, (c) => roundRectPath(c, ax - 36, ay - 78, 72, 34, 6), { colorTop: "#facc15", colorBottom: "#78350f", gradY0: ay - 78, gradY1: ay - 44, texture: "lacquer", lineWidth: 2.2 });
    drawSunStar(ctx, ax, ay - 61, 14, 10, "#fef08a", "#991b1b");
    drawFittedVietnameseText(ctx, "LỜI THỀ SÔNG HÁT", ax, ay - 22, 114, { maxFont: 11.5, minFont: 8.5, weight: 800, fill: "#fef08a" });
  } else if (setpieceId === "night_poem") {
    // Moonlit Riverside Shrine (`Đền Trương Hống` / `Bến Bình Than`) firmly seated on an EARTHEN RIVERBANK MOUND (zero hovering over river!)
    const sx = W * 0.72;
    const sy = Math.min(floorY + 2, waterY - 4);
    const beam = ctx.createLinearGradient(sx, sy - 40, sx, 24);
    beam.addColorStop(0, "rgba(254, 240, 138, 0.34)");
    beam.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(sx - 56, sy - 40);
    ctx.lineTo(sx - 120, 24);
    ctx.lineTo(sx + 120, 24);
    ctx.lineTo(sx + 56, sy - 40);
    ctx.closePath();
    ctx.fill();
    // Rocky earthen river bluff extending solidly down into the river water!
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(sx - 104, waterY + 22);
        c.quadraticCurveTo(sx - 84, sy - 6, sx - 64, sy - 2);
        c.lineTo(sx + 64, sy - 2);
        c.quadraticCurveTo(sx + 88, sy - 4, sx + 108, waterY + 22);
        c.closePath();
      },
      { colorTop: "#475569", colorMid: "#334155", colorBottom: "#1e293b", gradY0: sy - 4, gradY1: waterY + 22, texture: "paper", lineWidth: 2 }
    );
    // Carved Temple Shrine resting flush on river bluff
    paintFolkShape(ctx, (c) => roundRectPath(c, sx - 62, sy - 64, 124, 64, 4), { colorTop: "#7f1d1d", colorBottom: "#2b0809", gradY0: sy - 64, gradY1: sy, texture: "wood", lineWidth: 2.2 });
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(sx - 86, sy - 60);
        c.quadraticCurveTo(sx, sy - 102, sx + 86, sy - 60);
        c.quadraticCurveTo(sx, sy - 70, sx - 86, sy - 60);
        c.closePath();
      },
      { colorTop: "#facc15", colorBottom: "#854d0e", gradY0: sy - 102, gradY1: sy - 60, texture: "lacquer", lineWidth: 2.2 }
    );
    // Warm flickering incense braziers flanking temple entrance
    for (const bx of [sx - 42, sx + 42]) {
      const fl = Math.sin(now * 0.012 + bx) * 2.5;
      const glow = ctx.createRadialGradient(bx, sy - 24, 2, bx, sy - 24, 22 + fl);
      glow.addColorStop(0, "#fef08a"); glow.addColorStop(0.5, "rgba(249,115,22,0.55)"); glow.addColorStop(1, "rgba(249,115,22,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(bx, sy - 24, 22 + fl, 0, Math.PI * 2); ctx.fill();
    }
    drawFittedVietnameseText(ctx, stageSpec.num === 8 ? "HỘI NGHỊ BÌNH THAN" : "ĐỀN TRƯƠNG HỐNG", sx, sy - 72, 130, { maxFont: 10.5, minFont: 8.5, weight: 800, fill: "#fef08a", stroke: FOLK_INK, strokeWidth: 3 });
  } else if (setpieceId === "dienbien_flag") {
    // Iconic Arched Corrugated-Steel Roof of Hầm Đờ Cát planted SOLIDLY onto floorY + 9!
    const hx = W * 0.72;
    const hy = floorY + 9;
    drawGroundContactShadow(ctx, hx, hy, 98, 8, 0.4);
    paintFolkShape(ctx, (c) => { c.beginPath(); c.arc(hx, hy, 88, Math.PI, Math.PI * 2); c.closePath(); }, { colorTop: "#78716c", colorMid: "#44403c", colorBottom: "#1c1917", gradY0: hy - 88, gradY1: hy, texture: "lacquer", lineWidth: 2.5 });
    // Flagpole & billowing victory flag
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx, hy - 86); ctx.lineTo(hx, hy - 196); ctx.stroke();
    const wv = Math.sin(now * 0.008) * 8;
    paintFolkShape(ctx, (c) => {
      c.beginPath(); c.moveTo(hx, hy - 192);
      c.quadraticCurveTo(hx + 64, hy - 198 + wv, hx + 124, hy - 186 + wv);
      c.lineTo(hx + 118, hy - 132 + wv);
      c.quadraticCurveTo(hx + 58, hy - 140 + wv * 0.5, hx, hy - 134); c.closePath();
    }, { colorTop: "#ef4444", colorBottom: "#991b1b", gradY0: hy - 196, gradY1: hy - 130, texture: "fabric", lineWidth: 2.2 });
    drawSunStar(ctx, hx + 58, hy - 163 + wv * 0.45, 16, 5, "#fde047");
  } else if (setpieceId === "dinh_doclap_gate") {
    // Iconic White Dinh Độc Lập Modernist Architectural Centerpiece planted FLUSH onto the paved avenue (`floorY + 8`)!
    const dx = W * 0.72;
    const dy = floorY + 8;
    drawGroundContactShadow(ctx, dx, dy, 202, 8, 0.34);
    // Lower pedestal terrace & broad ceremonial red-carpet driveway
    paintFolkShape(ctx, (c) => roundRectPath(c, dx - 168, dy - 38, 336, 38, 3), { colorTop: "#e2e8f0", colorBottom: "#94a3b8", gradY0: dy - 38, gradY1: dy, texture: "paper", lineWidth: 2 });
    // Iconic cantilevered upper pavilion (`rèm hoa đá trúc` facade!)
    paintFolkShape(ctx, (c) => roundRectPath(c, dx - 142, dy - 116, 284, 78, 4), { colorTop: "#ffffff", colorMid: "#f1f5f9", colorBottom: "#cbd5e1", gradY0: dy - 116, gradY1: dy - 38, texture: "paper", lineWidth: 2.3 });
    // Signature recessed dark balcony band & vertical bamboo-stone screen slats
    ctx.fillStyle = "#334155";
    ctx.fillRect(dx - 134, dy - 104, 268, 56);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 4.2;
    for (let cx = dx - 124; cx <= dx + 124; cx += 16) {
      ctx.beginPath(); ctx.moveTo(cx, dy - 106); ctx.lineTo(cx, dy - 46); ctx.stroke();
    }
    // Central grand entrance portico & red ceremonial steps
    paintFolkShape(ctx, (c) => roundRectPath(c, dx - 44, dy - 42, 88, 42, 3), { colorTop: "#dc2626", colorBottom: "#7f1d1d", gradY0: dy - 42, gradY1: dy, texture: "fabric", lineWidth: 1.9 });
    // Swung-open iron gateposts & open wrought-iron gate wings planted solidly on the avenue!
    for (const gx of [dx - 192, dx + 186]) {
      drawGroundContactShadow(ctx, gx, dy, 12, 4, 0.36);
      paintFolkShape(ctx, (c) => roundRectPath(c, gx - 8, dy - 56, 16, 56, 2), { colorTop: "#f8fafc", colorBottom: "#94a3b8", gradY0: dy - 56, gradY1: dy, texture: "paper", lineWidth: 1.9 });
    }
    // Open iron gate wing swung wide inward on the left post (just pushed open by Tank 390!)
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(dx - 184, dy - 48); ctx.lineTo(dx - 150, dy - 60); ctx.lineTo(dx - 150, dy - 6); ctx.lineTo(dx - 184, dy - 2);
    for (let i = 1; i <= 3; i++) {
      const ix = dx - 184 + i * 8.5;
      ctx.moveTo(ix, dy - 48 - i * 3); ctx.lineTo(ix, dy - 3 - i);
    }
    ctx.stroke();
    // Billowing Half-Red / Half-Blue Liberation Flag atop Roof!
    const wv = Math.sin(now * 0.008) * 6;
    ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(dx, dy - 116); ctx.lineTo(dx, dy - 188); ctx.stroke();
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath(); c.moveTo(dx, dy - 184);
        c.quadraticCurveTo(dx + 44, dy - 190 + wv, dx + 86, dy - 182 + wv);
        c.lineTo(dx + 86, dy - 160 + wv);
        c.quadraticCurveTo(dx + 44, dy - 166 + wv * 0.5, dx, dy - 160);
        c.closePath();
      },
      { colorTop: "#ef4444", colorBottom: "#b91c1c", gradY0: dy - 188, gradY1: dy - 160, texture: "fabric", lineWidth: 1.6 }
    );
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath(); c.moveTo(dx, dy - 160);
        c.quadraticCurveTo(dx + 44, dy - 166 + wv * 0.5, dx + 86, dy - 160 + wv);
        c.lineTo(dx + 86, dy - 138 + wv);
        c.quadraticCurveTo(dx + 44, dy - 144 + wv * 0.5, dx, dy - 138);
        c.closePath();
      },
      { colorTop: "#3b82f6", colorBottom: "#1d4ed8", gradY0: dy - 160, gradY1: dy - 136, texture: "fabric", lineWidth: 1.6 }
    );
    drawSunStar(ctx, dx + 42, dy - 161 + wv * 0.45, 14, 5, "#fde047");
    drawFittedVietnameseText(ctx, "DINH ĐỘC LẬP · 30/4/1975", dx, dy - 125, 220, { maxFont: 11.5, minFont: 9, weight: 800, fill: "#fef08a", stroke: FOLK_INK, strokeWidth: 3 });
  } else if (setpieceId === "truongsa_sovereignty") {
    // Sparkling Red-White Trường Sa Lighthouse + Sovereignty Obelisk firmly planted on a CORAL ISLAND REEF rising out of the sea!
    const lx = W * 0.74;
    const ly = waterY + 2;
    // Rocky sandy coral island reef extending down into sea waves
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(lx - 126, ly + 22);
        c.quadraticCurveTo(lx - 102, ly - 10, lx - 66, ly - 4);
        c.lineTo(lx + 46, ly - 4);
        c.quadraticCurveTo(lx + 72, ly - 2, lx + 86, ly + 22);
        c.closePath();
      },
      { colorTop: "#fef3c7", colorMid: "#d97706", colorBottom: "#78350f", gradY0: ly - 10, gradY1: ly + 22, texture: "paper", lineWidth: 2 }
    );
    // Rotating warm lighthouse beam
    ctx.save();
    ctx.translate(lx, ly - 134);
    ctx.rotate(Math.sin(now * 0.0025) * 0.25);
    const beam = ctx.createLinearGradient(0, 0, -320, -30);
    beam.addColorStop(0, "rgba(254, 240, 138, 0.58)");
    beam.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-320, -56); ctx.lineTo(-320, 44); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    paintFolkShape(ctx, (c) => { c.beginPath(); c.moveTo(lx - 22, ly); c.lineTo(lx - 14, ly - 130); c.lineTo(lx + 14, ly - 130); c.lineTo(lx + 22, ly); c.closePath(); }, { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: ly - 130, gradY1: ly, texture: "paper", lineWidth: 2.2 });
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(lx - 18, ly - 98, 36, 22);
    ctx.fillRect(lx - 20, ly - 48, 40, 22);
    drawSunStar(ctx, lx, ly - 140, 12, 8, "#fef08a", "#b45309");
    // White Sovereignty Obelisk ("TRƯỜNG SA") seated on the reef
    paintFolkShape(ctx, (c) => roundRectPath(c, lx - 84, ly - 64, 34, 64, 4), { colorTop: "#ffffff", colorBottom: "#cbd5e1", gradY0: ly - 64, gradY1: ly, texture: "paper", lineWidth: 2 });
    ctx.fillStyle = "#dc2626"; ctx.fillRect(lx - 77, ly - 52, 20, 14);
    drawSunStar(ctx, lx - 67, ly - 45, 5, 5, "#fde047");
  } else if (setpieceId === "cyber_heritage") {
    // Rotating Holographic Đông Sơn Digital Shield Vault!
    const cx = W * 0.72;
    const cy = H * 0.44;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(now * 0.0005);
    ctx.strokeStyle = "rgba(45, 212, 191, 0.72)";
    ctx.lineWidth = 2.6;
    ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.arc(0, 0, 112, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.75)";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 84, 0, Math.PI * 2); ctx.stroke();
    drawSunStar(ctx, 0, 0, 44, 14, "rgba(254, 240, 138, 0.85)", "#0f766e");
    ctx.restore();
    drawFittedVietnameseText(ctx, "CHỦ QUYỀN SỐ VIỆT NAM", cx, cy + 132, 240, { maxFont: 13, minFont: 10, weight: 800, fill: "#5eead4", stroke: "#090f1f", strokeWidth: 3 });
  } else if (setpieceId === "tayson_march") {
    // Sweeping Blooming Pink Nhật Tân Peach Blossom Bough (`Hoa Đào Xuân Kỷ Dậu`) arching across top-right!
    ctx.save();
    ctx.strokeStyle = "#4a2314"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(W + 10, 50); ctx.quadraticCurveTo(W - 140, 96, W - 260, 146); ctx.stroke();
    for (const [fx, fy, r] of [[W - 55, 68, 13], [W - 115, 92, 15], [W - 172, 112, 14], [W - 228, 134, 13], [W - 140, 68, 11]]) {
      drawSunStar(ctx, fx, fy, r, 5, "#fbcfe8", "#be185d");
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  } else if (setpieceId === "bachdang_tide") {
    // Receding-Tide Row of Iron-Tipped Wooden Stakes (`Bãi Cọc Bạch Đằng`) emerging right from waterY + 6!
    const wy = waterY + 6;
    for (let i = 0; i < 6; i++) {
      const sx = W * 0.42 + i * 74;
      const tilt = (i % 2 === 0 ? -0.14 : -0.22);
      const bob = Math.sin(now * 0.004 + i) * 2.5;
      ctx.save();
      ctx.translate(sx, wy + bob);
      ctx.rotate(tilt);
      // Timber shaft
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-7, 26);
          c.lineTo(-5, -52);
          c.lineTo(0, -76);
          c.lineTo(5, -52);
          c.lineTo(7, 26);
          c.closePath();
        },
        { colorTop: "#92400e", colorMid: "#6b3410", colorBottom: "#291408", gradY0: -76, gradY1: 26, texture: "wood", lineWidth: 2 }
      );
      // Gleaming iron spear tip
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-5.5, -50);
          c.lineTo(0, -80);
          c.lineTo(5.5, -50);
          c.closePath();
        },
        { colorTop: "#f8fafc", colorMid: "#94a3b8", colorBottom: "#334155", gradY0: -80, gradY1: -50, texture: "lacquer", lineWidth: 1.7 }
      );
      ctx.restore();
      // White tidal foam ring at stake base
      ctx.strokeStyle = "rgba(240, 249, 255, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sx, wy + 12, 22 + Math.sin(now * 0.006 + i) * 3, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (setpieceId === "reed_flags") {
    // Tall Swaying White Reed Plumes (`Bông Lau Hoa Lư`) rooted solidly into floorY + 12!
    const gy = floorY + 12;
    for (let i = 0; i < 7; i++) {
      const rx = W * 0.44 + i * 72;
      const sway = Math.sin(now * 0.0038 + i * 0.9) * 14;
      ctx.strokeStyle = "#4d5c32";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(rx, gy + 10);
      ctx.quadraticCurveTo(rx + sway * 0.4, gy - 55, rx + sway, gy - 112);
      ctx.stroke();
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(rx + sway, gy - 112);
          c.quadraticCurveTo(rx + sway - 24, gy - 122, rx + sway - 36, gy - 98);
          c.quadraticCurveTo(rx + sway - 16, gy - 92, rx + sway, gy - 96);
          c.closePath();
        },
        { colorTop: "#ffffff", colorMid: "#f5ebd4", colorBottom: "#c9b896", gradY0: gy - 122, gradY1: gy - 92, texture: "paper", lineWidth: 1.8 }
      );
    }
  }

  return false;
}

// ==================== ATMOSPHERIC WEATHER & CINEMA PARTICLES ====================

export function drawStoryWeather(ctx, rect, weather, now) {
  if (!weather) return;
  const W = rect.w;
  const H = rect.h;
  ctx.save();

  if (weather === "storm") {
    // Slanted pouring rain + occasional dramatic lightning flash!
    ctx.strokeStyle = "rgba(186, 230, 253, 0.42)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 48; i++) {
      const rx = ((i * 89 + now * 0.45) % (W + 120)) - 60;
      const ry = ((i * 61 + now * 0.78) % (H + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 28);
      ctx.stroke();
    }
    const flash = Math.sin(now * 0.007) > 0.96;
    if (flash) {
      ctx.fillStyle = "rgba(255, 255, 240, 0.22)";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.68, 0);
      ctx.lineTo(W * 0.63, H * 0.24);
      ctx.lineTo(W * 0.67, H * 0.28);
      ctx.lineTo(W * 0.59, H * 0.54);
      ctx.stroke();
    }
  } else if (weather === "petals") {
    for (let i = 0; i < 24; i++) {
      const px = ((i * 73 + now * 0.045) % (W + 40)) - 20;
      const py = ((i * 47 + now * 0.032 + Math.sin(now * 0.002 + i) * 26) % (H + 30)) - 15;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(now * 0.002 + i);
      ctx.fillStyle = i % 2 === 0 ? "rgba(251, 207, 232, 0.85)" : "rgba(254, 240, 138, 0.8)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (weather === "golden_rays") {
    const grad = ctx.createRadialGradient(W * 0.5, 0, 20, W * 0.5, 0, W * 0.72);
    grad.addColorStop(0, "rgba(254, 240, 138, 0.24)");
    grad.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  } else if (weather === "embers") {
    for (let i = 0; i < 28; i++) {
      const ex = ((i * 83 + Math.sin(now * 0.003 + i) * 32) % W + W) % W;
      const ey = H - (((i * 53 + now * 0.075) % (H + 40)));
      ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#f97316";
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === "confetti_stars") {
    for (let i = 0; i < 26; i++) {
      const sx = ((i * 97 + Math.sin(now * 0.0025 + i) * 28) % W + W) % W;
      const sy = ((i * 59 + now * 0.05) % (H + 40)) - 20;
      drawSunStar(ctx, sx, sy, 6 + (i % 4), 5, i % 2 === 0 ? "#fde047" : "#ef4444");
    }
  } else if (weather === "data_stream") {
    ctx.fillStyle = "rgba(45, 212, 191, 0.55)";
    ctx.font = '700 11px "Consolas", monospace';
    for (let i = 0; i < 18; i++) {
      const dx = (i * 64 + 18) % W;
      const dy = ((i * 71 + now * 0.09) % (H + 40)) - 20;
      ctx.fillText(i % 2 === 0 ? "01" : "10", dx, dy);
    }
  }

  ctx.restore();
}
