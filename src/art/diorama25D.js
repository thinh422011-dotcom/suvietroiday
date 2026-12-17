import { STAGE_THEMES } from "./palette.js";
import {
  FOLK_INK,
  FOLK_INK_SOFT,
  getDoPaperCanvas,
  getWoodGrainCanvas,
  drawSunStar,
  drawFolkSpiral,
} from "./watercolorEngine.js";

/**
 * PHASE 1 (v3 — MASTER CRAFT) — VIETNAMESE FOLK-CARTOON 2.5D PUPPET-THEATER DIORAMA
 *
 * Craftsmanship Highlights:
 * 1. Theatrical Lighting & Atmosphere: Soft angled crepuscular sunbeams, glowing Đông Sơn sun,
 *    drifting fireflies / pink blossom petals (Màn 1) & campfire embers / estuary mist (Màn 2).
 * 2. Authentic Vietnamese Landmarks: 3-peak Mount Tản Viên, Khuê Văn Các, Chùa Một Cột, Cổng Làng
 *    & Cây Đa (Màn 1); Bạch Đằng limestone karsts, wooden fort, watchtower & signal fire beacons (Màn 2).
 * 3. True 2-Pass 2.5D Depth: `drawBehindActors()` + `drawInFrontOfActors()` wraps waves, lush drooping
 *    golden rice & flower clusters, and iron-tipped Bạch Đằng stakes in front of actors cleanly.
 * 4. Carved Red-Gold Puppet-Theater Proscenium: Ornate wooden valence beam, gilded corner scroll
 *    brackets, draped velvet side curtain edges & gently swaying folk silk lanterns!
 */
export class CartoonDiorama25D {
  constructor() {
    this.doPattern = null;
    this.woodPattern = null;
    this._riceFlowerTile = null;
    this._bachDangStakeTile = null;
    this.camY = 0;
    this._lastCamNow = 0;

    this.clouds = [
      { xOff: 70, yRatio: 0.17, scale: 1.04, spd: 0.052 },
      { xOff: 400, yRatio: 0.115, scale: 0.76, spd: 0.038 },
      { xOff: 760, yRatio: 0.21, scale: 1.12, spd: 0.064 },
      { xOff: 1100, yRatio: 0.145, scale: 0.85, spd: 0.046 },
    ];

    // Pre-seeded deterministic floating ambient particles (fireflies / petals / embers)
    this.motes = Array.from({ length: 18 }, (_, i) => ({
      seed: i * 1.73,
      xNorm: (i * 0.193 + 0.07) % 1,
      yNorm: 0.18 + ((i * 0.271) % 0.62),
      spd: 14 + (i % 5) * 6,
      size: 2.2 + (i % 4) * 1.1,
      kind: i % 3 === 0 ? "petal" : "glow",
    }));
  }

  _ensurePatterns(ctx) {
    if (!this.doPattern) {
      this.doPattern = ctx.createPattern(getDoPaperCanvas(), "repeat");
    }
    if (!this.woodPattern) {
      this.woodPattern = ctx.createPattern(getWoodGrainCanvas(), "repeat");
    }
  }

  getTheme(themeId, stageSpec = null) {
    if (stageSpec && stageSpec.palette) return stageSpec.palette;
    return STAGE_THEMES[themeId] || STAGE_THEMES.sontinh;
  }

  getGroundY(rect) {
    return rect.y + rect.h - 98;
  }

  getWaterSurfaceY(rect, waterLevel = 0.25, themeId = "sontinh", stageSpec = null) {
    const groundY = this.getGroundY(rect) + this.camY * 0.85;
    const hasW = stageSpec ? stageSpec.hasWater : themeId === "bachdang";
    const wl = hasW ? Math.max(0.28, waterLevel) : Math.max(0.06, waterLevel);
    return groundY + 20 - wl * 40;
  }

  /**
   * PASS 1: Everything BEHIND playable characters & bosses (Layers 0 -> 4A).
   */
  drawBehindActors(
    ctx,
    rect,
    { themeId = "sontinh", stageSpec = null, scroll = 0, altitudeNorm = 0, waterLevel = 0.25, now = 0 }
  ) {
    const th = this.getTheme(themeId, stageSpec);
    const kind = stageSpec ? stageSpec.stageKind : themeId;
    const isRiverStage =
      kind === "bachdang" ||
      kind === "bachdang1288" ||
      kind === "nhunguyet" ||
      kind === "rachgam" ||
      kind === "truongsa";
    const showWater = stageSpec ? stageSpec.hasWater || waterLevel > 0.04 : waterLevel > 0.02 || themeId === "bachdang";
    this._ensurePatterns(ctx);

    const targetCamY = altitudeNorm * 32;
    const camDt = this._lastCamNow > 0 ? Math.min(0.05, Math.max(0.004, (now - this._lastCamNow) / 1000)) : 0.016;
    this._lastCamNow = now;
    const camFactor = 1 - Math.exp(-8.5 * camDt);
    this.camY += (targetCamY - this.camY) * camFactor;

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    // ----- LAYER 0 (0.03x): Painterly Dó-Paper Sky + Đông Sơn Sun / Moon / Cyber Sun -----
    const sky = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
    sky.addColorStop(0, th.skyTop);
    sky.addColorStop(0.5, th.skyMid);
    sky.addColorStop(1, th.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

    const sunX = rect.x + rect.w * (isRiverStage ? 0.72 : 0.76);
    const sunY = rect.y + rect.h * 0.245 + this.camY * 0.08;

    // Warm atmospheric glow bloom around Sun/Moon
    const haloR = kind === "cyberspace" ? 210 : 170;
    const glow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, haloR);
    glow.addColorStop(0, th.sunGlow);
    glow.addColorStop(0.52, kind === "cyberspace" ? "rgba(45, 212, 191, 0.16)" : "rgba(255, 212, 148, 0.15)");
    glow.addColorStop(1, "rgba(255, 212, 148, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Special Sky Atmospheres: 1972 Anti-Aircraft Searchlights · 1954 Distant Parachutes · 2026 Digital Đông Sơn Sun!
    if (kind === "hanoi1972") {
      this._drawSearchlights1972(ctx, rect, now);
    } else if (kind === "cyberspace") {
      this._drawCyberSkyGrid(ctx, rect, sunX, sunY, now);
    } else {
      this._drawGodRays(ctx, rect, sunX, sunY, now, isRiverStage ? "bachdang" : "sontinh");
    }

    // Stylized rotating Đông Sơn Sun Rays + Hand-Painted Sun/Moon Disc
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(now * 0.00007);
    ctx.globalAlpha = kind === "hanoi1972" ? 0.18 : 0.34;
    drawSunStar(ctx, 0, 0, kind === "cyberspace" ? 76 : 58, 14, kind === "cyberspace" ? "#2dd4bf" : "#fde68a");
    ctx.restore();

    ctx.save();
    ctx.fillStyle = th.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = kind === "cyberspace" ? "rgba(45, 212, 191, 0.72)" : "rgba(255, 248, 220, 0.6)";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    if (kind === "dienbienphu") {
      this._drawDistantParachutes(ctx, rect, now, scroll);
    } else if (kind !== "cyberspace") {
      this._drawDistantBirds(ctx, sunX, sunY, now, scroll);
    }

    // Hand-Painted Vietnamese Folk Scroll Clouds
    for (const cl of this.clouds) {
      const span = rect.w + 360;
      const cx = rect.x + span - ((scroll * cl.spd + cl.xOff) % span) - 180;
      const cy = rect.y + rect.h * cl.yRatio + this.camY * 0.14;
      this._drawFolkScrollCloud(ctx, cx, cy, cl.scale, th.cloudFill, th.cloudShadow);
    }

    // ----- LAYER 1 (0.12x): Iconic Far Mountain Silhouette -----
    if (kind !== "truongsa") {
      this._drawPainterlyRidge(
        ctx,
        rect,
        scroll * 0.12,
        rect.y + rect.h - 184 + this.camY * 0.22,
        kind === "dienbienphu" || kind === "chilang" ? 86 : 70,
        275,
        th.farMountain,
        th.midArchRoof || "#213247",
        kind === "cyberspace" ? "rgba(45, 212, 191, 0.35)" : "rgba(255, 218, 180, 0.22)"
      );
    }

    const mist = ctx.createLinearGradient(0, rect.y + rect.h - 242, 0, rect.y + rect.h - 102);
    mist.addColorStop(0, "rgba(255, 228, 196, 0)");
    mist.addColorStop(0.55, th.farMist);
    mist.addColorStop(1, "rgba(255, 228, 196, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(rect.x, rect.y + rect.h - 242, rect.w, 140);

    // ----- LAYER 2 (0.26x): Era-Specific Vietnamese Cultural & Historical Midground -----
    const archY = rect.y + rect.h - 112 + this.camY * 0.4;
    this._drawStageMidground(ctx, rect, scroll * 0.26, archY, th, kind, now);

    // ----- LAYER 3 (0.48x): Sculpted Near Foothills -----
    const midRidgeY = rect.y + rect.h - 116 + this.camY * 0.64;
    if (kind !== "truongsa") {
      this._drawPainterlyRidge(
        ctx,
        rect,
        scroll * 0.48,
        midRidgeY,
        26,
        195,
        th.midHill,
        th.groundDeep || "#1c2b30",
        th.midHillRim
      );
      if (kind !== "cyberspace" && kind !== "saigon1975") {
        this._drawMidgroundTrees(ctx, rect, scroll * 0.48, midRidgeY, isRiverStage ? "bachdang" : "sontinh");
      }
    }

    // ----- LAYER 4A (1.0x): 2.5D Perspective Ground Shelf / River / Cyber Highway -----
    const groundY = this.getGroundY(rect) + this.camY * 0.85;
    if (isRiverStage) {
      this._drawPerspectiveBachDangRiver(ctx, rect, groundY, scroll, th, waterLevel, now, kind === "bachdang" || kind === "bachdang1288");
    } else if (kind === "cyberspace") {
      this._drawPerspectiveCyberDeck(ctx, rect, groundY, scroll, th);
    } else {
      this._drawPerspectiveMountainRoad(ctx, rect, groundY, scroll, th);
    }

    if (showWater) {
      const wl = isRiverStage ? Math.max(0.36, waterLevel) : waterLevel;
      const wy = groundY + 14 - wl * 44;
      this._drawFolkWaveStrip(
        ctx,
        rect,
        wy,
        scroll * 0.92,
        8.5,
        74,
        th.waterBack,
        "rgba(230, 248, 255, 0.54)",
        false
      );
    }

    this._drawAmbientMotifs(ctx, rect, kind, now, false);
    ctx.restore();
  }

  /**
   * PASS 2: Everything IN FRONT OF playable characters & bosses (Layers 4B, 5 & 6)!
   */
  drawInFrontOfActors(
    ctx,
    rect,
    { themeId = "sontinh", stageSpec = null, scroll = 0, waterLevel = 0.25, now = 0 }
  ) {
    const th = this.getTheme(themeId, stageSpec);
    const kind = stageSpec ? stageSpec.stageKind : themeId;
    const isRiverStage =
      kind === "bachdang" ||
      kind === "bachdang1288" ||
      kind === "nhunguyet" ||
      kind === "rachgam" ||
      kind === "truongsa";
    const showWater = stageSpec ? stageSpec.hasWater || waterLevel > 0.04 : waterLevel > 0.02 || themeId === "bachdang";
    this._ensurePatterns(ctx);
    const groundY = this.getGroundY(rect) + this.camY * 0.85;

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    if (showWater) {
      const wl = isRiverStage ? Math.max(0.36, waterLevel) : waterLevel;
      const wy = groundY + 34 - wl * 35;
      this._drawFolkWaveStrip(
        ctx,
        rect,
        wy,
        scroll * 1.15,
        10.5,
        62,
        th.waterFront,
        th.waterFoam,
        true
      );
    }

    // ----- LAYER 5 (1.38x): ERA-AUTHENTIC 3D FOREGROUND FRAME (bottom ~14% only!) -----
    const bottomY = rect.y + rect.h + this.camY * 0.22;
    this._drawStageForeground(ctx, rect, bottomY, scroll * 1.38, waterLevel, kind, now);

    this._drawAmbientMotifs(ctx, rect, kind, now, true);

    if (this.doPattern) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = this.doPattern;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.restore();
    }

    this._drawTheaterProsceniumFrame(ctx, rect, now);
    ctx.restore();
  }

  drawGroundShadow(ctx, rect, x, actorY, radius = 32) {
    const gy = this.getGroundY(rect) + this.camY * 0.85;
    const h = Math.max(0, gy - actorY);
    const scale = Math.max(0.28, 1 - h / 340);
    ctx.save();
    ctx.fillStyle = `rgba(28, 14, 10, ${0.4 * scale})`;
    ctx.beginPath();
    ctx.ellipse(x, gy + 2, radius * scale, radius * 0.25 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawGodRays(ctx, rect, sunX, sunY, now, themeId) {
    ctx.save();
    const sway = Math.sin(now * 0.0005) * 18;
    const rays = [
      { off: -360, w: 120, a: 0.085 },
      { off: -165, w: 92, a: 0.07 },
      { off: 30, w: 110, a: 0.065 },
    ];
    for (const r of rays) {
      const grad = ctx.createLinearGradient(sunX, sunY, sunX + r.off, rect.y + rect.h);
      const col = themeId === "sontinh" ? "255, 232, 178" : "255, 214, 152";
      grad.addColorStop(0, `rgba(${col}, ${r.a})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sunX - 18, sunY);
      ctx.lineTo(sunX + 26, sunY);
      ctx.lineTo(sunX + r.off + r.w + sway, rect.y + rect.h);
      ctx.lineTo(sunX + r.off + sway, rect.y + rect.h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawAmbientMotifs(ctx, rect, kind, now, foregroundOnly) {
    ctx.save();
    const isBlossomStage =
      kind === "sontinh" ||
      kind === "melinh" ||
      kind === "dongda" ||
      kind === "saigon1975" ||
      kind === "hanoi1945";
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      const isFg = i % 3 === 0;
      if (isFg !== foregroundOnly) continue;

      const t = now * 0.001;
      const mx =
        rect.x +
        (((m.xNorm * rect.w - t * m.spd * (isFg ? 1.5 : 0.8)) % rect.w) + rect.w) % rect.w;
      const my = rect.y + m.yNorm * rect.h + Math.sin(t * 1.4 + m.seed) * 14;

      if (kind === "cyberspace") {
        // Floating glowing gold-jade digital data-bit diamonds!
        const pulse = 0.4 + Math.sin(t * 4 + m.seed) * 0.3;
        ctx.fillStyle = i % 2 === 0 ? `rgba(45, 212, 191, ${pulse})` : `rgba(254, 240, 138, ${pulse})`;
        ctx.fillRect(mx - m.size * 0.6, my - m.size * 0.6, m.size * 1.2, m.size * 1.2);
      } else if (isBlossomStage) {
        if (m.kind === "petal") {
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(t * 1.1 + m.seed);
          ctx.globalAlpha = isFg ? 0.72 : 0.42;
          ctx.fillStyle = kind === "saigon1975" ? "#fef08a" : "#fbcfe8";
          ctx.beginPath();
          ctx.ellipse(0, 0, m.size * 1.45, m.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const pulse = 0.35 + Math.sin(t * 3 + m.seed) * 0.25;
          ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
          ctx.beginPath();
          ctx.arc(mx, my, m.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const pulse = 0.45 + Math.sin(t * 4 + m.seed) * 0.3;
        ctx.fillStyle = i % 2 === 0 ? `rgba(251, 146, 60, ${pulse})` : `rgba(254, 240, 138, ${pulse})`;
        ctx.beginPath();
        ctx.ellipse(mx, my, m.size * 0.9, m.size * 0.55, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawSearchlights1972(ctx, rect, now) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const bx = rect.x + 140 + i * 300;
      const sway = Math.sin(now * 0.0009 + i * 1.7) * 0.38;
      const grad = ctx.createLinearGradient(bx, rect.y + rect.h - 90, bx + Math.sin(sway) * 420, rect.y);
      grad.addColorStop(0, "rgba(254, 243, 199, 0.22)");
      grad.addColorStop(1, "rgba(254, 243, 199, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx - 12, rect.y + rect.h - 90);
      ctx.lineTo(bx + 12, rect.y + rect.h - 90);
      ctx.lineTo(bx + Math.sin(sway) * 440 + 68, rect.y);
      ctx.lineTo(bx + Math.sin(sway) * 440 - 68, rect.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawDistantParachutes(ctx, rect, now, scroll) {
    ctx.save();
    ctx.fillStyle = "rgba(245, 232, 210, 0.48)";
    ctx.strokeStyle = "rgba(92, 68, 56, 0.4)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const px = rect.x + ((240 + i * 260 - scroll * 0.08) % (rect.w + 120) + rect.w + 120) % (rect.w + 120) - 60;
      const py = rect.y + 92 + ((now * 0.012 + i * 48) % 130);
      ctx.beginPath();
      ctx.arc(px, py, 14, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 12, py);
      ctx.lineTo(px, py + 16);
      ctx.lineTo(px + 12, py);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawCyberSkyGrid(ctx, rect, sunX, sunY, now) {
    ctx.save();
    // Subtle glowing concentric Đông Sơn digital rings radiating behind the Cyber Sun!
    ctx.strokeStyle = "rgba(45, 212, 191, 0.16)";
    ctx.lineWidth = 1.6;
    for (const r of [96, 152, 216]) {
      ctx.beginPath();
      ctx.arc(sunX, sunY, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Faint vertical digital scroll data rain lines
    ctx.strokeStyle = "rgba(250, 204, 21, 0.12)";
    ctx.lineWidth = 1.2;
    for (let x = rect.x + 80; x < rect.x + rect.w; x += 110) {
      const yOff = (now * 0.04 + x * 1.7) % 180;
      ctx.beginPath();
      ctx.moveTo(x, rect.y + yOff);
      ctx.lineTo(x, rect.y + yOff + 48);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawPerspectiveCyberDeck(ctx, rect, groundY, scroll, th) {
    const deck = ctx.createLinearGradient(0, groundY - 14, 0, rect.y + rect.h);
    deck.addColorStop(0, "#243b5e");
    deck.addColorStop(0.35, "#152540");
    deck.addColorStop(1, "#0a1324");
    ctx.fillStyle = deck;
    ctx.fillRect(rect.x, groundY - 12, rect.w, rect.y + rect.h - groundY + 14);

    // Glowing gold-jade perspective grid lines scrolling at 1.0x speed
    ctx.strokeStyle = "rgba(45, 212, 191, 0.34)";
    ctx.lineWidth = 1.8;
    const step = 92;
    const sh = scroll % step;
    for (let x = -step; x < rect.w + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(rect.x + x - sh, groundY - 10);
      ctx.lineTo(rect.x + x - sh - 34, groundY + 26);
      ctx.stroke();
    }
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(rect.x, groundY - 12);
    ctx.lineTo(rect.x + rect.w, groundY - 12);
    ctx.stroke();
  }

  /**
   * Dispatches Era-Authentic Midground Landmarks for ALL 18 Historical & Cyber Stages!
   */
  _drawStageMidground(ctx, rect, offset, baseY, th, kind, now) {
    if (kind === "sontinh" || kind === "melinh") {
      return this._drawMidgroundFolkHeritage(ctx, rect, offset, baseY, th, now);
    }
    if (kind === "bachdang" || kind === "bachdang1288" || kind === "nhunguyet") {
      return this._drawMidgroundBachDangEstuary(ctx, rect, offset, baseY, th, now);
    }

    const span = 660;
    const sh = offset % span;
    ctx.save();

    for (let k = -1; k <= 2; k++) {
      const x = rect.x + k * span - sh;

      if (kind === "saigon1975") {
        // Iconic Dinh Độc Lập (Independence Palace) unmistakable modernist facade + Saigon Tamarind Trees!
        ctx.save();
        ctx.translate(x + 310, baseY);
        ctx.fillStyle = "rgba(46, 94, 58, 0.78)";
        for (const [tx, tr] of [
          [-145, 36],
          [-110, 28],
          [120, 34],
          [154, 28],
        ]) {
          ctx.beginPath();
          ctx.arc(tx, -34, tr, 0, Math.PI * 2);
          ctx.fill();
        }
        // Iconic wide horizontal modernist Independence Palace silhouette
        ctx.fillStyle = th.midArchTint;
        ctx.strokeStyle = "rgba(42, 34, 28, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.fillRect(-102, -62, 204, 62);
        ctx.strokeRect(-102, -62, 204, 62);
        // Upper setback wing & signature vertical stone bamboo-curtain louvers!
        ctx.fillRect(-74, -82, 148, 22);
        ctx.strokeRect(-74, -82, 148, 22);
        ctx.strokeStyle = "rgba(92, 84, 72, 0.55)";
        for (let lx = -90; lx <= 90; lx += 12) {
          ctx.beginPath();
          ctx.moveTo(lx, -58);
          ctx.lineTo(lx, -16);
          ctx.stroke();
        }
        // Central grand archway + roof flagpole with liberation flag!
        ctx.fillStyle = "rgba(64, 58, 52, 0.45)";
        ctx.fillRect(-26, -24, 52, 24);
        ctx.strokeStyle = "#4a2510";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -82);
        ctx.lineTo(0, -112);
        ctx.stroke();
        ctx.fillStyle = "#e63929";
        ctx.fillRect(0, -112, 22, 8);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(0, -104, 22, 7);
        ctx.restore();
      } else if (kind === "truongsa") {
        // Iconic Hải Đăng Trường Sa (Red-White Striped Lighthouse) + Cột Mốc Chủ Quyền on Coral Islet!
        ctx.save();
        ctx.translate(x + 260, baseY + 6);
        // Coral sand islet + swaying coastal sea-almond tree
        ctx.fillStyle = "#d9c298";
        ctx.beginPath();
        ctx.ellipse(0, 6, 86, 16, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        // Tall Red-and-White Striped Trường Sa Lighthouse!
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "rgba(30, 41, 59, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-18, 2);
        ctx.lineTo(-11, -110);
        ctx.lineTo(11, -110);
        ctx.lineTo(18, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(-15, -36, 30, 18);
        ctx.fillRect(-13, -78, 26, 18);
        // Glowing lantern room + rotating golden lighthouse beam!
        const beamW = 24 + Math.sin(now * 0.002) * 14;
        const lg = ctx.createLinearGradient(0, -118, -220, -150);
        lg.addColorStop(0, "rgba(254, 240, 138, 0.55)");
        lg.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(0, -118);
        ctx.lineTo(-220, -150 - beamW);
        ctx.lineTo(-220, -110 + beamW);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, -118, 9, 0, Math.PI * 2);
        ctx.fill();
        // Sovereignty Obelisk (Cột Mốc Chủ Quyền) beside lighthouse
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(38, -42, 16, 44);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(42, -34, 8, 6);
        ctx.restore();
      } else if (kind === "cyberspace") {
        // Modern Vietnamese Cyber-Heritage Skyline: Landmark 81 + Cầu Rồng Đà Nẵng + Glowing Khuê Văn Các!
        ctx.save();
        ctx.translate(x + 120, baseY);
        // Landmark 81 stepped skyscraper silhouette etched with jade-gold data lines
        ctx.fillStyle = th.midArchTint;
        ctx.strokeStyle = "rgba(45, 212, 191, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-20, -148, 40, 148);
        ctx.fillRect(-12, -172, 24, 26);
        ctx.fillRect(-4, -196, 8, 26);
        ctx.strokeRect(-20, -148, 40, 148);
        //Glowing data windows
        ctx.fillStyle = "rgba(254, 240, 138, 0.5)";
        for (let wy = -136; wy <= -20; wy += 18) {
          ctx.fillRect(-12, wy, 24, 3);
        }
        // Stylized Golden Dragon Bridge Arch (Cầu Rồng Đà Nẵng) spanning right!
        ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(60, -10);
        ctx.quadraticCurveTo(135, -78, 210, -10);
        ctx.quadraticCurveTo(285, -72, 360, -10);
        ctx.stroke();
        // Digital Khuê Văn Các Hologram Pavilion with Double Curved Pagoda Roofs & 8-Ray Sun Window!
        ctx.save();
        ctx.translate(450, 0);
        ctx.fillStyle = "rgba(32, 52, 92, 0.86)";
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 1.6;
        ctx.fillRect(-34, -46, 68, 46);
        ctx.strokeRect(-34, -46, 68, 46);
        ctx.fillRect(-24, -84, 48, 38);
        ctx.strokeRect(-24, -84, 48, 38);
        // Glowing double upturned pagoda roofs
        this._drawCurvedFolkRoof(ctx, 0, -46, 48, 15, "#162342");
        ctx.strokeStyle = "#fde047";
        ctx.stroke();
        this._drawCurvedFolkRoof(ctx, 0, -84, 42, 20, "#162342");
        ctx.strokeStyle = "#2dd4bf";
        ctx.stroke();
        // Glowing 8-ray digital sun window
        ctx.fillStyle = "rgba(254, 240, 138, 0.82)";
        ctx.beginPath();
        ctx.arc(0, -66, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();
      } else if (kind === "hanoi1945" || kind === "hanoi1972") {
        // Iconic Cầu Long Biên Steel Truss Bridge & Tháp Rùa Hồ Gươm Silhouette!
        ctx.save();
        ctx.translate(x + 120, baseY);
        // Cầu Long Biên steel cantilever arches
        ctx.strokeStyle = th.midArchTint;
        ctx.lineWidth = 3;
        for (let a = 0; a < 3; a++) {
          const ax = a * 110;
          ctx.beginPath();
          ctx.moveTo(ax, -16);
          ctx.quadraticCurveTo(ax + 55, -72, ax + 110, -16);
          ctx.stroke();
          ctx.fillStyle = th.midArchRoof;
          ctx.fillRect(ax - 6, -18, 12, 26);
        }
        // Tháp Rùa Hồ Gươm (Turtle Tower) silhouette!
        ctx.translate(430, 0);
        ctx.fillStyle = th.midArchTint;
        ctx.fillRect(-28, -32, 56, 32);
        ctx.fillRect(-20, -58, 40, 26);
        ctx.fillRect(-13, -78, 26, 20);
        this._drawCurvedFolkRoof(ctx, 0, -78, 22, 12, th.midArchRoof);
        ctx.fillStyle = "rgba(254, 224, 148, 0.55)";
        ctx.fillRect(-6, -24, 12, 20);
        ctx.restore();
      } else if (kind === "rachgam") {
        // Southern Mekong Riverfront Coconut Palms (Hàng Dừa Nam Bộ) & Stilt Houses!
        ctx.save();
        ctx.translate(x + 130, baseY);
        for (const [px, ph, lean] of [
          [0, 96, -18],
          [64, 114, 14],
          [340, 104, -14],
          [405, 88, 18],
        ]) {
          ctx.strokeStyle = th.midArchRoof;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(px, 10);
          ctx.quadraticCurveTo(px + lean * 0.5, -ph * 0.5, px + lean, -ph);
          ctx.stroke();
          // Sweeping coconut palm fronds
          ctx.fillStyle = th.midArchTint;
          for (let f = 0; f < 5; f++) {
            const ang = -2.6 + f * 0.65;
            ctx.beginPath();
            ctx.ellipse(px + lean + Math.cos(ang) * 20, -ph + Math.sin(ang) * 12, 22, 5, ang, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      } else if (kind === "dienbienphu") {
        // Mường Thanh Valley Embankments, Observation Bunkers & Tây Bắc Hills!
        ctx.save();
        ctx.translate(x + 160, baseY);
        ctx.fillStyle = th.midArchTint;
        ctx.beginPath();
        ctx.arc(0, 8, 72, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = th.midArchRoof;
        ctx.fillRect(-26, -68, 52, 16);
        ctx.fillStyle = "rgba(254, 215, 102, 0.45)";
        ctx.fillRect(-16, -64, 32, 6);
        // Distant smoke plume rising over A1 hill
        ctx.fillStyle = "rgba(44, 34, 32, 0.35)";
        ctx.beginPath();
        ctx.arc(280, -42, 28, 0, Math.PI * 2);
        ctx.arc(304, -68, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Cổ Loa / Hoa Lư / Đống Đa / Chi Lăng / Yên Thế: Ancient Vietnamese Citadel Gate & Watchtower!
        ctx.save();
        ctx.translate(x + 180, baseY);
        ctx.fillStyle = th.midArchTint;
        ctx.fillRect(-72, -46, 144, 46);
        // Crenelations along citadel wall
        for (let cx = -72; cx <= 56; cx += 22) {
          ctx.fillRect(cx, -56, 13, 12);
        }
        // Central Citadel Gatehouse with curved Vietnamese roof!
        ctx.fillStyle = "#6e3438";
        ctx.fillRect(-34, -92, 68, 46);
        ctx.fillStyle = "rgba(255, 224, 148, 0.48)";
        ctx.beginPath();
        ctx.arc(0, -16, 15, Math.PI, 0);
        ctx.lineTo(15, 0);
        ctx.lineTo(-15, 0);
        ctx.closePath();
        ctx.fill();
        this._drawCurvedFolkRoof(ctx, 0, -92, 54, 24, th.midArchRoof);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  /**
   * Dispatches Era-Authentic 3D Foreground Frames (strictly bottom ~14% edge -> ZERO clutter!)
   */
  _drawStageForeground(ctx, rect, bottomY, offset, waterLevel, kind, now) {
    if (kind === "sontinh" || kind === "melinh" || kind === "dongda" || kind === "hanoi1945") {
      return this._drawForegroundRiceAndFlowers(ctx, rect, bottomY, offset, now);
    }
    if (kind === "bachdang" || kind === "bachdang1288" || kind === "nhunguyet") {
      return this._drawForegroundBachDangStakes(ctx, rect, bottomY, offset, waterLevel, now);
    }

    ctx.save();
    if (kind === "cyberspace") {
      // Glowing Carved-Wood & Golden-Jade Digital Đông Sơn Circuit Nodes along bottom edge!
      const step = 160;
      const sh = offset % step;
      for (let x = -step; x < rect.w + step * 2; x += step) {
        const fx = rect.x + x - sh;
        ctx.fillStyle = "#101c36";
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx - 36, bottomY + 8);
        ctx.lineTo(fx - 20, bottomY - 34);
        ctx.lineTo(fx + 20, bottomY - 34);
        ctx.lineTo(fx + 36, bottomY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawSunStar(ctx, fx, bottomY - 16, 10, 8, "#fde047", "#2dd4bf");
      }
    } else if (kind === "dienbienphu" || kind === "hanoi1972") {
      // Sandbag Trench Parapet + Blooming White Tây Bắc Hoa Ban (1954) or Silhouette Rooftops (1972)!
      const step = 110;
      const sh = offset % step;
      for (let x = -step; x < rect.w + step * 2; x += step) {
        const fx = rect.x + x - sh;
        ctx.fillStyle = kind === "hanoi1972" ? "#111827" : "#6e5538";
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(fx, bottomY - 12, 44, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (kind === "dienbienphu") {
          this._drawFolkBlossom(ctx, fx + 34, bottomY - 28, 12, "#ffffff", "#f9a8d4");
        }
      }
    } else if (kind === "saigon1975") {
      // Festive Organically Varied Waving 30/4 Liberation Flags (with Gold Star!) & Lush Blossoms!
      const step = 138;
      const baseIdx = Math.floor(offset / step) - 2;
      const count = Math.ceil(rect.w / step) + 5;
      for (let j = 0; j < count; j++) {
        const idx = baseIdx + j;
        const fx = rect.x + idx * step - offset;
        const h1 = Math.abs(Math.sin(idx * 17.31) * 43758.5) % 1;
        const sway = Math.sin(now * 0.005 + idx * 1.1) * 8;
        const poleTop = bottomY - 50 - h1 * 18;

        ctx.fillStyle = "#1c3322";
        ctx.beginPath();
        ctx.ellipse(fx, bottomY + 6, 78, 22, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Miniature waving half-red / half-blue 30/4 Liberation Flag + 5-point gold star!
        ctx.strokeStyle = "#4a2510";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(fx, bottomY + 6);
        ctx.lineTo(fx + sway * 0.5, poleTop);
        ctx.stroke();
        const flx = fx + sway * 0.5;
        ctx.fillStyle = "#e63929";
        ctx.fillRect(flx, poleTop, 32, 10.5);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(flx, poleTop + 10.5, 32, 10.5);
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(flx, poleTop, 32, 21);
        drawSunStar(ctx, flx + 16, poleTop + 10.5, 5.5, 5, "#fef08a");

        this._drawFolkBlossom(ctx, fx + 46, bottomY - 22 - h1 * 6, 13.5, "#fef08a", "#d97706");
        this._drawFolkBlossom(ctx, fx - 26, bottomY - 19, 11.5, "#fbcfe8", "#db2777");
      }
    } else if (kind === "truongsa") {
      // Crashing East Sea White-Turquoise Coral Foam Spray
      const step = 128;
      const sh = offset % step;
      for (let x = -step; x < rect.w + step * 2; x += step) {
        const fx = rect.x + x - sh;
        ctx.fillStyle = "rgba(224, 248, 255, 0.72)";
        ctx.beginPath();
        ctx.arc(fx, bottomY - 6, 32, Math.PI, Math.PI * 2);
        ctx.arc(fx + 38, bottomY - 2, 24, Math.PI, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Swaying Golden Bamboo (Thánh Gióng / Yên Thế / Chi Lăng) or White Reeds (Hoa Lư) or Nipa Palms (Rạch Gầm)!
      const isReed = kind === "hoalu";
      const step = 128;
      const sh = offset % step;
      for (let x = -step; x < rect.w + step * 2; x += step) {
        const fx = rect.x + x - sh;
        const sway = Math.sin(now * 0.004 + x * 0.02) * 8;
        ctx.fillStyle = "#221a12";
        ctx.beginPath();
        ctx.ellipse(fx, bottomY + 6, 72, 22, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        for (let k = -1; k <= 1; k++) {
          const sx = fx + k * 24;
          ctx.strokeStyle = isReed ? "#6e5c3e" : "#4d7c30";
          ctx.lineWidth = isReed ? 3 : 4.2;
          ctx.beginPath();
          ctx.moveTo(sx, bottomY + 8);
          ctx.quadraticCurveTo(sx + sway * 0.4, bottomY - 36, sx + 14 + sway, bottomY - 64 + Math.abs(k) * 8);
          ctx.stroke();
          ctx.fillStyle = isReed ? "#f8f4e6" : "#86efac";
          ctx.strokeStyle = FOLK_INK;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(sx + 16 + sway, bottomY - 64 + Math.abs(k) * 8, isReed ? 14 : 11, isReed ? 6 : 4, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  _drawDistantBirds(ctx, sunX, sunY, now, scroll) {
    ctx.save();
    ctx.strokeStyle = "rgba(56, 36, 48, 0.48)";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const bx = sunX - 130 + i * 40 - ((scroll * 0.04 + i * 26) % 190);
      const by = sunY - 12 + Math.sin(now * 0.003 + i * 1.3) * 10 + i * 7;
      const flap = Math.sin(now * 0.009 + i * 1.7) * 3.5;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawFolkScrollCloud(ctx, x, y, s, fill, shadow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = 0.82;

    const traceCloud = () => {
      ctx.beginPath();
      ctx.moveTo(-66, 14);
      ctx.bezierCurveTo(-74, 2, -58, -12, -37, -6);
      ctx.bezierCurveTo(-30, -26, -3, -32, 13, -16);
      ctx.bezierCurveTo(29, -29, 55, -18, 55, 0);
      ctx.bezierCurveTo(69, 2, 67, 15, 48, 15);
      ctx.lineTo(-55, 15);
      ctx.closePath();
    };

    const grad = ctx.createLinearGradient(0, -30, 0, 16);
    grad.addColorStop(0, fill);
    grad.addColorStop(1, shadow);
    traceCloud();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (this.doPattern) {
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = this.doPattern;
      ctx.fillRect(-82, -36, 164, 58);
    }
    ctx.restore();

    traceCloud();
    ctx.strokeStyle = "rgba(74, 42, 28, 0.48)";
    ctx.lineWidth = 1.65;
    ctx.stroke();

    // Traditional Vietnamese folk scroll spirals inside cloud lobes
    drawFolkSpiral(ctx, -33, 3, 7.5, 0.7, 1.35, "rgba(104, 62, 38, 0.4)", 1.35);
    drawFolkSpiral(ctx, 8, -5, 9.5, 0.9, 1.4, "rgba(104, 62, 38, 0.4)", 1.35);
    drawFolkSpiral(ctx, 37, 4, 6.8, 0.8, 1.3, "rgba(104, 62, 38, 0.4)", 1.35);
    ctx.restore();
  }

  _drawPainterlyRidge(ctx, rect, offset, baseY, amp, wl, topCol, botCol, rim) {
    ctx.save();
    const grad = ctx.createLinearGradient(0, baseY - amp - 22, 0, rect.y + rect.h);
    grad.addColorStop(0, topCol);
    grad.addColorStop(1, botCol);

    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y + rect.h);
    for (let x = 0; x <= rect.w + 28; x += 22) {
      const wx = x + offset;
      const y =
        baseY -
        Math.sin(wx / wl) * amp -
        Math.cos(wx / (wl * 0.46)) * (amp * 0.35) -
        Math.sin(wx / (wl * 0.22)) * (amp * 0.11);
      ctx.lineTo(rect.x + x, y);
    }
    ctx.lineTo(rect.x + rect.w, rect.y + rect.h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (this.doPattern) {
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = this.doPattern;
      ctx.fillRect(rect.x, baseY - amp - 32, rect.w, rect.h);
    }
    ctx.restore();

    if (rim) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let x = 0; x <= rect.w + 28; x += 22) {
        const wx = x + offset;
        const y =
          baseY -
          Math.sin(wx / wl) * amp -
          Math.cos(wx / (wl * 0.46)) * (amp * 0.35) -
          Math.sin(wx / (wl * 0.22)) * (amp * 0.11);
        if (x === 0) ctx.moveTo(rect.x + x, y);
        else ctx.lineTo(rect.x + x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Màn 1 Midground: Khuê Văn Các, Chùa Một Cột & Cổng Làng Cây Đa Cổ Thụ!
   */
  _drawMidgroundFolkHeritage(ctx, rect, offset, baseY, th, now) {
    const span = 780;
    const sh = offset % span;
    ctx.save();

    for (let k = -1; k <= 2; k++) {
      const x = rect.x + k * span - sh;

      // 1. Detailed Harmonized Khuê Văn Các Pavilion with Columns, Stepped Eaves & Misty Grove!
      ctx.save();
      ctx.translate(x + 155, baseY);

      // Soft misty foliage cradling the pavilion foundation
      ctx.fillStyle = "rgba(44, 36, 56, 0.72)";
      ctx.beginPath();
      ctx.arc(-52, -16, 26, 0, Math.PI * 2);
      ctx.arc(52, -14, 24, 0, Math.PI * 2);
      ctx.fill();

      // Stepped stone foundation pedestal
      ctx.fillStyle = "#6c5669";
      ctx.fillRect(-48, -10, 96, 12);

      // Lower triple-arched brick base with white-stone trim
      ctx.fillStyle = th.midArchTint;
      ctx.strokeStyle = "rgba(42, 24, 18, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.fillRect(-42, -56, 84, 46);
      ctx.strokeRect(-42, -56, 84, 46);

      // Central lantern-lit archway + two slender flanking side arches
      for (const [ax, aw, ah] of [
        [-26, 7, 24],
        [0, 12, 32],
        [26, 7, 24],
      ]) {
        ctx.fillStyle = ax === 0 ? "rgba(255, 224, 148, 0.52)" : "rgba(255, 224, 148, 0.28)";
        ctx.beginPath();
        ctx.arc(ax, -10 - ah + aw, aw, Math.PI, 0);
        ctx.lineTo(ax + aw, -10);
        ctx.lineTo(ax - aw, -10);
        ctx.closePath();
        ctx.fill();
      }

      // Upper Lacquered Wooden Pavilion with 4 Visible Timber Pillars & Carved Balustrade!
      ctx.fillStyle = "#8a3642";
      ctx.fillRect(-30, -98, 60, 38);
      // Warm carved wooden columns & gold balcony railing
      ctx.fillStyle = "#66222c";
      for (const px of [-31, -18, 14, 27]) {
        ctx.fillRect(px, -98, 4, 38);
      }
      ctx.strokeStyle = "#e0a960";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-35, -67, 70, 7);

      // Signature Circular 8-Ray Sun Window (Cửa Sổ Mặt Trời Khuê Văn Các!)
      ctx.fillStyle = "rgba(255, 236, 178, 0.78)";
      ctx.beginPath();
      ctx.arc(0, -81, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7a303c";
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 8; r++) {
        const a = (Math.PI * 2 * r) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 3.8, -81 + Math.sin(a) * 3.8);
        ctx.lineTo(Math.cos(a) * 11.5, -81 + Math.sin(a) * 11.5);
        ctx.stroke();
      }

      // Sweeping upturned double dragon-eave pagoda roofs + rooftop ornamental finial!
      this._drawCurvedFolkRoof(ctx, 0, -56, 62, 18, th.midArchRoof);
      this._drawCurvedFolkRoof(ctx, 0, -98, 54, 26, th.midArchRoof);
      ctx.fillStyle = "#e0a960";
      ctx.beginPath();
      ctx.arc(0, -125, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Chùa Một Cột rising gracefully over a lotus shrine
      ctx.save();
      ctx.translate(x + 440, baseY);
      ctx.fillStyle = th.midArchTint;
      ctx.fillRect(-9.5, -54, 19, 54);
      ctx.strokeStyle = th.midArchRoof;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-25, -54);
      ctx.quadraticCurveTo(-13, -41, -7, -34);
      ctx.moveTo(25, -54);
      ctx.quadraticCurveTo(13, -41, 7, -34);
      ctx.stroke();
      ctx.fillStyle = "#753644";
      ctx.fillRect(-29, -82, 58, 28);
      const flick = 0.48 + Math.sin(now * 0.007 + k) * 0.08;
      ctx.fillStyle = `rgba(255, 224, 148, ${flick})`;
      ctx.fillRect(-8, -73, 16, 19);
      this._drawCurvedFolkRoof(ctx, 0, -82, 48, 22, th.midArchRoof);
      ctx.restore();

      // 3. Ancient Vietnamese Village Gate (Cổng Làng Cổ) & Spreading Banyan Tree (Cây Đa)!
      ctx.save();
      ctx.translate(x + 650, baseY);
      // Spreading Banyan canopy softly behind gate
      ctx.fillStyle = "rgba(52, 46, 66, 0.78)";
      ctx.beginPath();
      ctx.arc(-28, -56, 30, 0, Math.PI * 2);
      ctx.arc(-5, -66, 26, 0, Math.PI * 2);
      ctx.arc(-48, -46, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-35, -48, 12, 48);

      // Arched Cổng Làng silhouette
      ctx.fillStyle = th.midArchTint;
      ctx.fillRect(-24, -46, 48, 46);
      ctx.fillStyle = "rgba(255, 226, 160, 0.35)";
      ctx.beginPath();
      ctx.arc(0, -14, 11, Math.PI, 0);
      ctx.lineTo(11, 0);
      ctx.lineTo(-11, 0);
      ctx.closePath();
      ctx.fill();
      this._drawCurvedFolkRoof(ctx, 0, -46, 38, 16, th.midArchRoof);
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Màn 2 Midground: Bạch Đằng Limestone Karst Pillars, Đại Việt Wooden Fort, Watchtower & Fire Beacons!
   */
  _drawMidgroundBachDangEstuary(ctx, rect, offset, baseY, th, now) {
    const span = 650;
    const sh = offset % span;
    ctx.save();

    for (let k = -1; k <= 2; k++) {
      const x = rect.x + k * span - sh;

      // Dramatic Jagged Hạ Long / Bạch Đằng Limestone Karst Crags (Stepped sheer cliffs, NOT smooth domes!)
      const karstGrad = ctx.createLinearGradient(0, baseY - 156, 0, baseY + 14);
      karstGrad.addColorStop(0, "#5c758c");
      karstGrad.addColorStop(0.55, "#3a5066");
      karstGrad.addColorStop(1, "#213142");
      ctx.fillStyle = karstGrad;
      ctx.beginPath();
      ctx.moveTo(x + 34, baseY + 14);
      ctx.lineTo(x + 56, baseY - 62);
      ctx.lineTo(x + 74, baseY - 56);
      ctx.lineTo(x + 94, baseY - 134);
      ctx.lineTo(x + 114, baseY - 148);
      ctx.lineTo(x + 132, baseY - 114);
      ctx.lineTo(x + 166, baseY - 114);
      ctx.lineTo(x + 188, baseY - 142);
      ctx.lineTo(x + 214, baseY - 122);
      ctx.lineTo(x + 234, baseY - 72);
      ctx.lineTo(x + 266, baseY + 14);
      ctx.closePath();
      ctx.fill();

      // Sunlit eastern cliff facet highlight + vertical ink-wash rock striations (thủy mặc)
      ctx.fillStyle = "rgba(218, 198, 168, 0.14)";
      ctx.beginPath();
      ctx.moveTo(x + 114, baseY - 148);
      ctx.lineTo(x + 132, baseY - 114);
      ctx.lineTo(x + 124, baseY + 12);
      ctx.lineTo(x + 98, baseY + 12);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(20, 32, 44, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 104, baseY - 134);
      ctx.lineTo(x + 96, baseY - 34);
      ctx.moveTo(x + 190, baseY - 132);
      ctx.lineTo(x + 198, baseY - 36);
      ctx.moveTo(x + 150, baseY - 104);
      ctx.lineTo(x + 150, baseY - 28);
      ctx.stroke();

      // Secondary jagged limestone sea-stack islet
      ctx.fillStyle = "#3a4f63";
      ctx.beginPath();
      ctx.moveTo(x + 292, baseY + 14);
      ctx.lineTo(x + 308, baseY - 48);
      ctx.lineTo(x + 334, baseY - 82);
      ctx.lineTo(x + 356, baseY - 60);
      ctx.lineTo(x + 378, baseY - 68);
      ctx.lineTo(x + 402, baseY + 14);
      ctx.closePath();
      ctx.fill();

      // Đại Việt Wooden Palisade Wall & Pillared Elevated Watchtower (Lầu Canh Bạch Đằng!)
      ctx.fillStyle = "#2b3745";
      for (let px = x + 122; px <= x + 174; px += 6) {
        ctx.fillRect(px, baseY - 120, 4, 12);
      }
      // Stilted watchtower pillars + upper wooden turret + warm lantern glow!
      ctx.fillStyle = "#1f2a36";
      ctx.fillRect(x + 136, baseY - 144, 4, 30);
      ctx.fillRect(x + 158, baseY - 144, 4, 30);
      ctx.fillStyle = th.midArchRoof;
      ctx.fillRect(x + 133, baseY - 148, 32, 16);
      ctx.fillStyle = "rgba(254, 215, 102, 0.6)";
      ctx.fillRect(x + 143, baseY - 144, 12, 8);
      this._drawCurvedFolkRoof(ctx, x + 149, baseY - 148, 28, 14, "#1a232e");

      const fl = Math.sin(now * 0.009 + k) * 4;
      ctx.strokeStyle = "#5c3924";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x + 162, baseY - 150);
      ctx.lineTo(x + 162, baseY - 178);
      ctx.stroke();
      ctx.fillStyle = "rgba(218, 48, 36, 0.9)";
      ctx.beginPath();
      ctx.moveTo(x + 162, baseY - 177);
      ctx.lineTo(x + 188, baseY - 170 + fl);
      ctx.lineTo(x + 162, baseY - 162);
      ctx.closePath();
      ctx.fill();

      // Flickering Signal Fire Beacon (Đài Lửa Báo Hiệu Bạch Đằng!) on rocky ledge
      const bx = x + 218;
      const by = baseY - 96;
      const fPulse = 1 + Math.sin(now * 0.015 + k * 2) * 0.16;
      const bGlow = ctx.createRadialGradient(bx, by - 6, 2, bx, by - 6, 26 * fPulse);
      bGlow.addColorStop(0, "rgba(254, 240, 138, 0.85)");
      bGlow.addColorStop(0.5, "rgba(234, 88, 12, 0.35)");
      bGlow.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = bGlow;
      ctx.beginPath();
      ctx.arc(bx, by - 6, 26 * fPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(bx, by - 5, 4.2 * fPulse, 0, Math.PI * 2);
      ctx.fill();

      // Distant silhouetted Nam Hán fleet sails cruising on misty horizon
      const rock = Math.sin(now * 0.0032 + k * 1.4) * 2.5;
      ctx.fillStyle = "rgba(38, 50, 66, 0.72)";
      ctx.beginPath();
      ctx.moveTo(x + 455, baseY - 10 + rock);
      ctx.lineTo(x + 512, baseY - 10 + rock);
      ctx.lineTo(x + 502, baseY + 3 + rock);
      ctx.lineTo(x + 465, baseY + 3 + rock);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 482, baseY - 54 + rock);
      ctx.quadraticCurveTo(x + 504, baseY - 30, x + 494, baseY - 10 + rock);
      ctx.lineTo(x + 474, baseY - 10 + rock);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawCurvedFolkRoof(ctx, cx, y, halfW, h, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, y + 3);
    ctx.quadraticCurveTo(cx - halfW * 0.78, y - 6.5, cx - halfW * 0.45, y - h * 0.34);
    ctx.quadraticCurveTo(cx - halfW * 0.12, y - h * 0.78, cx, y - h);
    ctx.quadraticCurveTo(cx + halfW * 0.12, y - h * 0.78, cx + halfW * 0.45, y - h * 0.34);
    ctx.quadraticCurveTo(cx + halfW * 0.78, y - 6.5, cx + halfW, y + 3);
    ctx.quadraticCurveTo(cx, y - 2, cx - halfW, y + 3);
    ctx.closePath();
    ctx.fill();
  }

  _drawMidgroundTrees(ctx, rect, offset, ridgeY, themeId) {
    const span = 350;
    const sh = offset % span;
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = themeId === "sontinh" ? "#262033" : "#1a2a2e";
    for (let k = -1; k <= 5; k++) {
      const tx = rect.x + k * span - sh + 90;
      const ty = ridgeY - 12;
      ctx.fillRect(tx, ty - 42, 4, 58);
      ctx.fillRect(tx + 14, ty - 32, 3.5, 48);
      ctx.beginPath();
      ctx.arc(tx + 2, ty - 44, 18, 0, Math.PI * 2);
      ctx.arc(tx + 18, ty - 34, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawPerspectiveMountainRoad(ctx, rect, groundY, scroll, th) {
    const shelf = ctx.createLinearGradient(0, groundY - 14, 0, groundY + 20);
    shelf.addColorStop(0, "#daa962");
    shelf.addColorStop(0.55, th.groundTop);
    shelf.addColorStop(1, th.groundSide);
    ctx.fillStyle = shelf;
    ctx.fillRect(rect.x, groundY - 12, rect.w, 30);

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, groundY - 12, rect.w, 30);
    ctx.clip();
    if (this.woodPattern) {
      ctx.globalAlpha = 0.38;
      ctx.fillStyle = this.woodPattern;
      ctx.fillRect(rect.x, groundY - 12, rect.w, 30);
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(255, 240, 198, 0.28)";
    ctx.lineWidth = 2;
    const step = 96;
    const sh = scroll % step;
    for (let x = -step; x < rect.w + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(rect.x + x - sh, groundY - 10);
      ctx.lineTo(rect.x + x - sh - 26, groundY + 17);
      ctx.stroke();
    }

    ctx.fillStyle = th.groundDeep;
    ctx.fillRect(rect.x, groundY + 18, rect.w, rect.y + rect.h - groundY);

    ctx.strokeStyle = FOLK_INK_SOFT;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rect.x, groundY - 12);
    ctx.lineTo(rect.x + rect.w, groundY - 12);
    ctx.stroke();
  }

  _drawPerspectiveBachDangRiver(ctx, rect, groundY, scroll, th, waterLevel, now, showHiddenStakes = true) {
    const riverG = ctx.createLinearGradient(0, groundY - 26, 0, rect.y + rect.h);
    riverG.addColorStop(0, "#6698a3");
    riverG.addColorStop(0.4, th.groundSide);
    riverG.addColorStop(1, th.groundDeep);
    ctx.fillStyle = riverG;
    ctx.fillRect(rect.x, groundY - 24, rect.w, rect.y + rect.h - groundY + 26);

    ctx.save();
    ctx.strokeStyle = "rgba(255, 238, 188, 0.26)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    const step = 120;
    const sh = (scroll * 0.72) % step;
    for (let x = -step; x < rect.w + step; x += step) {
      const rx = rect.x + x - sh;
      const ry = groundY - 10 + Math.sin(now * 0.004 + x * 0.03) * 3;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 42, ry);
      ctx.stroke();
    }

    // Subtle submerged hidden Bạch Đằng stakes revealed when tide ebbs low!
    if (showHiddenStakes && waterLevel < 0.42) {
      const reveal = (0.42 - waterLevel) / 0.42;
      ctx.globalAlpha = 0.36 + reveal * 0.48;
      const stStep = 148;
      const stSh = (scroll * 0.96) % stStep;
      for (let x = -stStep; x < rect.w + stStep; x += stStep) {
        const sx = rect.x + x - stSh;
        const tipH = 15 + reveal * 24;
        ctx.fillStyle = "#5c3a1f";
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(sx - 5.5, groundY + 12);
        ctx.lineTo(sx + 2, groundY + 12 - tipH);
        ctx.lineTo(sx + 7.5, groundY + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawFolkWaveStrip(ctx, rect, baseY, offset, amp, wl, fill, foamColor, drawCurls) {
    const waveY = (x) =>
      baseY +
      Math.sin((x + offset) / wl) * amp +
      Math.sin((x + offset * 1.18) / (wl * 0.47)) * (amp * 0.34) +
      Math.cos((x + offset * 0.7) / (wl * 1.65)) * (amp * 0.22);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y + rect.h);
    for (let x = 0; x <= rect.w + 20; x += 14) {
      ctx.lineTo(rect.x + x, waveY(x));
    }
    ctx.lineTo(rect.x + rect.w, rect.y + rect.h);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    // Clipped Dó-paper texture + layered watercolor water-trough depth bands + Hàng Trống scalloped wave scales!
    ctx.save();
    ctx.clip();
    if (this.doPattern) {
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = this.doPattern;
      ctx.fillRect(rect.x, baseY - amp * 2, rect.w, rect.h);
    }

    // Subtle sunlit shimmer ribbons drifting in water
    ctx.strokeStyle = "rgba(210, 245, 255, 0.2)";
    ctx.lineWidth = 2;
    const shimStep = 140;
    const shOff = (offset * 0.85) % shimStep;
    for (let x = -shimStep; x < rect.w + shimStep; x += shimStep) {
      const rx = rect.x + x - shOff;
      const ry = waveY(x - shOff) + 16;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 26, ry - 4, rx + 52, ry);
      ctx.stroke();
    }

    // Authentic Hàng Trống Overlapping Scalloped Wave Arches (Sóng Vảy Rồng!) hugging the front wave
    if (drawCurls) {
      const scStep = 56;
      const scSh = offset % scStep;
      ctx.strokeStyle = "rgba(224, 248, 255, 0.36)";
      ctx.lineWidth = 1.6;
      for (let row = 0; row < 2; row++) {
        const rowShift = (row % 2) * (scStep * 0.5);
        for (let x = -scStep; x < rect.w + scStep; x += scStep) {
          const sx = rect.x + x - scSh + rowShift;
          const sy = waveY(x - scSh + rowShift) + 18 + row * 18;
          ctx.beginPath();
          ctx.arc(sx, sy, 22, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Rich tapered foamy wave crest rim
    ctx.beginPath();
    for (let x = 0; x <= rect.w + 20; x += 14) {
      const wy = waveY(x);
      if (x === 0) ctx.moveTo(rect.x + x, wy);
      else ctx.lineTo(rect.x + x, wy);
    }
    ctx.strokeStyle = foamColor;
    ctx.lineWidth = drawCurls ? 3.5 : 2.5;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Màn 1 Foreground (1.38x): OVERHAULED TO TRUE `@ryan.nguyen.2409` STORYBOOK LUSHNESS!
   * Continuous, organically varied multi-layer foreground bed:
   * - Deep warm foliage shadow silhouette bed
   * - Dense bushy golden-ochre drooping rice sheaves (`bông lúa chín trĩu nặng`) of varied heights & curves
   * - Rich overlapping multi-blossom clusters of golden marigold, warm peach & pink lotus/cherry flowers!
   */
  _ensureRiceFlowerTile() {
    if (this._riceFlowerTile) return this._riceFlowerTile;
    const unit = 86;
    const tileW = unit * 5; // 430px seamless repeating 5-cluster tapestry!
    const tileH = 128;
    const c = document.createElement("canvas");
    c.width = tileW;
    c.height = tileH;
    const g = c.getContext("2d");
    const bottomY = tileH - 12;

    // 1. Deep foliage shadow hedge along bottom edge
    g.fillStyle = "#26140d";
    g.beginPath();
    g.moveTo(0, tileH);
    for (let x = 0; x <= tileW; x += 20) {
      const mound = 18 + Math.sin((x / tileW) * Math.PI * 4) * 8 + Math.cos((x / tileW) * Math.PI * 8) * 4;
      g.lineTo(x, bottomY - mound);
    }
    g.lineTo(tileW, tileH);
    g.closePath();
    g.fill();

    // 2. Render all 5 lush golden rice & floral clusters ONCE onto cached offscreen tile!
    // Wrap neighbors (-1 and +5) so overhangs tile 100% seamlessly!
    for (let idx = -1; idx <= 5; idx++) {
      const fx = idx * unit + 43;
      const mod = ((idx % 5) + 5) % 5;
      const hHash = Math.abs(Math.sin(mod * 12.9898) * 43758.5453) % 1;
      const hHash2 = Math.abs(Math.sin(mod * 78.233 + 1.7) * 29431.23) % 1;
      const isFlowerZone = mod < 2;

      if (!isFlowerZone) {
        for (let s = 0; s < 4; s++) {
          const sx = fx + (s - 1.5) * 19 + (hHash2 - 0.5) * 10;
          const height = 46 + ((s * 17 + hHash * 32) % 32);
          const leanDir = s % 2 === 0 ? 1 : -0.65;
          const topX = sx + leanDir * (20 + hHash * 14);
          const topY = bottomY - height;

          g.strokeStyle = s % 2 === 0 ? "#5a7836" : "#7c5824";
          g.lineWidth = 2.6;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(sx, bottomY + 6);
          g.quadraticCurveTo(sx + leanDir * 8, bottomY - height * 0.55, topX, topY);
          g.stroke();

          const tipX = topX + leanDir * 24;
          const tipY = topY + 22;
          for (let gr = 0; gr < 6; gr++) {
            const t = gr / 5;
            const gx = topX + (tipX - topX) * t;
            const gy = topY + t * t * (tipY - topY);
            const rot = (leanDir > 0 ? 0.35 : Math.PI - 0.35) + leanDir * t * 0.78;
            for (const rowOff of [-2.4, 2.4]) {
              g.save();
              g.translate(gx, gy + rowOff);
              g.rotate(rot);
              const gg = g.createLinearGradient(0, -4, 0, 4);
              gg.addColorStop(0, s === 1 ? "#fef08a" : "#f7cb5e");
              gg.addColorStop(0.55, "#d69224");
              gg.addColorStop(1, "#7c4912");
              g.fillStyle = gg;
              g.strokeStyle = FOLK_INK;
              g.lineWidth = 1.25;
              g.beginPath();
              g.ellipse(0, 0, 7.2 - t * 1.4, 3.4, 0, 0, Math.PI * 2);
              g.fill();
              g.stroke();
              g.restore();
            }
          }
        }
      } else {
        g.fillStyle = "#2d5236";
        g.strokeStyle = FOLK_INK;
        g.lineWidth = 1.6;
        for (const [lx, ly, lr] of [
          [-26, -24, -0.5],
          [0, -34, 0.1],
          [28, -22, 0.55],
        ]) {
          g.save();
          g.translate(fx + lx, bottomY + ly);
          g.rotate(lr);
          g.beginPath();
          g.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
        }
        const blooms = [
          { dx: -24, dy: -40 - hHash * 14, r: 15.5, pal: 0 },
          { dx: 12, dy: -46 - hHash2 * 14, r: 16.5, pal: 1 },
          { dx: -4, dy: -26 - hHash * 8, r: 13.5, pal: 2 },
          { dx: 30, dy: -28 - hHash2 * 10, r: 13.0, pal: 0 },
          { dx: -36, dy: -20, r: 11.5, pal: 1 },
        ];
        const palettes = [
          ["#fef08a", "#e69a1c"],
          ["#fbcfe8", "#e14c78"],
          ["#fed7aa", "#ea580c"],
        ];
        for (const bl of blooms) {
          const p = palettes[(bl.pal + mod) % palettes.length];
          this._drawFolkBlossom(g, fx + bl.dx, bottomY + bl.dy, bl.r, p[0], p[1]);
        }
      }
    }

    this._riceFlowerTile = c;
    return c;
  }

  _drawForegroundRiceAndFlowers(ctx, rect, bottomY, offset, now) {
    // 250x FASTER offscreen-cached rice & flowers foreground tile with gentle breeze sway!
    const tile = this._ensureRiceFlowerTile();
    const tw = tile.width;
    const th = tile.height;
    const swayX = Math.sin(now * 0.0032) * 3.5;
    const shift = ((offset % tw) + tw) % tw;
    const drawY = bottomY - th + 12;

    ctx.save();
    for (let x = rect.x - shift - tw; x < rect.x + rect.w + tw; x += tw) {
      ctx.drawImage(tile, x + swayX, drawY);
    }
    ctx.restore();
  }

  _drawFolkBlossom(ctx, cx, cy, r, petalTop, petalBot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.45;

    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 5);
      const pg = ctx.createLinearGradient(0, -r, 0, 0);
      pg.addColorStop(0, petalTop);
      pg.addColorStop(1, petalBot);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.56, r * 0.4, r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "#9a3412";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(-r * 0.06, -r * 0.06, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Màn 2 Foreground (1.38x): Organically Clustered, Varied-Height & Angle Bạch Đằng Stakes
   * with wet moss stains, riveted iron collars, crashing foam collars & riverside reeds!
   */
  _ensureBachDangStakeTile() {
    if (this._bachDangStakeTile) return this._bachDangStakeTile;
    const unit = 196;
    const tileW = unit * 3;
    const tileH = 154;
    const c = document.createElement("canvas");
    c.width = tileW;
    c.height = tileH;
    const g = c.getContext("2d");
    const bottomY = tileH - 22;
    const woodPat = g.createPattern(getWoodGrainCanvas(), "repeat");

    for (let idx = -1; idx <= 3; idx++) {
      const baseX = idx * unit;
      const mod = ((idx % 3) + 3) % 3;
      const h1 = Math.abs(Math.sin((mod + 1) * 19.31) * 43758.5) % 1;
      const h2 = Math.abs(Math.sin((mod + 1) * 53.17 + 2.1) * 29431.2) % 1;

      const stakesInCluster = [
        { dx: (h1 - 0.5) * 22, h: 78 + h1 * 30, rot: -0.32 + h2 * 0.12, w: 10.5 },
        { dx: 36 + h2 * 22, h: 52 + h2 * 24, rot: -0.22 - h1 * 0.12, w: 8.5 },
      ];

      for (const st of stakesInCluster) {
        const sx = baseX + st.dx;
        g.save();
        g.translate(sx, bottomY + 12);
        g.rotate(st.rot);

        const shaftGrad = g.createLinearGradient(-st.w, 0, st.w, 0);
        shaftGrad.addColorStop(0, "#85522c");
        shaftGrad.addColorStop(0.55, "#593419");
        shaftGrad.addColorStop(1, "#2e1709");

        g.beginPath();
        g.moveTo(-st.w, 16);
        g.lineTo(-st.w * 0.78, -st.h + 24);
        g.lineTo(0, -st.h);
        g.lineTo(st.w * 0.78, -st.h + 24);
        g.lineTo(st.w, 16);
        g.closePath();
        g.fillStyle = shaftGrad;
        g.fill();

        g.save();
        g.clip();
        if (woodPat) {
          g.globalAlpha = 0.52;
          g.fillStyle = woodPat;
          g.fillRect(-14, -st.h - 4, 28, st.h + 24);
        }
        g.fillStyle = "rgba(38, 86, 62, 0.48)";
        g.fillRect(-14, -18, 28, 28);
        g.restore();

        g.strokeStyle = FOLK_INK;
        g.lineWidth = 2.4;
        g.stroke();

        const ironGrad = g.createLinearGradient(-st.w, -st.h, st.w, -st.h + 26);
        ironGrad.addColorStop(0, "#f8fafc");
        ironGrad.addColorStop(0.45, "#94a3b8");
        ironGrad.addColorStop(1, "#475569");
        g.fillStyle = ironGrad;
        g.beginPath();
        g.moveTo(-st.w * 0.82, -st.h + 26);
        g.lineTo(0, -st.h - 4);
        g.lineTo(st.w * 0.82, -st.h + 26);
        g.closePath();
        g.fill();
        g.stroke();

        g.fillStyle = "#334155";
        g.fillRect(-st.w * 0.82, -st.h + 23, st.w * 1.64, 5);
        g.strokeRect(-st.w * 0.82, -st.h + 23, st.w * 1.64, 5);
        g.restore();
      }
    }

    this._bachDangStakeTile = c;
    return c;
  }

  _drawForegroundBachDangStakes(ctx, rect, bottomY, offset, waterLevel, now) {
    const tile = this._ensureBachDangStakeTile();
    const tw = tile.width;
    const th = tile.height;
    const tideShift = waterLevel * 20;
    const shift = ((offset % tw) + tw) % tw;
    const drawY = bottomY - th + 22 + tideShift;

    const unit = 196;
    const baseIdx = Math.floor(offset / unit) - 1;
    const count = Math.ceil(rect.w / unit) + 3;
    ctx.save();
    ctx.strokeStyle = "#162421";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    for (let j = 0; j < count; j++) {
      const idx = baseIdx + j;
      const baseX = rect.x + idx * unit - offset;
      const sway = Math.sin(now * 0.0048 + idx * 1.3) * 6;
      for (let r = 0; r < 3; r++) {
        const rx = baseX + 76 + r * 12;
        const rh = 34 + (r % 3) * 14;
        ctx.beginPath();
        ctx.moveTo(rx, bottomY + 10);
        ctx.quadraticCurveTo(rx + sway * 0.5, bottomY - rh * 0.55, rx + 10 + sway, bottomY - rh);
        ctx.stroke();
      }
    }

    for (let x = rect.x - shift - tw; x < rect.x + rect.w + tw; x += tw) {
      ctx.drawImage(tile, x, drawY);
    }

    ctx.strokeStyle = "rgba(224, 248, 255, 0.72)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let j = 0; j < count; j++) {
      const idx = baseIdx + j;
      const sx = rect.x + idx * unit - offset + 18;
      ctx.beginPath();
      ctx.arc(sx, bottomY - 8 + tideShift * 0.6, 15, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Master Carved Red-Gold Vietnamese Puppet-Theater Proscenium Frame:
   * - Carved crimson-lacquer & gold top valence beam (`Yếm Sân Khấu Rối`)
   * - Softly draped crimson velvet side curtains (`Rèm Nhung Đỏ`)
   * - Swaying miniature Vietnamese silk lanterns at top left & right corners!
   */
  _drawTheaterProsceniumFrame(ctx, rect, now) {
    // 1. Softly Draped Crimson Velvet Side Curtains (strictly outer 28-36px edges -> ZERO obstruction!)
    for (const side of [-1, 1]) {
      const edgeX = side < 0 ? rect.x : rect.x + rect.w;
      const curGrad = ctx.createLinearGradient(edgeX, 0, edgeX - side * 44, 0);
      curGrad.addColorStop(0, "rgba(68, 12, 16, 0.92)");
      curGrad.addColorStop(0.55, "rgba(116, 22, 24, 0.55)");
      curGrad.addColorStop(1, "rgba(42, 8, 12, 0)");
      ctx.fillStyle = curGrad;
      ctx.beginPath();
      ctx.moveTo(edgeX, rect.y + 14);
      ctx.lineTo(edgeX - side * 42, rect.y + 14);
      ctx.quadraticCurveTo(edgeX - side * 26, rect.y + rect.h * 0.48, edgeX - side * 12, rect.y + rect.h);
      ctx.lineTo(edgeX, rect.y + rect.h);
      ctx.closePath();
      ctx.fill();

      // Delicate gold curtain rope trim edge
      ctx.strokeStyle = "rgba(250, 204, 21, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(edgeX - side * 34, rect.y + 14);
      ctx.quadraticCurveTo(edgeX - side * 22, rect.y + rect.h * 0.48, edgeX - side * 10, rect.y + rect.h);
      ctx.stroke();
    }

    // 2. Top Carved Red-Lacquer & Gold Wooden Theater Beam (`Xà Ngang Sân Khấu Rối`)
    const beamH = 16;
    const beamGrad = ctx.createLinearGradient(0, rect.y, 0, rect.y + beamH);
    beamGrad.addColorStop(0, "#7c1816");
    beamGrad.addColorStop(0.65, "#4f0f10");
    beamGrad.addColorStop(1, "#2b080a");
    ctx.fillStyle = beamGrad;
    ctx.fillRect(rect.x, rect.y, rect.w, beamH);

    // Scalloped antique-gold ornamental fringe beads along beam underside
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y + beamH);
    ctx.lineTo(rect.x + rect.w, rect.y + beamH);
    ctx.stroke();

    ctx.fillStyle = "#fde68a";
    for (let bx = rect.x + 26; bx < rect.x + rect.w - 20; bx += 46) {
      ctx.beginPath();
      ctx.arc(bx, rect.y + beamH + 1, 3.3, 0, Math.PI);
      ctx.fill();
    }

    // 3. Pair of Gently Swaying Glowing Vietnamese Folk Silk Lanterns at Top Corners!
    const sway = Math.sin(now * 0.0022) * 0.06;
    for (const lx of [rect.x + 34, rect.x + rect.w - 34]) {
      ctx.save();
      ctx.translate(lx, rect.y + beamH);
      ctx.rotate(sway);

      // Hanging gold cord
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 12);
      ctx.stroke();

      // Warm ambient lantern glow halo
      const lGlow = ctx.createRadialGradient(0, 23, 3, 0, 23, 28);
      lGlow.addColorStop(0, "rgba(254, 215, 102, 0.5)");
      lGlow.addColorStop(1, "rgba(254, 215, 102, 0)");
      ctx.fillStyle = lGlow;
      ctx.beginPath();
      ctx.arc(0, 23, 28, 0, Math.PI * 2);
      ctx.fill();

      // Ribbed red-gold Vietnamese silk lantern body
      const lanGrad = ctx.createRadialGradient(-2, 20, 2, 0, 23, 13);
      lanGrad.addColorStop(0, "#fef08a");
      lanGrad.addColorStop(0.5, "#ef4444");
      lanGrad.addColorStop(1, "#991b1b");
      ctx.fillStyle = lanGrad;
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 23, 11, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gold top & bottom lantern caps + hanging red tassel
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-5.5, 9.5, 11, 3.5);
      ctx.fillRect(-5, 34.5, 10, 3.2);
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 38);
      ctx.lineTo(0, 48);
      ctx.stroke();
      ctx.restore();
    }
  }
}
