import { ERAS, CAMPAIGN_STAGES, getStageByNum } from "./data/campaign18.js";
import { drawHeroById, drawBossById, drawStageMinion } from "./art/bossesAndEnemies18.js";
import { CartoonDiorama25D } from "./art/diorama25D.js";
import { CleanCartoonVfx } from "./art/cartoonVfx.js";
import { drawHeroSignatureAura } from "./art/stageAuras18.js";
import { roundRectPath } from "./art/watercolorEngine.js";

const stageCanvas = document.getElementById("stagePreviewCanvas");
const ctx = stageCanvas.getContext("2d");

const eraTabsEl = document.getElementById("eraTabs");
const stageStripEl = document.getElementById("stageStrip");
const stageCounterEl = document.getElementById("stageCounter");
const btnPrevStage = document.getElementById("btnPrevStage");
const btnNextStage = document.getElementById("btnNextStage");

const sliderAltitude = document.getElementById("sliderAltitude");
const sliderWater = document.getElementById("sliderWater");
const chkStrings = document.getElementById("chkStrings");
const exprBtns = document.querySelectorAll(".expr-btn");

const skillBarTitle = document.getElementById("skillBarTitle");
const dynamicSkillButtons = document.getElementById("dynamicSkillButtons");

const stageSheetTitle = document.getElementById("stageSheetTitle");
const cardHeroCanvas = document.getElementById("cardHero");
const cardBossCanvas = document.getElementById("cardBoss");
const cardMinionsCanvas = document.getElementById("cardMinions");
const cardHeroCtx = cardHeroCanvas.getContext("2d");
const cardBossCtx = cardBossCanvas.getContext("2d");
const cardMinionsCtx = cardMinionsCanvas.getContext("2d");

const cardHeroName = document.getElementById("cardHeroName");
const cardHeroDesc = document.getElementById("cardHeroDesc");
const cardBossName = document.getElementById("cardBossName");
const cardBossDesc = document.getElementById("cardBossDesc");
const cardMinionsDesc = document.getElementById("cardMinionsDesc");
const loreBadge = document.getElementById("loreBadge");
const loreHeading = document.getElementById("loreHeading");
const loreText = document.getElementById("loreText");
const loreSkillsList = document.getElementById("loreSkillsList");

const allHeroesGrid = document.getElementById("allHeroesGrid");

const diorama = new CartoonDiorama25D();
const vfx = new CleanCartoonVfx();

const previewState = {
  stageNum: 1,
  stage: CAMPAIGN_STAGES[0],
  altitude: 0.16,
  waterLevel: 0.32,
  ebbDip: 0,
  showStrings: true,
  expression: "happy",
  scroll: 0,
  activeAuraId: null,
  activeAuraSeal: "",
  activeAuraUntil: 0,
  recoil: 0,
  swordSlash: 0,
  thrust: 0,
};

// Build 6 Historical Era Quick-Jump Pills
function buildEraAndStageSelectors() {
  eraTabsEl.innerHTML = "";
  for (const era of ERAS) {
    const btn = document.createElement("button");
    btn.className = "era-btn";
    btn.dataset.eraId = era.id;
    btn.textContent = `Kỷ nguyên ${era.roman} · ${era.name} (${era.range})`;
    btn.addEventListener("click", () => {
      const first = CAMPAIGN_STAGES.find((s) => s.eraId === era.id);
      if (first) selectStage(first.num);
    });
    eraTabsEl.appendChild(btn);
  }

  stageStripEl.innerHTML = "";
  for (const st of CAMPAIGN_STAGES) {
    const btn = document.createElement("button");
    btn.className = "stage-pill";
    btn.dataset.num = String(st.num);
    btn.textContent = `${st.num}. ${st.shortName}`;
    btn.title = st.title;
    btn.addEventListener("click", () => selectStage(st.num));
    stageStripEl.appendChild(btn);
  }
}

// Build 18-Hero Interactive Master Portrait Gallery
const galleryItems = [];
function build18HeroGallery() {
  allHeroesGrid.innerHTML = "";
  galleryItems.length = 0;

  for (const st of CAMPAIGN_STAGES) {
    const card = document.createElement("div");
    card.className = "mini-hero-card";
    card.dataset.num = String(st.num);
    card.title = `${st.title} — Bấm để xem màn chơi này`;

    const c = document.createElement("canvas");
    c.width = 180;
    c.height = 165;
    const numEl = document.createElement("span");
    numEl.className = "mini-hero-num";
    numEl.textContent = `MÀN ${st.num} · ${st.year}`;
    const nameEl = document.createElement("div");
    nameEl.className = "mini-hero-title";
    nameEl.textContent = st.shortName;

    card.appendChild(c);
    card.appendChild(numEl);
    card.appendChild(nameEl);
    card.addEventListener("click", () => {
      selectStage(st.num);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    allHeroesGrid.appendChild(card);
    galleryItems.push({ stage: st, card, ctx: c.getContext("2d") });
  }

  render18HeroGalleryStatic(performance.now());
}

function render18HeroGalleryStatic(now) {
  for (const item of galleryItems) {
    const g = item.ctx;
    g.clearRect(0, 0, 180, 165);
    const isMounted =
      item.stage.heroId === "thanhgiong" ||
      item.stage.heroId === "haibatrung" ||
      item.stage.heroId === "quangtrung" ||
      item.stage.heroId === "xetang390" ||
      item.stage.heroId === "haiquan";
    drawHeroById(
      g,
      item.stage.heroId,
      {
        x: isMounted ? 86 : 90,
        y: isMounted ? 114 : 118,
        scale: isMounted ? 0.72 : 0.84,
        runPhase: 0.4,
        expression: previewState.expression,
        aimAngle: -0.1,
      },
      now
    );
  }
}

function getHeroY() {
  const rect = { x: 0, y: 0, w: stageCanvas.width, h: stageCanvas.height };
  const gy = diorama.getGroundY(rect) + diorama.camY * 0.85;
  return gy - 42 - previewState.altitude * 210;
}

function getCurrentGroundY() {
  const rect = { x: 0, y: 0, w: stageCanvas.width, h: stageCanvas.height };
  return diorama.getGroundY(rect) + diorama.camY * 0.85;
}

function getCurrentWaterY() {
  const rect = { x: 0, y: 0, w: stageCanvas.width, h: stageCanvas.height };
  const effectiveWater = Math.max(0.05, previewState.waterLevel - previewState.ebbDip * 0.28);
  return diorama.getWaterSurfaceY(rect, effectiveWater, previewState.stage.stageKind, previewState.stage);
}

// Unified 72-Skill Character-Signature VFX Trigger Dispatcher!
function activateAura(auraId, seal, heroX, heroY) {
  previewState.activeAuraId = auraId;
  previewState.activeAuraSeal = seal || "";
  previewState.activeAuraUntil = performance.now() + 5200;
  if (auraId === "dongson_shield" || auraId === "aura_kimquy" || auraId === "cyber_dongson_firewall") {
    vfx.spawnShieldPulse(heroX, heroY - 26);
  } else {
    vfx.spawnBannerWindPulse(heroX, heroY - 26);
  }
}

function triggerSkillSpec(sk) {
  const heroX = 270;
  const heroY = getHeroY();
  const gy = getCurrentGroundY();
  const wy = getCurrentWaterY();

  switch (sk.fx) {
    // ---- ALL 19 HERO SIGNATURE AURAS ----
    case "dongson_shield":
    case "banner_aura":
    case "aura_giong":
    case "aura_kimquy":
    case "aura_phoenix":
    case "aura_hoalu":
    case "aura_ly_dragon":
    case "aura_donga":
    case "aura_hoguom":
    case "aura_tayson":
    case "aura_tet_blossom":
    case "aura_bamboo_fort":
    case "aura_star_sunrise":
    case "aura_dienbien":
    case "aura_thanglong_sky":
    case "aura_liberation":
    case "aura_lighthouse":
    case "cyber_dongson_firewall":
    case "aura_cyber_vault":
      previewState.swordSlash = 0.55;
      activateAura(sk.fx, sk.seal, heroX, heroY);
      break;

    // ---- MÀN 1: SƠN TINH – THỦY TINH ----
    case "jade_bolt":
      previewState.recoil = 1;
      vfx.spawnJadeBolt(heroX + 82, heroY - 24, 720, -24);
      break;
    case "doi_non":
      previewState.recoil = 0.75;
      vfx.spawnDoiNonPeaks(440, gy);
      break;
    case "tidal_wave":
      previewState.thrust = 1;
      vfx.spawnTidalWave(915, wy, -1, 195);
      break;

    // ---- MÀN 2: THÁNH GIÓNG ----
    case "iron_lightning_whip":
      previewState.swordSlash = 1;
      vfx.sigLayer.spawnIronLightningWhip(heroX + 86, heroY - 18);
      break;
    case "bamboo_whirlwind":
      previewState.recoil = 0.8;
      vfx.sigLayer.spawnBambooWhirlwind(heroX + 82, gy);
      break;
    case "horse_breath":
      previewState.recoil = 0.65;
      vfx.spawnHorseBreath(heroX + 86, heroY - 4);
      break;

    // ---- MÀN 3: AN DƯƠNG VƯƠNG ----
    case "crossbow_volley":
      previewState.recoil = 1;
      vfx.spawnCrossbowVolley(heroX + 78, heroY - 20);
      break;
    case "bronze_arrow_rain":
      previewState.recoil = 0.7;
      vfx.sigLayer.spawnBronzeArrowRain(895, gy);
      break;
    case "coloa_spiral":
      previewState.recoil = 0.75;
      vfx.sigLayer.spawnCoLoaSpiral(390, gy);
      break;

    // ---- MÀN 4: HAI BÀ TRƯNG ----
    case "twin_sword_x":
      previewState.swordSlash = 1;
      vfx.sigLayer.spawnTwinSwordX(heroX + 84, heroY - 20);
      break;
    case "elephant_phantom":
      previewState.swordSlash = 0.9;
      vfx.sigLayer.spawnElephantPhantom(heroX + 74, gy, false);
      break;
    case "drum_sonic_birds":
      previewState.recoil = 0.7;
      vfx.sigLayer.spawnDrumSonicBirds(heroX + 36, heroY - 26);
      break;

    // ---- MÀN 5: NGÔ QUYỀN ----
    case "sword_crescent":
      previewState.swordSlash = 1;
      vfx.spawnSwordCrescent(heroX + 86, heroY - 22, 700, -10);
      break;
    case "bachdang_stakes":
      previewState.swordSlash = 0.75;
      previewState.ebbDip = 1;
      vfx.spawnBachDangAmbush(495, gy + 2);
      break;
    case "fire_arrows":
      previewState.swordSlash = 0.65;
      vfx.spawnFireArrowVolley(heroX + 70, heroY - 76, 885, gy);
      break;

    // ---- MÀN 6: ĐINH BỘ LĨNH ----
    case "heavy_cleave":
      previewState.swordSlash = 1;
      vfx.sigLayer.spawnHeavyCleave(heroX + 84, heroY - 16, gy);
      break;
    case "reed_flurry":
      previewState.swordSlash = 0.75;
      vfx.sigLayer.spawnReedFlurry(heroX + 72, heroY - 22);
      break;
    case "karst_pillars":
      previewState.recoil = 0.8;
      vfx.sigLayer.spawnKarstPillars(455, gy);
      break;

    // ---- MÀN 7 & 8: LÝ THƯỜNG KIỆT & TRẦN HƯNG ĐẠO ----
    case "poem_scroll":
      previewState.swordSlash = 0.7;
      vfx.sigLayer.spawnPoemScroll(
        heroX + 38,
        heroY - 22,
        sk.text || "NAM QUỐC SƠN HÀ",
        previewState.stageNum === 8
      );
      break;
    case "river_cheval":
      previewState.swordSlash = 0.7;
      vfx.sigLayer.spawnRiverCheval(470, wy);
      break;
    case "moon_slashes":
      previewState.swordSlash = 1;
      vfx.sigLayer.spawnMoonSlashes(heroX + 80, heroY - 22);
      break;
    case "fire_boats":
      previewState.swordSlash = 0.75;
      vfx.sigLayer.spawnFireBoats(heroX + 95, wy);
      break;
    case "flaming_stakes":
      previewState.swordSlash = 0.75;
      previewState.ebbDip = 0.9;
      vfx.sigLayer.spawnFlamingStakes(495, wy);
      break;

    // ---- MÀN 9: LÊ LỢI – LAM SƠN ----
    case "thuanthien_beam":
      previewState.swordSlash = 1;
      vfx.sigLayer.spawnThuanThienBeam(heroX + 86, heroY - 20);
      break;
    case "rolling_boulders":
      previewState.recoil = 0.7;
      vfx.sigLayer.spawnRollingBoulders(360, gy);
      break;
    case "emerald_arrows":
      previewState.recoil = 0.85;
      vfx.sigLayer.spawnEmeraldArrows(heroX + 76, heroY - 22);
      break;

    // ---- MÀN 10: NGUYỄN HUỆ – RẠCH GẦM – XOÀI MÚT ----
    case "cannon_barrage":
      previewState.recoil = 1;
      vfx.spawnCannonBarrage(heroX + 76, heroY - 12, 885, gy);
      break;
    case "flame_crescents":
      previewState.swordSlash = 1;
      vfx.sigLayer.spawnFlameCrescents(heroX + 82, heroY - 20);
      break;
    case "fire_wave_river":
      previewState.swordSlash = 0.8;
      vfx.sigLayer.spawnFireWaveRiver(heroX + 120, wy);
      break;

    // ---- MÀN 11: QUANG TRUNG – NGỌC HỒI – ĐỐNG ĐA ----
    case "fire_tiger_elephant":
      previewState.swordSlash = 0.95;
      vfx.sigLayer.spawnElephantPhantom(heroX + 74, gy, true);
      break;
    case "straw_shield_wall":
      previewState.recoil = 0.65;
      vfx.sigLayer.spawnStrawShieldWall(heroX + 95, gy);
      break;
    case "fire_rockets":
      previewState.recoil = 0.95;
      vfx.sigLayer.spawnFireRockets(heroX + 74, heroY - 24);
      break;

    // ---- MÀN 12: HOÀNG HOA THÁM – YÊN THẾ ----
    case "tiger_sniper":
      previewState.recoil = 1;
      vfx.sigLayer.spawnTigerSniper(heroX + 86, heroY - 20, 910);
      break;
    case "jungle_trap":
      previewState.recoil = 0.7;
      vfx.sigLayer.spawnJungleTrap(465, gy);
      break;
    case "machete_flurry":
      previewState.swordSlash = 1;
      vfx.sigLayer.spawnMacheteFlurry(heroX + 82, heroY - 18);
      break;

    // ---- MÀN 13: CÁCH MẠNG THÁNG TÁM 1945 ----
    case "star_rifle":
      previewState.recoil = 1;
      vfx.sigLayer.spawnStarRifle(heroX + 84, heroY - 20);
      break;
    case "break_chains_rice":
      previewState.recoil = 0.8;
      vfx.sigLayer.spawnBreakChainsRice(heroX + 70, heroY - 24);
      break;
    case "bugle_star_wave":
      previewState.recoil = 0.7;
      vfx.sigLayer.spawnBugleStarWave(heroX + 46, heroY - 24);
      break;

    // ---- MÀN 14: ĐIỆN BIÊN PHỦ 1954 ----
    case "howitzer_rain":
      previewState.recoil = 0.85;
      vfx.sigLayer.spawnHowitzerRain(905, gy);
      break;
    case "satchel_blast":
      previewState.recoil = 0.85;
      vfx.spawnSatchelBlast(890, gy);
      break;
    case "trench_dash":
      previewState.swordSlash = 0.9;
      vfx.sigLayer.spawnTrenchDash(heroX + 82, gy);
      break;

    // ---- MÀN 15: HÀ NỘI 1972 ----
    case "sam_missile":
      previewState.recoil = 0.9;
      vfx.spawnSamMissile(heroX + 64, heroY - 18, 955, gy - 118);
      break;
    case "radar_lock":
      previewState.recoil = 0.5;
      vfx.sigLayer.spawnRadarLock(955, gy - 118);
      break;
    case "flak_sky_web":
      previewState.recoil = 0.8;
      vfx.sigLayer.spawnFlakSkyWeb(gy);
      break;

    // ---- MÀN 16: ĐẠI THẮNG 30/4/1975 ----
    case "tank_gate_ram":
      previewState.recoil = 1;
      vfx.sigLayer.spawnTankGateRam(heroX + 88, gy);
      break;
    case "tank_ap_shell":
      previewState.recoil = 1;
      vfx.sigLayer.spawnTankApShell(heroX + 94, heroY - 20);
      break;
    case "five_wing_arrows":
      previewState.recoil = 0.75;
      vfx.sigLayer.spawnFiveWingArrows(930, gy - 68);
      break;

    // ---- MÀN 17: CHỦ QUYỀN BIỂN ĐẢO TRƯỜNG SA ----
    case "water_cannon":
      previewState.recoil = 0.6;
      vfx.spawnWaterCannon(heroX + 76, heroY + 4);
      break;
    case "sonar_pulse":
      previewState.recoil = 0.55;
      vfx.sigLayer.spawnSonarPulse(heroX + 52, heroY - 18);
      break;
    case "friendly_surf":
      previewState.recoil = 0.7;
      vfx.sigLayer.spawnFriendlySurf(heroX + 125, wy);
      break;

    // ---- MÀN 18: MẶT TRẬN KHÔNG GIAN SỐ ----
    case "cyber_scan":
      previewState.recoil = 0.7;
      vfx.spawnCyberScan(heroX + 60, heroY - 20);
      break;
    case "data_purge":
      previewState.recoil = 0.9;
      vfx.spawnDataPurge(heroX + 82, heroY - 22);
      break;

    default:
      vfx.spawnJadeBolt(heroX + 82, heroY - 24, 700, -20);
  }
}

function selectStage(num) {
  const safeNum = ((num - 1 + CAMPAIGN_STAGES.length) % CAMPAIGN_STAGES.length) + 1;
  const st = getStageByNum(safeNum);
  previewState.stageNum = safeNum;
  previewState.stage = st;
  previewState.waterLevel = st.defaultWater;
  sliderWater.value = String(st.defaultWater);
  previewState.activeAuraId = null;
  previewState.activeAuraSeal = "";
  previewState.activeAuraUntil = 0;
  previewState.ebbDip = 0;
  vfx.clear();

  stageCounterEl.textContent = `Màn ${st.num} / ${CAMPAIGN_STAGES.length}`;

  // Update active Era, Stage Pill & Gallery highlight
  eraTabsEl.querySelectorAll(".era-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.eraId === st.eraId);
  });
  stageStripEl.querySelectorAll(".stage-pill").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.num) === st.num);
  });
  for (const item of galleryItems) {
    item.card.classList.toggle("active", item.stage.num === st.num);
  }

  // Rebuild dynamic 4-skill bar for this specific stage!
  skillBarTitle.textContent = `Chiêu thức Màn ${st.num} (${st.shortName}):`;
  dynamicSkillButtons.innerHTML = "";
  for (const sk of st.skills) {
    const b = document.createElement("button");
    b.className = `fx-btn ${sk.accent || "fx-gold"}`;
    b.textContent = sk.label;
    b.addEventListener("click", () => triggerSkillSpec(sk));
    dynamicSkillButtons.appendChild(b);
  }

  // Update Stage Detail Sheet Labels & Lore
  stageSheetTitle.textContent = `Hồ Sơ Art Màn ${st.num}: ${st.shortName} (${st.year})`;
  cardHeroName.textContent = st.heroName;
  cardHeroDesc.textContent = st.heroDesc;
  cardBossName.textContent = st.bossName;
  cardBossDesc.textContent = st.bossDesc;
  cardMinionsDesc.textContent = st.minionDesc;
  loreBadge.textContent = `${st.year} · ${st.location}`;
  loreHeading.textContent = st.shortName;
  loreText.textContent = st.lore;

  loreSkillsList.innerHTML = "";
  for (const sk of st.skills) {
    const div = document.createElement("div");
    div.className = "lore-skill-chip";
    div.textContent = sk.label;
    loreSkillsList.appendChild(div);
  }
}

btnPrevStage.addEventListener("click", () => selectStage(previewState.stageNum - 1));
btnNextStage.addEventListener("click", () => selectStage(previewState.stageNum + 1));

sliderAltitude.addEventListener("input", () => (previewState.altitude = Number(sliderAltitude.value)));
sliderWater.addEventListener("input", () => (previewState.waterLevel = Number(sliderWater.value)));
chkStrings.addEventListener("change", () => (previewState.showStrings = chkStrings.checked));

exprBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    previewState.expression = btn.dataset.expr;
    exprBtns.forEach((b) => b.classList.toggle("active", b === btn));
    render18HeroGalleryStatic(performance.now());
  });
});

function renderSelectedStageCards(now) {
  const st = previewState.stage;
  const t = now * 0.005;

  // Card 1: Selected Stage Hero
  cardHeroCtx.clearRect(0, 0, 280, 240);
  const isMounted =
    st.heroId === "thanhgiong" ||
    st.heroId === "haibatrung" ||
    st.heroId === "quangtrung" ||
    st.heroId === "xetang390" ||
    st.heroId === "haiquan";
  drawHeroById(
    cardHeroCtx,
    st.heroId,
    {
      x: isMounted ? 132 : 138,
      y: isMounted ? 164 : 168,
      scale: isMounted ? 1.0 : 1.18,
      runPhase: t,
      expression: previewState.expression,
      aimAngle: -0.12,
      swordSlash: previewState.swordSlash * 0.45,
      staffPowered: true,
    },
    now
  );

  // Card 2: Selected Stage Boss (framed cleanly so tall towers, sails & canopies never clip!)
  cardBossCtx.clearRect(0, 0, 280, 240);
  const isTallTower =
    st.bossId === "trieuda" ||
    st.bossId === "don_thucdan" ||
    st.bossId === "don_phatxit" ||
    st.bossId === "todinh" ||
    st.bossId === "tonsigh";
  const isShipOrBunker =
    st.bossId === "soai_thuyen_nam_han" ||
    st.bossId === "omanhi" ||
    st.bossId === "thuyen_xiem" ||
    st.bossId === "ham_docat" ||
    st.bossId === "phongtuyen1975" ||
    st.bossId === "tau_xampham";
  drawBossById(
    cardBossCtx,
    st.bossId,
    {
      x: 146,
      y:
        st.bossId === "b52_boss"
          ? 162
          : isTallTower
          ? 146
          : isShipOrBunker
          ? 126
          : 152,
      scale: isTallTower ? 0.82 : isShipOrBunker ? 0.86 : 0.94,
      thrust: previewState.thrust * 0.35,
    },
    now
  );

  // Card 3: Stage Minions
  cardMinionsCtx.clearRect(0, 0, 280, 240);
  const mins = st.minions || ["ca_chep"];
  if (mins.length === 1) {
    drawStageMinion(cardMinionsCtx, mins[0], 140, 146, now, mins[0] === "thuyen_nam_han" ? 1.18 : 1.35);
  } else {
    drawStageMinion(cardMinionsCtx, mins[0], 92, 128 + Math.sin(t) * 5, now, 1.05);
    drawStageMinion(cardMinionsCtx, mins[1], 196, 150, now, 1.02);
  }
}

// ---------- Main Showcase Animation Loop ----------
let lastTs = performance.now();
let showcaseActive = !document.getElementById("mainNavBar");
let showcaseRafId = null;

function tick(now) {
  if (!showcaseActive) {
    showcaseRafId = null;
    return;
  }
  showcaseRafId = requestAnimationFrame(tick);
  try {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    const st = previewState.stage;
    previewState.scroll += 158 * dt;
    previewState.recoil = Math.max(0, previewState.recoil - dt * 5.2);
    previewState.swordSlash = Math.max(0, previewState.swordSlash - dt * 3.8);
    previewState.thrust = Math.max(0, previewState.thrust - dt * 4);
    previewState.ebbDip = Math.max(0, previewState.ebbDip - dt * 0.65);

    const effectiveWater = Math.max(0, previewState.waterLevel - previewState.ebbDip * 0.28);
    const rect = { x: 0, y: 0, w: stageCanvas.width, h: stageCanvas.height };
    const liveWaterY = diorama.getWaterSurfaceY(rect, effectiveWater, st.stageKind, st);
    vfx.update(dt, stageCanvas.width, liveWaterY);

    const shake = vfx.getShakeOffset(now);
    ctx.save();
    ctx.translate(shake.x, shake.y);

    // PASS 1: 2.5D Background, Landmarks & Back Water (BEHIND actors!)
    diorama.drawBehindActors(ctx, rect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: previewState.scroll,
      altitudeNorm: previewState.altitude,
      waterLevel: effectiveWater,
      now,
    });

    const heroX = 270;
    const heroY = getHeroY();
    const gy = diorama.getGroundY(rect) + diorama.camY * 0.85;

    diorama.drawGroundShadow(ctx, rect, heroX, heroY + 42, 42);

    // Active Hero Signature Aura — BACK LAYER (keeps hero face 100% unobstructed!)
    const auraActive = previewState.activeAuraId && now < previewState.activeAuraUntil;
    if (auraActive) {
      drawHeroSignatureAura(
        ctx,
        previewState.activeAuraId,
        heroX + 4,
        heroY - 26,
        94,
        now,
        0.95,
        "back",
        previewState.activeAuraSeal
      );
    }

    // Selected Stage HERO PUPPET
    const anchors = drawHeroById(
      ctx,
      st.heroId,
      {
        x: heroX,
        y: heroY,
        scale: 1.12,
        tilt: (previewState.altitude - 0.16) * 0.14,
        aimAngle: -0.1,
        runPhase: now * 0.0095,
        expression: previewState.expression,
        recoil: previewState.recoil,
        swordSlash: previewState.swordSlash,
        staffPowered: auraActive,
      },
      now
    );

    // Selected Stage MINIONS
    const mins = st.minions || [];
    if (mins[0]) {
      const my =
        mins[0] === "ca_chep" || mins[0] === "phishing_bot" || mins[0] === "tiem_kich_dich" || mins[0] === "du_tiepte"
          ? gy - 98 - Math.abs(Math.sin(now * 0.004)) * 55
          : gy - 14;
      drawStageMinion(ctx, mins[0], 650, my, now, 1.06);
    }
    if (mins[1]) {
      drawStageMinion(ctx, mins[1], 770, gy - 16, now, 1.0);
    }

    // Selected Stage BOSS
    if (st.bossId !== "b52_boss") {
      diorama.drawGroundShadow(ctx, rect, 965, gy - 10, 56);
    }
    drawBossById(
      ctx,
      st.bossId,
      {
        x: 965,
        y: gy - 82,
        scale: 1.16,
        thrust: previewState.thrust,
      },
      now
    );

    // Active Hero Signature Aura — FRONT TRANSLUCENT SHIELD RIM
    if (auraActive) {
      drawHeroSignatureAura(
        ctx,
        previewState.activeAuraId,
        heroX + 4,
        heroY - 26,
        94,
        now,
        0.95,
        "front",
        previewState.activeAuraSeal
      );
    }

    // World VFX cleanly layered over actors & below foreground wave/proscenium!
    vfx.draw(ctx, rect);

    // PASS 2: Foreground Water, Era-Specific Foreground Frame, Curtains & Silk Lanterns!
    diorama.drawInFrontOfActors(ctx, rect, {
      themeId: st.stageKind,
      stageSpec: st,
      scroll: previewState.scroll,
      waterLevel: effectiveWater,
      now,
    });

    // Authentic Marionette Puppet Strings fanning from top theater beam (`y: 14`)
    if (previewState.showStrings && anchors) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 248, 224, 0.78)";
      ctx.lineWidth = 1.5;
      const pts = [
        { from: { x: heroX - 10, y: 14 }, to: anchors.headTop },
        { from: { x: heroX - 42, y: 14 }, to: anchors.torsoBack },
        { from: { x: heroX + 24, y: 14 }, to: anchors.rightKnee },
        { from: { x: heroX + 74, y: 14 }, to: anchors.weaponHand },
      ];
      for (const s of pts) {
        ctx.beginPath();
        ctx.moveTo(s.from.x, s.from.y);
        ctx.quadraticCurveTo(
          (s.from.x + s.to.x) / 2,
          (s.from.y + s.to.y) / 2 + 12,
          s.to.x,
          s.to.y
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore(); // end shake transform

    // Clean Dynamic-Width Top-Left Stage Theme Plaque (NEVER clips long Vietnamese titles!)
    ctx.save();
    ctx.font = '700 13.5px "Be Vietnam Pro", "Segoe UI", sans-serif';
    const titleMetrics = ctx.measureText(st.title);
    const maxPlaqueW = stageCanvas.width - 134;
    const plaqueW = Math.min(maxPlaqueW, Math.max(360, Math.ceil(titleMetrics.width) + 34));
    ctx.fillStyle = "rgba(28, 12, 14, 0.86)";
    ctx.strokeStyle = "rgba(234, 179, 8, 0.68)";
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, 64, 24, plaqueW, 36, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.textBaseline = "middle";
    ctx.fillText(st.title, 80, 42.5, plaqueW - 28);
    ctx.restore();

    renderSelectedStageCards(now);
  } catch (err) {
    console.error("Art showcase tick error:", err);
  }
}

buildEraAndStageSelectors();
build18HeroGallery();
selectStage(1);

// Optional URL query/hash boot selection (`?stage=14` or `#stage=18`)
const rawParams = window.location.search.slice(1) || window.location.hash.slice(1);
const params = new URLSearchParams(rawParams);
if (params.get("stage")) {
  const n = Number(params.get("stage"));
  if (!Number.isNaN(n) && n >= 1 && n <= 18) selectStage(n);
}

// Expose clean hook for inspection & automated QA screenshots
window.__artShowcase = {
  selectStage,
  triggerSkillIndex(idx) {
    const sk = previewState.stage && previewState.stage.skills[idx];
    if (sk) triggerSkillSpec(sk);
  },
};

export function setArtShowcaseActive(active) {
  showcaseActive = Boolean(active);
  if (showcaseActive && !showcaseRafId) {
    lastTs = performance.now();
    showcaseRafId = requestAnimationFrame(tick);
  } else if (!showcaseActive && showcaseRafId) {
    cancelAnimationFrame(showcaseRafId);
    showcaseRafId = null;
  }
}

export function selectArtShowcaseStage(num) {
  selectStage(num);
}

const fontWait = document.fonts ? document.fonts.ready : Promise.resolve();
Promise.race([fontWait, new Promise((resolve) => setTimeout(resolve, 300))]).then(() => {
  if (showcaseActive) {
    showcaseRafId = requestAnimationFrame(tick);
  }
});
