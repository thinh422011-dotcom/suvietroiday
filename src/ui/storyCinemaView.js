import { CAMPAIGN_STAGES, getStageByNum } from "../data/campaign18.js";
import { drawHeroById, drawBossById, drawStageMinion } from "../art/bossesAndEnemies18.js";
import { CartoonDiorama25D } from "../art/diorama25D.js";
import { CleanCartoonVfx } from "../art/cartoonVfx.js";
import { drawHeroSignatureAura } from "../art/stageAuras18.js";
import { roundRectPath, paintFolkShape, drawFittedVietnameseText } from "../art/watercolorEngine.js";
import { getStoryScriptForStage } from "../story/storyScripts18.js";
import { drawStorySetpieceBackdrop, drawStoryWeather } from "../story/storySetpieces.js";
import { StoryAudioEngine } from "../story/storyAudio.js";
import { triggerStageSkillVfx } from "./lobbyView.js";

/**
 * PHASE 3 — INTEGRATED 2D ANIMATED VIETNAMESE STORY CINEMA PLAYER
 *
 * Launched directly whenever the player clicks "Bắt Đầu Màn Chơi & Dẫn Truyện" on ANY of the 18 stages!
 * Plays real animated 2D folk-cartoon storytelling scenes:
 *  - Act I  ("intro"   , 4 scenes): Sets up the legend/history right up to the moment of battle!
 *  - Act II ("epilogue", 3 scenes): Completes the legend & historical victory after battle!
 */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

export class StoryCinemaController {
  constructor(callbacks) {
    this.callbacks = callbacks; // { onEnterBattle(stageNum), onBackLobby(), onSelectStage(stageNum) }
    this.active = false;
    this.stageNum = 1;
    this.act = "intro"; // "intro" | "epilogue"
    this.sceneIdx = 0;
    this.playing = true;
    this.actCompleted = false;

    this.diorama = new CartoonDiorama25D();
    this.vfx = new CleanCartoonVfx();
    this.audio = new StoryAudioEngine();

    this.canvas = document.getElementById("storyCanvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

    this.stageSelect = document.getElementById("storyStageSelect");
    this.btnActIntro = document.getElementById("btnStoryActIntro");
    this.btnActEpilogue = document.getElementById("btnStoryActEpilogue");
    this.btnMusic = document.getElementById("btnStoryMusic");
    this.btnVoice = document.getElementById("btnStoryVoice");
    this.btnBackLobby = document.getElementById("btnStoryBackLobby");

    this.speakerEl = document.getElementById("storySpeaker");
    this.sceneTitleEl = document.getElementById("storySceneTitle");
    this.narrationEl = document.getElementById("storyNarrationText");
    this.dotsEl = document.getElementById("storySceneDots");
    this.btnPrev = document.getElementById("btnStoryPrev");
    this.btnPlayPause = document.getElementById("btnStoryPlayPause");
    this.btnNext = document.getElementById("btnStoryNext");
    this.btnSkip = document.getElementById("btnStorySkip");

    // End-of-Act Cinematic Choice Overlay
    this.endOverlay = document.getElementById("storyEndOverlay");
    this.endBadge = document.getElementById("storyEndBadge");
    this.endHeading = document.getElementById("storyEndHeading");
    this.endDesc = document.getElementById("storyEndDesc");
    this.btnEndPrimary = document.getElementById("btnStoryEndPrimary");
    this.btnEndSecondary = document.getElementById("btnStoryEndSecondary");
    this.btnEndReplay = document.getElementById("btnStoryEndReplay");

    this.sceneElapsed = 0;
    this.curtainOpen = 0; // 0 = closed crimson velvet curtains, 1 = fully open!
    this.vfxFiredForScene = false;
    this.state = {
      scroll: 0,
      recoil: 0,
      swordSlash: 0,
      thrust: 0,
      activeAuraId: null,
      activeAuraSeal: "",
      activeAuraUntil: 0,
    };

    this.rafId = null;
    this.lastTs = performance.now();
    this._boundKeyDown = (e) => this._handleKeyDown(e);

    this._initUI();
  }

  _initUI() {
    if (this.stageSelect) {
      this.stageSelect.innerHTML = "";
      for (const st of CAMPAIGN_STAGES) {
        const opt = document.createElement("option");
        opt.value = String(st.num);
        opt.textContent = `Màn ${st.num}: ${st.shortName} (${st.year})`;
        this.stageSelect.appendChild(opt);
      }
      this.stageSelect.addEventListener("change", () => {
        const n = Number(this.stageSelect.value);
        if (this.callbacks.onSelectStage) this.callbacks.onSelectStage(n);
        this.loadStory(n, "intro", true);
      });
    }

    if (this.btnActIntro) {
      this.btnActIntro.addEventListener("click", () => this.loadStory(this.stageNum, "intro", true));
    }
    if (this.btnActEpilogue) {
      this.btnActEpilogue.addEventListener("click", () => this.loadStory(this.stageNum, "epilogue", true));
    }
    if (this.btnMusic) {
      this.btnMusic.addEventListener("click", () => {
        this.audio.setMusicEnabled(!this.audio.musicEnabled);
        this._syncAudioButtons();
      });
    }
    if (this.btnVoice) {
      this.btnVoice.addEventListener("click", () => {
        this.audio.setVoiceEnabled(!this.audio.voiceEnabled);
        this._syncAudioButtons();
        if (this.audio.voiceEnabled) {
          const sc = this._getCurrentScene();
          if (sc) this.audio.speakVietnamese(sc.text);
        }
      });
    }
    if (this.btnBackLobby && this.callbacks.onBackLobby) {
      this.btnBackLobby.addEventListener("click", () => this.callbacks.onBackLobby());
    }

    if (this.btnPrev) this.btnPrev.addEventListener("click", () => this.prevScene());
    if (this.btnNext) this.btnNext.addEventListener("click", () => this.nextScene());
    if (this.btnPlayPause) {
      this.btnPlayPause.addEventListener("click", () => {
        this.playing = !this.playing;
        if (!this.playing) {
          this.audio.stopSpeech();
        } else if (this.audio.voiceEnabled && !this.audio.isSpeaking) {
          const sc = this._getCurrentScene();
          if (sc) this.audio.speakVietnamese(sc.text);
        }
        this._syncPlaybackUI();
      });
    }
    if (this.btnSkip) {
      this.btnSkip.addEventListener("click", () => this._finishCurrentAct());
    }

    // Live Northern Male narrator badge updates + first-click audio unlock!
    this.audio.onVoiceStatusChange = () => this._syncAudioButtons();
    const viewEl = document.getElementById("viewStory");
    if (viewEl) {
      viewEl.addEventListener("pointerdown", () => this.audio.unlockAudio(), { passive: true });
    }

    if (this.btnEndPrimary) {
      this.btnEndPrimary.addEventListener("click", () => {
        if (this.act === "intro") {
          if (this.callbacks.onEnterBattle) this.callbacks.onEnterBattle(this.stageNum);
        } else {
          const nextNum = (this.stageNum % CAMPAIGN_STAGES.length) + 1;
          if (this.callbacks.onSelectStage) this.callbacks.onSelectStage(nextNum);
          this.loadStory(nextNum, "intro", true);
        }
      });
    }
    if (this.btnEndSecondary) {
      this.btnEndSecondary.addEventListener("click", () => {
        if (this.act === "intro") {
          this.loadStory(this.stageNum, "epilogue", true);
        } else if (this.callbacks.onBackLobby) {
          this.callbacks.onBackLobby();
        }
      });
    }
    if (this.btnEndReplay) {
      this.btnEndReplay.addEventListener("click", () => {
        this.loadStory(this.stageNum, this.act, true);
      });
    }

    // Clicking the narration box skips typewriter or advances to next scene smoothly!
    if (this.narrationEl) {
      this.narrationEl.addEventListener("click", () => this._advanceOrReveal());
    }

    this._syncAudioButtons();
  }

  _handleKeyDown(e) {
    if (!this.active) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
      e.preventDefault();
      this._advanceOrReveal();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      this.prevScene();
    }
  }

  _advanceOrReveal() {
    if (this.actCompleted) return;
    const sc = this._getCurrentScene();
    if (!sc) return;
    const revealDur = Math.max(1.8, sc.text.length * 0.024);
    if (this.sceneElapsed < revealDur) {
      this.sceneElapsed = revealDur + 0.05;
      this._syncNarrationText();
    } else {
      this.nextScene();
    }
  }

  _syncAudioButtons() {
    if (this.btnMusic) {
      this.btnMusic.textContent = this.audio.musicEnabled ? "Nhạc Ngũ Cung: Bật" : "Nhạc Ngũ Cung: Tắt";
      this.btnMusic.classList.toggle("active-pill", this.audio.musicEnabled);
    }
    if (this.btnVoice) {
      if (!this.audio.voiceEnabled) {
        this.btnVoice.textContent = "Giọng Nam Bắc: Tắt";
      } else if (this.audio.voiceStatus === "speaking") {
        this.btnVoice.textContent = "Giọng Nam Bắc: Đang đọc...";
      } else if (this.audio.voiceStatus === "blocked") {
        this.btnVoice.textContent = "Giọng Nam Bắc: Bấm để nghe";
      } else {
        this.btnVoice.textContent = "Giọng Nam Bắc: Bật";
      }
      this.btnVoice.classList.toggle("active-pill", this.audio.voiceEnabled);
    }
  }

  _getCurrentScenes() {
    const script = getStoryScriptForStage(this.stageNum);
    return this.act === "epilogue" ? script.epilogue : script.intro;
  }

  _getCurrentScene() {
    const list = this._getCurrentScenes();
    return list[clamp(this.sceneIdx, 0, Math.max(0, list.length - 1))];
  }

  loadStory(stageNum, act = "intro", withCurtain = true) {
    const safeNum = ((stageNum - 1 + CAMPAIGN_STAGES.length) % CAMPAIGN_STAGES.length) + 1;
    this.stageNum = safeNum;
    this.act = act === "epilogue" ? "epilogue" : "intro";
    this.sceneIdx = 0;
    this.playing = true;
    this.actCompleted = false;
    this.curtainOpen = withCurtain ? 0 : 1;

    if (this.stageSelect) this.stageSelect.value = String(safeNum);
    if (this.btnActIntro) this.btnActIntro.classList.toggle("active", this.act === "intro");
    if (this.btnActEpilogue) this.btnActEpilogue.classList.toggle("active", this.act === "epilogue");
    if (this.endOverlay) this.endOverlay.classList.add("hidden");

    this._enterScene(0, true);
  }

  _getCurrentSceneKey() {
    const sPad = String(this.stageNum).padStart(2, "0");
    return `m${sPad}_${this.act}_${this.sceneIdx}`;
  }

  _enterScene(idx, playGong = false) {
    const list = this._getCurrentScenes();
    this.sceneIdx = clamp(idx, 0, Math.max(0, list.length - 1));
    this.sceneElapsed = 0;
    this.vfxFiredForScene = false;
    this.actCompleted = false;
    this.vfx.clear();
    this.state.activeAuraId = null;
    this.state.activeAuraUntil = 0;
    if (this.endOverlay) this.endOverlay.classList.add("hidden");

    const sc = this._getCurrentScene();
    if (sc) {
      if (this.speakerEl) this.speakerEl.textContent = sc.speaker;
      if (this.sceneTitleEl) {
        const actTag = this.act === "intro" ? "Hồi I · Mở Đầu" : "Hồi II · Hồi Kết";
        this.sceneTitleEl.textContent = `${actTag} · ${sc.sceneTitle} (${this.sceneIdx + 1}/${list.length})`;
      }
      if (this.active) {
        if (playGong) this.audio.playChapterGong(sc.mood);
        this.audio.startAmbience(sc.mood);
        this.audio.speakVietnamese(sc.text, null, this._getCurrentSceneKey());
      }
    }

    this._renderSceneDots();
    this._syncNarrationText();
    this._syncPlaybackUI();
  }

  _renderSceneDots() {
    if (!this.dotsEl) return;
    const list = this._getCurrentScenes();
    this.dotsEl.innerHTML = "";
    list.forEach((sc, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `story-dot ${i === this.sceneIdx ? "active" : i < this.sceneIdx ? "done" : ""}`;
      btn.textContent = String(i + 1);
      btn.title = sc.sceneTitle;
      btn.addEventListener("click", () => this._enterScene(i, false));
      this.dotsEl.appendChild(btn);
    });
  }

  _syncPlaybackUI() {
    if (this.btnPlayPause) {
      this.btnPlayPause.textContent = this.playing ? "⏸ Tạm dừng" : "▶ Tiếp tục";
    }
    if (this.btnPrev) {
      this.btnPrev.disabled = this.sceneIdx <= 0;
    }
  }

  _syncNarrationText() {
    if (!this.narrationEl) return;
    const sc = this._getCurrentScene();
    if (!sc) return;
    // Fast natural typewriter reveal (~42 chars/sec) so reading feels crisp & alive!
    const chars = Math.min(sc.text.length, Math.max(12, Math.floor(this.sceneElapsed * 44)));
    this.narrationEl.textContent = sc.text.slice(0, chars);
  }

  prevScene() {
    if (this.sceneIdx > 0) {
      this._enterScene(this.sceneIdx - 1, false);
    }
  }

  nextScene() {
    const list = this._getCurrentScenes();
    if (this.sceneIdx < list.length - 1) {
      this._enterScene(this.sceneIdx + 1, false);
    } else {
      this._finishCurrentAct();
    }
  }

  jumpToScene(idx, elapsedSec = 3.0, triggerEndOverlay = false) {
    this.curtainOpen = 1;
    this._enterScene(idx, false);
    this.sceneElapsed = elapsedSec;
    const sc = this._getCurrentScene();
    if (sc && this.narrationEl) {
      this.narrationEl.textContent = sc.text;
    }
    if (triggerEndOverlay) {
      this._finishCurrentAct();
    }
  }

  _finishCurrentAct() {
    this.actCompleted = true;
    this.playing = false;
    this.audio.stopSpeech();
    const sc = this._getCurrentScene();
    if (sc && this.narrationEl) {
      this.narrationEl.textContent = sc.text;
    }
    this._syncPlaybackUI();

    const st = getStageByNum(this.stageNum);
    const script = getStoryScriptForStage(this.stageNum);
    if (!this.endOverlay) return;

    if (this.act === "intro") {
      this.audio.playChapterGong("battle");
      if (this.endBadge) this.endBadge.textContent = `HỒI I HOÀN TẤT · MÀN ${st.num}`;
      if (this.endHeading) this.endHeading.textContent = `Giờ Giao Chiến Đã Điểm — ${st.shortName}!`;
      if (this.endDesc) {
        this.endDesc.textContent = `Hai bên đã đối mặt trên sân khấu 2.5D! Bước vào trận chiến thực chiến đánh bại ${st.bossName} để mở khóa trọn vẹn Hồi Kết của ${script.chapterName}.`;
      }
      if (this.btnEndPrimary) this.btnEndPrimary.textContent = "▶ Bước Vào Trận Chiến Thực Chiến!";
      if (this.btnEndSecondary) this.btnEndSecondary.textContent = "Xem Tiếp Hồi Kết (Sau Thắng Trận) ▶";
      if (this.btnEndReplay) this.btnEndReplay.textContent = "↺ Xem Lại Hồi I";
    } else {
      this.audio.playChapterGong("victory");
      const nextNum = (this.stageNum % CAMPAIGN_STAGES.length) + 1;
      const nextSt = getStageByNum(nextNum);
      if (this.endBadge) this.endBadge.textContent = `HOÀN TẤT TRANG SỬ · MÀN ${st.num} / 18`;
      if (this.endHeading) this.endHeading.textContent = `Khải Hoàn — ${script.chapterName}`;
      if (this.endDesc) {
        this.endDesc.textContent = `Bạn đã xem trọn vẹn cả Hồi Mở Đầu và Hồi Kết của Màn ${st.num}. Chặng lịch sử tiếp theo: Màn ${nextSt.num} · ${nextSt.shortName} (${nextSt.year}).`;
      }
      if (this.btnEndPrimary) this.btnEndPrimary.textContent = `▶ Tiếp Tục Màn ${nextSt.num}: ${nextSt.shortName}`;
      if (this.btnEndSecondary) this.btnEndSecondary.textContent = "◀ Về Sảnh Chờ 18 Màn";
      if (this.btnEndReplay) this.btnEndReplay.textContent = "↺ Xem Lại Hồi Kết";
    }
    this.endOverlay.classList.remove("hidden");
  }

  setActive(active) {
    this.active = active;
    if (active) {
      window.addEventListener("keydown", this._boundKeyDown);
      const sc = this._getCurrentScene();
      if (sc && !this.actCompleted) {
        this.audio.playChapterGong(sc.mood);
        this.audio.startAmbience(sc.mood);
        if (this.playing) {
          this.audio.speakVietnamese(sc.text, null, this._getCurrentSceneKey());
        }
      }
      this._syncAudioButtons();
      if (!this.rafId) {
        this.lastTs = performance.now();
        this.rafId = requestAnimationFrame((t) => this._tick(t));
      }
    } else {
      window.removeEventListener("keydown", this._boundKeyDown);
      this.audio.stopAll();
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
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

    // Smooth opening crimson theater velvet curtains!
    if (this.curtainOpen < 1) {
      this.curtainOpen = Math.min(1, this.curtainOpen + dt * 1.35);
    }

    const sc = this._getCurrentScene();
    const st = getStageByNum(this.stageNum);
    if (!sc || !st) return;

    const dur = Math.max(4.5, sc.durationSec || 6.5);
    if (this.playing && !this.actCompleted) {
      this.sceneElapsed += dt;
      this._syncNarrationText();
      // Never cut off the Northern Vietnamese narrator mid-sentence: wait gracefully until speech finishes (max +14s safety cap)!
      const voiceStillReading = this.audio.voiceEnabled && this.audio.isSpeaking && this.sceneElapsed < dur + 14;
      if (this.sceneElapsed >= dur && !voiceStillReading) {
        this.nextScene();
      }
    }

    const progress = clamp(this.sceneElapsed / dur, 0, 1);
    this.state.scroll += 78 * dt;
    this.state.recoil = Math.max(0, this.state.recoil - dt * 4.5);
    this.state.swordSlash = Math.max(0, this.state.swordSlash - dt * 3.5);
    this.state.thrust = Math.max(0, this.state.thrust - dt * 3.8);

    const W = this.canvas.width;
    const H = this.canvas.height;
    const rect = { x: 0, y: 0, w: W, h: H };

    // Fire scripted live VFX cue at dramatic moment in scene!
    if (sc.vfxCue && !this.vfxFiredForScene && progress >= (sc.vfxCue.at || 0.3)) {
      this.vfxFiredForScene = true;
      const skMatch = st.skills.find((k) => k.fx === sc.vfxCue.fx) || { fx: sc.vfxCue.fx, seal: st.skills[3]?.seal || "" };
      const gy = H - 102;
      const wy = H - 92;
      const hx = sc.actors?.hero?.x || 280;
      const hy = (sc.actors?.hero?.y || 364) - 24;
      triggerStageSkillVfx(this.vfx, this.state, skMatch, { heroX: hx, heroY: hy, gy, wy, stageNum: st.num });
    }

    const sceneWaterLv =
      sc.setpiece === "diorama_storm"
        ? Math.max(0.68, st.defaultWater)
        : sc.setpiece === "diorama_victory"
          ? Math.min(0.18, st.defaultWater)
          : st.defaultWater;
    const liveWaterY = this.diorama.getWaterSurfaceY(rect, sceneWaterLv, st.stageKind, st);
    this.vfx.update(dt, W, liveWaterY);

    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    // ==================== 1. CINEMATIC CAMERA PAN & ZOOM ====================
    const cam = sc.camera || { z0: 1, z1: 1.06, px0: 0, px1: 0, py0: 0, py1: 0 };
    const eProg = easeOutCubic(progress);
    const zoom = cam.z0 + (cam.z1 - cam.z0) * eProg;
    const panX = cam.px0 + (cam.px1 - cam.px0) * eProg;
    const panY = cam.py0 + (cam.py1 - cam.py0) * eProg;
    const shake = this.vfx.getShakeOffset(now);

    ctx.save();
    ctx.translate(W * 0.5 + panX + shake.x, H * 0.5 + panY + shake.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-W * 0.5, -H * 0.5);

    // ==================== 2. AUTHENTIC STORY SETPIECE OR LIVE 2.5D DIORAMA ====================
    const isCustomInterior = drawStorySetpieceBackdrop(ctx, rect, sc.setpiece, st, now, this.diorama, this.state.scroll);
    const liveFloorY = this.diorama.getGroundY(rect) + this.diorama.camY * 0.85;
    const isWaterStage = Boolean(st.hasWater || sc.setpiece === "diorama_storm");

    // ==================== 3. ANIMATED STORY ACTORS (GROUNDED CLEANLY ON FLOOR / WATER!) ====================
    const actors = sc.actors || {};

    if (actors.minions && st.minions && st.minions.length > 0) {
      const m1 = st.minions[0];
      const m2 = st.minions[1] || st.minions[0];
      const march = Math.sin(now * 0.004) * 10;
      const mBaseY = isWaterStage ? liveWaterY - 4 : liveFloorY - 12;
      if (!isCustomInterior && !isWaterStage) {
        this.diorama.drawGroundShadow(ctx, rect, 460 + march, liveFloorY + 8, 22);
        this.diorama.drawGroundShadow(ctx, rect, 575 - march * 0.6, liveFloorY + 8, 24);
      }
      drawStageMinion(ctx, m1, 460 + march, mBaseY, now, 0.96);
      drawStageMinion(ctx, m2, 575 - march * 0.6, mBaseY + 4, now, 1.02);
    }

    const auraActive = this.state.activeAuraId && now < this.state.activeAuraUntil;

    if (actors.hero) {
      const heroScale = actors.hero.scale || 1.0;
      const walkShift = actors.hero.walk ? Math.sin(progress * Math.PI * 0.5) * 32 : 0;
      const hx = actors.hero.x + walkShift;
      const isBoatHero = st.heroId === "haiquan";
      // Plant grounded heroes solidly onto the wooden stage planks (ZERO floating gap or bobbing off the floor!)
      const hy = isCustomInterior
        ? actors.hero.y
        : isBoatHero
          ? liveWaterY - 22 + Math.sin(now * 0.0042) * 3
          : liveFloorY + 8 - 44 * heroScale;
      const heroShadowY = isCustomInterior ? hy + 45 * heroScale : liveFloorY + 8;
      if (!isBoatHero && !isWaterStage) {
        this.diorama.drawGroundShadow(ctx, rect, hx, heroShadowY, 34 * heroScale);
      }
      if (auraActive) {
        drawHeroSignatureAura(ctx, this.state.activeAuraId, hx + 4, hy - 22, 82, now, 0.94, "back", this.state.activeAuraSeal);
      }
      const anchors = drawHeroById(
        ctx,
        st.heroId,
        {
          x: hx,
          y: hy,
          scale: heroScale,
          tilt: actors.hero.walk ? 0.04 : Math.sin(now * 0.0025) * 0.02,
          runPhase: actors.hero.walk ? now * 0.009 : now * 0.004,
          expression: actors.hero.expr || "happy",
          recoil: this.state.recoil,
          swordSlash: this.state.swordSlash,
          staffPowered: auraActive,
        },
        now
      );
      if (auraActive) {
        drawHeroSignatureAura(ctx, this.state.activeAuraId, hx + 4, hy - 22, 82, now, 0.94, "front", this.state.activeAuraSeal);
      }
      // Subtle marionette strings descending from theatrical top bar onto Hero!
      if (anchors) {
        ctx.save();
        ctx.strokeStyle = "rgba(254, 240, 138, 0.52)";
        ctx.lineWidth = 1.2;
        for (const pt of [anchors.headTop, anchors.torsoBack, anchors.weaponHand]) {
          ctx.beginPath();
          ctx.moveTo(pt.x, 22);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    if (actors.boss) {
      const bossScale = actors.boss.scale || 1.04;
      const bx = actors.boss.x;
      const isAerialOrWaterBoss = st.bossId === "b52_boss" || st.bossId === "thuytinh" || isWaterStage;
      const by = isCustomInterior
        ? actors.boss.y
        : isAerialOrWaterBoss
          ? actors.boss.y
          : liveFloorY + 8 - 46 * bossScale;
      const bossShadowY = isCustomInterior ? by + 50 * bossScale : liveFloorY + 8;
      if (st.bossId !== "b52_boss" && (!isWaterStage || isCustomInterior)) {
        this.diorama.drawGroundShadow(ctx, rect, bx, bossShadowY, 44 * bossScale);
      }
      drawBossById(
        ctx,
        st.bossId,
        {
          x: bx,
          y: by,
          scale: bossScale,
          thrust: actors.boss.thrust || this.state.thrust,
        },
        now
      );
    }

    // Active Live VFX inside Story Cutscene!
    this.vfx.draw(ctx, rect);

    if (!isCustomInterior) {
      this.diorama.drawInFrontOfActors(ctx, rect, {
        themeId: st.stageKind,
        stageSpec: st,
        scroll: this.state.scroll * 0.5,
        waterLevel: sceneWaterLv,
        now,
      });
    }

    // Atmospheric Weather Particles!
    drawStoryWeather(ctx, rect, sc.weather, now);

    ctx.restore(); // end camera transform

    // ==================== 4. WIDESCREEN LETTERBOX BARS + CHAPTER PLAQUE + PROGRESS BAR ====================
    ctx.fillStyle = "rgba(14, 6, 8, 0.92)";
    ctx.fillRect(0, 0, W, 24);
    ctx.fillRect(0, H - 20, W, 20);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 24); ctx.lineTo(W, 24);
    ctx.moveTo(0, H - 20); ctx.lineTo(W, H - 20);
    ctx.stroke();

    // Chapter Header Badge pinned cleanly in top letterbox margin
    const script = getStoryScriptForStage(this.stageNum);
    drawFittedVietnameseText(
      ctx,
      `MÀN ${st.num} · ${script.chapterName.toUpperCase()} — ${script.subtitle}`,
      W * 0.5,
      12.5,
      W - 40,
      { maxFont: 11.5, minFont: 8.5, weight: 800, fill: "#fef08a" }
    );

    // Smooth auto-play scene progress gauge along bottom letterbox bar
    ctx.fillStyle = "rgba(255, 248, 232, 0.16)";
    ctx.fillRect(16, H - 12, W - 32, 4);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(16, H - 12, (W - 32) * progress, 4);

    // ==================== 5. ANIMATED CRIMSON VELVET OPENING CURTAINS ====================
    if (this.curtainOpen < 0.995) {
      const openEase = easeOutCubic(this.curtainOpen);
      const halfW = W * 0.5 * (1 - openEase);
      for (const side of [0, 1]) {
        const cx = side === 0 ? 0 : W - halfW;
        paintFolkShape(
          ctx,
          (c) => { c.beginPath(); c.rect(cx, 0, halfW + 4, H); },
          { colorTop: "#991b1b", colorMid: "#6b110d", colorBottom: "#2b0709", gradY0: 0, gradY1: H, texture: "fabric", lineWidth: 2 }
        );
        ctx.fillStyle = "#fde047";
        ctx.fillRect(side === 0 ? halfW - 4 : cx, 0, 4, H);
      }
    }
  }
}
