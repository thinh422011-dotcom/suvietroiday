import { CAMPAIGN_STAGES, getStageByNum } from "../data/campaign18.js";
import { drawHeroById, drawBossById, drawStageMinion } from "../art/bossesAndEnemies18.js";
import { CartoonDiorama25D } from "../art/diorama25D.js";
import { CleanCartoonVfx } from "../art/cartoonVfx.js";
import { drawHeroSignatureAura } from "../art/stageAuras18.js";
import { drawHeroSkillCutIn, preloadHeroCutInArt } from "../art/skillCutIns18.js";
import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawBrassJoint,
  drawSunStar,
  drawFittedVietnameseText,
} from "../art/watercolorEngine.js";
import { DualHandController, HAND_CONNECTIONS, GESTURE_META } from "../input/handTracker.js";
import { computeWebcamRect } from "./dojoView.js";
import { BattleAudioEngine } from "../game/battleAudio.js";
import { BattleEngine, SKILL_COOLDOWNS, loadCampaignProgress } from "../game/battleEngine.js";

/**
 * PHASE 4 (v2 — CLEAN NEAR-FULLSCREEN BATTLE ARENA, ANIMATED SKILL CUT-INS & 18 BESPOKE BOSS WEAPONS)
 *
 * Unified 1320x600 widescreen split-screen master canvas:
 *  - TOP DECK     (y: 0..192)  : Sleek aspect-locked Mirrored Webcam + glowing skeletons (or minimal Virtual Rail)
 *  - DIVIDER BEAM (y: 192..202): Slim crimson-gold proscenium bar
 *  - BATTLE ARENA (y: 202..600): MASSIVE 2.5D Vietnamese Puppet Theater Arena with:
 *      * Animated Diagonal Hero Skill Cut-In Flash on Chiêu 2, 3, 4
 *      * 14 Bespoke Boss & Enemy Weapon Visuals (Tridents, Maces, Warships, B-52 Bombs, Tank Shells, Cyber Lasers...)
 *      * Dramatic Boss Arrival Interrupt Banner + Clear Telegraphs + Zero Duplicate Clutter!
 */

const TOP_H = 192;
const BEAM_H = 10;
const STAGE_Y = TOP_H + BEAM_H; // 202

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function stripLeadingSymbols(text) {
  return String(text || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

function getCanvasPointerCoords(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
    y: ((evt.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
  };
}

function drawPaintedHeart(ctx, cx, cy, r, filled) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.85);
  ctx.bezierCurveTo(-r * 1.15, r * 0.25, -r * 1.1, -r * 0.72, -r * 0.45, -r * 0.72);
  ctx.bezierCurveTo(-r * 0.12, -r * 0.72, 0, -r * 0.36, 0, -r * 0.24);
  ctx.bezierCurveTo(0, -r * 0.36, r * 0.12, -r * 0.72, r * 0.45, -r * 0.72);
  ctx.bezierCurveTo(r * 1.1, -r * 0.72, r * 1.15, r * 0.25, 0, r * 0.85);
  ctx.closePath();
  ctx.fillStyle = filled ? "#ef4444" : "rgba(30, 14, 16, 0.72)";
  ctx.fill();
  ctx.strokeStyle = filled ? "#fef08a" : "rgba(250, 204, 21, 0.4)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (filled) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.32, r * 0.2, r * 0.12, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export class BattleViewController {
  constructor(callbacks) {
    this.callbacks = callbacks || {};
    this.active = false;
    this.paused = false;
    this.stageNum = 1;
    this.difficulty = "normal";
    this._resultShown = false;

    this.controller = new DualHandController();
    this.diorama = new CartoonDiorama25D();
    this.vfx = new CleanCartoonVfx();
    this.audio = new BattleAudioEngine();
    this.engine = new BattleEngine(this.vfx, this.audio);

    this.canvas = document.getElementById("battleCanvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.videoEl = document.getElementById("battleWebcamVideo");

    // Slim Top Battle Bar Controls
    this.btnToggleCamera = document.getElementById("btnBattleCamera");
    this.stageSelect = document.getElementById("battleStageSelect");
    this.diffSelect = document.getElementById("battleDiffSelect");
    this.btnAudioBgm = document.getElementById("btnBattleBgm");
    this.btnFullscreen = document.getElementById("btnBattleFullscreen");
    this.btnPause = document.getElementById("btnBattlePause");
    this.btnRestart = document.getElementById("btnBattleRestart");
    this.btnBackLobby = document.getElementById("btnBattleBackLobby");

    // Bottom 4-Skill Dock & Compact Status Strip
    this.quickSkillBar = document.getElementById("battleQuickSkills");
    this.statusBadge = document.getElementById("battleCamStatus");

    // Victory / Defeat Overlay
    this.resultOverlay = document.getElementById("battleResultOverlay");
    this.resultBadge = document.getElementById("battleResultBadge");
    this.resultHeading = document.getElementById("battleResultHeading");
    this.resultRank = document.getElementById("battleResultRank");
    this.resultStats = document.getElementById("battleResultStats");
    this.btnResultPrimary = document.getElementById("btnBattleResultPrimary");
    this.btnResultSecondary = document.getElementById("btnBattleResultSecondary");
    this.btnResultRetry = document.getElementById("btnBattleResultRetry");

    this.runPhase = 0;
    this.draggingCrossbar = false;
    this.skillButtonEls = [];
    this._lastTelemetryMs = 0;
    this._mockCamSource = null;

    this.rafId = null;
    this.lastTs = performance.now();

    this._initUI();
    this._bindControllerEvents();
    this._bindCanvasPointer();
    this.startStage(1, "normal");
  }

  _initUI() {
    if (this.stageSelect) {
      this.stageSelect.innerHTML = "";
      for (const st of CAMPAIGN_STAGES) {
        const opt = document.createElement("option");
        opt.value = String(st.num);
        opt.textContent = `Màn ${st.num}: ${st.shortName}`;
        this.stageSelect.appendChild(opt);
      }
      this.stageSelect.addEventListener("change", () => {
        this.startStage(Number(this.stageSelect.value), this.difficulty);
      });
    }

    if (this.diffSelect) {
      this.diffSelect.addEventListener("change", () => {
        this.startStage(this.stageNum, this.diffSelect.value);
      });
    }

    if (this.btnToggleCamera) {
      this.btnToggleCamera.addEventListener("click", async () => {
        this.audio.unlock();
        if (this.controller.mode === "camera") {
          this.controller.stopCamera();
          this._syncCameraUI();
        } else {
          this.btnToggleCamera.disabled = true;
          this.btnToggleCamera.textContent = "Đang mở Camera...";
          await this.controller.startCamera(this.videoEl);
          this.btnToggleCamera.disabled = false;
          this._syncCameraUI();
        }
      });
    }

    if (this.btnAudioBgm) {
      this.btnAudioBgm.addEventListener("click", () => {
        this.audio.unlock();
        const next = !this.audio.bgmEnabled;
        this.audio.setBgmEnabled(next);
        this.audio.setSfxEnabled(next);
        this._syncAudioBtn();
      });
    }

    if (this.btnFullscreen) {
      this.btnFullscreen.addEventListener("click", () => {
        const target = document.getElementById("viewBattle") || document.documentElement;
        if (!document.fullscreenElement) {
          if (target.requestFullscreen) target.requestFullscreen().catch(() => {});
        } else {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        }
      });
      document.addEventListener("fullscreenchange", () => {
        if (this.btnFullscreen) {
          this.btnFullscreen.textContent = document.fullscreenElement ? "Thu nhỏ" : "Toàn màn hình";
        }
      });
    }

    if (this.btnPause) {
      this.btnPause.addEventListener("click", () => {
        if (this.engine.phase === "victory" || this.engine.phase === "defeat") return;
        this.paused = !this.paused;
        this.btnPause.textContent = this.paused ? "▶ Tiếp tục" : "⏸ Tạm dừng";
      });
    }

    if (this.btnRestart) {
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlock();
        if (this.engine.bossRush) this.startBossRush(this.difficulty);
        else this.startStage(this.stageNum, this.difficulty);
      });
    }

    if (this.btnBackLobby && this.callbacks.onBackLobby) {
      this.btnBackLobby.addEventListener("click", () => {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        this.callbacks.onBackLobby();
      });
    }

    if (this.btnResultPrimary) {
      this.btnResultPrimary.addEventListener("click", () => {
        if (this.engine.bossRush) {
          this.startBossRush(this.difficulty);
        } else if (this.engine.phase === "victory") {
          if (this.callbacks.onWatchEpilogue) this.callbacks.onWatchEpilogue(this.stageNum);
        } else {
          this.startStage(this.stageNum, this.difficulty);
        }
      });
    }

    if (this.btnResultSecondary) {
      this.btnResultSecondary.addEventListener("click", () => {
        if (this.engine.bossRush) {
          if (this.callbacks.onOpenRecords) this.callbacks.onOpenRecords();
          else if (this.callbacks.onBackLobby) this.callbacks.onBackLobby();
        } else if (this.engine.phase === "victory") {
          const nextNum = (this.stageNum % CAMPAIGN_STAGES.length) + 1;
          this.startStage(nextNum, this.difficulty);
        } else if (this.callbacks.onEnterDojo) {
          this.callbacks.onEnterDojo(this.stageNum);
        }
      });
    }

    if (this.btnResultRetry) {
      this.btnResultRetry.addEventListener("click", () => {
        if (!this.engine.bossRush && this.engine.phase === "victory") {
          this.startStage(this.stageNum, this.difficulty);
        } else if (this.callbacks.onBackLobby) {
          this.callbacks.onBackLobby();
        }
      });
    }

    const viewEl = document.getElementById("viewBattle");
    if (viewEl) {
      viewEl.addEventListener("pointerdown", () => this.audio.unlock(), { passive: true });
    }
    this._syncAudioBtn();
  }

  _syncAudioBtn() {
    if (!this.btnAudioBgm) return;
    this.btnAudioBgm.textContent = this.audio.bgmEnabled ? "Âm Thanh: Bật" : "Âm Thanh: Tắt";
    this.btnAudioBgm.classList.toggle("active-pill", this.audio.bgmEnabled);
  }

  _bindControllerEvents() {
    this.controller.onSkillTrigger((skillIndex) => {
      if (!this.active || this.paused) return;
      this.audio.unlock();
      this.engine.castSkill(skillIndex, performance.now());
    });
  }

  _bindCanvasPointer() {
    if (!this.canvas) return;
    const onDown = (e) => {
      if (!this.active || this.paused) return;
      this.audio.unlock();
      const pt = getCanvasPointerCoords(this.canvas, e);
      if (pt.y > TOP_H) return;
      if (this.controller.mode !== "camera" && pt.x < this.canvas.width * 0.62) {
        this.draggingCrossbar = true;
        this._updateVirtualFromPointer(pt);
      }
    };

    const onMove = (e) => {
      if (!this.draggingCrossbar || !this.active) return;
      this._updateVirtualFromPointer(getCanvasPointerCoords(this.canvas, e));
    };
    const onUp = () => {
      this.draggingCrossbar = false;
    };

    this.canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  _updateVirtualFromPointer(pt) {
    const W = this.canvas.width;
    const xNorm = clamp((pt.x - 55) / (W * 0.46), 0, 1);
    const alt = clamp(1 - (pt.y - 26) / (TOP_H - 52), 0, 1);
    this.controller.setVirtualLeftPosition(xNorm, alt);
  }

  _syncCameraUI() {
    if (this.statusBadge) {
      this.statusBadge.textContent = this.controller.mode === "camera"
        ? this.controller.statusText
        : this.engine.bossRush
        ? `BOSS RUSH ${this.stageNum}/18 · WASD bay né · 1–4 chiêu`
        : "WASD bay né · Phím 1–4 chiêu";
    }
    if (!this.btnToggleCamera) return;
    if (this.controller.mode === "camera") {
      this.btnToggleCamera.textContent = "Tắt Camera";
      this.btnToggleCamera.classList.add("cam-on");
    } else {
      this.btnToggleCamera.textContent = "Bật Camera 2 Tay";
      this.btnToggleCamera.classList.remove("cam-on");
    }
  }

  startStage(stageNum, difficulty = this.difficulty) {
    const safeNum = ((stageNum - 1 + CAMPAIGN_STAGES.length) % CAMPAIGN_STAGES.length) + 1;
    this.stageNum = safeNum;
    this.difficulty = difficulty === "hard" ? "hard" : "normal";
    this.paused = false;
    this._resultShown = false;

    if (this.stageSelect) this.stageSelect.value = String(safeNum);
    if (this.diffSelect) this.diffSelect.value = this.difficulty;
    if (this.btnPause) this.btnPause.textContent = "⏸ Tạm dừng";
    if (this.resultOverlay) this.resultOverlay.classList.add("hidden");

    this.engine.reset(safeNum, this.difficulty, { bossRush: false });
    preloadHeroCutInArt(safeNum);
    this._renderQuickSkillBar();
    this._syncCameraUI();

    if (this.active) {
      this.audio.startBgm(false);
    }
  }

  startBossRush(difficulty = this.difficulty) {
    this.stageNum = 1;
    this.difficulty = difficulty === "hard" ? "hard" : "normal";
    this.paused = false;
    this._resultShown = false;

    if (this.stageSelect) this.stageSelect.value = "1";
    if (this.diffSelect) this.diffSelect.value = this.difficulty;
    if (this.btnPause) this.btnPause.textContent = "⏸ Tạm dừng";
    if (this.resultOverlay) this.resultOverlay.classList.add("hidden");

    this.engine.reset(1, this.difficulty, { bossRush: true });
    preloadHeroCutInArt(1);
    this._renderQuickSkillBar();
    this._syncCameraUI();

    if (this.active) {
      this.audio.startBgm(true);
    }
  }

  _renderQuickSkillBar() {
    if (!this.quickSkillBar) return;
    const st = getStageByNum(this.stageNum);
    this.quickSkillBar.innerHTML = "";
    this.skillButtonEls = [];
    const keys = ["pinch", "peace", "open", "fist"];
    const gestures = ["Chụm Trỏ", "2 Ngón V", "Xòe 5 Ngón", "Nắm Đấm"];
    const roles = ["Tự ngắm", "Phá đạn", "Toàn sân", "Khiên phản đòn"];
    const pills = ["jade", "fire", "gold", "crimson"];

    st.skills.forEach((sk, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `battle-dock-skill accent-${pills[idx]}`;
      const cleanName = stripLeadingSymbols(sk.label || sk.name);
      btn.innerHTML = `
        <span class="battle-cd-fill" style="width:0%"></span>
        <span class="dock-key-badge">${idx + 1}</span>
        <span class="dock-skill-info">
          <strong>${cleanName}</strong>
          <small>${gestures[idx]} · ${roles[idx]}</small>
        </span>
        <span class="battle-cd-label">Sẵn sàng</span>
      `;
      btn.addEventListener("click", () => {
        this.audio.unlock();
        this.controller.triggerVirtualGesture(keys[idx], performance.now());
      });
      this.quickSkillBar.appendChild(btn);
      this.skillButtonEls.push({
        btn,
        fill: btn.querySelector(".battle-cd-fill"),
        label: btn.querySelector(".battle-cd-label"),
      });
    });
  }

  setActive(active) {
    this.active = active;
    if (active) {
      this.controller.attachKeyboard();
      if (this.engine.phase !== "victory" && this.engine.phase !== "defeat") {
        this.audio.startBgm(this.engine.phase === "boss_fight");
      }
      if (!this.rafId) {
        this.lastTs = performance.now();
        this.rafId = requestAnimationFrame((t) => this._tick(t));
      }
    } else {
      this.controller.detachKeyboard();
      this.audio.stopAll();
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

  _showResultOverlay() {
    if (!this.resultOverlay || this._resultShown) return;
    this._resultShown = true;

    const st = getStageByNum(this.stageNum);
    const e = this.engine;
    const isWin = e.phase === "victory";
    const rank = isWin ? e.computeRank() : "—";

    if (e.bossRush) {
      const mins = Math.floor(e.battleTime / 60);
      const secs = String(Math.floor(e.battleTime % 60)).padStart(2, "0");
      if (this.resultBadge) {
        this.resultBadge.textContent = isWin
          ? "HOÀN TẤT ĐẤU LIÊN HOÀN 18 BOSS!"
          : `ĐẤU LIÊN HOÀN 18 BOSS · ĐÃ HẠ ${e.bossRushCleared}/18`;
      }
      if (this.resultHeading) {
        this.resultHeading.textContent = isWin
          ? "ĐỆ NHẤT HÀO KIỆT SỬ VIỆT (18/18 BOSS)!"
          : `Dừng Bước Tại Boss ${st.num}: ${st.bossName}`;
      }
      if (this.resultRank) {
        this.resultRank.textContent = isWin ? "VÔ ĐỊCH" : `${e.bossRushCleared}/18`;
        this.resultRank.dataset.rank = isWin ? "S" : e.bossRushCleared >= 9 ? "A" : "B";
      }
      if (this.resultStats) {
        this.resultStats.innerHTML = `
          <div><span>Boss đã hạ</span><strong>${e.bossRushCleared} / 18</strong></div>
          <div><span>Tổng điểm</span><strong>${e.score.toLocaleString("vi-VN")}</strong></div>
          <div><span>Thời gian</span><strong>${mins}:${secs}</strong></div>
          <div><span>Combo tối đa</span><strong>×${e.maxCombo}</strong></div>
        `;
      }
      if (this.btnResultPrimary) this.btnResultPrimary.textContent = "↺ Thử Thách Boss Rush Lại";
      if (this.btnResultSecondary) this.btnResultSecondary.textContent = "🏆 Xem Sổ Vàng Thành Tích";
      if (this.btnResultRetry) this.btnResultRetry.textContent = "◀ Về Sảnh Chờ 18 Màn";
      if (this.callbacks.onStageCleared) this.callbacks.onStageCleared(this.stageNum);
      this.resultOverlay.classList.remove("hidden");
      return;
    }

    if (this.resultBadge) {
      this.resultBadge.textContent = isWin
        ? `CHIẾN THẮNG LỊCH SỬ · MÀN ${st.num} / 18`
        : `THẤT BẠI TẠM THỜI · MÀN ${st.num}`;
    }
    if (this.resultHeading) {
      this.resultHeading.textContent = isWin
        ? `ĐẠI THẮNG ${st.shortName.toUpperCase()}!`
        : `${st.bossName} Đã Áp Đảo — Hãy Thử Lại!`;
    }
    if (this.resultRank) {
      this.resultRank.textContent = isWin ? `HẠNG ${rank}` : "CỐ LÊN!";
      this.resultRank.dataset.rank = isWin ? rank : "F";
    }
    if (this.resultStats) {
      this.resultStats.innerHTML = `
        <div><span>Điểm số</span><strong>${e.score.toLocaleString("vi-VN")}</strong></div>
        <div><span>Combo tối đa</span><strong>×${e.maxCombo}</strong></div>
        <div><span>Phản đòn Hào Quang</span><strong>${e.hero.parryCount} lần</strong></div>
        <div><span>Thư Sử thu thập</span><strong>${e.scrollsCollected}</strong></div>
      `;
    }

    if (isWin) {
      const nextNum = (this.stageNum % CAMPAIGN_STAGES.length) + 1;
      const nextSt = getStageByNum(nextNum);
      if (this.btnResultPrimary) this.btnResultPrimary.textContent = "▶ Xem Hồi Kết Truyền Thuyết / Lịch Sử";
      if (this.btnResultSecondary) this.btnResultSecondary.textContent = `Màn Tiếp: ${nextSt.shortName} ▶`;
      if (this.btnResultRetry) this.btnResultRetry.textContent = "↺ Đánh Lại Màn Này";
      if (this.callbacks.onStageCleared) this.callbacks.onStageCleared(this.stageNum);
    } else {
      if (this.btnResultPrimary) this.btnResultPrimary.textContent = "↺ Phục Thù Ngay (Đánh Lại)";
      if (this.btnResultSecondary) this.btnResultSecondary.textContent = "Luyện Tay Tại Phòng Tập";
      if (this.btnResultRetry) this.btnResultRetry.textContent = "◀ Về Sảnh Chờ 18 Màn";
    }

    this.resultOverlay.classList.remove("hidden");
  }

  _updateSkillDock(now) {
    if (now - this._lastTelemetryMs < 80) return;
    this._lastTelemetryMs = now;

    if (this.statusBadge && this.controller.mode === "camera") {
      const t = this.controller.getTrackingSummary(now);
      this.statusBadge.textContent = `Camera ${t.aiFps || 24}Hz · Tay Trái: ${t.leftDetected ? "Khóa" : "Chờ"} · Tay Phải: ${t.rightDetected ? t.gestureMeta.shortTag : "Chờ"}`;
    }

    for (let i = 0; i < this.skillButtonEls.length; i++) {
      const ui = this.skillButtonEls[i];
      const rem = this.engine.skillCooldowns[i] || 0;
      const total = SKILL_COOLDOWNS[i] || 1;
      const pct = clamp((rem / total) * 100, 0, 100);
      ui.fill.style.width = `${pct.toFixed(1)}%`;
      ui.btn.classList.toggle("on-cooldown", rem > 0.05);
      ui.label.textContent = rem > 0.05 ? `${rem.toFixed(1)}s` : "Sẵn sàng";
    }
  }

  // ==================== MAIN 60FPS RENDER LOOP ====================

  _tick(now) {
    if (!this.active) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame((t) => this._tick(t));
    if (!this.ctx || !this.canvas) return;

    const dt = Math.min(0.05, (now - this.lastTs) / 1000);
    this.lastTs = now;

    const st = getStageByNum(this.stageNum);
    const W = this.canvas.width;
    const H = this.canvas.height;
    const stageRect = { x: 0, y: STAGE_Y, w: W, h: H - STAGE_Y };

    if (!this.paused) {
      this.controller.update(dt, now);

      const gy = this.diorama.getGroundY(stageRect) + this.diorama.camY * 0.85;
      const alt = this.controller.puppetAltitude;
      const heroX = 100 + this.controller.puppetXNorm * 620;
      const floatBob = Math.sin(now * 0.005) * 2.8 * clamp(alt * 2.2, 0, 1);
      const heroY = gy - 40 - alt * 182 + floatBob;
      const vx = this.controller.puppetVel ? this.controller.puppetVel.x : 0;
      const vy = this.controller.puppetVel ? this.controller.puppetVel.y : 0;
      this.engine.setHeroPose(heroX, heroY, vx, vy);

      const airBlend = clamp((alt - 0.14) / 0.36, 0, 1);
      const strideRate = (1 - airBlend) * clamp(9.2 + vx * 4.5, 4.8, 15.0) + airBlend * 2.4;
      this.runPhase += dt * strideRate;

      const liveWaterY = this.diorama.getWaterSurfaceY(stageRect, this.engine.waterLevel, st.stageKind, st);
      this.engine.update(dt, now, gy, liveWaterY);
      this.vfx.update(dt, W, liveWaterY);

      if (this.engine.bossRushStageChanged) {
        this.engine.bossRushStageChanged = false;
        this.stageNum = this.engine.stageNum;
        preloadHeroCutInArt(this.stageNum);
        if (this.stageSelect) this.stageSelect.value = String(this.stageNum);
        this._renderQuickSkillBar();
        this._syncCameraUI();
      }

      if ((this.engine.phase === "victory" || this.engine.phase === "defeat") && !this._resultShown) {
        this._showResultOverlay();
      }
    }

    this._updateSkillDock(now);

    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    // ==================== 1. SLEEK TOP DECK (WEBCAM OR MINIMAL CROSSBAR RAIL) ====================
    const vidSrc = this._getLiveVideoSource();
    const vidRect = vidSrc ? computeWebcamRect(W, TOP_H, vidSrc.vw, vidSrc.vh) : null;
    this._drawTopCommandDeck(ctx, W, TOP_H, now, vidSrc, vidRect);

    // ==================== 2. MASSIVE 2.5D BATTLE ARENA ====================
    const shake = this.vfx.getShakeOffset(now);
    ctx.save();
    ctx.beginPath();
    ctx.rect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
    ctx.clip();
    ctx.translate(shake.x, shake.y);

    this.diorama.drawBehindActors(ctx, stageRect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: this.engine.scroll,
      altitudeNorm: this.controller.puppetAltitude,
      waterLevel: this.engine.waterLevel,
      now,
    });

    const gy = this.diorama.getGroundY(stageRect) + this.diorama.camY * 0.85;
    const e = this.engine;

    // Telegraphed Boss Danger Zones (`! CẢNH BÁO`)
    this._drawTelegraphs(ctx, stageRect, now);

    // Collectible Heritage Scrolls
    for (const sc of e.scrolls) {
      this._drawHeritageScroll(ctx, sc.x, sc.y + Math.sin(now * 0.005 + sc.bobPhase) * 12, sc.heal, now);
    }

    // Active Stage Minions
    for (const m of e.enemies) {
      if (!m.isAir && !st.hasWater) {
        this.diorama.drawGroundShadow(ctx, stageRect, m.x, gy - 6, 24);
      }
      ctx.save();
      if (m.hitFlash > 0.1) ctx.filter = "brightness(1.55)";
      drawStageMinion(ctx, m.type, m.x, m.y, now, 1.0);
      ctx.restore();
      this._drawMiniHpBar(ctx, m.x, m.y - 44, 48, m.hp / Math.max(1, m.maxHp));
    }

    // Boss Puppet
    if (e.boss.active) {
      const b = e.boss;
      if (st.bossId !== "b52_boss" && !st.hasWater) {
        this.diorama.drawGroundShadow(ctx, stageRect, b.x, gy - 6, 56);
      }
      if (b.enraged) {
        const pulse = 0.25 + Math.sin(now * 0.014) * 0.12;
        const rg = ctx.createRadialGradient(b.x, b.y - 16, 18, b.x, b.y - 16, 118);
        rg.addColorStop(0, `rgba(239, 68, 68, ${pulse + 0.18})`);
        rg.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(b.x, b.y - 16, 118, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      if (b.hitFlash > 0.1) ctx.filter = "brightness(1.45)";
      drawBossById(ctx, st.bossId, { x: b.x, y: b.y, scale: 1.04, thrust: b.thrust }, now);
      ctx.restore();
    }

    // Hero Puppet + Aura
    const h = e.hero;
    const alt = this.controller.puppetAltitude;
    const auraActive = h.activeAuraId && now < h.activeAuraUntil;
    const shadowScale = 1 - clamp(alt, 0, 1) * 0.44;
    this.diorama.drawGroundShadow(ctx, stageRect, h.x, gy - 8, 40 * shadowScale);

    if (auraActive) {
      drawHeroSignatureAura(ctx, h.activeAuraId, h.x + 4, h.y - 22, 82, now, 0.96, "back", h.activeAuraSeal);
    }

    const invulnBlink = now < h.invulnUntil && Math.floor(now / 70) % 2 === 0;
    ctx.save();
    if (invulnBlink) ctx.globalAlpha = 0.55;
    const anchors = drawHeroById(
      ctx,
      st.heroId,
      {
        x: h.x,
        y: h.y,
        scale: 0.94,
        tilt: this.controller.puppetTilt,
        runPhase: this.runPhase,
        expression: h.expression,
        recoil: h.recoil,
        swordSlash: h.swordSlash,
        staffPowered: auraActive,
      },
      now
    );
    ctx.restore();

    if (auraActive) {
      drawHeroSignatureAura(ctx, h.activeAuraId, h.x + 4, h.y - 22, 82, now, 0.96, "front", h.activeAuraSeal);
    }

    // Hero Auto-Aim Bolts & 14 Bespoke Enemy/Boss Weapons!
    this._drawHeroBolts(ctx, now);
    this._drawEnemyHazards(ctx, now);

    // Live Phase 1B Signature VFX
    this.vfx.draw(ctx, stageRect);

    // Foreground 2.5D Rice/Flowers & Bạch Đằng Stakes
    this.diorama.drawInFrontOfActors(ctx, stageRect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: e.scroll,
      waterLevel: e.waterLevel,
      now,
    });

    // Floating Damage & Parry Callouts
    this._drawPopups(ctx);

    // ANIMATED HERO SKILL CUT-IN BANNER (`hoạt ảnh hiện lên khi dùng chiêu!`)
    if (e.skillCutIn) {
      this._drawSkillCutIn(ctx, stageRect, st, e.skillCutIn, now);
    }

    // Clean Minimalist In-Stage HUD + Boss Warning Interrupt Banner
    this._drawBattleHud(ctx, stageRect, st, now);

    ctx.restore();

    // ==================== 3. SLIM DIVIDER BEAM & MARIONETTE STRINGS ====================
    this._drawTheaterDividerBeam(ctx, W, TOP_H, BEAM_H);
    if (!this.engine.skillCutIn || this.engine.skillCutIn.slotIdx < 2) {
      this._drawMarionetteStrings(ctx, W, TOP_H, anchors, vidRect, now);
    }

    if (this.paused) {
      ctx.fillStyle = "rgba(15, 7, 9, 0.55)";
      ctx.fillRect(0, STAGE_Y, W, H - STAGE_Y);
      drawFittedVietnameseText(ctx, "TẠM DỪNG TRẬN ĐẤU", W * 0.5, STAGE_Y + (H - STAGE_Y) * 0.5, 420, {
        maxFont: 30,
        minFont: 18,
        weight: 800,
        fill: "#fef08a",
        stroke: FOLK_INK,
        strokeWidth: 4,
      });
    }
  }

  // ==================== 18 BESPOKE THEATRICAL PAPER-PUPPET HERO SKILL CUT-INS ====================

  _drawSkillCutIn(ctx, stageRect, st, cut, now) {
    drawHeroSkillCutIn(ctx, stageRect, cut, st, now);
  }

  // ==================== 14 BESPOKE BOSS & ENEMY WEAPON PAINTERS ====================

  _drawEnemyHazards(ctx, now) {
    for (const hz of this.engine.enemyHazards) {
      const vk = hz.visualKind || hz.kind;
      ctx.save();
      ctx.translate(hz.x, hz.y);

      if (vk === "tidal_wave" || vk === "warship_wave") {
        // Foaming Crashing Wave Crest / Dragon-Prow Warship Surge (curling folk wave crest!)
        const r = hz.radius;
        paintFolkShape(
          ctx,
          (c) => {
            c.beginPath();
            c.moveTo(-r * 1.15, r * 0.65);
            c.bezierCurveTo(-r * 1.25, -r * 0.85, -r * 0.35, -r * 1.25, -r * 0.15, -r * 0.72);
            c.quadraticCurveTo(-r * 0.52, -r * 0.45, -r * 0.18, -r * 0.18);
            c.quadraticCurveTo(r * 0.45, -r * 0.6, r * 1.05, r * 0.65);
            c.closePath();
          },
          { colorTop: "#e0f2fe", colorMid: hz.color, colorBottom: "#0c4a6e", gradY0: -r, gradY1: r * 0.65, texture: "paper", lineWidth: 2.4 }
        );
        // White curling folk foam crest & water spray droplets
        ctx.fillStyle = "#f0f9ff";
        ctx.strokeStyle = "#0369a1";
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 3; k++) {
          const fx = -r * (0.72 - k * 0.28);
          const fy = -r * (0.68 - k * 0.16);
          ctx.beginPath();
          ctx.arc(fx, fy, 7 - k * 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (vk === "warship_wave") {
          // Wooden warship ramming bow peeking out of the wave!
          paintFolkShape(ctx, (c) => roundRectPath(c, -r * 0.5, -r * 0.25, r * 1.1, r * 0.55, 5), {
            colorTop: "#92400e",
            colorBottom: "#451a03",
            gradY0: -12,
            gradY1: 18,
            texture: "wood",
            lineWidth: 2,
          });
        }
      } else if (vk === "trident") {
        // Gleaming 3-Pronged Thủy Tinh Trident (`Đinh Ba Bão Tố`) flying tip-left!
        ctx.rotate(Math.atan2(hz.vy, hz.vx) + Math.PI);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(24, 0); ctx.stroke();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-12, -13); ctx.quadraticCurveTo(-24, -12, -32, -8);
        ctx.moveTo(-12, 13); ctx.quadraticCurveTo(-24, 12, -32, 8);
        ctx.moveTo(-14, 0); ctx.lineTo(-34, 0);
        ctx.stroke();
      } else if (vk === "iron_mace" || vk === "shock_boulder") {
        // Spinning Spiked Iron War-Mace (`Chùy Sắt Thạch Linh`) or Earth Shock Boulder!
        ctx.rotate(-now * 0.012);
        const r = hz.kind === "surge" ? 36 : 19;
        drawSunStar(ctx, 0, 0, r * 1.15, 8, "#475569", "#1e293b");
        paintFolkShape(ctx, (c) => { c.beginPath(); c.arc(0, 0, r * 0.72, 0, Math.PI * 2); }, {
          colorTop: vk === "shock_boulder" ? "#f97316" : "#94a3b8",
          colorBottom: "#1e293b",
          gradY0: -r,
          gradY1: r,
          texture: "lacquer",
          lineWidth: 2,
        });
      } else if (vk === "chariot_rush" || vk === "shield_wall_12") {
        // Advancing Bronze-Crimson War Shield / Ramming Chariot Wall!
        const r = hz.radius;
        paintFolkShape(ctx, (c) => roundRectPath(c, -r * 0.7, -r * 0.75, r * 1.4, r * 1.3, 10), {
          colorTop: hz.color,
          colorBottom: "#290a0a",
          gradY0: -r,
          gradY1: r,
          texture: "wood",
          lineWidth: 2.5,
        });
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.2;
        ctx.strokeRect(-r * 0.5, -r * 0.55, r, r * 0.9);
        // Spiked front rams
        ctx.fillStyle = "#e2e8f0";
        for (const sy of [-14, 0, 14]) {
          ctx.beginPath(); ctx.moveTo(-r * 0.7, sy - 5); ctx.lineTo(-r * 1.05, sy); ctx.lineTo(-r * 0.7, sy + 5); ctx.closePath(); ctx.fill();
        }
      } else if (vk === "bronze_arrow" || vk === "fire_arrow" || vk === "han_spear") {
        // Oriented War Arrow / Flaming Arrow / Han Iron Halberd Spear!
        ctx.rotate(Math.atan2(hz.vy, hz.vx));
        ctx.strokeStyle = vk === "han_spear" ? "#cbd5e1" : "#92400e";
        ctx.lineWidth = vk === "han_spear" ? 4.2 : 3;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(16, 0); ctx.stroke();
        ctx.fillStyle = vk === "fire_arrow" ? "#f97316" : "#f8fafc";
        ctx.strokeStyle = FOLK_INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(10, -7); ctx.lineTo(13, 0); ctx.lineTo(10, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (vk === "fire_arrow") {
          ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
          ctx.beginPath(); ctx.arc(14, 0, 7, 0, Math.PI * 2); ctx.fill();
        }
      } else if (vk === "blade_fan") {
        // Whirling Curved War Saber (`Phi Đao 12 Sứ Quân`)
        ctx.rotate(-now * 0.018);
        paintFolkShape(ctx, (c) => { c.beginPath(); c.arc(0, 0, 19, -0.4, Math.PI * 0.95); c.quadraticCurveTo(0, 4, 18, -6); c.closePath(); }, {
          colorTop: "#f8fafc",
          colorBottom: "#64748b",
          gradY0: -18,
          gradY1: 18,
          texture: "lacquer",
          lineWidth: 2,
        });
      } else if (vk === "b52_bomb") {
        // Authentic Olive-Steel Finned B-52 Aerial Bomb dropping vertically!
        ctx.rotate(Math.atan2(hz.vy, hz.vx) - Math.PI * 0.5);
        paintFolkShape(ctx, (c) => { c.beginPath(); c.ellipse(0, 4, 11, 20, 0, 0, Math.PI * 2); }, {
          colorTop: "#64748b",
          colorMid: "#334155",
          colorBottom: "#0f172a",
          gradY0: -18,
          gradY1: 24,
          texture: "lacquer",
          lineWidth: 2,
        });
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-9, 10, 18, 5);
        // Stabilizer fins
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath(); ctx.moveTo(-14, -18); ctx.lineTo(14, -18); ctx.lineTo(9, -8); ctx.lineTo(-9, -8); ctx.closePath(); ctx.fill();
      } else if (vk === "cannonball" || vk === "tank_shell" || vk === "catapult_rock") {
        // Flaming Cannonball / Tapered AP Tank Shell / Catapult Rock
        ctx.rotate(Math.atan2(hz.vy, hz.vx));
        const g = ctx.createRadialGradient(-10, 0, 2, -10, 0, 24);
        g.addColorStop(0, "#fef08a"); g.addColorStop(0.5, "#f97316"); g.addColorStop(1, "rgba(239,68,68,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-10, 0, 24, 0, Math.PI * 2); ctx.fill();
        if (vk === "tank_shell") {
          paintFolkShape(ctx, (c) => { c.beginPath(); c.moveTo(-14, -7); c.lineTo(8, -7); c.lineTo(22, 0); c.lineTo(8, 7); c.lineTo(-14, 7); c.closePath(); }, {
            colorTop: "#fde047",
            colorBottom: "#b45309",
            gradY0: -7,
            gradY1: 7,
            texture: "lacquer",
            lineWidth: 1.8,
          });
        } else {
          paintFolkShape(ctx, (c) => { c.beginPath(); c.arc(0, 0, 15, 0, Math.PI * 2); }, {
            colorTop: vk === "catapult_rock" ? "#a8a29e" : "#475569",
            colorBottom: "#0f172a",
            gradY0: -15,
            gradY1: 15,
            texture: "paper",
            lineWidth: 2,
          });
        }
      } else if (vk === "cyber_laser" || vk === "cyber_beam") {
        // Neon Magenta-Crimson Deepfake Cyber Laser Beam!
        const w = hz.kind === "surge" ? 90 : 54;
        const h = hz.kind === "surge" ? 36 : 14;
        ctx.fillStyle = "rgba(244, 63, 94, 0.35)";
        roundRectPath(ctx, -w * 0.5 - 6, -h * 0.5 - 6, w + 12, h + 12, 10);
        ctx.fill();
        ctx.fillStyle = hz.color;
        roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, 7);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        roundRectPath(ctx, -w * 0.42, -h * 0.22, w * 0.84, h * 0.44, 3);
        ctx.fill();
      } else if (vk === "ransom_lock") {
        // Falling Crimson-Purple Digital Ransomware Lock!
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, -10, 9, Math.PI, 0); ctx.stroke();
        paintFolkShape(ctx, (c) => roundRectPath(c, -15, -10, 30, 26, 5), {
          colorTop: "#f43f5e",
          colorBottom: "#881337",
          gradY0: -10,
          gradY1: 16,
          texture: "lacquer",
          lineWidth: 2,
        });
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(0, 2, 3.5, 0, Math.PI * 2); ctx.fill();
      } else if (vk === "sea_lightning") {
        // Jagged Cyan-Gold Storm Bolt!
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(4, -22); ctx.lineTo(-8, -4); ctx.lineTo(6, 2); ctx.lineTo(-6, 22); ctx.stroke();
      } else {
        // Water Jet / Ember / Chain fallback
        const g = ctx.createRadialGradient(0, 0, 3, 0, 0, hz.radius * 1.45);
        g.addColorStop(0, "#fef08a"); g.addColorStop(0.5, hz.color); g.addColorStop(1, "rgba(220, 38, 38, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, hz.radius * 1.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1e293b"; ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, hz.radius * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      ctx.restore();
    }
  }

  // ==================== OTHER COMBAT ENTITY & HUD PAINTERS ====================

  _drawTelegraphs(ctx, stageRect, now) {
    const pulse = 0.22 + Math.abs(Math.sin(now * 0.018)) * 0.24;
    for (const tg of this.engine.telegraphs) {
      ctx.save();
      if (tg.kind === "surge" || tg.kind === "aimed") {
        ctx.fillStyle = `rgba(220, 38, 38, ${pulse})`;
        ctx.fillRect(tg.x, tg.y, tg.w, tg.h);
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([12, 8]);
        ctx.strokeRect(tg.x + 2, tg.y + 2, tg.w - 4, tg.h - 4);
        ctx.setLineDash([]);
        drawFittedVietnameseText(ctx, `! ${tg.label}`, stageRect.w * 0.5, tg.y + tg.h * 0.5, stageRect.w - 100, {
          maxFont: 15,
          minFont: 10.5,
          weight: 800,
          fill: "#fef08a",
          stroke: "#450a0a",
          strokeWidth: 3.5,
        });
      } else if (tg.kind === "sky_volley") {
        for (const px of tg.xs) {
          ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
          ctx.fillRect(px - 30, stageRect.y, 60, stageRect.h);
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.moveTo(px, stageRect.y);
          ctx.lineTo(px, stageRect.y + stageRect.h);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        drawFittedVietnameseText(ctx, `! ${tg.label}`, stageRect.w * 0.5, stageRect.y + 74, 580, {
          maxFont: 14.5,
          minFont: 10.5,
          weight: 800,
          fill: "#fef08a",
          stroke: "#450a0a",
          strokeWidth: 3.5,
        });
      }
      ctx.restore();
    }
  }

  _drawHeritageScroll(ctx, x, y, isHeal, now) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(now * 0.006) * 0.14);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
    glow.addColorStop(0, isHeal ? "rgba(74, 222, 128, 0.65)" : "rgba(254, 240, 138, 0.65)");
    glow.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    paintFolkShape(
      ctx,
      (c) => roundRectPath(c, -18, -12, 36, 24, 4),
      { colorTop: "#fffbeb", colorBottom: "#e8cfa0", gradY0: -12, gradY1: 12, texture: "paper", lineWidth: 2 }
    );
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-17, -11);
    ctx.lineTo(0, 2);
    ctx.lineTo(17, -11);
    ctx.stroke();
    ctx.fillStyle = isHeal ? "#16a34a" : "#dc2626";
    ctx.beginPath();
    ctx.arc(0, 2, 5.2, 0, Math.PI * 2);
    ctx.fill();
    drawSunStar(ctx, 0, 2, 3.6, 5, "#fde047");
    ctx.restore();
  }

  _drawMiniHpBar(ctx, x, y, w, ratio) {
    const pct = clamp(ratio, 0, 1);
    ctx.save();
    ctx.fillStyle = "rgba(18, 9, 10, 0.82)";
    roundRectPath(ctx, x - w * 0.5, y, w, 6, 3);
    ctx.fill();
    ctx.fillStyle = pct > 0.45 ? "#22c55e" : "#ef4444";
    roundRectPath(ctx, x - w * 0.5 + 1, y + 1, Math.max(0, (w - 2) * pct), 4, 2);
    ctx.fill();
    ctx.restore();
  }

  _drawHeroBolts(ctx, now) {
    for (const b of this.engine.heroBolts) {
      // Glowing curved homing ribbon trail!
      if (b.trail && b.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.lineCap = "round";
        for (let k = 1; k < b.trail.length; k++) {
          ctx.globalAlpha = (k / b.trail.length) * 0.62;
          ctx.lineWidth = (k / b.trail.length) * 10;
          ctx.beginPath();
          ctx.moveTo(b.trail[k - 1].x, b.trail[k - 1].y);
          ctx.lineTo(b.trail[k].x, b.trail[k].y);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(b.x, b.y);
      const isParry = b.kind === "parry";
      const r = isParry ? 21 : 15;
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.65);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.45, b.color);
      g.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(now * 0.016);
      drawSunStar(ctx, 0, 0, r * 0.74, isParry ? 8 : 6, "#ffffff", b.color);
      ctx.restore();
    }
  }

  _drawPopups(ctx) {
    for (const p of this.engine.popups) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      drawFittedVietnameseText(ctx, p.text, p.x, p.y, 260, {
        maxFont: p.size,
        minFont: 11,
        weight: 800,
        fill: p.color,
        stroke: FOLK_INK,
        strokeWidth: 3.4,
      });
      ctx.restore();
    }
  }

  _drawBattleHud(ctx, stageRect, st, now) {
    const e = this.engine;
    const topY = stageRect.y + 10;

    ctx.save();
    // 1. TOP-LEFT: Hearts + Combo
    const heartsW = e.hero.maxHp * 24 + 18;
    ctx.fillStyle = "rgba(26, 11, 13, 0.84)";
    ctx.strokeStyle = "rgba(250, 204, 21, 0.65)";
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, 16, topY, heartsW, 30, 15);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < e.hero.maxHp; i++) {
      drawPaintedHeart(ctx, 31 + i * 24, topY + 15, 8.5, i < e.hero.hp);
    }

    if (e.combo >= 2) {
      const cx = 16 + heartsW + 10;
      ctx.fillStyle = "rgba(180, 40, 24, 0.92)";
      roundRectPath(ctx, cx, topY, 112, 30, 15);
      ctx.fill();
      ctx.stroke();
      drawFittedVietnameseText(ctx, `COMBO ×${e.combo}`, cx + 56, topY + 15.5, 98, {
        maxFont: 13,
        minFont: 10,
        weight: 800,
        fill: "#fef08a",
      });
    }

    // 2. TOP-RIGHT: Score Pill
    ctx.fillStyle = "rgba(26, 11, 13, 0.84)";
    roundRectPath(ctx, stageRect.w - 204, topY, 188, 30, 15);
    ctx.fill();
    ctx.stroke();
    drawFittedVietnameseText(ctx, `ĐIỂM: ${e.score.toLocaleString("vi-VN")}`, stageRect.w - 110, topY + 15.5, 170, {
      maxFont: 13.5,
      minFont: 10,
      weight: 800,
      fill: "#fef08a",
    });

    // 3. TOP-CENTER: Wave Pill OR Boss HP Bar
    const centerX = stageRect.w * 0.5;
    if (e.boss.active) {
      const barW = 420;
      const barX = centerX - barW * 0.5;
      const hpRatio = clamp(e.boss.hp / Math.max(1, e.boss.maxHp), 0, 1);

      ctx.fillStyle = "rgba(24, 9, 12, 0.92)";
      ctx.strokeStyle = e.boss.enraged ? "#ef4444" : "#facc15";
      ctx.lineWidth = 2;
      roundRectPath(ctx, barX - 10, topY - 2, barW + 20, 40, 10);
      ctx.fill();
      ctx.stroke();

      drawFittedVietnameseText(
        ctx,
        `${e.boss.enraged ? "CUỒNG NỘ · " : ""}BOSS MÀN ${st.num}: ${st.bossName.toUpperCase()}`,
        centerX,
        topY + 10,
        barW - 8,
        { maxFont: 12, minFont: 9, weight: 800, fill: e.boss.enraged ? "#fca5a5" : "#fef08a" }
      );

      ctx.fillStyle = "#2b0d10";
      roundRectPath(ctx, barX, topY + 20, barW, 12, 6);
      ctx.fill();
      const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      grad.addColorStop(0, "#dc2626");
      grad.addColorStop(0.55, "#f97316");
      grad.addColorStop(1, "#facc15");
      ctx.fillStyle = grad;
      roundRectPath(ctx, barX + 1, topY + 21, Math.max(0, (barW - 2) * hpRatio), 10, 5);
      ctx.fill();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(centerX, topY + 19);
      ctx.lineTo(centerX, topY + 33);
      ctx.stroke();
    } else {
      const target = e.phase === "wave1" ? e.wave1Total : e.wave2Total;
      const phaseTxt =
        e.phase === "wave1"
          ? `HIỆP 1 · TIÊN PHONG (${e.waveCleared}/${target})`
          : `HIỆP 2 · TINH NHUỆ (${e.waveCleared}/${target})`;
      ctx.fillStyle = "rgba(26, 11, 13, 0.86)";
      roundRectPath(ctx, centerX - 160, topY, 320, 30, 15);
      ctx.fill();
      ctx.stroke();
      drawFittedVietnameseText(ctx, phaseTxt, centerX, topY + 15.5, 296, {
        maxFont: 13,
        minFont: 10,
        weight: 800,
        fill: "#fef3c7",
      });
    }

    // 4. DRAMATIC BOSS WARNING INTERRUPT BANNER
    if (e.banner.timer > 0) {
      const t = 1 - e.banner.timer / Math.max(0.1, e.banner.duration);
      const isBoss = e.banner.kind === "boss" || e.banner.kind === "enrage";
      const slideIn = Math.min(1, t * 6);
      const fadeOut = Math.min(1, e.banner.timer * 3.5);
      const alpha = isBoss ? Math.min(1, Math.max(0.94, slideIn) * fadeOut) : slideIn * fadeOut;
      const cy = stageRect.y + stageRect.h * (isBoss ? 0.46 : 0.34);
      const bh = isBoss ? 92 : 58;

      ctx.save();
      ctx.globalAlpha = alpha;
      if (isBoss) {
        ctx.fillStyle = "rgba(16, 4, 6, 0.68)";
        ctx.fillRect(stageRect.x, stageRect.y, stageRect.w, stageRect.h);
      }

      const bgGrad = ctx.createLinearGradient(0, cy - bh * 0.5, 0, cy + bh * 0.5);
      if (isBoss) {
        bgGrad.addColorStop(0, "#7f1d1d");
        bgGrad.addColorStop(0.5, "#b91c1c");
        bgGrad.addColorStop(1, "#450a0a");
      } else {
        bgGrad.addColorStop(0, "rgba(42, 16, 18, 0.94)");
        bgGrad.addColorStop(1, "rgba(20, 8, 10, 0.94)");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, cy - bh * 0.5, stageRect.w, bh);

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = isBoss ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(0, cy - bh * 0.5);
      ctx.lineTo(stageRect.w, cy - bh * 0.5);
      ctx.moveTo(0, cy + bh * 0.5);
      ctx.lineTo(stageRect.w, cy + bh * 0.5);
      ctx.stroke();

      if (isBoss) {
        for (const sx of [110, stageRect.w - 110]) {
          ctx.save();
          ctx.translate(sx, cy);
          ctx.rotate(now * 0.002);
          drawSunStar(ctx, 0, 0, 30, 12, "#fde047", "#7f1d1d");
          ctx.restore();
        }
      }

      drawFittedVietnameseText(ctx, e.banner.text, centerX, cy - (isBoss ? 12 : 8), stageRect.w - 260, {
        maxFont: isBoss ? 24 : 17,
        minFont: 12,
        weight: 800,
        fill: "#fef08a",
        stroke: FOLK_INK,
        strokeWidth: 3.5,
      });
      drawFittedVietnameseText(ctx, e.banner.sub, centerX, cy + (isBoss ? 19 : 14), stageRect.w - 180, {
        maxFont: 13.5,
        minFont: 10,
        weight: 700,
        fill: "#fff7ed",
      });
      ctx.restore();
    }

    ctx.restore();
  }

  // ==================== CLEAN, CLUTTER-FREE TOP DECK (WEBCAM OR MINIMAL CROSSBAR RAIL) ====================

  _drawTopCommandDeck(ctx, W, H, now, vidSrc, vidRect) {
    const c = this.controller;
    const isCam = c.mode === "camera" || Boolean(this._mockCamSource);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#190c0f");
    bg.addColorStop(1, "#261215");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (isCam && vidSrc && vidRect) {
      const { dx, dy, dw, dh, clipX, clipW } = vidRect;
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipX, 0, clipW, H);
      ctx.clip();
      if (c.mirrored) {
        ctx.translate(dx + dw, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(vidSrc.el, 0, dy, dw, dh);
      } else {
        ctx.drawImage(vidSrc.el, dx, dy, dw, dh);
      }
      ctx.restore();

      if (clipX > 6) {
        this._drawCameraSideWings(ctx, W, H, clipX, clipX + clipW, now);
      }
      ctx.strokeStyle = "rgba(250, 204, 21, 0.52)";
      ctx.lineWidth = 2;
      ctx.strokeRect(clipX + 1, 1, clipW - 2, H - 2);

      // Subtle vertical split inside camera frame
      ctx.save();
      ctx.strokeStyle = "rgba(254, 240, 138, 0.28)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 12);
      ctx.lineTo(W * 0.5, H - 12);
      ctx.stroke();
      ctx.restore();

      const leftLm = c.getSmoothedLeftLandmarks(now);
      const rightLm = c.getSmoothedRightLandmarks(now);
      this._drawHandSkeleton(ctx, leftLm, vidRect, "#5eead4", "#fef08a");
      this._drawHandSkeleton(ctx, rightLm, vidRect, "#fca5a5", "#fde047");

      const holdProg = c.getHoldProgress();
      if (rightLm && holdProg > 0.05) {
        const meta = GESTURE_META[c.candidateGesture];
        const rx = vidRect.dx + c.rightSmoothCenter.x * vidRect.dw;
        const ry = vidRect.dy + c.rightSmoothCenter.y * vidRect.dh;
        ctx.save();
        ctx.strokeStyle = meta ? meta.color : "#facc15";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(rx, ry, 24, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * holdProg);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    // MINIMALIST VIRTUAL DECK: Clean wooden marionette rail on left + concise tactical hint on right (ZERO duplicate skill buttons!)
    const barX = 64 + c.puppetXNorm * (W * 0.45);
    const barY = 36 + (1 - c.puppetAltitude) * (H - 68);
    ctx.save();
    ctx.translate(barX, barY);
    ctx.rotate(c.puppetTilt * 0.8);
    paintFolkShape(
      ctx,
      (g) => roundRectPath(g, -68, -8.5, 136, 17, 8.5),
      { colorTop: "#eab308", colorMid: "#b45309", colorBottom: "#6b2b0a", gradY0: -9, gradY1: 9, texture: "wood", lineWidth: 2 }
    );
    drawBrassJoint(ctx, -46, 0, 5);
    drawBrassJoint(ctx, 0, 0, 6);
    drawBrassJoint(ctx, 46, 0, 5);
    ctx.restore();

    drawFittedVietnameseText(ctx, "KÉO THANH RỐI HOẶC DÙNG PHÍM WASD ĐỂ BAY NÉ ĐÒN", W * 0.3, 18, 480, {
      maxFont: 11.5,
      minFont: 9.5,
      weight: 700,
      fill: "rgba(153, 246, 228, 0.82)",
    });

    // Clean Compact Right-Side Stage Matchup Card (NO clutter!)
    const st = getStageByNum(this.stageNum);
    const cardX = W * 0.62;
    const cardW = W * 0.35;
    ctx.save();
    ctx.fillStyle = "rgba(42, 16, 20, 0.72)";
    ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, cardX, 24, cardW, H - 48, 12);
    ctx.fill();
    ctx.stroke();

    drawFittedVietnameseText(ctx, `MÀN ${st.num} · ${st.shortName.toUpperCase()}`, cardX + cardW * 0.5, 52, cardW - 24, {
      maxFont: 14,
      minFont: 10.5,
      weight: 800,
      fill: "#fef08a",
    });
    drawFittedVietnameseText(ctx, `${st.heroName}  VS  ${st.bossName}`, cardX + cardW * 0.5, 82, cardW - 24, {
      maxFont: 11.5,
      minFont: 9,
      weight: 700,
      fill: "#f5ebd4",
    });
    drawFittedVietnameseText(ctx, "Bấm phím 1–4 hoặc thẻ chiêu bên dưới để tung tuyệt kỹ · Bật Camera để điều khiển 2 tay!", cardX + cardW * 0.5, 118, cardW - 28, {
      maxFont: 11,
      minFont: 9,
      weight: 600,
      fill: "#99f6e4",
    });
    ctx.restore();
  }

  _drawCameraSideWings(ctx, W, H, leftW, rightX, now) {
    const c = this.controller;
    const t = c.getTrackingSummary(now);
    const drawWing = (x, w, title, active, sub, accent) => {
      if (w < 66) return;
      ctx.save();
      ctx.fillStyle = "rgba(24, 10, 13, 0.96)";
      ctx.fillRect(x, 0, w, H);
      const cx = x + w * 0.5;
      drawFittedVietnameseText(ctx, title, cx, H * 0.34, w - 16, { maxFont: 12.5, minFont: 9.5, weight: 800, fill: accent });
      ctx.fillStyle = active ? accent : "#64748b";
      ctx.beginPath();
      ctx.arc(cx, H * 0.52, 6, 0, Math.PI * 2);
      ctx.fill();
      drawFittedVietnameseText(ctx, sub, cx, H * 0.72, w - 16, { maxFont: 11, minFont: 9, weight: 700, fill: "#f5ebd4" });
      ctx.restore();
    };
    drawWing(0, leftW, "TAY TRÁI · RỐI", t.leftDetected, t.leftDetected ? `Cao ${Math.round(c.puppetAltitude * 100)}%` : "Đưa tay trái vào", "#5eead4");
    drawWing(rightX, W - rightX, "TAY PHẢI · CHIÊU", t.rightDetected, t.rightDetected ? t.gestureMeta.shortTag : "Đưa tay phải vào", "#fde047");
  }

  _drawHandSkeleton(ctx, landmarks, vidRect, lineCol, tipCol) {
    if (!landmarks || landmarks.length < 21 || !vidRect) return;
    const toPt = (lm) => ({
      x: vidRect.dx + lm.x * vidRect.dw,
      y: vidRect.dy + lm.y * vidRect.dh,
    });
    ctx.save();
    ctx.beginPath();
    ctx.rect(vidRect.clipX, 0, vidRect.clipW, TOP_H);
    ctx.clip();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2.2;
    for (const [a, b] of HAND_CONNECTIONS) {
      const p1 = toPt(landmarks[a]);
      const p2 = toPt(landmarks[b]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    const tips = new Set([4, 8, 12, 16, 20]);
    for (let i = 0; i < 21; i++) {
      const p = toPt(landmarks[i]);
      ctx.fillStyle = tips.has(i) ? tipCol : "#ffffff";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, tips.has(i) ? 4.4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawTheaterDividerBeam(ctx, W, y, h) {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "#7f1d1d");
    grad.addColorStop(0.5, "#450a0a");
    grad.addColorStop(1, "#2b0709");
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, W, h);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y + 1);
    ctx.lineTo(W, y + 1);
    ctx.moveTo(0, y + h - 1);
    ctx.lineTo(W, y + h - 1);
    ctx.stroke();
  }

  _drawMarionetteStrings(ctx, W, topH, anchors, vidRect, now) {
    if (!anchors) return;
    const c = this.controller;
    const targets = [anchors.torsoBack, anchors.headTop, anchors.rightKnee, anchors.weaponHand].filter(Boolean);
    if (targets.length === 0) return;

    let origins;
    const leftLm = c.getSmoothedLeftLandmarks(now);
    if ((c.mode === "camera" || this._mockCamSource) && leftLm && vidRect) {
      const tipIdx = [20, 12, 8, 4];
      origins = tipIdx.map((idx) => {
        const lm = leftLm[idx];
        return { x: vidRect.dx + lm.x * vidRect.dw, y: vidRect.dy + lm.y * vidRect.dh };
      });
    } else {
      const barX = 64 + c.puppetXNorm * (W * 0.45);
      const barY = 36 + (1 - c.puppetAltitude) * (topH - 68);
      origins = [-46, -14, 16, 46].map((ox) => ({ x: barX + ox, y: barY + 6 }));
    }

    const vx = c.puppetVel ? c.puppetVel.x : 0;
    ctx.save();
    for (let i = 0; i < Math.min(origins.length, targets.length); i++) {
      const o = origins[i];
      const t = targets[i];
      const bow = clamp(-vx * 18, -16, 16) + Math.sin(now * 0.006 + i) * 1.5;
      ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.quadraticCurveTo((o.x + t.x) * 0.5 + bow, (o.y + t.y) * 0.5, t.x, t.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}
