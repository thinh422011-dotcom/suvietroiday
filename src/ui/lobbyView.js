import { ERAS, CAMPAIGN_STAGES, getStageByNum } from "../data/campaign18.js";
import { drawHeroById, drawBossById } from "../art/bossesAndEnemies18.js";
import { CartoonDiorama25D } from "../art/diorama25D.js";
import { CleanCartoonVfx } from "../art/cartoonVfx.js";
import { drawHeroSignatureAura } from "../art/stageAuras18.js";
import { roundRectPath } from "../art/watercolorEngine.js";
import { loadCampaignProgress } from "../game/battleEngine.js";

/**
 * PHASE 2 — SẢNH CHỜ CUỘN SỬ 18 MÀN (VIETNAMESE PUPPET THEATER CAMPAIGN LOBBY)
 *
 * Features:
 *  - Interactive 6-Era + All-18-Stages Historical Scroll Selector with painted Hero medallions
 *  - Live Animated 2.5D Puppet-Theater Preview Stage (Hero on strings vs Stage Boss!)
 *  - Clickable 4-Skill Gesture Briefing Cards that trigger live VFX right inside the Lobby stage!
 *  - Clean routing to Training Dojo (pre-loaded with selected Hero!), Illustrated Controls Guide, & Art Gallery
 */

const SKILL_GESTURE_TAGS = [
  { text: "Chụm Trỏ · Phím 1" },
  { text: "2 Ngón V · Phím 2" },
  { text: "Xòe 5 Ngón · Phím 3" },
  { text: "Nắm Đấm · Phím 4" },
];

const AURA_FX_IDS = new Set([
  "dongson_shield", "banner_aura", "aura_giong", "aura_kimquy", "aura_phoenix",
  "aura_hoalu", "aura_ly_dragon", "aura_donga", "aura_hoguom", "aura_tayson",
  "aura_tet_blossom", "aura_bamboo_fort", "aura_star_sunrise", "aura_dienbien",
  "aura_thanglong_sky", "aura_liberation", "aura_lighthouse", "cyber_dongson_firewall",
  "aura_cyber_vault",
]);

export function triggerStageSkillVfx(vfx, stateRef, sk, { heroX, heroY, gy, wy, stageNum }) {
  const now = performance.now();
  if (AURA_FX_IDS.has(sk.fx)) {
    stateRef.swordSlash = 0.55;
    stateRef.activeAuraId = sk.fx;
    stateRef.activeAuraSeal = sk.seal || "";
    stateRef.activeAuraUntil = now + 4600;
    if (sk.fx === "dongson_shield" || sk.fx === "aura_kimquy" || sk.fx === "cyber_dongson_firewall") {
      vfx.spawnShieldPulse(heroX, heroY - 22);
    } else {
      vfx.spawnBannerWindPulse(heroX, heroY - 22);
    }
    return true;
  }

  switch (sk.fx) {
    case "jade_bolt": stateRef.recoil = 1; vfx.spawnJadeBolt(heroX + 74, heroY - 22, 680, -18); break;
    case "doi_non": stateRef.recoil = 0.75; vfx.spawnDoiNonPeaks(heroX + 145, gy); break;
    case "tidal_wave": stateRef.thrust = 1; vfx.spawnTidalWave(heroX + 540, wy, -1, 165); break;
    case "iron_lightning_whip": stateRef.swordSlash = 1; vfx.sigLayer.spawnIronLightningWhip(heroX + 78, heroY - 16); break;
    case "bamboo_whirlwind": stateRef.recoil = 0.8; vfx.sigLayer.spawnBambooWhirlwind(heroX + 74, gy); break;
    case "horse_breath": stateRef.recoil = 0.65; vfx.spawnHorseBreath(heroX + 78, heroY - 4); break;
    case "crossbow_volley": stateRef.recoil = 1; vfx.spawnCrossbowVolley(heroX + 70, heroY - 18); break;
    case "bronze_arrow_rain": stateRef.recoil = 0.7; vfx.sigLayer.spawnBronzeArrowRain(heroX + 520, gy); break;
    case "coloa_spiral": stateRef.recoil = 0.75; vfx.sigLayer.spawnCoLoaSpiral(heroX + 110, gy); break;
    case "twin_sword_x": stateRef.swordSlash = 1; vfx.sigLayer.spawnTwinSwordX(heroX + 76, heroY - 18); break;
    case "elephant_phantom": stateRef.swordSlash = 0.9; vfx.sigLayer.spawnElephantPhantom(heroX + 66, gy, false); break;
    case "drum_sonic_birds": stateRef.recoil = 0.7; vfx.sigLayer.spawnDrumSonicBirds(heroX + 32, heroY - 24); break;
    case "sword_crescent": stateRef.swordSlash = 1; vfx.spawnSwordCrescent(heroX + 78, heroY - 20, 680, -8); break;
    case "bachdang_stakes": stateRef.swordSlash = 0.75; vfx.spawnBachDangAmbush(heroX + 185, gy + 2); break;
    case "fire_arrows": stateRef.swordSlash = 0.65; vfx.spawnFireArrowVolley(heroX + 62, heroY - 68, heroX + 520, gy); break;
    case "heavy_cleave": stateRef.swordSlash = 1; vfx.sigLayer.spawnHeavyCleave(heroX + 76, heroY - 14, gy); break;
    case "reed_flurry": stateRef.swordSlash = 0.75; vfx.sigLayer.spawnReedFlurry(heroX + 64, heroY - 20); break;
    case "karst_pillars": stateRef.recoil = 0.8; vfx.sigLayer.spawnKarstPillars(heroX + 150, gy); break;
    case "poem_scroll": stateRef.swordSlash = 0.7; vfx.sigLayer.spawnPoemScroll(heroX + 26, heroY - 20, sk.text || "NAM QUỐC SƠN HÀ", stageNum === 8); break;
    case "river_cheval": stateRef.swordSlash = 0.7; vfx.sigLayer.spawnRiverCheval(heroX + 165, wy); break;
    case "moon_slashes": stateRef.swordSlash = 1; vfx.sigLayer.spawnMoonSlashes(heroX + 72, heroY - 20); break;
    case "fire_boats": stateRef.swordSlash = 0.75; vfx.sigLayer.spawnFireBoats(heroX + 86, wy); break;
    case "flaming_stakes": stateRef.swordSlash = 0.75; vfx.sigLayer.spawnFlamingStakes(heroX + 185, wy); break;
    case "thuanthien_beam": stateRef.swordSlash = 1; vfx.sigLayer.spawnThuanThienBeam(heroX + 78, heroY - 18); break;
    case "rolling_boulders": stateRef.recoil = 0.7; vfx.sigLayer.spawnRollingBoulders(heroX + 80, gy); break;
    case "emerald_arrows": stateRef.recoil = 0.85; vfx.sigLayer.spawnEmeraldArrows(heroX + 68, heroY - 20); break;
    case "cannon_barrage": stateRef.recoil = 1; vfx.spawnCannonBarrage(heroX + 68, heroY - 10, heroX + 520, gy); break;
    case "flame_crescents": stateRef.swordSlash = 1; vfx.sigLayer.spawnFlameCrescents(heroX + 74, heroY - 18); break;
    case "fire_wave_river": stateRef.swordSlash = 0.8; vfx.sigLayer.spawnFireWaveRiver(heroX + 100, wy); break;
    case "fire_tiger_elephant": stateRef.swordSlash = 0.95; vfx.sigLayer.spawnElephantPhantom(heroX + 66, gy, true); break;
    case "straw_shield_wall": stateRef.recoil = 0.65; vfx.sigLayer.spawnStrawShieldWall(heroX + 86, gy); break;
    case "fire_rockets": stateRef.recoil = 0.95; vfx.sigLayer.spawnFireRockets(heroX + 66, heroY - 22); break;
    case "tiger_sniper": stateRef.recoil = 1; vfx.sigLayer.spawnTigerSniper(heroX + 78, heroY - 18, heroX + 530); break;
    case "jungle_trap": stateRef.recoil = 0.7; vfx.sigLayer.spawnJungleTrap(heroX + 160, gy); break;
    case "machete_flurry": stateRef.swordSlash = 1; vfx.sigLayer.spawnMacheteFlurry(heroX + 74, heroY - 16); break;
    case "star_rifle": stateRef.recoil = 1; vfx.sigLayer.spawnStarRifle(heroX + 76, heroY - 18); break;
    case "break_chains_rice": stateRef.recoil = 0.8; vfx.sigLayer.spawnBreakChainsRice(heroX + 62, heroY - 22); break;
    case "bugle_star_wave": stateRef.recoil = 0.7; vfx.sigLayer.spawnBugleStarWave(heroX + 42, heroY - 22); break;
    case "howitzer_rain": stateRef.recoil = 0.85; vfx.sigLayer.spawnHowitzerRain(heroX + 530, gy); break;
    case "satchel_blast": stateRef.recoil = 0.85; vfx.spawnSatchelBlast(heroX + 515, gy); break;
    case "trench_dash": stateRef.swordSlash = 0.9; vfx.sigLayer.spawnTrenchDash(heroX + 74, gy); break;
    case "sam_missile": stateRef.recoil = 0.9; vfx.spawnSamMissile(heroX + 58, heroY - 16, heroX + 540, gy - 108); break;
    case "radar_lock": stateRef.recoil = 0.5; vfx.sigLayer.spawnRadarLock(heroX + 540, gy - 108); break;
    case "flak_sky_web": stateRef.recoil = 0.8; vfx.sigLayer.spawnFlakSkyWeb(gy); break;
    case "tank_gate_ram": stateRef.recoil = 1; vfx.sigLayer.spawnTankGateRam(heroX + 80, gy); break;
    case "tank_ap_shell": stateRef.recoil = 1; vfx.sigLayer.spawnTankApShell(heroX + 86, heroY - 18); break;
    case "five_wing_arrows": stateRef.recoil = 0.75; vfx.sigLayer.spawnFiveWingArrows(heroX + 535, gy - 64); break;
    case "water_cannon": stateRef.recoil = 0.6; vfx.spawnWaterCannon(heroX + 70, heroY + 4); break;
    case "sonar_pulse": stateRef.recoil = 0.55; vfx.sigLayer.spawnSonarPulse(heroX + 46, heroY - 16); break;
    case "friendly_surf": stateRef.recoil = 0.7; vfx.sigLayer.spawnFriendlySurf(heroX + 115, wy); break;
    case "cyber_scan": stateRef.recoil = 0.7; vfx.spawnCyberScan(heroX + 54, heroY - 18); break;
    case "data_purge": stateRef.recoil = 0.9; vfx.spawnDataPurge(heroX + 74, heroY - 20); break;
    default: vfx.spawnJadeBolt(heroX + 74, heroY - 22, 680, -18);
  }
  return false;
}

export class LobbyViewController {
  constructor(callbacks) {
    this.callbacks = callbacks; // { onEnterDojo(stageNum), onOpenGuide(), onOpenGallery(stageNum) }
    this.active = false;
    this.selectedStageNum = 1;
    this.selectedEraFilter = "all";

    this.diorama = new CartoonDiorama25D();
    this.vfx = new CleanCartoonVfx();
    this.state = {
      scroll: 0,
      recoil: 0,
      swordSlash: 0,
      thrust: 0,
      activeAuraId: null,
      activeAuraSeal: "",
      activeAuraUntil: 0,
    };

    this.stageCanvas = document.getElementById("lobbyStageCanvas");
    this.ctx = this.stageCanvas ? this.stageCanvas.getContext("2d") : null;
    this.eraFilterBar = document.getElementById("lobbyEraFilters");
    this.scrollCardsEl = document.getElementById("lobbyStageScroll");

    this.briefEraBadge = document.getElementById("lobbyBriefEra");
    this.briefTitle = document.getElementById("lobbyBriefTitle");
    this.briefLocation = document.getElementById("lobbyBriefLocation");
    this.briefLore = document.getElementById("lobbyBriefLore");
    this.briefHeroName = document.getElementById("lobbyBriefHero");
    this.briefBossName = document.getElementById("lobbyBriefBoss");
    this.briefSkillsEl = document.getElementById("lobbyBriefSkills");

    this.btnPracticeStage = document.getElementById("btnLobbyPracticeStage");
    this.btnOpenGuide = document.getElementById("btnLobbyOpenGuide");
    this.btnStartCampaign = document.getElementById("btnLobbyStartCampaign");
    this.btnBossRush = document.getElementById("btnLobbyBossRush");
    this.btnPrevStage = document.getElementById("btnLobbyPrevStage");
    this.btnNextStage = document.getElementById("btnLobbyNextStage");
    this.campaignNoticeModal = document.getElementById("campaignRoadmapModal");
    this.btnCloseNotice = document.getElementById("btnCloseRoadmapModal");
    this.btnModalGoDojo = document.getElementById("btnModalGoDojo");
    this.modalStageLabel = document.getElementById("modalStageLabel");

    this.stageCardElements = [];
    this.rafId = null;
    this.lastTs = performance.now();

    this._initUI();
    this.refreshProgressBadges();
    this.selectStage(1);
  }

  refreshProgressBadges() {
    const prog = loadCampaignProgress();
    for (const card of this.stageCardElements) {
      const n = Number(card.dataset.num);
      const badge = card.querySelector(".scroll-clear-badge");
      const rec = prog.cleared[n];
      if (!badge) continue;
      if (rec) {
        badge.textContent = `★ ${rec.bestRank}`;
        badge.classList.remove("hidden");
        card.classList.add("stage-cleared");
      } else {
        badge.classList.add("hidden");
        card.classList.remove("stage-cleared");
      }
    }
  }

  _initUI() {
    // 1. Era Filter Pills ("Tất cả 18 Màn" + 6 Historical Eras)
    this.eraFilterBar.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.className = "lobby-era-pill active";
    allBtn.dataset.era = "all";
    allBtn.textContent = "Tất cả 18 Màn";
    allBtn.addEventListener("click", () => this.setEraFilter("all"));
    this.eraFilterBar.appendChild(allBtn);

    for (const era of ERAS) {
      const btn = document.createElement("button");
      btn.className = "lobby-era-pill";
      btn.dataset.era = era.id;
      btn.textContent = `${era.roman}`;
      btn.title = `Kỷ nguyên ${era.roman} · ${era.name}`;
      btn.addEventListener("click", () => this.setEraFilter(era.id));
      this.eraFilterBar.appendChild(btn);
    }

    // 2. Build all 18 Illustrated Historical Scroll Stage Cards (with cached painted Hero medallions!)
    this.scrollCardsEl.innerHTML = "";
    this.stageCardElements.length = 0;
    const now = performance.now();

    for (const st of CAMPAIGN_STAGES) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "scroll-stage-card";
      card.dataset.num = String(st.num);
      card.dataset.eraId = st.eraId;

      const medCanvas = document.createElement("canvas");
      medCanvas.width = 96;
      medCanvas.height = 88;
      medCanvas.className = "scroll-hero-medallion";
      const g = medCanvas.getContext("2d");
      const isMounted =
        st.heroId === "thanhgiong" ||
        st.heroId === "haibatrung" ||
        st.heroId === "quangtrung" ||
        st.heroId === "xetang390" ||
        st.heroId === "haiquan";
      drawHeroById(
        g,
        st.heroId,
        {
          x: isMounted ? 45 : 48,
          y: isMounted ? 63 : 66,
          scale: isMounted ? 0.39 : 0.45,
          runPhase: 0.35,
          expression: "happy",
          aimAngle: -0.1,
        },
        now
      );

      const meta = document.createElement("div");
      meta.className = "scroll-stage-meta";
      meta.innerHTML = `
        <span class="scroll-stage-num">Màn ${st.num} · ${st.year} <span class="scroll-clear-badge hidden"></span></span>
        <strong class="scroll-stage-name">${st.shortName}</strong>
        <span class="scroll-stage-loc">${st.location}</span>
      `;

      card.appendChild(medCanvas);
      card.appendChild(meta);
      card.addEventListener("click", () => this.selectStage(st.num));

      this.scrollCardsEl.appendChild(card);
      this.stageCardElements.push(card);
    }

    // 3. Action Buttons
    if (this.btnPracticeStage) {
      this.btnPracticeStage.addEventListener("click", () => {
        if (this.callbacks.onEnterDojo) this.callbacks.onEnterDojo(this.selectedStageNum);
      });
    }
    if (this.btnOpenGuide) {
      this.btnOpenGuide.addEventListener("click", () => {
        if (this.callbacks.onOpenGuide) this.callbacks.onOpenGuide();
      });
    }
    if (this.btnBossRush) {
      this.btnBossRush.addEventListener("click", () => {
        if (this.callbacks.onStartBossRush) this.callbacks.onStartBossRush();
      });
    }
    if (this.btnPrevStage) {
      this.btnPrevStage.addEventListener("click", () => this.selectStage(this.selectedStageNum - 1));
    }
    if (this.btnNextStage) {
      this.btnNextStage.addEventListener("click", () => this.selectStage(this.selectedStageNum + 1));
    }
    if (this.btnStartCampaign) {
      this.btnStartCampaign.addEventListener("click", () => {
        if (this.callbacks.onStartStory) {
          this.callbacks.onStartStory(this.selectedStageNum);
          return;
        }
        if (this.campaignNoticeModal) {
          const st = getStageByNum(this.selectedStageNum);
          if (this.modalStageLabel) {
            this.modalStageLabel.textContent = `${st.title}`;
          }
          this.campaignNoticeModal.classList.remove("hidden");
        }
      });
    }
    if (this.btnCloseNotice && this.campaignNoticeModal) {
      this.btnCloseNotice.addEventListener("click", () => {
        this.campaignNoticeModal.classList.add("hidden");
      });
    }
    if (this.btnModalGoDojo && this.campaignNoticeModal) {
      this.btnModalGoDojo.addEventListener("click", () => {
        this.campaignNoticeModal.classList.add("hidden");
        if (this.callbacks.onEnterDojo) this.callbacks.onEnterDojo(this.selectedStageNum);
      });
    }
  }

  setEraFilter(eraId) {
    this.selectedEraFilter = eraId;
    this.eraFilterBar.querySelectorAll(".lobby-era-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.era === eraId);
    });
    let firstVisible = null;
    for (const card of this.stageCardElements) {
      const show = eraId === "all" || card.dataset.eraId === eraId;
      card.style.display = show ? "" : "none";
      if (show && firstVisible === null) firstVisible = Number(card.dataset.num);
    }
    const cur = getStageByNum(this.selectedStageNum);
    if (eraId !== "all" && cur.eraId !== eraId && firstVisible !== null) {
      this.selectStage(firstVisible);
    }
  }

  selectStage(num) {
    const safeNum = ((num - 1 + CAMPAIGN_STAGES.length) % CAMPAIGN_STAGES.length) + 1;
    const st = getStageByNum(safeNum);
    this.selectedStageNum = safeNum;
    this.vfx.clear();
    this.state.activeAuraId = null;
    this.state.activeAuraUntil = 0;

    for (const card of this.stageCardElements) {
      const isActive = Number(card.dataset.num) === safeNum;
      card.classList.toggle("active", isActive);
      if (isActive && typeof card.scrollIntoView === "function") {
        try { card.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); } catch (_) {}
      }
    }

    const era = ERAS.find((e) => e.id === st.eraId);
    this.briefEraBadge.textContent = era ? `Kỷ nguyên ${era.roman} · ${st.year}` : st.year;
    this.briefTitle.textContent = `Màn ${st.num} · ${st.shortName}`;
    this.briefLocation.textContent = st.location;
    this.briefLore.textContent = st.lore;
    this.briefHeroName.textContent = st.heroName.split("(")[0].trim();
    this.briefBossName.textContent = st.bossName.split("(")[0].trim();

    // 4 Sleek Interactive Skill Preview Chips (clicking previews live VFX on the giant stage!)
    this.briefSkillsEl.innerHTML = "";
    st.skills.forEach((sk, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `lobby-skill-chip ${sk.accent || "fx-gold"}`;
      const cleanName = String(sk.label || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
      btn.innerHTML = `
        <span class="chip-num">${idx + 1}</span>
        <span class="chip-label">${cleanName}</span>
      `;
      btn.title = `Bấm xem thử chiêu ${idx + 1}: ${cleanName}`;
      btn.addEventListener("click", () => this.previewSkill(idx));
      this.briefSkillsEl.appendChild(btn);
    });
  }

  previewSkill(idx) {
    const st = getStageByNum(this.selectedStageNum);
    const sk = st.skills[idx];
    if (!sk || !this.stageCanvas) return;
    const rect = { x: 0, y: 0, w: this.stageCanvas.width, h: this.stageCanvas.height };
    const gy = this.diorama.getGroundY(rect) + this.diorama.camY * 0.85;
    const wy = this.diorama.getWaterSurfaceY(rect, st.defaultWater, st.stageKind, st);
    const heroX = 290;
    const heroY = gy - 72;
    triggerStageSkillVfx(this.vfx, this.state, sk, {
      heroX,
      heroY,
      gy,
      wy,
      stageNum: st.num,
    });
  }

  setActive(active) {
    this.active = active;
    if (active && !this.rafId) {
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((t) => this._tick(t));
    } else if (!active && this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _tick(now) {
    if (!this.active) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame((t) => this._tick(t));
    if (!this.ctx || !this.stageCanvas) return;

    const dt = Math.min(0.05, (now - this.lastTs) / 1000);
    this.lastTs = now;

    const st = getStageByNum(this.selectedStageNum);
    const ctx = this.ctx;
    const rect = { x: 0, y: 0, w: this.stageCanvas.width, h: this.stageCanvas.height };

    this.state.scroll += 110 * dt;
    this.state.recoil = Math.max(0, this.state.recoil - dt * 5);
    this.state.swordSlash = Math.max(0, this.state.swordSlash - dt * 3.8);
    this.state.thrust = Math.max(0, this.state.thrust - dt * 4);

    const liveWaterY = this.diorama.getWaterSurfaceY(rect, st.defaultWater, st.stageKind, st);
    this.vfx.update(dt, rect.w, liveWaterY);

    const shake = this.vfx.getShakeOffset(now);
    ctx.save();
    ctx.translate(shake.x, shake.y);

    this.diorama.drawBehindActors(ctx, rect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: this.state.scroll,
      altitudeNorm: 0.16,
      waterLevel: st.defaultWater,
      now,
    });

    const gy = this.diorama.getGroundY(rect) + this.diorama.camY * 0.85;
    const heroX = 290;
    const heroY = gy - 72 + Math.sin(now * 0.004) * 5;
    const auraActive = this.state.activeAuraId && now < this.state.activeAuraUntil;

    this.diorama.drawGroundShadow(ctx, rect, heroX, gy - 10, 42);
    if (auraActive) {
      drawHeroSignatureAura(ctx, this.state.activeAuraId, heroX + 4, heroY - 22, 86, now, 0.94, "back", this.state.activeAuraSeal);
    }

    const anchors = drawHeroById(
      ctx,
      st.heroId,
      {
        x: heroX,
        y: heroY,
        scale: 1.04,
        tilt: Math.sin(now * 0.0025) * 0.04,
        runPhase: now * 0.0085,
        expression: "happy",
        recoil: this.state.recoil,
        swordSlash: this.state.swordSlash,
        staffPowered: auraActive,
      },
      now
    );

    if (st.bossId !== "b52_boss") {
      this.diorama.drawGroundShadow(ctx, rect, rect.w - 250, gy - 10, 52);
    }
    drawBossById(
      ctx,
      st.bossId,
      {
        x: rect.w - 250,
        y: gy - 76,
        scale: 1.06,
        thrust: this.state.thrust,
      },
      now
    );

    if (auraActive) {
      drawHeroSignatureAura(ctx, this.state.activeAuraId, heroX + 4, heroY - 22, 86, now, 0.94, "front", this.state.activeAuraSeal);
    }

    this.vfx.draw(ctx, rect);

    this.diorama.drawInFrontOfActors(ctx, rect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: this.state.scroll,
      waterLevel: st.defaultWater,
      now,
    });

    // Subtle golden marionette strings descending from top theater rail onto Hero!
    if (anchors) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 248, 224, 0.72)";
      ctx.lineWidth = 1.3;
      const pts = [
        { from: { x: heroX - 8, y: 12 }, to: anchors.headTop },
        { from: { x: heroX - 36, y: 12 }, to: anchors.torsoBack },
        { from: { x: heroX + 18, y: 12 }, to: anchors.rightKnee },
        { from: { x: heroX + 56, y: 12 }, to: anchors.weaponHand },
      ];
      for (const s of pts) {
        ctx.beginPath();
        ctx.moveTo(s.from.x, s.from.y);
        ctx.quadraticCurveTo((s.from.x + s.to.x) / 2, (s.from.y + s.to.y) / 2 + 10, s.to.x, s.to.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
