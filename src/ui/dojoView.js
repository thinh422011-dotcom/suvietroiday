import { CAMPAIGN_STAGES, getStageByNum } from "../data/campaign18.js";
import { drawHeroById } from "../art/bossesAndEnemies18.js";
import { CartoonDiorama25D } from "../art/diorama25D.js";
import { CleanCartoonVfx } from "../art/cartoonVfx.js";
import { drawHeroSignatureAura } from "../art/stageAuras18.js";
import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawBrassJoint,
  drawSunStar,
  drawFittedVietnameseText,
} from "../art/watercolorEngine.js";
import {
  DualHandController,
  HAND_CONNECTIONS,
  GESTURE_META,
} from "../input/handTracker.js";
import { triggerStageSkillVfx } from "./lobbyView.js";

/**
 * PHASE 2 (v2.1 — PIXEL-LOCKED WEBCAM & SKELETON ALIGNMENT)
 * PHÒNG TẬP LUYỆN RỐI DÂY 2 TAY (PRO 2-COLUMN DESKTOP COCKPIT)
 *
 * Unified 1060x620 split-screen master canvas:
 *  - TOP PANEL    (y: 0..266)  : Aspect-accurate Mirrored Webcam (never zoomed 3x or squashed!) +
 *                                pixel-locked 60fps Hand Skeletons + Live Side Telemetry Wings
 *                                (OR Interactive Virtual Puppet Crossbar + 4 Gesture Medallions)
 *  - THEATER BEAM (y: 266..280): Carved wooden proscenium divider beam
 *  - BOTTOM PANEL (y: 280..620): Full 2.5D Vietnamese Puppet Theater Stage with ALL 18 Heroes,
 *                                ALL 72 signature skills, wobbling Straw Dummies & Lantern Targets!
 *  - MARIONETTE STRINGS: Attach straight to the user's 4 projected Left-Hand fingertips in Camera Mode!
 */

const TOP_H = 266;
const BEAM_H = 14;
const STAGE_Y = TOP_H + BEAM_H; // 280

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function stripLeadingSymbols(text) {
  return String(text || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

/**
 * Exact pointer-to-canvas coordinate converter.
 */
function getCanvasPointerCoords(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
    y: ((evt.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
  };
}

/**
 * Computes ONE canonical draw rectangle `{ dx, dy, dw, dh, clipX, clipW }` for the webcam inside (0, 0, W, H).
 * Guarantees:
 *  1. ZERO distortion (aspect ratio strictly equals `vw / vh`!).
 *  2. NEVER over-zooms vertically (keeps >= 82% of full vertical camera height visible so raising/lowering hands works!).
 *  3. SHARED identically by `drawImage`, hand skeleton projection, charge ring, and marionette fingertip strings!
 */
export function computeWebcamRect(W, H, vw, vh) {
  const safeW = Math.max(1, vw || 640);
  const safeH = Math.max(1, vh || 480);
  const coverScale = Math.max(W / safeW, H / safeH);
  // Allow at most 18% gentle vertical fill so full face, shoulders & raised hands ALWAYS fit comfortably!
  const maxComfortScale = (H / safeH) * 1.18;
  const scale = Math.min(coverScale, maxComfortScale);
  const dw = safeW * scale;
  const dh = safeH * scale;
  const dx = (W - dw) * 0.5;
  const dy = (H - dh) * 0.5;
  const clipX = Math.max(0, dx);
  const clipW = Math.min(W, dw);
  return { dx, dy, dw, dh, clipX, clipW };
}

export class DojoViewController {
  constructor(callbacks) {
    this.callbacks = callbacks; // { onBackLobby() }
    this.active = false;
    this.stageNum = 1;

    this.controller = new DualHandController();
    this.diorama = new CartoonDiorama25D();
    this.vfx = new CleanCartoonVfx();

    this.canvas = document.getElementById("dojoCanvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.videoEl = document.getElementById("dojoWebcamVideo");

    this.btnToggleCamera = document.getElementById("btnDojoCamera");
    this.statusBadge = document.getElementById("dojoCamStatus");
    this.heroSelect = document.getElementById("dojoHeroSelect");
    this.chkMirror = document.getElementById("dojoChkMirror");
    this.sliderSmooth = document.getElementById("dojoSliderSmooth");
    this.btnResetDrill = document.getElementById("btnDojoReset");
    this.btnBackLobby = document.getElementById("btnDojoBackLobby");
    this.quickSkillBar = document.getElementById("dojoQuickSkills");
    this.checklistEl = document.getElementById("dojoChecklist");
    this.graduationBanner = document.getElementById("dojoGradBanner");
    this.hitCounterEl = document.getElementById("dojoHitCounter");

    // Live Telemetry Chips in Right Sidebar
    this.aiFpsPill = document.getElementById("dojoAiFpsPill");
    this.leftPill = document.getElementById("dojoLeftPill");
    this.rightPill = document.getElementById("dojoRightPill");
    this.gesturePill = document.getElementById("dojoGesturePill");
    this._lastTelemetryMs = 0;

    // Optional mock webcam source for automated visual QA testing (`setMockCameraFrame`)
    this._mockCamSource = null;

    this.state = {
      scroll: 0,
      runPhase: 0,
      recoil: 0,
      swordSlash: 0,
      thrust: 0,
      activeAuraId: null,
      activeAuraSeal: "",
      activeAuraUntil: 0,
      hitCount: 0,
      highReached: false,
      lowReached: false,
    };

    // Interactive Training Targets inside 1060x340 bottom 2.5D stage
    this.dummies = [
      { id: "dummy_front", x: 675, wobble: 0, wobbleVel: 0, hitFlash: 0 },
      { id: "dummy_back", x: 860, wobble: 0, wobbleVel: 0, hitFlash: 0 },
    ];
    this.lanternTargets = [
      { x: 565, yOffset: -116, phase: 0.4, popUntil: 0 },
      { x: 765, yOffset: -138, phase: 1.9, popUntil: 0 },
    ];
    this.floatingCallouts = [];

    // 5-Step Guided Graduation Checklist
    this.drills = {
      move: false,
      skill0: false,
      skill1: false,
      skill2: false,
      skill3: false,
    };

    this.rafId = null;
    this.lastTs = performance.now();

    this._initUI();
    this._bindCanvasPointer();
    this.controller.onSkillTrigger((skillIdx, gesture) => this._onGestureSkill(skillIdx, gesture));
    this.setStage(1);
  }

  _initUI() {
    if (this.heroSelect) {
      this.heroSelect.innerHTML = "";
      for (const st of CAMPAIGN_STAGES) {
        const opt = document.createElement("option");
        opt.value = String(st.num);
        opt.textContent = `Màn ${st.num}: ${st.shortName} (${st.year})`;
        this.heroSelect.appendChild(opt);
      }
      this.heroSelect.addEventListener("change", () => {
        this.setStage(Number(this.heroSelect.value));
      });
    }

    if (this.btnToggleCamera) {
      this.btnToggleCamera.addEventListener("click", async () => {
        if (this.controller.mode === "camera" || this.controller.status === "loading") {
          this.controller.stopCamera();
          this._syncCameraUI();
        } else {
          this.btnToggleCamera.disabled = true;
          this.btnToggleCamera.textContent = "Đang mở Camera...";
          this._syncCameraUI();
          await this.controller.startCamera(this.videoEl);
          this.btnToggleCamera.disabled = false;
          this._syncCameraUI();
        }
      });
    }

    if (this.chkMirror) {
      this.chkMirror.addEventListener("change", () => {
        this.controller.mirrored = this.chkMirror.checked;
      });
    }
    if (this.sliderSmooth) {
      this.sliderSmooth.addEventListener("input", () => {
        this.controller.smoothing = Number(this.sliderSmooth.value);
      });
    }
    if (this.btnResetDrill) {
      this.btnResetDrill.addEventListener("click", () => this.resetDrills());
    }
    if (this.btnBackLobby && this.callbacks.onBackLobby) {
      this.btnBackLobby.addEventListener("click", () => this.callbacks.onBackLobby());
    }

    this._syncCameraUI();
    this._renderChecklist();
  }

  _syncCameraUI() {
    if (this.statusBadge) {
      this.statusBadge.textContent = this.controller.statusText;
      this.statusBadge.dataset.state = this.controller.status;
    }
    if (this.btnToggleCamera) {
      if (this.controller.mode === "camera") {
        this.btnToggleCamera.textContent = "Tắt Camera (Về Phím/Chuột)";
        this.btnToggleCamera.classList.add("cam-on");
      } else {
        this.btnToggleCamera.textContent = "Bật Camera 2 Tay";
        this.btnToggleCamera.classList.remove("cam-on");
      }
    }
  }

  _updateTelemetryUI(now) {
    if (now - this._lastTelemetryMs < 110) return;
    this._lastTelemetryMs = now;
    const t = this.controller.getTrackingSummary(now);

    if (this.aiFpsPill) {
      this.aiFpsPill.textContent =
        t.mode === "camera" ? (t.aiFps > 0 ? `AI ${t.aiFps} Hz` : "Camera Bật") : "Ảo 60fps";
    }
    if (this.leftPill) {
      if (t.mode === "camera") {
        this.leftPill.dataset.on = t.leftDetected ? "1" : "0";
        this.leftPill.textContent = t.leftDetected ? "Tay Trái: Đã khóa" : "Tay Trái: Chờ đưa vào";
      } else {
        this.leftPill.dataset.on = "1";
        this.leftPill.textContent = "Tay Trái: WASD / Chuột";
      }
    }
    if (this.rightPill) {
      if (t.mode === "camera") {
        this.rightPill.dataset.on = t.rightDetected ? "1" : "0";
        this.rightPill.textContent = t.rightDetected ? "Tay Phải: Đã khóa" : "Tay Phải: Chờ đưa vào";
      } else {
        this.rightPill.dataset.on = "1";
        this.rightPill.textContent = "Tay Phải: Phím 1–4";
      }
    }
    if (this.gesturePill) {
      this.gesturePill.textContent = `Thủ ấn: ${t.gestureMeta.shortTag}`;
      this.gesturePill.style.borderColor = t.gesture !== "idle" ? t.gestureMeta.color : "rgba(250, 204, 21, 0.35)";
    }
  }

  _bindCanvasPointer() {
    if (!this.canvas) return;

    const handlePointerDown = (evt) => {
      if (!this.active) return;
      const pt = getCanvasPointerCoords(this.canvas, evt);
      if (pt.x < 0 || pt.x > this.canvas.width || pt.y < 0 || pt.y > this.canvas.height) return;
      if (pt.y <= TOP_H) {
        if (pt.x < this.canvas.width * 0.5) {
          this.controller.virtualPointerDown = true;
          this.controller.setVirtualLeftPosition(pt.x / this.canvas.width, pt.y / TOP_H);
        } else {
          const padIdx = this._hitTestVirtualGesturePad(pt.x, pt.y);
          const names = ["pinch", "peace", "open", "fist"];
          if (padIdx >= 0) {
            this.controller.triggerVirtualGesture(names[padIdx], performance.now());
          }
        }
      }
    };

    const handlePointerMove = (evt) => {
      if (!this.active || !this.controller.virtualPointerDown) return;
      const pt = getCanvasPointerCoords(this.canvas, evt);
      this.controller.setVirtualLeftPosition(pt.x / this.canvas.width, clamp(pt.y / TOP_H, 0.1, 0.92));
    };

    const handlePointerUp = () => {
      this.controller.virtualPointerDown = false;
    };

    this.canvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  }

  _getVirtualPadCenters() {
    return [
      { x: 615, y: 146, gesture: "pinch", r: 44 },
      { x: 728, y: 146, gesture: "peace", r: 44 },
      { x: 841, y: 146, gesture: "open", r: 44 },
      { x: 954, y: 146, gesture: "fist", r: 44 },
    ];
  }

  _hitTestVirtualGesturePad(px, py) {
    const pads = this._getVirtualPadCenters();
    for (let i = 0; i < pads.length; i++) {
      if (Math.hypot(px - pads[i].x, py - pads[i].y) <= pads[i].r + 6) return i;
    }
    return -1;
  }

  setStage(num) {
    const safeNum = ((num - 1 + CAMPAIGN_STAGES.length) % CAMPAIGN_STAGES.length) + 1;
    this.stageNum = safeNum;
    if (this.heroSelect) this.heroSelect.value = String(safeNum);
    this.vfx.clear();
    this.state.activeAuraId = null;
    this.state.activeAuraUntil = 0;

    const st = getStageByNum(safeNum);
    const gestures = ["pinch", "peace", "open", "fist"];
    const tagNames = ["Chụm Trỏ", "2 Ngón V", "Xòe 5 Ngón", "Nắm Đấm"];
    if (this.quickSkillBar) {
      this.quickSkillBar.innerHTML = "";
      st.skills.forEach((sk, idx) => {
        const cleanLabel = stripLeadingSymbols(sk.label);
        const b = document.createElement("button");
        b.type = "button";
        b.className = `dojo-skill-btn ${sk.accent || "fx-gold"}`;
        b.innerHTML = `<span class="sk-key">${idx + 1} · ${tagNames[idx]}</span><span class="sk-name">${cleanLabel}</span>`;
        b.addEventListener("click", () => {
          this.controller.triggerVirtualGesture(gestures[idx], performance.now());
        });
        this.quickSkillBar.appendChild(b);
      });
    }
    this._renderChecklist();
  }

  resetDrills() {
    this.drills = { move: false, skill0: false, skill1: false, skill2: false, skill3: false };
    this.state.highReached = false;
    this.state.lowReached = false;
    this.state.hitCount = 0;
    this.floatingCallouts.length = 0;
    this._renderChecklist();
    if (this.hitCounterEl) this.hitCounterEl.textContent = "0";
  }

  _renderChecklist() {
    if (!this.checklistEl) return;
    const st = getStageByNum(this.stageNum);
    const items = [
      { key: "move", label: "Tay Trái kéo rối lên cao & hạ thấp (W/S)" },
      { key: "skill0", label: `Chụm Trỏ [1]: ${stripLeadingSymbols(st.skills[0].label)}` },
      { key: "skill1", label: `2 Ngón V [2]: ${stripLeadingSymbols(st.skills[1].label)}` },
      { key: "skill2", label: `Xòe 5 Ngón [3]: ${stripLeadingSymbols(st.skills[2].label)}` },
      { key: "skill3", label: `Nắm Đấm [4]: ${stripLeadingSymbols(st.skills[3].label)}` },
    ];
    this.checklistEl.innerHTML = "";
    let doneCount = 0;
    for (const it of items) {
      const done = Boolean(this.drills[it.key]);
      if (done) doneCount++;
      const li = document.createElement("li");
      li.className = done ? "drill-item done" : "drill-item";
      li.innerHTML = `<span class="drill-check">${done ? "✓" : "○"}</span><span>${it.label}</span>`;
      this.checklistEl.appendChild(li);
    }
    if (this.graduationBanner) {
      this.graduationBanner.classList.toggle("hidden", doneCount < items.length);
    }
  }

  _onGestureSkill(skillIdx, gesture) {
    if (!this.active || !this.canvas) return;
    const st = getStageByNum(this.stageNum);
    const sk = st.skills[skillIdx];
    if (!sk) return;

    const stageRect = { x: 0, y: STAGE_Y, w: this.canvas.width, h: this.canvas.height - STAGE_Y };
    const gy = this.diorama.getGroundY(stageRect) + this.diorama.camY * 0.85;
    const wy = this.diorama.getWaterSurfaceY(stageRect, st.defaultWater, st.stageKind, st);
    const heroX = 95 + this.controller.puppetXNorm * 395;
    const heroY = gy - 38 - this.controller.puppetAltitude * 144;

    const isAura = triggerStageSkillVfx(this.vfx, this.state, sk, {
      heroX,
      heroY,
      gy,
      wy,
      stageNum: st.num,
    });

    this.drills[`skill${skillIdx}`] = true;

    if (!isAura) {
      this.state.hitCount++;
      if (this.hitCounterEl) this.hitCounterEl.textContent = String(this.state.hitCount);
      for (const d of this.dummies) {
        d.wobbleVel = 14 + Math.random() * 6;
        d.hitFlash = 1;
      }
      if (this.controller.puppetAltitude > 0.42 || skillIdx === 2) {
        const lt = this.lanternTargets[this.state.hitCount % this.lanternTargets.length];
        lt.popUntil = performance.now() + 900;
        this.vfx.spawnHitStar(lt.x, gy + lt.yOffset, "#fde047", 40, "star");
      }
      let callY = gy - 102;
      for (const existing of this.floatingCallouts) {
        if (Math.abs(existing.y - callY) < 26) callY -= 26;
      }
      this.floatingCallouts.push({
        x: 690 + (Math.random() - 0.5) * 60,
        y: Math.max(STAGE_Y + 34, callY),
        text: `${stripLeadingSymbols(sk.label)}!`,
        color: GESTURE_META[gesture]?.color || "#fef08a",
        elapsed: 0,
        duration: 1.15,
      });
    } else {
      this.floatingCallouts.push({
        x: heroX + 20,
        y: Math.max(STAGE_Y + 30, heroY - 84),
        text: "BẬT HÀO QUANG BẢO HỘ!",
        color: "#fde047",
        elapsed: 0,
        duration: 1.25,
      });
    }
    this._renderChecklist();
  }

  setActive(active) {
    this.active = active;
    this.controller.active = active;
    if (active) {
      this.controller.attachKeyboard();
      this._renderChecklist();
      if (!this.rafId) {
        this.lastTs = performance.now();
        this.rafId = requestAnimationFrame((t) => this._tick(t));
      }
    } else {
      this.controller.detachKeyboard();
      if (this.controller.mode === "camera") {
        this.controller.stopCamera();
        this._syncCameraUI();
      }
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  _getLiveVideoSource() {
    if (this._mockCamSource) return this._mockCamSource;
    if (this.controller.mode === "camera" && this.videoEl && this.videoEl.readyState >= 2) {
      return {
        el: this.videoEl,
        vw: this.videoEl.videoWidth || 640,
        vh: this.videoEl.videoHeight || 480,
      };
    }
    return null;
  }

  _tick(now) {
    if (!this.active) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame((t) => this._tick(t));
    if (!this.ctx || !this.canvas) return;

    const dt = Math.min(0.05, (now - this.lastTs) / 1000);
    this.lastTs = now;

    this.controller.update(dt, now);
    this._updateTelemetryUI(now);

    if (this.controller.puppetAltitude > 0.52) this.state.highReached = true;
    if (this.controller.puppetAltitude < 0.25) this.state.lowReached = true;
    if (!this.drills.move && this.state.highReached && this.state.lowReached) {
      this.drills.move = true;
      this._renderChecklist();
    }

    const st = getStageByNum(this.stageNum);
    const W = this.canvas.width;
    const H = this.canvas.height;
    const stageRect = { x: 0, y: STAGE_Y, w: W, h: H - STAGE_Y };

    this.state.scroll += 116 * dt;
    // Organic stride speed: brisk rhythmic running near ground, graceful floating dangle when lifted high!
    const airBlend = clamp((this.controller.puppetAltitude - 0.14) / 0.36, 0, 1);
    const vx = this.controller.puppetVel ? this.controller.puppetVel.x : 0;
    const strideRate = (1 - airBlend) * clamp(8.8 + vx * 4.5, 4.5, 14.5) + airBlend * 2.4;
    this.state.runPhase += dt * strideRate;
    this.state.recoil = Math.max(0, this.state.recoil - dt * 5);
    this.state.swordSlash = Math.max(0, this.state.swordSlash - dt * 3.8);
    this.state.thrust = Math.max(0, this.state.thrust - dt * 4);

    for (const d of this.dummies) {
      const spring = -95 * d.wobble - 8.5 * d.wobbleVel;
      d.wobbleVel += spring * dt;
      d.wobble += d.wobbleVel * dt;
      d.hitFlash = Math.max(0, d.hitFlash - dt * 3.5);
    }
    for (let i = this.floatingCallouts.length - 1; i >= 0; i--) {
      const fc = this.floatingCallouts[i];
      fc.elapsed += dt;
      fc.y -= 34 * dt;
      if (fc.elapsed >= fc.duration) this.floatingCallouts.splice(i, 1);
    }

    const liveWaterY = this.diorama.getWaterSurfaceY(stageRect, st.defaultWater, st.stageKind, st);
    this.vfx.update(dt, W, liveWaterY);

    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    // ==================== 1. TOP SPLIT-SCREEN: WEBCAM / VIRTUAL HAND DECK ====================
    const vidSrc = this._getLiveVideoSource();
    const vidRect = vidSrc ? computeWebcamRect(W, TOP_H, vidSrc.vw, vidSrc.vh) : null;
    this._drawTopCommandDeck(ctx, W, TOP_H, now, vidSrc, vidRect);

    // ==================== 2. BOTTOM SPLIT-SCREEN: LIVE 2.5D TRAINING STAGE ====================
    const shake = this.vfx.getShakeOffset(now);
    ctx.save();
    ctx.beginPath();
    ctx.rect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
    ctx.clip();
    ctx.translate(shake.x, shake.y);

    this.diorama.drawBehindActors(ctx, stageRect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: this.state.scroll,
      altitudeNorm: this.controller.puppetAltitude,
      waterLevel: st.defaultWater,
      now,
    });

    const gy = this.diorama.getGroundY(stageRect) + this.diorama.camY * 0.85;
    const alt = this.controller.puppetAltitude;
    const heroX = 95 + this.controller.puppetXNorm * 395;
    // Gentle organic air float bobbing only when suspended above ground
    const floatBob = Math.sin(now * 0.005) * 3.2 * clamp(alt * 2.2, 0, 1);
    const heroY = gy - 38 - alt * 144 + floatBob;
    const auraActive = this.state.activeAuraId && now < this.state.activeAuraUntil;

    // 3D height-responsive ground shadow (shrinks gracefully as puppet lifts higher!)
    const shadowScale = 1 - clamp(alt, 0, 1) * 0.44;
    this.diorama.drawGroundShadow(ctx, stageRect, heroX, gy - 10, 39 * shadowScale);
    if (auraActive) {
      drawHeroSignatureAura(ctx, this.state.activeAuraId, heroX + 4, heroY - 22, 76, now, 0.95, "back", this.state.activeAuraSeal);
    }

    for (const lt of this.lanternTargets) {
      if (now < lt.popUntil) continue;
      this._drawLanternTarget(ctx, lt.x, gy + lt.yOffset + Math.sin(now * 0.004 + lt.phase) * 9, now);
    }

    for (const d of this.dummies) {
      this._drawStrawDummy(ctx, d.x, gy - 6, d.wobble, d.hitFlash, now);
    }

    const anchors = drawHeroById(
      ctx,
      st.heroId,
      {
        x: heroX,
        y: heroY,
        scale: 0.9,
        tilt: this.controller.puppetTilt,
        runPhase: this.state.runPhase,
        expression: auraActive ? "epic" : this.state.recoil > 0.2 || this.state.swordSlash > 0.2 ? "battle" : "happy",
        recoil: this.state.recoil,
        swordSlash: this.state.swordSlash,
        staffPowered: auraActive,
      },
      now
    );

    if (auraActive) {
      drawHeroSignatureAura(ctx, this.state.activeAuraId, heroX + 4, heroY - 22, 76, now, 0.95, "front", this.state.activeAuraSeal);
    }

    this.vfx.draw(ctx, stageRect);

    for (const fc of this.floatingCallouts) {
      const a = clamp(1 - fc.elapsed / fc.duration, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      drawFittedVietnameseText(ctx, fc.text, fc.x, fc.y, 240, {
        maxFont: 14.5,
        minFont: 10.5,
        weight: 800,
        fill: fc.color,
        stroke: FOLK_INK,
        strokeWidth: 3.4,
      });
      ctx.restore();
    }

    this.diorama.drawInFrontOfActors(ctx, stageRect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: this.state.scroll,
      waterLevel: st.defaultWater,
      now,
    });
    ctx.restore();

    // ==================== 3. CARVED WOODEN THEATER DIVIDER BEAM ====================
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.rect(0, TOP_H, W, BEAM_H);
      },
      { colorTop: "#7c421e", colorMid: "#4d240d", colorBottom: "#240e04", gradY0: TOP_H, gradY1: STAGE_Y, texture: "wood", lineWidth: 2 }
    );
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, TOP_H + 2);
    ctx.lineTo(W, TOP_H + 2);
    ctx.moveTo(0, STAGE_Y - 2);
    ctx.lineTo(W, STAGE_Y - 2);
    ctx.stroke();

    // ==================== 4. PIXEL-LOCKED GLOWING MARIONETTE STRINGS ====================
    if (anchors) {
      const leftLm = this.controller.getSmoothedLeftLandmarks(now);
      const targets = [anchors.torsoBack, anchors.headTop, anchors.rightKnee, anchors.weaponHand];
      let origins;

      if (this.controller.mode === "camera") {
        if (leftLm && vidRect) {
          // Attach glowing marionette strings DIRECTLY to the user's 4 projected Left-Hand fingertips!
          const tipIds = [4, 8, 12, 16];
          origins = tipIds
            .map((id) => ({
              x: vidRect.dx + leftLm[id].x * vidRect.dw,
              y: clamp(vidRect.dy + leftLm[id].y * vidRect.dh, 8, TOP_H - 4),
            }))
            .sort((a, b) => a.x - b.x);
        } else {
          // No Left Hand in frame -> hang neatly from the wooden theater beam (NEVER floating on the user's chin!)
          origins = [
            { x: heroX - 24, y: TOP_H + 7 },
            { x: heroX - 6, y: TOP_H + 7 },
            { x: heroX + 12, y: TOP_H + 7 },
            { x: heroX + 30, y: TOP_H + 7 },
          ];
        }
      } else {
        const ctrl = this.controller.getPuppetControlHandNorm(now);
        const handPxX = ctrl.x * W;
        const handPxY = ctrl.y * TOP_H + 7;
        origins = [
          { x: handPxX - 18, y: handPxY },
          { x: handPxX - 6, y: handPxY },
          { x: handPxX + 8, y: handPxY },
          { x: handPxX + 20, y: handPxY },
        ];
      }

      // Subtle silk string lag bowing dynamically with horizontal puppet pull velocity!
      const stringBow = clamp(-vx * 22, -26, 26);
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const from = origins[i];
        const to = targets[i];
        const g = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
        g.addColorStop(0, "rgba(254, 240, 138, 0.94)");
        g.addColorStop(0.5, "rgba(122, 229, 211, 0.72)");
        g.addColorStop(1, "rgba(255, 248, 224, 0.84)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.bezierCurveTo(from.x + stringBow * 0.4, TOP_H + 38, to.x + stringBow, TOP_H + 30, to.x, to.y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawTopCommandDeck(ctx, W, H, now, vidSrc, vidRect) {
    // Rich dark lacquer backdrop across entire top command deck (zero plain black!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1c1120");
    bg.addColorStop(1, "#2a161b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const leftLm = this.controller.getSmoothedLeftLandmarks(now);
    const rightLm = this.controller.getSmoothedRightLandmarks(now);

    if (this.controller.mode === "camera" && vidSrc && vidRect) {
      // 1. Draw aspect-accurate webcam frame centered cleanly inside top panel!
      ctx.save();
      ctx.beginPath();
      ctx.rect(vidRect.clipX, 0, vidRect.clipW, H);
      ctx.clip();

      if (this.controller.mirrored) {
        // Mirror around vidRect itself -> mathematically IDENTICAL to (dx + (1 - rawX) * dw)!
        ctx.translate(vidRect.dx + vidRect.dw, vidRect.dy);
        ctx.scale(-1, 1);
        ctx.drawImage(vidSrc.el, 0, 0, vidRect.dw, vidRect.dh);
      } else {
        ctx.drawImage(vidSrc.el, vidRect.dx, vidRect.dy, vidRect.dw, vidRect.dh);
      }
      ctx.restore();

      // Subtle warm theatrical contrast tint over video so gold-jade skeletons pop crisply
      ctx.fillStyle = "rgba(18, 10, 14, 0.22)";
      ctx.fillRect(vidRect.clipX, 0, vidRect.clipW, H);

      // Gold carved borders framing the camera window cleanly
      ctx.strokeStyle = "rgba(250, 204, 21, 0.52)";
      ctx.lineWidth = 2;
      ctx.strokeRect(vidRect.clipX + 1, 1, vidRect.clipW - 2, H - 2);

      // Center dashed divider strictly inside webcam viewport (separates Left Hand & Right Hand)
      const midX = vidRect.dx + vidRect.dw * 0.5;
      ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(midX, 12);
      ctx.lineTo(midX, H - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw decorative side theater wings when camera has flanking room (e.g. 16:9 or 4:3 natural FOV)
      if (vidRect.clipX > 95) {
        this._drawCameraSideWings(ctx, W, H, vidRect, Boolean(leftLm), Boolean(rightLm));
      }

      // Draw PIXEL-LOCKED Left-Hand Skeleton using exact `vidRect`!
      if (leftLm) {
        this._drawHandSkeleton(ctx, leftLm, vidRect, "#5eead4", "#fef08a");
      } else {
        drawFittedVietnameseText(ctx, "Đưa Tay Trái vào nửa trái", vidRect.clipX + vidRect.clipW * 0.25, H * 0.52, vidRect.clipW * 0.44, {
          maxFont: 12,
          minFont: 9,
          weight: 700,
          fill: "rgba(204, 251, 241, 0.92)",
          stroke: "rgba(12, 8, 10, 0.85)",
          strokeWidth: 3,
        });
      }

      // Draw PIXEL-LOCKED Right-Hand Skeleton + Charge Ring using exact `vidRect`!
      if (rightLm) {
        this._drawHandSkeleton(ctx, rightLm, vidRect, "#fde047", "#f87171");
        const rx = vidRect.dx + this.controller.rightSmoothCenter.x * vidRect.dw;
        const ry = vidRect.dy + this.controller.rightSmoothCenter.y * vidRect.dh;
        const hold = this.controller.getHoldProgress();
        const rawG = this.controller.stabilizedGesture || "idle";
        const meta = GESTURE_META[rawG] || GESTURE_META.idle;

        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.arc(rx, ry, 28, 0, Math.PI * 2);
        ctx.stroke();
        if (hold > 0.02) {
          ctx.strokeStyle = meta.color;
          ctx.lineWidth = 4.8;
          ctx.beginPath();
          ctx.arc(rx, ry, 28, -Math.PI / 2, -Math.PI / 2 + hold * Math.PI * 2);
          ctx.stroke();
        }
        const bx = clamp(rx, vidRect.clipX + 76, vidRect.clipX + vidRect.clipW - 76);
        const by = clamp(ry - 46, 44, H - 18);
        ctx.fillStyle = "rgba(20, 10, 12, 0.88)";
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = 1.5;
        roundRectPath(ctx, bx - 72, by - 12, 144, 24, 7);
        ctx.fill();
        ctx.stroke();
        drawFittedVietnameseText(ctx, meta.name, bx, by, 134, {
          maxFont: 10.5,
          minFont: 8.5,
          weight: 700,
          fill: "#fef9c3",
        });
        ctx.restore();
      } else {
        drawFittedVietnameseText(ctx, "Đưa Tay Phải vào nửa phải", vidRect.clipX + vidRect.clipW * 0.75, H * 0.52, vidRect.clipW * 0.44, {
          maxFont: 12,
          minFont: 9,
          weight: 700,
          fill: "rgba(254, 243, 199, 0.92)",
          stroke: "rgba(12, 8, 10, 0.85)",
          strokeWidth: 3,
        });
      }

      // Clean compact zone pills pinned inside camera corners
      this._drawZonePill(ctx, vidRect.clipX + 10, 10, 188, "TAY TRÁI · Kéo dây rối", "#0f766e", Boolean(leftLm));
      this._drawZonePill(ctx, vidRect.clipX + vidRect.clipW - 208, 10, 198, "TAY PHẢI · 4 Thủ ấn", "#991b1b", Boolean(rightLm));
    } else {
      // ==================== VIRTUAL TWO-HAND PRACTICE DECK ====================
      ctx.strokeStyle = "rgba(250, 204, 21, 0.14)";
      ctx.lineWidth = 1;
      for (const [gy, tag] of [
        [72, "CAO"],
        [146, "TRUNG"],
        [220, "THẤP"],
      ]) {
        ctx.beginPath();
        ctx.moveTo(20, gy);
        ctx.lineTo(W * 0.5 - 20, gy);
        ctx.stroke();
        ctx.fillStyle = "rgba(254, 240, 138, 0.52)";
        ctx.font = '700 9.5px "Be Vietnam Pro", "Segoe UI", sans-serif';
        ctx.fillText(tag, 24, gy - 4);
      }

      ctx.strokeStyle = "rgba(250, 204, 21, 0.48)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 12);
      ctx.lineTo(W * 0.5, H - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      this._drawZonePill(ctx, 14, 10, 292, "TAY TRÁI · Kéo dây rối & Bay nhảy (WASD)", "#0f766e", true);
      this._drawZonePill(ctx, W - 314, 10, 300, "TAY PHẢI · 4 Thủ ấn ra chiêu (Phím 1–4)", "#991b1b", true);

      const ctrl = this.controller.getPuppetControlHandNorm(now);
      const px = ctrl.x * W;
      const py = ctrl.y * H;
      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = "rgba(94, 234, 212, 0.16)";
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fill();
      paintFolkShape(
        ctx,
        (c) => roundRectPath(c, -36, -6.5, 72, 13, 5.5),
        { colorTop: "#c98548", colorBottom: "#5c2f12", gradY0: -6.5, gradY1: 6.5, texture: "wood", lineWidth: 2 }
      );
      for (const bx of [-24, 0, 24]) {
        drawBrassJoint(ctx, bx, 0, 4.4);
      }
      drawFittedVietnameseText(ctx, "KÉO TẠI ĐÂY / W·A·S·D", 0, -19, 142, {
        maxFont: 9.5,
        minFont: 8,
        weight: 700,
        fill: "#fef08a",
      });
      ctx.restore();

      const activeG = this.controller.getActiveGesture();
      const pads = this._getVirtualPadCenters();
      const labels = [
        { title: "CHỤM TRỎ", sub: "Chiêu 1 · [1]" },
        { title: "2 NGÓN V", sub: "Chiêu 2 · [2]" },
        { title: "XÒE 5 NGÓN", sub: "Chiêu 3 · [3]" },
        { title: "NẮM ĐẤM", sub: "Hào Quang · [4]" },
      ];
      pads.forEach((pad, idx) => {
        const isHot = activeG === pad.gesture;
        const meta = GESTURE_META[pad.gesture];
        ctx.save();
        ctx.translate(pad.x, pad.y);
        if (isHot) {
          ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
          ctx.beginPath();
          ctx.arc(0, 0, pad.r + 9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = isHot ? "rgba(184, 41, 29, 0.92)" : "rgba(38, 18, 22, 0.9)";
        ctx.strokeStyle = isHot ? "#fef08a" : meta.color;
        ctx.lineWidth = isHot ? 3 : 1.9;
        ctx.beginPath();
        ctx.arc(0, 0, pad.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        drawFittedVietnameseText(ctx, labels[idx].title, 0, -7, pad.r * 1.72, {
          maxFont: 11,
          minFont: 8.5,
          weight: 800,
          fill: "#fef08a",
        });
        drawFittedVietnameseText(ctx, labels[idx].sub, 0, 12, pad.r * 1.76, {
          maxFont: 9.5,
          minFont: 7.5,
          weight: 600,
          fill: "#e2e8f0",
        });
        ctx.restore();
      });
    }
    ctx.restore();
  }

  /**
   * Draws decorative Vietnamese Puppet-Theater Telemetry Wings flanking the natural-aspect webcam!
   * - Left wing : Live Altitude Meter (`CAO / TRUNG / THẤP`) synced with Left Hand!
   * - Right wing: 4 Live Gesture Status Cards that light up as you form each hand seal!
   */
  _drawCameraSideWings(ctx, W, H, vidRect, leftOn, rightOn) {
    const lw = vidRect.clipX;
    const rxStart = vidRect.clipX + vidRect.clipW;
    const rw = W - rxStart;

    // LEFT WING: Live Puppet Altitude Gauge
    if (lw >= 110) {
      const cx = lw * 0.5;
      drawFittedVietnameseText(ctx, "ĐỘ CAO DÂY RỐI", cx, 24, lw - 18, {
        maxFont: 11,
        minFont: 8.5,
        weight: 800,
        fill: "#5eead4",
      });

      const barX = cx - 8;
      const barY = 46;
      const barH = H - 82;
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.strokeStyle = "rgba(94, 234, 212, 0.45)";
      ctx.lineWidth = 1.4;
      roundRectPath(ctx, barX, barY, 16, barH, 8);
      ctx.fill();
      ctx.stroke();

      const alt = clamp(this.controller.puppetAltitude, 0, 1);
      const fillH = Math.max(8, barH * alt);
      const grad = ctx.createLinearGradient(0, barY + barH, 0, barY);
      grad.addColorStop(0, "#0d9488");
      grad.addColorStop(1, "#fef08a");
      ctx.fillStyle = grad;
      roundRectPath(ctx, barX + 2, barY + barH - fillH + 2, 12, Math.max(6, fillH - 4), 6);
      ctx.fill();

      // Altitude labels alongside bar
      ctx.fillStyle = "rgba(254, 240, 138, 0.72)";
      ctx.font = '700 9.5px "Be Vietnam Pro", "Segoe UI", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("CAO", barX + 24, barY + 8);
      ctx.fillText("TRUNG", barX + 24, barY + barH * 0.5);
      ctx.fillText("THẤP", barX + 24, barY + barH - 8);

      drawFittedVietnameseText(ctx, leftOn ? "Đang bám tay trái" : "Chờ tay trái...", cx, H - 18, lw - 16, {
        maxFont: 10,
        minFont: 8,
        weight: 700,
        fill: leftOn ? "#99f6e4" : "#94a3b8",
      });
    }

    // RIGHT WING: Live 4-Gesture Reference Cards
    if (rw >= 110) {
      const cx = rxStart + rw * 0.5;
      drawFittedVietnameseText(ctx, "4 THỦ ẤN TAY PHẢI", cx, 24, rw - 18, {
        maxFont: 11,
        minFont: 8.5,
        weight: 800,
        fill: "#fde047",
      });

      const liveG = this.controller.stabilizedGesture || "idle";
      const rows = [
        { key: "pinch", label: "Chụm Trỏ (OK)", sub: "Chiêu 1", color: "#2dd4bf" },
        { key: "peace", label: "2 Ngón Chữ V", sub: "Chiêu 2", color: "#fb923c" },
        { key: "open",  label: "Xòe 5 Ngón",    sub: "Chiêu 3", color: "#facc15" },
        { key: "fist",  label: "Nắm Chặt Đấm",  sub: "Hào Quang", color: "#f87171" },
      ];
      const boxW = Math.min(182, rw - 20);
      const boxX = cx - boxW * 0.5;
      const boxH = 40;
      const gap = 8;
      const startY = 44;

      rows.forEach((r, idx) => {
        const y = startY + idx * (boxH + gap);
        const isLit = rightOn && liveG === r.key;
        ctx.fillStyle = isLit ? "rgba(184, 41, 29, 0.88)" : "rgba(255, 248, 232, 0.06)";
        ctx.strokeStyle = isLit ? "#fef08a" : r.color;
        ctx.lineWidth = isLit ? 2.2 : 1.2;
        roundRectPath(ctx, boxX, y, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(boxX + 12, y + boxH * 0.5, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isLit ? "#fef9c3" : "#f8fafc";
        ctx.font = '700 10.5px "Be Vietnam Pro", "Segoe UI", sans-serif';
        ctx.fillText(r.label, boxX + 22, y + 14, boxW - 28);
        ctx.fillStyle = isLit ? "#fde047" : "#cbd5e1";
        ctx.font = '600 9px "Be Vietnam Pro", "Segoe UI", sans-serif';
        ctx.fillText(r.sub, boxX + 22, y + 29, boxW - 28);
      });

      drawFittedVietnameseText(ctx, rightOn ? "Đang bám tay phải" : "Chờ tay phải...", cx, H - 18, rw - 16, {
        maxFont: 10,
        minFont: 8,
        weight: 700,
        fill: rightOn ? "#fde68a" : "#94a3b8",
      });
    }
  }

  _drawZonePill(ctx, x, y, w, text, accent, activeDot = true) {
    ctx.save();
    ctx.fillStyle = "rgba(20, 10, 14, 0.84)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, x, y, w, 24, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = activeDot ? "#5eead4" : "#94a3b8";
    ctx.beginPath();
    ctx.arc(x + 12, y + 12, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef3c7";
    ctx.font = '700 10.5px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + 22, y + 12.5, w - 28);
    ctx.restore();
  }

  /**
   * Projects all 21 MediaPipe landmarks using the EXACT `vidRect` `{ dx, dy, dw, dh }`
   * so every joint & fingertip locks 100.0% onto the real fingers in the webcam video!
   */
  _drawHandSkeleton(ctx, lm, vidRect, boneColor, tipColor) {
    ctx.save();
    ctx.strokeStyle = boneColor;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    for (const [a, b] of HAND_CONNECTIONS) {
      const ax = vidRect.dx + lm[a].x * vidRect.dw;
      const ay = vidRect.dy + lm[a].y * vidRect.dh;
      const bx = vidRect.dx + lm[b].x * vidRect.dw;
      const by = vidRect.dy + lm[b].y * vidRect.dh;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    const tips = new Set([4, 8, 12, 16, 20]);
    for (let i = 0; i < lm.length; i++) {
      const px = vidRect.dx + lm[i].x * vidRect.dw;
      const py = vidRect.dy + lm[i].y * vidRect.dh;
      ctx.fillStyle = tips.has(i) ? tipColor : "#ffffff";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(px, py, tips.has(i) ? 5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawStrawDummy(ctx, x, groundY, wobble, hitFlash, now) {
    ctx.save();
    ctx.translate(x, groundY);

    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -20, -9, 40, 13, 4),
      { colorTop: "#7c4724", colorBottom: "#381c0a", gradY0: -9, gradY1: 4, texture: "wood", lineWidth: 2 }
    );

    ctx.rotate(clamp(wobble * 0.08, -0.45, 0.45));
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -4.5, -96, 9, 92, 3),
      { colorTop: "#a16207", colorBottom: "#451a03", gradY0: -96, gradY1: -4, texture: "wood", lineWidth: 1.9 }
    );
    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -35, -68, 70, 8.5, 3),
      { colorTop: "#a16207", colorBottom: "#451a03", gradY0: -68, gradY1: -59.5, texture: "wood", lineWidth: 1.9 }
    );

    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -20, -80, 40, 46, 11),
      {
        colorTop: hitFlash > 0.2 ? "#fffbeb" : "#facc15",
        colorMid: "#ca8a04",
        colorBottom: "#713f12",
        gradY0: -80,
        gradY1: -34,
        texture: "fabric",
        lineWidth: 2.2,
      }
    );
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -57, 11.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(0, -57, 5, 0, Math.PI * 2);
    ctx.fill();

    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.arc(0, -94, 13.5, 0, Math.PI * 2);
      },
      { colorTop: "#fde047", colorBottom: "#a16207", gradY0: -108, gradY1: -80, texture: "paper", lineWidth: 2 }
    );
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-6, -97); ctx.lineTo(-2.5, -93.5); ctx.moveTo(-2.5, -97); ctx.lineTo(-6, -93.5);
    ctx.moveTo(2.5, -97); ctx.lineTo(6, -93.5); ctx.moveTo(6, -97); ctx.lineTo(2.5, -93.5);
    ctx.stroke();

    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-23, -101);
        c.lineTo(0, -117);
        c.lineTo(23, -101);
        c.closePath();
      },
      { colorTop: "#fef3c7", colorBottom: "#b45309", gradY0: -117, gradY1: -101, texture: "paper", lineWidth: 1.9 }
    );
    ctx.restore();
  }

  _drawLanternTarget(ctx, x, y, now) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(now * 0.005 + x) * 0.08);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(0, -15);
    ctx.stroke();
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.ellipse(0, 0, 14.5, 16.5, 0, 0, Math.PI * 2);
      },
      { colorTop: "#fef08a", colorMid: "#ef4444", colorBottom: "#7f1d1d", gradY0: -16.5, gradY1: 16.5, texture: "paper", lineWidth: 1.9 }
    );
    drawSunStar(ctx, 0, 0, 7.2, 8, "#fef08a");
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 16.5);
    ctx.lineTo(0, 27);
    ctx.stroke();
    ctx.restore();
  }
}
