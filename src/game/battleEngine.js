import { getStageByNum } from "../data/campaign18.js";
import { triggerStageSkillVfx } from "../ui/lobbyView.js";

/**
 * PHASE 4 (v2 — BESPOKE 18-BOSS ARSENAL, SMART GROUND AUTO-AIM & SKILL CUT-INS)
 * 18-STAGE TACTICAL PUPPET-THEATER COMBAT SIMULATION ENGINE
 *
 * Upgraded highlights:
 *  - Spacious Widescreen 1320x600 playfield (`stageRect: 0, 202, 1320, 398`)
 *  - Smart Auto-Aim + Gentle Homing on Chiêu 1 (`Chụm Trỏ · Phím 1`) so aerial OR grounded Hero NEVER misses ground enemies!
 *  - 18 Distinct Bespoke Boss Attack Profiles (Tridents, Iron Maces, Catapult Rocks, Han Chariots, Warship Cannonballs,
 *    12-Warlord Blade Fans, B-52 Carpet Bombs, Tank AP Shells, Dark Water Cannons, Deepfake Cyber Lasers & Ransomware Locks!)
 *  - Dynamic 0.85s Hero Skill Cut-In Animation trigger on Signature Skills (Chiêu 2, 3, 4 & Perfect Parry!)
 */

const STORAGE_KEY = "suVietRoiDay_progress_v1";

export const SKILL_COOLDOWNS = [0.58, 2.3, 4.0, 5.6];

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function stripLeadingSymbols(text) {
  return String(text || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

/**
 * Bespoke Boss Attack Visuals & Tactical Warning Callouts for ALL 18 Historical Stages!
 */
export const BOSS_ATTACK_PROFILES = {
  1: {
    surge: { visual: "tidal_wave", color: "#38bdf8", label: "SÓNG THẦN BIỂN ĐÔNG — BAY LÊN NÉ!" },
    aimed: { visual: "trident", color: "#0ea5e9", label: "ĐINH BA BÃO TỐ — NÉ LÊN HOẶC XUỐNG!" },
    sky:   { visual: "sea_lightning", color: "#38bdf8", label: "SÉT BIỂN THỦY TINH — LÁCH VÀO KHE!" },
    minionProj: { visual: "water_orb", color: "#38bdf8" },
  },
  2: {
    surge: { visual: "shock_boulder", color: "#f97316", label: "CHÙY SẮT RUNG ĐẤT — BAY LÊN NÉ!" },
    aimed: { visual: "iron_mace", color: "#94a3b8", label: "CHÙY TẠ GIẶC ÂN — NÉ TRỤC NGANG!" },
    sky:   { visual: "fire_ember", color: "#ef4444", label: "MƯA LỬA ĐỐT LÀNG — LÁCH KHE AN TOÀN!" },
    minionProj: { visual: "bronze_arrow", color: "#f97316" },
  },
  3: {
    surge: { visual: "chariot_rush", color: "#b45309", label: "THÁP CÔNG THÀNH HÚC — BAY CAO NÉ!" },
    aimed: { visual: "bronze_arrow", color: "#f59e0b", label: "LOẠT NỎ QUÂN TRIỆU — NÉ LÊN XUỐNG!" },
    sky:   { visual: "catapult_rock", color: "#a8a29e", label: "ĐÁ MÁY BẮN THÀNH — LÁCH KHE AN TOÀN!" },
    minionProj: { visual: "bronze_arrow", color: "#f59e0b" },
  },
  4: {
    surge: { visual: "chariot_rush", color: "#dc2626", label: "CHIẾN XA TÔ ĐỊNH CÀN QUÉT — BAY LÊN!" },
    aimed: { visual: "han_spear", color: "#ef4444", label: "KÍCH SẮT NHÀ HÁN — NÉ TRỤC NGANG!" },
    sky:   { visual: "iron_chain", color: "#94a3b8", label: "XIỀNG XÍCH ĐÔ HỘ RƠI — LÁCH KHE!" },
    minionProj: { visual: "han_spear", color: "#ef4444" },
  },
  5: {
    surge: { visual: "warship_wave", color: "#0284c7", label: "SÓNG SOÁI THUYỀN NAM HÁN — BAY CAO!" },
    aimed: { visual: "fire_arrow", color: "#f97316", label: "HỎA TIỄN CHIẾN THUYỀN — NÉ LÊN XUỐNG!" },
    sky:   { visual: "catapult_rock", color: "#78716c", label: "ĐÁ PHÁO THUYỀN ĐỊCH — LÁCH KHE!" },
    minionProj: { visual: "fire_arrow", color: "#f97316" },
  },
  6: {
    surge: { visual: "shield_wall_12", color: "#ea580c", label: "12 SỨ QUÂN XUNG PHONG — BAY CAO NÉ!" },
    aimed: { visual: "blade_fan", color: "#fb7185", label: "PHI ĐAO 12 PHƯƠNG — NÉ LÊN XUỐNG!" },
    sky:   { visual: "han_spear", color: "#f59e0b", label: "MƯA GIÁO CÁT CỨ — LÁCH KHE AN TOÀN!" },
    minionProj: { visual: "blade_fan", color: "#fb7185" },
  },
  7: {
    surge: { visual: "warship_wave", color: "#2563eb", label: "BÈ CHIẾN SÔNG CẦU LAO TỚI — BAY CAO!" },
    aimed: { visual: "fire_arrow", color: "#f97316", label: "NỎ CỨNG QUÂN TỐNG — NÉ TRỤC NGANG!" },
    sky:   { visual: "catapult_rock", color: "#94a3b8", label: "MÁY BẮN ĐÁ QUÁCH QUỲ — LÁCH KHE!" },
    minionProj: { visual: "bronze_arrow", color: "#f59e0b" },
  },
  8: {
    surge: { visual: "warship_wave", color: "#1d4ed8", label: "HẠM ĐỘI Ô MÃ NHI CÀN SÔNG — BAY CAO!" },
    aimed: { visual: "cannonball", color: "#475569", label: "HỒI HỒI PHÁO NGUYÊN MÔNG — NÉ NGAY!" },
    sky:   { visual: "fire_arrow", color: "#ef4444", label: "MƯA TÊN LỬA HẠM ĐỘI — LÁCH KHE!" },
    minionProj: { visual: "fire_arrow", color: "#ef4444" },
  },
  9: {
    surge: { visual: "chariot_rush", color: "#991b1b", label: "THIẾT KỴ LIỄU THĂNG XUNG PHONG!" },
    aimed: { visual: "han_spear", color: "#dc2626", label: "TRƯỜNG THƯƠNG MINH QUÂN — NÉ NGAY!" },
    sky:   { visual: "bronze_arrow", color: "#f59e0b", label: "MƯA TÊN ẢI CHI LĂNG — LÁCH KHE!" },
    minionProj: { visual: "bronze_arrow", color: "#f59e0b" },
  },
  10: {
    surge: { visual: "warship_wave", color: "#0f766e", label: "THUYỀN CHIẾN XIÊM XÔNG SÔNG TIỀN!" },
    aimed: { visual: "cannonball", color: "#f97316", label: "ĐẠI BÁC MŨI THUYỀN — NÉ LÊN XUỐNG!" },
    sky:   { visual: "fire_ember", color: "#ef4444", label: "ĐẠN LỬA SÔNG TIỀN — LÁCH KHE!" },
    minionProj: { visual: "cannonball", color: "#f97316" },
  },
  11: {
    surge: { visual: "shield_wall_12", color: "#b91c1c", label: "KỴ BINH BÁT KỲ CÀN QUÉT — BAY CAO!" },
    aimed: { visual: "cannonball", color: "#fb923c", label: "HỎA PHÁO ĐỒN NGỌC HỒI — NÉ NGAY!" },
    sky:   { visual: "fire_arrow", color: "#ef4444", label: "MƯA ĐẠN TÔN SĨ NGHỊ — LÁCH KHE!" },
    minionProj: { visual: "cannonball", color: "#fb923c" },
  },
  12: {
    surge: { visual: "chariot_rush", color: "#64748b", label: "PHÁO ĐỒN THỰC DÂN CÀN QUÉT!" },
    aimed: { visual: "tank_shell", color: "#f59e0b", label: "LOẠT ĐẠN PHÁO BINH — NÉ LÊN XUỐNG!" },
    sky:   { visual: "catapult_rock", color: "#ea580c", label: "ĐẠN CỐI PHÁO ĐÀI — LÁCH KHE!" },
    minionProj: { visual: "tank_shell", color: "#f59e0b" },
  },
  13: {
    surge: { visual: "chariot_rush", color: "#7f1d1d", label: "XE BỌC THÉP PHÁT XÍT LAO TỚI!" },
    aimed: { visual: "tank_shell", color: "#ef4444", label: "LOẠT SÚNG MÁY ĐỒN KHO THÓC — NÉ!" },
    sky:   { visual: "fire_ember", color: "#f97316", label: "LỰU ĐẠN CẢN PHÁ — LÁCH KHE AN TOÀN!" },
    minionProj: { visual: "tank_shell", color: "#ef4444" },
  },
  14: {
    surge: { visual: "shock_boulder", color: "#9a3412", label: "PHÁO 105MM HẦM ĐỜ CÁT CÀN QUÉT!" },
    aimed: { visual: "tank_shell", color: "#f97316", label: "HỎA LỰC ĐỒI A1 — NÉ LÊN XUỐNG!" },
    sky:   { visual: "b52_bomb", color: "#ef4444", label: "BOM DÙ TIẾP VIỆN RƠI — LÁCH KHE!" },
    minionProj: { visual: "tank_shell", color: "#f97316" },
  },
  15: {
    surge: { visual: "cyber_beam", color: "#ef4444", label: "LUỒNG NHIỄU RADAR B-52 — BAY NÉ!" },
    aimed: { visual: "tank_shell", color: "#fb7185", label: "TÊN LỬA KHỐNG CHẾ — NÉ LÊN XUỐNG!" },
    sky:   { visual: "b52_bomb", color: "#f59e0b", label: "BOM RẢI THẢM B-52 — LÁCH VÀO KHE!" },
    minionProj: { visual: "b52_bomb", color: "#f59e0b" },
  },
  16: {
    surge: { visual: "chariot_rush", color: "#475569", label: "PHÒNG TUYẾN THIẾT GIÁP CÀN QUÉT!" },
    aimed: { visual: "tank_shell", color: "#f97316", label: "ĐẠN XUYÊN GIÁP LÔ CỐT — NÉ NGAY!" },
    sky:   { visual: "b52_bomb", color: "#ef4444", label: "PHÁO KÍCH CỬA NGÕ — LÁCH KHE!" },
    minionProj: { visual: "tank_shell", color: "#f97316" },
  },
  17: {
    surge: { visual: "tidal_wave", color: "#0369a1", label: "SÓNG TÀU VỎ THÉP XÂM PHẠM — BAY CAO!" },
    aimed: { visual: "water_jet_dark", color: "#38bdf8", label: "VÒI RỒNG ÁP LỰC ĐEN — NÉ LÊN XUỐNG!" },
    sky:   { visual: "sea_lightning", color: "#f59e0b", label: "PHÁO SÁNG & BÃO BIỂN — LÁCH KHE!" },
    minionProj: { visual: "water_orb", color: "#0284c7" },
  },
  18: {
    surge: { visual: "cyber_beam", color: "#e11d48", label: "LUỒNG QUÉT MÃ ĐỘC RANSOMWARE!" },
    aimed: { visual: "cyber_laser", color: "#c026d3", label: "TIA LASER DEEPFAKE — NÉ LÊN XUỐNG!" },
    sky:   { visual: "ransom_lock", color: "#f43f5e", label: "KHỐI KHÓA DỮ LIỆU RƠI — LÁCH KHE!" },
    minionProj: { visual: "cyber_laser", color: "#c026d3" },
  },
};

export function getBossAttackProfile(stageNum) {
  return BOSS_ATTACK_PROFILES[stageNum] || BOSS_ATTACK_PROFILES[1];
}

export function loadCampaignProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { cleared: {} };
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && parsed.cleared ? parsed : { cleared: {} };
  } catch (_) {
    return { cleared: {} };
  }
}

export function saveStageVictory(stageNum, { score, rank, maxCombo, difficulty }) {
  try {
    const data = loadCampaignProgress();
    const prev = data.cleared[stageNum];
    const rankWeight = { S: 3, A: 2, B: 1 };
    const bestRank =
      prev && (rankWeight[prev.bestRank] || 0) > (rankWeight[rank] || 0) ? prev.bestRank : rank;
    data.cleared[stageNum] = {
      bestScore: Math.max(prev?.bestScore || 0, score),
      bestRank,
      bestCombo: Math.max(prev?.bestCombo || 0, maxCombo),
      difficulty: prev?.difficulty === "hard" ? "hard" : difficulty,
      clearedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return data;
  } catch (_) {
    return { cleared: {} };
  }
}

const STORAGE_BOSS_RUSH_KEY = "suVietRoiDayBossRush_v1";

export function loadBossRushRecord() {
  try {
    const raw = localStorage.getItem(STORAGE_BOSS_RUSH_KEY);
    if (!raw) return { bestBosses: 0, bestScore: 0, bestTimeSec: 0, fullClears: 0 };
    const p = JSON.parse(raw);
    return {
      bestBosses: Number(p.bestBosses) || 0,
      bestScore: Number(p.bestScore) || 0,
      bestTimeSec: Number(p.bestTimeSec) || 0,
      fullClears: Number(p.fullClears) || 0,
    };
  } catch (_) {
    return { bestBosses: 0, bestScore: 0, bestTimeSec: 0, fullClears: 0 };
  }
}

export function saveBossRushRecord({ bossesCleared, score, elapsedSec }) {
  try {
    const prev = loadBossRushRecord();
    const fullClears = prev.fullClears + (bossesCleared >= 18 ? 1 : 0);
    const bestTimeSec =
      bossesCleared >= 18 && elapsedSec > 0
        ? prev.bestTimeSec > 0
          ? Math.min(prev.bestTimeSec, elapsedSec)
          : elapsedSec
        : prev.bestTimeSec;
    const next = {
      bestBosses: Math.max(prev.bestBosses, bossesCleared),
      bestScore: Math.max(prev.bestScore, score),
      bestTimeSec,
      fullClears,
    };
    localStorage.setItem(STORAGE_BOSS_RUSH_KEY, JSON.stringify(next));
    return next;
  } catch (_) {
    return { bestBosses: bossesCleared, bestScore: score, bestTimeSec: 0, fullClears: 0 };
  }
}

export class BattleEngine {
  constructor(vfx, audio) {
    this.vfx = vfx;
    this.audio = audio;

    this.stageNum = 1;
    this.stageSpec = getStageByNum(1);
    this.difficulty = "normal";

    // Expansive near-fullscreen 1320x600 widescreen canvas (Top Cam 192 + Beam 10 + 2.5D Arena 398)
    this.stageRect = { x: 0, y: 202, w: 1320, h: 398 };
    this.floorY = this.stageRect.y + this.stageRect.h - 98; // 502
    this.waterY = this.floorY;

    this.reset(1, "normal");
  }

  reset(stageNum = this.stageNum, difficulty = this.difficulty, opts = {}) {
    this.stageNum = stageNum;
    this.stageSpec = getStageByNum(stageNum);
    this.difficulty = difficulty === "hard" ? "hard" : "normal";
    this.bossRush = Boolean(opts && opts.bossRush);
    this.bossRushCleared = 0;
    this.bossRushStageChanged = false;

    const isHard = this.difficulty === "hard";
    this.phase = "wave1"; // "wave1" | "wave2" | "boss_warning" | "boss_fight" | "victory" | "defeat"
    this.phaseTimer = 0;
    this.battleTime = 0;
    this.hitStopTimer = 0;
    this.scroll = 0;
    this.waterLevel = this.stageSpec.defaultWater;

    this.hero = {
      x: 220,
      y: this.floorY - 46,
      vx: 0,
      vy: 0,
      hp: isHard ? 5 : 6,
      maxHp: isHard ? 5 : 6,
      invulnUntil: 0,
      hurtFlash: 0,
      recoil: 0,
      swordSlash: 0,
      expression: "battle",
      activeAuraId: null,
      activeAuraSeal: "",
      activeAuraUntil: 0,
      auraHealedThisCast: false,
      parryCount: 0,
    };

    this.skillCooldowns = [0, 0, 0, 0];
    this.lastCastSlot = -1;
    this.lastCastName = "";

    // Dynamic Hero Skill Cut-In Animation (`hoạt ảnh hiện lên khi dùng chiêu!`)
    this.skillCutIn = null;

    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboDecayTimer = 0;
    this.scrollsCollected = 0;
    this.damageTakenCount = 0;
    this.enemiesDefeated = 0;

    this.wave1Total = 5 + Math.floor(stageNum * 0.32) + (isHard ? 2 : 0);
    this.wave2Total = 7 + Math.floor(stageNum * 0.42) + (isHard ? 2 : 0);
    this.waveSpawned = 0;
    this.waveCleared = 0;
    this.spawnCooldown = 0.7;
    this.scrollSpawnTimer = 5.2;

    this.enemies = [];
    this.heroBolts = [];
    this.enemyHazards = [];
    this.telegraphs = [];
    this.scrolls = [];
    this.popups = [];

    const bossHpBase = 340 + stageNum * 38;
    const bossMaxHp = Math.round(bossHpBase * (isHard ? 1.32 : 1.0) * (this.bossRush ? 0.78 : 1.0));
    this.boss = {
      active: false,
      entering: false,
      x: 1460,
      targetX: 1095,
      y: this.stageSpec.bossId === "b52_boss" ? this.stageRect.y + 132 : this.floorY - 56,
      baseY: this.stageSpec.bossId === "b52_boss" ? this.stageRect.y + 132 : this.floorY - 56,
      hp: bossMaxHp,
      maxHp: bossMaxHp,
      enraged: false,
      enrageBannerTimer: 0,
      hitFlash: 0,
      thrust: 0,
      attackTimer: 1.4,
      patternIdx: 0,
    };

    if (this.bossRush) {
      this._triggerBossWarning();
      this.banner.text = `BOSS RUSH · BOSS ${this.stageNum}/18 — ${this.stageSpec.bossName.toUpperCase()}!`;
      this.banner.sub = `Thử thách 18 Boss liên hoàn · Hạ Boss hồi +1 Tim & đổi anh hùng!`;
    } else {
      this.banner = {
        text: `HIỆP 1 · TIÊN PHONG — ${this.stageSpec.shortName.toUpperCase()}`,
        sub: "Tay Trái kéo dây rối · Tay Phải tung 4 thủ ấn!",
        timer: 2.1,
        duration: 2.1,
        kind: "wave",
      };
    }

    if (this.vfx) this.vfx.clear();
  }

  setHeroPose(x, y, vx, vy) {
    this.hero.x = x;
    this.hero.y = y;
    this.hero.vx = vx;
    this.hero.vy = vy;
  }

  /**
   * Acquires the nearest valid target ahead of the Hero (prioritizing ground/air minions in front, then Boss!)
   * so Chiêu 1 (`Chụm Trỏ · Phím 1`) ALWAYS curves smoothly into ground enemies even when Hero is flying high!
   */
  _findBestPrimaryTarget() {
    let best = null;
    let bestScore = Infinity;
    for (const e of this.enemies) {
      if (e.x < this.hero.x - 24) continue;
      const dx = e.x - this.hero.x;
      const dy = Math.abs(e.y - this.hero.y);
      const score = dx + dy * 0.45;
      if (score < bestScore) {
        bestScore = score;
        best = { x: e.x, y: e.y - 6, ref: e, isBoss: false };
      }
    }
    if (!best && this.boss.active && !this.boss.entering) {
      best = { x: this.boss.x, y: this.boss.y - 12, ref: this.boss, isBoss: true };
    }
    return best;
  }

  _triggerSkillCutIn(slotIdx, label, accent) {
    const subBySlot = [
      "TUYỆT KỸ CHỦ LỰC",
      "PHÁ ĐẠN · CHẤN ĐỊA",
      "TUYỆT CHIÊU TOÀN TRƯỜNG!",
      "HÀO QUANG BẢO HỘ · PHẢN ĐÒN!",
    ];
    const colByAccent = {
      "fx-jade": "#14b8a6",
      "fx-earth": "#16a34a",
      "fx-fire": "#ea580c",
      "fx-crimson": "#dc2626",
      "fx-gold": "#ca8a04",
      "fx-water": "#0284c7",
      "fx-wood": "#92400e",
    };
    const durBySlot = [0.6, 0.95, 1.45, 1.15];
    const dur = durBySlot[slotIdx] || 1.15;
    this.skillCutIn = {
      slotIdx,
      label: stripLeadingSymbols(label).toUpperCase(),
      sub: subBySlot[slotIdx] || "TUYỆT KỸ ANH HÙNG",
      color: colByAccent[accent] || "#b91c1c",
      timer: dur,
      duration: dur,
    };
    // Theatrical dramatic hit-stop freeze on Ultimate & Sacred Seal Awakening!
    if (slotIdx === 2) {
      this.hitStopTimer = Math.max(this.hitStopTimer, 0.24);
    } else if (slotIdx === 3) {
      this.hitStopTimer = Math.max(this.hitStopTimer, 0.14);
    }
  }

  /**
   * Triggers one of the Hero's 4 bespoke stage skills (slotIdx: 0..3).
   */
  castSkill(slotIdx, now) {
    if (this.phase === "victory" || this.phase === "defeat" || this.phase === "boss_warning") {
      return { ok: false, reason: "locked" };
    }
    const idx = clamp(slotIdx, 0, 3);
    if (this.skillCooldowns[idx] > 0.02) {
      return { ok: false, reason: "cooldown" };
    }

    const st = this.stageSpec;
    const sk = st.skills[idx] || st.skills[0];
    if (!sk) return { ok: false, reason: "missing" };

    const isHard = this.difficulty === "hard";
    this.skillCooldowns[idx] = SKILL_COOLDOWNS[idx] * (isHard ? 1.05 : 1.0);
    this.lastCastSlot = idx;
    this.lastCastName = sk.label || sk.name || "";
    this.hero.expression = idx >= 2 ? "epic" : "battle";

    // Trigger dynamic Hero Skill Cut-In animation on signature moves (Chiêu 2, 3, 4)!
    if (idx >= 1) {
      this._triggerSkillCutIn(idx, this.lastCastName, sk.accent);
    }

    // Smart target acquisition BEFORE spawning VFX so even Chiêu 1 visual bolt aims cleanly at ground foes!
    const target = idx === 0 ? this._findBestPrimaryTarget() : null;
    if (this.vfx) {
      if (idx === 0 && target && sk.fx === "jade_bolt") {
        const sx = this.hero.x + 62;
        const sy = this.hero.y - 18;
        const dx = target.x - sx;
        const dy = target.y - sy;
        const dist = Math.max(1, Math.hypot(dx, dy));
        this.hero.recoil = 0.9;
        this.vfx.spawnJadeBolt(sx, sy, (dx / dist) * 820, (dy / dist) * 820);
      } else {
        triggerStageSkillVfx(this.vfx, this.hero, sk, {
          heroX: this.hero.x,
          heroY: this.hero.y,
          gy: this.floorY,
          wy: this.waterY,
          stageNum: st.num,
        });
      }
    }
    if (this.audio) {
      this.audio.playSkillCast(idx);
    }

    const dmgScale = 1 + (this.stageNum - 1) * 0.045;
    if (idx === 0) {
      // CHIÊU 1: Smart Auto-Aim + Gentle Homing Piercing Strike (ALWAYS hits ground & air enemies cleanly!)
      this.hero.recoil = 0.85;
      const sx = this.hero.x + 54;
      const sy = this.hero.y - 16;
      let vx = 840;
      let vy = 0;
      if (target) {
        const dx = target.x - sx;
        const dy = target.y - sy;
        const dist = Math.max(1, Math.hypot(dx, dy));
        vx = (dx / dist) * 840;
        vy = (dy / dist) * 840;
      } else if (this.hero.y < this.floorY - 70) {
        // Even with no enemy currently on screen, slant gently downward toward ground lane!
        vx = 820;
        vy = 140;
      }
      this.heroBolts.push({
        x: sx,
        y: sy,
        vx,
        vy,
        speed: 840,
        homing: true,
        targetRef: target ? target.ref : null,
        isBossTarget: target ? target.isBoss : false,
        radius: 34,
        dmg: Math.round(30 * dmgScale),
        pierce: 1,
        hitIds: new Set(),
        life: 1.7,
        color: "#fde047",
        kind: "primary",
        trail: [],
      });
    } else if (idx === 1) {
      // CHIÊU 2: Terrain Breaker (`Địa Hình / Phá Đạn Địch`)
      this.hero.recoil = 0.7;
      let brokenCount = 0;
      for (let i = this.enemyHazards.length - 1; i >= 0; i--) {
        const hz = this.enemyHazards[i];
        if (hz.x > this.hero.x - 20 && hz.x < this.hero.x + 620 && hz.kind !== "surge") {
          this.enemyHazards.splice(i, 1);
          brokenCount++;
        }
      }
      if (brokenCount > 0) {
        this._spawnPopup(this.hero.x + 95, this.hero.y - 68, `PHÁ ${brokenCount} ĐẠN!`, "#5eead4", 15);
        this.score += brokenCount * 35;
      }
      this._damageEnemiesInBox(
        this.hero.x + 20,
        this.stageRect.y + 40,
        660,
        this.stageRect.h - 20,
        Math.round(52 * dmgScale),
        { knockbackX: 120, stunSec: 0.55, isCrit: false }
      );
      if (this.boss.active && !this.boss.entering && this.boss.x < this.hero.x + 920) {
        this._damageBoss(Math.round(48 * dmgScale), false);
      }
    } else if (idx === 2) {
      // CHIÊU 3: Screen-Wide Signature Ultimate AOE (`Tuyệt Chiêu Diện Rộng`)
      this.hero.swordSlash = 1.0;
      for (let i = this.enemyHazards.length - 1; i >= 0; i--) {
        if (this.enemyHazards[i].kind === "aimed") {
          this.enemyHazards.splice(i, 1);
        }
      }
      this._damageEnemiesInBox(
        this.hero.x - 40,
        this.stageRect.y,
        this.stageRect.w + 80,
        this.stageRect.h,
        Math.round(76 * dmgScale),
        { knockbackX: 75, stunSec: 0.35, isCrit: true }
      );
      if (this.boss.active && !this.boss.entering) {
        this._damageBoss(Math.round(70 * dmgScale), true);
      }
    } else {
      // CHIÊU 4: Bespoke Reflective Protective Aura (`Hào Quang Bảo Hộ — Phản Đòn!`)
      this.hero.activeAuraId = sk.fx;
      this.hero.activeAuraSeal = sk.seal || "";
      this.hero.activeAuraUntil = now + 2900;
      this.hero.auraHealedThisCast = false;
      this._spawnPopup(this.hero.x, this.hero.y - 78, "HÀO QUANG BẢO HỘ!", "#fef08a", 15);
    }

    return { ok: true, skill: sk };
  }

  // ==================== MAIN 60FPS UPDATE LOOP ====================

  update(dt, now, liveFloorY, liveWaterY) {
    this.floorY = liveFloorY;
    this.waterY = liveWaterY;

    this.hero.recoil = Math.max(0, this.hero.recoil - dt * 5);
    this.hero.swordSlash = Math.max(0, this.hero.swordSlash - dt * 3.8);
    this.hero.hurtFlash = Math.max(0, this.hero.hurtFlash - dt * 3.5);
    this.boss.hitFlash = Math.max(0, this.boss.hitFlash - dt * 4.8);
    this.boss.thrust = Math.max(0, this.boss.thrust - dt * 3.2);

    if (this.banner.timer > 0) {
      this.banner.timer = Math.max(0, this.banner.timer - dt);
    }
    if (this.skillCutIn) {
      this.skillCutIn.timer -= dt;
      if (this.skillCutIn.timer <= 0) this.skillCutIn = null;
    }
    if (this.boss.enrageBannerTimer > 0) {
      this.boss.enrageBannerTimer = Math.max(0, this.boss.enrageBannerTimer - dt);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y += p.vy * dt;
      p.vy *= 0.94;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    if (this.phase === "victory" || this.phase === "defeat") {
      this.scroll += 36 * dt;
      return;
    }

    this.battleTime += dt;
    this.phaseTimer += dt;
    this.scroll += (this.phase === "boss_fight" ? 142 : 112) * dt;

    for (let i = 0; i < 4; i++) {
      if (this.skillCooldowns[i] > 0) {
        this.skillCooldowns[i] = Math.max(0, this.skillCooldowns[i] - dt);
      }
    }

    if (this.combo > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) this.combo = 0;
    }

    if (this.hero.hurtFlash > 0.05) {
      this.hero.expression = "hurt";
    } else if (now < this.hero.activeAuraUntil) {
      this.hero.expression = "epic";
    } else if (this.phase === "boss_fight") {
      this.hero.expression = "battle";
    } else {
      this.hero.expression = "happy";
    }

    // ----- BOSS WARNING INTERRUPT CUT-IN PHASE -----
    if (this.phase === "boss_warning") {
      const t = clamp(this.phaseTimer / 2.1, 0, 1);
      this.boss.active = true;
      this.boss.entering = true;
      this.boss.x = 1460 + (this.boss.targetX - 1460) * (1 - Math.pow(1 - t, 3));
      this.boss.baseY = this.stageSpec.bossId === "b52_boss" ? this.stageRect.y + 132 : this.floorY - 56;
      this.boss.y = this.boss.baseY;
      if (this.stageSpec.hasWater) {
        this.waterLevel = clamp(this.waterLevel + dt * 0.14, this.stageSpec.defaultWater, 0.58);
      }
      if (this.phaseTimer >= 2.15) {
        this.phase = "boss_fight";
        this.phaseTimer = 0;
        this.boss.entering = false;
        this.boss.attackTimer = 1.25;
        if (this.audio) this.audio.startBgm(true);
      }
      return;
    }

    // ----- WAVE 1 & WAVE 2 MINION SPAWNING -----
    if (this.phase === "wave1" || this.phase === "wave2") {
      const targetTotal = this.phase === "wave1" ? this.wave1Total : this.wave2Total;
      const maxConcurrent = this.phase === "wave1" ? 3 : 4;
      this.spawnCooldown -= dt;
      if (this.waveSpawned < targetTotal && this.enemies.length < maxConcurrent && this.spawnCooldown <= 0) {
        this._spawnStageMinion(this.phase === "wave2");
        this.waveSpawned++;
        const baseGap = this.phase === "wave1" ? 1.5 : 1.22;
        this.spawnCooldown = Math.max(0.72, baseGap - this.stageNum * 0.025) * (this.difficulty === "hard" ? 0.85 : 1.0);
      }

      if (this.waveCleared >= targetTotal && this.enemies.length === 0) {
        if (this.phase === "wave1") {
          this.phase = "wave2";
          this.phaseTimer = 0;
          this.waveSpawned = 0;
          this.waveCleared = 0;
          this.spawnCooldown = 1.0;
          this.banner = {
            text: "HIỆP 2 · QUÂN TINH NHUỆ ÁP SÁT!",
            sub: "Cảnh giác đạn tầm xa & đón Thư Sử trên cao để hồi tim!",
            timer: 1.9,
            duration: 1.9,
            kind: "wave",
          };
        } else {
          this._triggerBossWarning();
          return;
        }
      }
    }

    // ----- COLLECTIBLE HERITAGE SCROLLS -----
    this.scrollSpawnTimer -= dt;
    if (this.scrollSpawnTimer <= 0 && this.scrolls.length < 2) {
      this.scrollSpawnTimer = 6.0 + Math.random() * 3.2;
      this.scrolls.push({
        x: this.stageRect.w + 35,
        y: this.stageRect.y + 74 + Math.random() * 135,
        vx: -145 - Math.random() * 35,
        bobPhase: Math.random() * Math.PI * 2,
        heal: this.hero.hp < this.hero.maxHp,
      });
    }
    this._updateScrolls(dt, now);

    this._updateHeroBolts(dt);
    this._updateEnemies(dt, now);
    if (this.phase === "boss_fight") {
      this._updateBoss(dt, now);
    }
    this._updateTelegraphs(dt, now);
    this._updateEnemyHazards(dt, now);
  }

  _triggerBossWarning() {
    this.phase = "boss_warning";
    this.phaseTimer = 0;
    this.enemyHazards.length = 0;
    this.telegraphs.length = 0;
    this.boss.active = true;
    this.boss.entering = true;
    this.boss.x = 1460;
    this.banner = {
      text: `CẢNH BÁO BOSS MÀN ${this.stageSpec.num} · ${this.stageSpec.bossName.toUpperCase()}`,
      sub: `${this.stageSpec.location} — Sẵn sàng né đòn & dùng Hào Quang phản công!`,
      timer: 2.15,
      duration: 2.15,
      kind: "boss",
    };
    if (this.audio) {
      this.audio.stopBgm();
      this.audio.playBossWarning();
    }
    if (this.vfx) {
      this.vfx.triggerShake(11, 520);
    }
  }

  // ==================== MINION SPAWNING & AI ====================

  _spawnStageMinion(isWave2) {
    const pool = this.stageSpec.minions && this.stageSpec.minions.length > 0 ? this.stageSpec.minions : ["carp"];
    const type = pool[Math.floor(Math.random() * pool.length)];
    const isAir =
      type === "sky_raider" ||
      type === "fire_crow" ||
      type === "cyber_virus" ||
      (isWave2 && Math.random() < 0.34);
    const isRanged = isWave2 && Math.random() < 0.45;
    const isHard = this.difficulty === "hard";

    const hpBase = (isWave2 ? 56 : 42) + this.stageNum * 4.5;
    const maxHp = Math.round(hpBase * (isHard ? 1.2 : 1.0));
    const spawnY = isAir
      ? this.stageRect.y + 82 + Math.random() * 135
      : this.stageSpec.hasWater
        ? this.waterY - 22
        : this.floorY - 18;

    this.enemies.push({
      id: `${Date.now()}_${Math.random()}`,
      type,
      x: this.stageRect.w + 48,
      y: spawnY,
      baseY: spawnY,
      vx: -(138 + this.stageNum * 4 + (isWave2 ? 26 : 0) + Math.random() * 35),
      hp: maxHp,
      maxHp,
      radius: 35,
      isAir,
      isRanged,
      fireCd: 1.3 + Math.random() * 1.1,
      stunTimer: 0,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
    });
  }

  _updateEnemies(dt, now) {
    const prof = getBossAttackProfile(this.stageNum);
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt * 5);

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
      } else {
        e.x += e.vx * dt;
        if (e.isAir) {
          e.y = e.baseY + Math.sin(now * 0.005 + e.phase) * 32;
        } else {
          e.y = this.stageSpec.hasWater ? this.waterY - 20 : this.floorY - 18;
        }

        if (e.isRanged && e.x < 1120 && e.x > 520) {
          e.fireCd -= dt;
          if (e.fireCd <= 0) {
            e.fireCd = 2.4;
            const dx = this.hero.x - e.x;
            const dy = this.hero.y - 16 - e.y;
            const dist = Math.max(1, Math.hypot(dx, dy));
            const spd = 350 + this.stageNum * 6;
            this.enemyHazards.push({
              kind: "aimed",
              visualKind: prof.minionProj.visual,
              x: e.x - 24,
              y: e.y - 10,
              vx: (dx / dist) * spd,
              vy: (dy / dist) * spd,
              radius: 15,
              color: prof.minionProj.color,
              life: 3.8,
            });
          }
        }
      }

      const distHero = Math.hypot(e.x - this.hero.x, e.y - (this.hero.y - 12));
      if (distHero < e.radius + 26) {
        const parried = this._tryHitHero(now, e.x, e.y, 1);
        if (parried) {
          e.hp -= 55;
          e.x += 95;
          e.stunTimer = 0.5;
          e.hitFlash = 1;
          if (e.hp <= 0) {
            this._onEnemyKilled(e, i);
            continue;
          }
        } else {
          e.x += 55;
        }
      }

      if (e.x < -75) {
        this.enemies.splice(i, 1);
        if (this.phase === "wave1" || this.phase === "wave2") {
          this.waveCleared++;
        }
      }
    }
  }

  _onEnemyKilled(e, idx) {
    this.enemies.splice(idx, 1);
    this.enemiesDefeated++;
    if (this.phase === "wave1" || this.phase === "wave2") {
      this.waveCleared++;
    }
    this._addCombo(1);
    this.score += 100 + this.combo * 12;
    this._spawnPopup(e.x, e.y - 26, `+${100 + this.combo * 12}`, "#fde047", 14);
    if (this.audio) this.audio.playEnemyDefeat();
  }

  // ==================== 18 BESPOKE MULTI-PHASE BOSS AI ====================

  _updateBoss(dt, now) {
    const b = this.boss;
    if (!b.active) return;

    b.baseY = this.stageSpec.bossId === "b52_boss" ? this.stageRect.y + 132 : this.floorY - 56;
    b.y = b.baseY + Math.sin(now * 0.0034) * (this.stageSpec.bossId === "b52_boss" ? 18 : 7);
    b.x = b.targetX + Math.cos(now * 0.0022) * 30;

    if (!b.enraged && b.hp <= b.maxHp * 0.5) {
      b.enraged = true;
      b.enrageBannerTimer = 1.85;
      this.banner = {
        text: `${this.stageSpec.bossName.toUpperCase()} — CUỒNG NỘ!`,
        sub: "Đòn tấn công dồn dập hơn! Giữ nhịp né & bật Hào Quang phản đòn!",
        timer: 1.85,
        duration: 1.85,
        kind: "enrage",
      };
      if (this.audio) this.audio.playBossWarning();
      if (this.vfx) this.vfx.triggerShake(10, 420);
      this.hitStopTimer = 0.09;
    }

    b.attackTimer -= dt;
    if (b.attackTimer <= 0) {
      const patterns = this._getBossPatternsForStage();
      const pat = patterns[b.patternIdx % patterns.length];
      b.patternIdx++;
      this._queueBossPattern(pat, now);

      const isHard = this.difficulty === "hard";
      const baseCd = b.enraged ? 1.75 : 2.3;
      b.attackTimer = Math.max(1.2, baseCd - this.stageNum * 0.02) * (isHard ? 0.85 : 1.0);
    }
  }

  _getBossPatternsForStage() {
    if (this.stageSpec.bossId === "b52_boss") {
      return ["sky_volley", "aimed", "sky_volley", "surge"];
    }
    if (this.stageSpec.bossId === "cyber_boss") {
      return ["aimed", "sky_volley", "surge", "summon_rush"];
    }
    if (this.stageSpec.hasWater) {
      return ["surge", "aimed", "sky_volley", "summon_rush"];
    }
    return ["aimed", "surge", "sky_volley", "summon_rush"];
  }

  _queueBossPattern(pat, now) {
    const b = this.boss;
    const prof = getBossAttackProfile(this.stageNum);
    b.thrust = 1.0;
    if (this.audio) this.audio.playBossTelegraph();

    const warnDur = b.enraged ? 0.68 : 0.84;

    if (pat === "surge") {
      this.telegraphs.push({
        kind: "surge",
        visualKind: prof.surge.visual,
        color: prof.surge.color,
        x: this.stageRect.x,
        y: this.floorY - 68,
        w: this.stageRect.w,
        h: 96,
        label: prof.surge.label,
        timer: warnDur,
        maxTimer: warnDur,
      });
    } else if (pat === "aimed") {
      const aimY = clamp(this.hero.y - 14, this.stageRect.y + 62, this.floorY - 14);
      this.telegraphs.push({
        kind: "aimed",
        visualKind: prof.aimed.visual,
        color: prof.aimed.color,
        x: this.stageRect.x,
        y: aimY - 22,
        w: b.x - 20,
        h: 44,
        aimY,
        count: b.enraged ? 3 : 2,
        label: prof.aimed.label,
        timer: warnDur * 0.9,
        maxTimer: warnDur * 0.9,
      });
    } else if (pat === "sky_volley") {
      const lanes = b.enraged ? 5 : 4;
      const safeIdx = Math.floor(Math.random() * (lanes + 1));
      const xs = [];
      for (let i = 0; i <= lanes; i++) {
        if (i === safeIdx) continue;
        xs.push(125 + i * 195 + (Math.random() * 28 - 14));
      }
      this.telegraphs.push({
        kind: "sky_volley",
        visualKind: prof.sky.visual,
        color: prof.sky.color,
        xs,
        label: prof.sky.label,
        timer: warnDur,
        maxTimer: warnDur,
      });
    } else if (pat === "summon_rush") {
      this._spawnStageMinion(true);
      if (b.enraged && this.enemies.length < 4) {
        this._spawnStageMinion(true);
      }
      this._spawnPopup(b.x - 40, b.y - 84, "ĐIỀU QUÂN TIẾP VIỆN!", "#fca5a5", 14);
    }
  }

  _updateTelegraphs(dt, now) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.timer -= dt;
      if (tg.timer > 0) continue;
      this.telegraphs.splice(i, 1);

      const spdBoost = (this.boss.enraged ? 1.18 : 1.0) * (this.difficulty === "hard" ? 1.12 : 1.0);
      if (tg.kind === "surge") {
        if (this.vfx && tg.visualKind === "tidal_wave") {
          this.vfx.spawnTidalWave(this.boss.x - 30, this.waterY, -1, 155);
        }
        this.enemyHazards.push({
          kind: "surge",
          visualKind: tg.visualKind,
          x: this.boss.x - 45,
          y: this.floorY - 28,
          vx: -480 * spdBoost,
          vy: 0,
          radius: 46,
          color: tg.color,
          life: 3.6,
        });
      } else if (tg.kind === "aimed") {
        const count = tg.count || 2;
        for (let k = 0; k < count; k++) {
          this.enemyHazards.push({
            kind: "aimed",
            visualKind: tg.visualKind,
            x: this.boss.x - 48 - k * 48,
            y: tg.aimY + (k - (count - 1) * 0.5) * 28,
            vx: -(500 + this.stageNum * 6) * spdBoost,
            vy: 0,
            radius: 18,
            color: tg.color,
            life: 3.4,
          });
        }
      } else if (tg.kind === "sky_volley") {
        for (const px of tg.xs) {
          this.enemyHazards.push({
            kind: "sky",
            visualKind: tg.visualKind,
            x: px,
            y: this.stageRect.y - 18,
            vx: -38,
            vy: 440 * spdBoost,
            radius: 22,
            color: tg.color,
            life: 2.3,
          });
        }
      }
    }
  }

  _updateEnemyHazards(dt, now) {
    for (let i = this.enemyHazards.length - 1; i >= 0; i--) {
      const hz = this.enemyHazards[i];
      hz.life -= dt;
      hz.x += hz.vx * dt;
      hz.y += hz.vy * dt;

      if (hz.kind === "surge") {
        hz.y = this.floorY - 26;
      }

      const dist = Math.hypot(hz.x - this.hero.x, hz.y - (this.hero.y - 14));
      if (dist < hz.radius + 22) {
        this._tryHitHero(now, hz.x, hz.y, 1);
        this.enemyHazards.splice(i, 1);
        continue;
      }

      if (hz.life <= 0 || hz.x < -80 || hz.y > this.stageRect.y + this.stageRect.h + 40) {
        this.enemyHazards.splice(i, 1);
      }
    }
  }

  // ==================== HERO BOLTS (WITH SMART HOMING FOR GROUND ENEMIES!) ====================

  _updateHeroBolts(dt) {
    for (let i = this.heroBolts.length - 1; i >= 0; i--) {
      const b = this.heroBolts[i];
      b.life -= dt;

      // Record glowing trail points
      if (b.trail) {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 7) b.trail.shift();
      }

      // Gentle homing steering toward nearest unhit enemy so ground targets are ALWAYS hit cleanly!
      if (b.homing) {
        let tx = null;
        let ty = null;
        if (b.targetRef && !b.isBossTarget && this.enemies.includes(b.targetRef) && !b.hitIds.has(b.targetRef.id)) {
          tx = b.targetRef.x;
          ty = b.targetRef.y - 6;
        } else {
          // Re-acquire nearest unhit enemy ahead
          let bestD = Infinity;
          for (const e of this.enemies) {
            if (b.hitIds.has(e.id) || e.x < b.x - 40) continue;
            const d = Math.hypot(e.x - b.x, e.y - b.y);
            if (d < bestD) {
              bestD = d;
              tx = e.x;
              ty = e.y - 6;
            }
          }
          if (tx === null && this.boss.active && !this.boss.entering && !b.hitIds.has("boss")) {
            tx = this.boss.x;
            ty = this.boss.y - 12;
          }
        }
        if (tx !== null) {
          const dx = tx - b.x;
          const dy = ty - b.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const spd = b.speed || 840;
          const desVx = (dx / dist) * spd;
          const desVy = (dy / dist) * spd;
          const blend = Math.min(1, dt * 11);
          b.vx += (desVx - b.vx) * blend;
          b.vy += (desVy - b.vy) * blend;
          const curSpd = Math.max(1, Math.hypot(b.vx, b.vy));
          b.vx = (b.vx / curSpd) * spd;
          b.vy = (b.vy / curSpd) * spd;
        }
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      let consumed = false;

      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (b.hitIds.has(e.id)) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) < b.radius + e.radius) {
          b.hitIds.add(e.id);
          e.hp -= b.dmg;
          e.hitFlash = 1;
          e.x += 16;
          this._addCombo(1);
          this._spawnPopup(e.x, e.y - 34, `-${b.dmg}`, b.kind === "parry" ? "#5eead4" : "#fef08a", 15);
          if (this.audio) this.audio.playEnemyHit(b.kind === "parry");
          if (e.hp <= 0) {
            this._onEnemyKilled(e, j);
          }
          if (b.pierce > 0) {
            b.pierce--;
          } else {
            consumed = true;
            break;
          }
        }
      }

      if (!consumed && this.boss.active && !this.boss.entering && !b.hitIds.has("boss")) {
        if (Math.hypot(b.x - this.boss.x, b.y - (this.boss.y - 10)) < b.radius + 72) {
          b.hitIds.add("boss");
          this._damageBoss(b.dmg, b.kind === "parry");
          consumed = true;
        }
      }

      if (consumed || b.life <= 0 || b.x > this.stageRect.w + 80 || b.y > this.stageRect.y + this.stageRect.h + 40) {
        this.heroBolts.splice(i, 1);
      }
    }
  }

  _damageEnemiesInBox(x, y, w, h, dmg, { knockbackX = 0, stunSec = 0, isCrit = false } = {}) {
    let hits = 0;
    for (let j = this.enemies.length - 1; j >= 0; j--) {
      const e = this.enemies[j];
      if (e.x >= x && e.x <= x + w && e.y >= y && e.y <= y + h) {
        e.hp -= dmg;
        e.hitFlash = 1;
        e.x += knockbackX;
        e.stunTimer = Math.max(e.stunTimer, stunSec);
        hits++;
        this._addCombo(1);
        this._spawnPopup(e.x, e.y - 36, `-${dmg}`, isCrit ? "#fde047" : "#ffffff", isCrit ? 17 : 15);
        if (e.hp <= 0) {
          this._onEnemyKilled(e, j);
        }
      }
    }
    if (hits > 0 && this.audio) {
      this.audio.playEnemyHit(isCrit);
    }
  }

  _damageBoss(dmg, isCrit = false) {
    if (!this.boss.active || this.boss.entering || this.phase !== "boss_fight") return;
    this.boss.hp = Math.max(0, this.boss.hp - dmg);
    this.boss.hitFlash = 1;
    this._addCombo(1);
    this.score += dmg * 2;
    this._spawnPopup(
      this.boss.x - 18 + (Math.random() * 34 - 17),
      this.boss.y - 68,
      isCrit ? `-${dmg}!` : `-${dmg}`,
      isCrit ? "#fde047" : "#fff7ed",
      isCrit ? 19 : 16
    );
    if (this.audio) this.audio.playEnemyHit(isCrit);
    if (isCrit && this.vfx) {
      this.vfx.triggerShake(5, 160);
    }

    if (this.boss.hp <= 0) {
      this._triggerVictory();
    }
  }

  _tryHitHero(now, srcX, srcY, dmg) {
    if (now < this.hero.activeAuraUntil) {
      this.hero.parryCount++;
      this._addCombo(3);
      this.score += 150;
      this.hitStopTimer = 0.055;
      if (this.audio) this.audio.playShieldParry();
      if (this.vfx) {
        this.vfx.spawnShieldPulse(this.hero.x, this.hero.y - 18);
        this.vfx.triggerShake(6, 180);
      }
      if (!this.hero.auraHealedThisCast && this.hero.hp < this.hero.maxHp) {
        this.hero.auraHealedThisCast = true;
        this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + 1);
        this._spawnPopup(this.hero.x, this.hero.y - 98, "+1 TIM PHẢN ĐÒN!", "#4ade80", 15);
      } else {
        this._spawnPopup(this.hero.x, this.hero.y - 84, "PHẢN ĐÒN HOÀN HẢO!", "#5eead4", 16);
      }
      const tx = this.boss.active ? this.boss.x : srcX + 360;
      const ty = this.boss.active ? this.boss.y - 14 : srcY;
      const dx = tx - this.hero.x;
      const dy = ty - (this.hero.y - 18);
      const dist = Math.max(1, Math.hypot(dx, dy));
      const dmgScale = 1 + (this.stageNum - 1) * 0.045;
      this.heroBolts.push({
        x: this.hero.x + 36,
        y: this.hero.y - 18,
        vx: (dx / dist) * 900,
        vy: (dy / dist) * 900,
        speed: 900,
        homing: true,
        targetRef: this.boss.active ? this.boss : null,
        isBossTarget: this.boss.active,
        radius: 34,
        dmg: Math.round(62 * dmgScale),
        pierce: 2,
        hitIds: new Set(),
        life: 1.7,
        color: "#2dd4bf",
        kind: "parry",
        trail: [],
      });
      return true;
    }

    if (now < this.hero.invulnUntil) return false;

    this.hero.hp = Math.max(0, this.hero.hp - dmg);
    this.hero.invulnUntil = now + 1150;
    this.hero.hurtFlash = 1;
    this.damageTakenCount++;
    this.combo = 0;
    this.hitStopTimer = 0.07;
    this._spawnPopup(this.hero.x, this.hero.y - 72, "-1 TIM!", "#f87171", 17);
    if (this.audio) this.audio.playHeroHurt();
    if (this.vfx) this.vfx.triggerShake(9, 260);

    if (this.hero.hp <= 0) {
      this._triggerDefeat();
    }
    return false;
  }

  _updateScrolls(dt, now) {
    for (let i = this.scrolls.length - 1; i >= 0; i--) {
      const s = this.scrolls[i];
      s.x += s.vx * dt;
      const drawY = s.y + Math.sin(now * 0.005 + s.bobPhase) * 12;
      if (Math.hypot(s.x - this.hero.x, drawY - (this.hero.y - 18)) < 52) {
        this.scrolls.splice(i, 1);
        this.scrollsCollected++;
        this._addCombo(2);
        this.score += 180;
        for (let k = 0; k < 4; k++) {
          this.skillCooldowns[k] = Math.max(0, this.skillCooldowns[k] - 1.2);
        }
        if (this.hero.hp < this.hero.maxHp) {
          this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + 1);
          this._spawnPopup(this.hero.x, this.hero.y - 84, "+1 TIM · THƯ SỬ!", "#4ade80", 16);
        } else {
          this._spawnPopup(this.hero.x, this.hero.y - 84, "+180 HÀO KHÍ!", "#fde047", 15);
        }
        if (this.audio) this.audio.playScrollPickup();
        continue;
      }
      if (s.x < -50) this.scrolls.splice(i, 1);
    }
  }

  _addCombo(n) {
    this.combo += n;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboDecayTimer = 4.2;
  }

  _spawnPopup(x, y, text, color = "#fef08a", size = 15) {
    this.popups.push({ x, y, vy: -46, text, color, size, life: 0.95, maxLife: 0.95 });
  }

  computeRank() {
    if (this.damageTakenCount === 0 || this.hero.hp >= this.hero.maxHp - 1) return "S";
    if (this.hero.hp >= Math.ceil(this.hero.maxHp * 0.5)) return "A";
    return "B";
  }

  _triggerVictory() {
    this.enemyHazards.length = 0;
    this.telegraphs.length = 0;
    this.enemies.length = 0;

    // BOSS RUSH GAUNTLET: seamlessly transition Boss N -> Boss N+1 with +1 Heart heal!
    if (this.bossRush) {
      this.bossRushCleared = this.stageNum;
      this.score += 1500 + this.combo * 20;
      saveBossRushRecord({
        bossesCleared: this.bossRushCleared,
        score: this.score,
        elapsedSec: Math.round(this.battleTime),
      });

      if (this.stageNum < 18) {
        const nextNum = this.stageNum + 1;
        this.stageNum = nextNum;
        this.stageSpec = getStageByNum(nextNum);
        this.waterLevel = this.stageSpec.defaultWater;
        this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + 1);
        this.skillCooldowns = [0, 0, 0, 0];
        this.heroBolts.length = 0;

        const isHard = this.difficulty === "hard";
        const bossMaxHp = Math.round((340 + nextNum * 38) * (isHard ? 1.32 : 1.0) * 0.78);
        this.boss = {
          active: false,
          entering: false,
          x: 1460,
          targetX: 1095,
          y: this.stageSpec.bossId === "b52_boss" ? this.stageRect.y + 132 : this.floorY - 56,
          baseY: this.stageSpec.bossId === "b52_boss" ? this.stageRect.y + 132 : this.floorY - 56,
          hp: bossMaxHp,
          maxHp: bossMaxHp,
          enraged: false,
          enrageBannerTimer: 0,
          hitFlash: 0,
          thrust: 0,
          attackTimer: 1.4,
          patternIdx: 0,
        };
        this.bossRushStageChanged = true;
        this._spawnPopup(this.hero.x, this.hero.y - 80, "+1 TIM · VƯỢT BOSS!", "#4ade80", 17);
        this._triggerBossWarning();
        this.banner.text = `BOSS RUSH · BOSS ${nextNum}/18 — ${this.stageSpec.bossName.toUpperCase()}!`;
        this.banner.sub = `Đã hạ ${this.bossRushCleared}/18 Boss · Anh hùng mới: ${this.stageSpec.heroName}!`;
        if (this.vfx) {
          this.vfx.clear();
          this.vfx.spawnBannerWindPulse(this.hero.x, this.hero.y - 24);
        }
        return;
      }
    }

    this.phase = "victory";
    this.score += this.hero.hp * 250 + this.maxCombo * 25;
    const rank = this.computeRank();
    if (!this.bossRush) {
      saveStageVictory(this.stageNum, {
        score: this.score,
        rank,
        maxCombo: this.maxCombo,
        difficulty: this.difficulty,
      });
    } else {
      saveBossRushRecord({
        bossesCleared: 18,
        score: this.score,
        elapsedSec: Math.round(this.battleTime),
      });
    }
    if (this.audio) {
      this.audio.stopBgm();
      this.audio.playVictoryFanfare();
    }
    if (this.vfx) {
      this.vfx.spawnBannerWindPulse(this.hero.x, this.hero.y - 24);
      this.vfx.triggerShake(10, 400);
    }
  }

  _triggerDefeat() {
    this.phase = "defeat";
    this.enemyHazards.length = 0;
    this.telegraphs.length = 0;
    if (this.bossRush) {
      saveBossRushRecord({
        bossesCleared: this.bossRushCleared,
        score: this.score,
        elapsedSec: Math.round(this.battleTime),
      });
    }
    if (this.audio) {
      this.audio.stopBgm();
      this.audio.playDefeatToll();
    }
  }
}
