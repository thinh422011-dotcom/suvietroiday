import {
  FOLK_INK,
  paintFolkShape,
  roundRectPath,
  drawSunStar,
  drawFolkSpiral,
  drawFittedVietnameseText,
} from "./watercolorEngine.js";

/**
 * PHASE 1B (v2 — MASTER CRAFT) — 38 BESPOKE CHARACTER-SIGNATURE SKILL VFX ENGINE
 *
 * Gives EVERY hero across all 18 Vietnamese history stages unmistakably distinct,
 * culturally grounded folk-cartoon skill visuals (NO generic recycled beams or blobs!):
 *  - Water skills stay strictly anchored to `liveWaterY`
 *  - Every canvas label uses `drawFittedVietnameseText` (ZERO text overflow)
 *  - Every arc/gradient radius is safely clamped >= 1 (ZERO IndexSizeError crashes)
 */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutBack(t) {
  const c1 = 1.65;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export class SignatureSkillLayer {
  constructor(parentVfx) {
    this.vfx = parentVfx;
    this.items = [];
  }

  clear() {
    this.items.length = 0;
  }

  // ===================== ERA I: HỒNG BÀNG & DỰNG NƯỚC =====================

  // M2: Roi Sắt Sấm Sét (Iron Rod Lightning Whip)
  spawnIronLightningWhip(x, y) {
    this.vfx.triggerShake(6.5, "#fde047", 0.14);
    this.items.push({ kind: "iron_whip", x, y, elapsed: 0, duration: 0.95 });
    this.vfx.spawnHitStar(x + 480, y - 10, "#fde047", 48, "slash");
  }

  // M2: Bão Tre Đằng Ngà (Spinning Golden-Green Bamboo Cyclone)
  spawnBambooWhirlwind(x, groundY) {
    this.vfx.triggerShake(6.2, "#a3e635", 0.12);
    this.items.push({ kind: "bamboo_cyclone", x, y: groundY - 52, vx: 490, elapsed: 0, duration: 1.35 });
  }

  // M3: Mưa Mũi Tên Đồng (High Parabolic Rain of 12 Bronze Âu Lạc Arrows)
  spawnBronzeArrowRain(targetX, groundY) {
    this.vfx.triggerShake(5, "#fde047", 0.1);
    for (let i = 0; i < 12; i++) {
      this.items.push({
        kind: "bronze_rain_arrow",
        x: targetX - 240 + i * 32 - 140,
        y: -30 - (i % 4) * 28,
        vx: 260,
        vy: 560 + (i % 3) * 65,
        groundY,
        delay: i * 0.045,
        elapsed: 0,
        duration: 1.15,
        hitDone: false,
      });
    }
  }

  // M3: Lũy Ốc Chín Vòng (Cổ Loa Spiral Earthen Ramparts)
  spawnCoLoaSpiral(startX, groundY) {
    this.vfx.triggerShake(6, "#d97706", 0.12);
    this.items.push({ kind: "coloa_spiral", x: startX, y: groundY, elapsed: 0, duration: 1.45 });
  }

  // ===================== ERA II: BẮC THUỘC & TỰ CHỦ =====================

  // M4: Song Kiếm Chữ Thập (Intersecting Twin-Sword Cross Slash)
  spawnTwinSwordX(x, y) {
    this.vfx.triggerShake(5.5, "#ef4444", 0.12);
    this.items.push({ kind: "twin_sword_x", x, y, vx: 660, elapsed: 0, duration: 1.15, hitDone: false });
  }

  // M4: Tượng Binh Hát Môn (Painted Golden-Crimson War Elephant Spirit Charge)
  spawnElephantPhantom(x, groundY, fiery = false) {
    this.vfx.triggerShake(8, fiery ? "#fb923c" : "#fde047", 0.16);
    this.items.push({
      kind: "elephant_phantom",
      x,
      y: groundY - 48,
      vx: 500,
      fiery,
      elapsed: 0,
      duration: 1.32,
    });
  }

  // M4: Trống Đồng Xuất Quân (Sonic Rings + Flying Glowing Chim Lạc Birds)
  spawnDrumSonicBirds(x, y) {
    this.vfx.triggerShake(5, "#fde047", 0.12);
    this.vfx.spawnShieldPulse(x, y);
    for (let i = 0; i < 5; i++) {
      this.items.push({
        kind: "chim_lac_bird",
        x: x + 28,
        y: y + (i - 2) * 28,
        baseY: y + (i - 2) * 28,
        vx: 560 + (i % 2) * 60,
        phase: i * 1.1,
        delay: i * 0.055,
        elapsed: 0,
        duration: 1.35,
      });
    }
  }

  // M6: Đại Đao Vạn Thắng (Heavy Silver-Crimson Cleave Arc + Ground Furrow)
  spawnHeavyCleave(x, y, groundY) {
    this.vfx.triggerShake(6.8, "#f87171", 0.13);
    this.items.push({ kind: "heavy_cleave", x, y, groundY, vx: 640, elapsed: 0, duration: 1.05 });
  }

  // M6: Bão Cờ Bông Lau (Whirlwind of White Reed Plumes)
  spawnReedFlurry(x, y) {
    this.vfx.triggerShake(4.2, "#fef9c3", 0.09);
    for (let i = 0; i < 9; i++) {
      this.items.push({
        kind: "reed_blade",
        x: x + (i % 3) * 18,
        y: y + (i - 4) * 18,
        vx: 620 + (i % 3) * 55,
        vy: Math.sin(i) * 40,
        spin: i * 0.7,
        delay: i * 0.035,
        elapsed: 0,
        duration: 1.2,
      });
    }
  }

  // M6: Thạch Trận Hoa Lư (Steep Ninh Bình Limestone Karst Spires)
  spawnKarstPillars(startX, groundY) {
    this.vfx.triggerShake(6.5, "#94a3b8", 0.12);
    for (let i = 0; i < 4; i++) {
      this.items.push({
        kind: "karst_pillar",
        x: startX + i * 114,
        groundY,
        w: 58 + (i % 2) * 18,
        maxH: 138 + (i === 1 || i === 2 ? 42 : 0),
        delay: i * 0.09,
        elapsed: 0,
        duration: 1.6,
      });
    }
  }

  // ===================== ERA III: ĐẠI VIỆT LÝ · TRẦN · LÊ =====================

  // M7 & M8: Chiếu Thơ Thần / Hịch Tướng Sĩ (Unfurling Silk Calligraphy Scroll + Soundwaves!)
  spawnPoemScroll(x, y, text = "NAM QUỐC SƠN HÀ", crimson = false) {
    this.vfx.triggerShake(5, crimson ? "#f87171" : "#fde047", 0.13);
    this.items.push({
      kind: "poem_scroll",
      x,
      y: Math.min(y - 44, 210),
      text,
      crimson,
      elapsed: 0,
      duration: 1.85,
    });
  }

  // M7: Hào Chông Như Nguyệt (Crossed Bamboo River Palisade Cheval-de-Frise)
  spawnRiverCheval(startX, waterY) {
    this.vfx.triggerShake(5.5, "#bae6fd", 0.11);
    for (let i = 0; i < 4; i++) {
      this.items.push({
        kind: "river_cheval",
        x: startX + i * 102,
        waterY,
        delay: i * 0.08,
        elapsed: 0,
        duration: 1.65,
      });
    }
  }

  // M7: Ánh Kiếm Đêm Sông Cầu (3 Silver Nocturnal Crescent Moon Slashes)
  spawnMoonSlashes(x, y) {
    this.vfx.triggerShake(4.8, "#bae6fd", 0.11);
    for (let i = 0; i < 3; i++) {
      this.items.push({
        kind: "moon_slash",
        x: x + i * 26,
        y: y + (i - 1) * 38,
        vx: 720,
        vy: (i - 1) * 28,
        delay: i * 0.09,
        elapsed: 0,
        duration: 1.05,
      });
    }
  }

  // M8: Hỏa Thuyền Liên Hoàn (Blazing Chain-Linked Fire Boats Gliding Along River!)
  spawnFireBoats(startX, waterY) {
    this.vfx.triggerShake(6, "#fb923c", 0.14);
    for (let i = 0; i < 2; i++) {
      this.items.push({
        kind: "fire_boat",
        x: startX - i * 104,
        y: waterY,
        vx: 420,
        delay: i * 0.14,
        elapsed: 0,
        duration: 1.45,
        hitDone: false,
      });
    }
  }

  // M8: Trận Cọc Lửa Bạch Đằng 1288 (Flaming Iron-Tipped River Stakes)
  spawnFlamingStakes(startX, waterY) {
    this.vfx.triggerShake(7, "#fb923c", 0.15);
    for (let i = 0; i < 5; i++) {
      this.items.push({
        kind: "flaming_stake",
        x: startX + i * 86,
        waterY,
        maxH: 108 + (i % 2) * 24,
        delay: i * 0.075,
        elapsed: 0,
        duration: 1.7,
      });
    }
  }

  // M9: Thuận Thiên Kiếm Quang (Sacred Emerald-Gold Sword Beam!)
  spawnThuanThienBeam(x, y) {
    this.vfx.triggerShake(7.2, "#6ee7b7", 0.16);
    this.items.push({ kind: "thuanthien_beam", x, y, elapsed: 0, duration: 1.25 });
  }

  // M9: Đá Lăn Ải Chi Lăng (Bouncing Painted Mountain Ambush Boulders)
  spawnRollingBoulders(startX, groundY) {
    this.vfx.triggerShake(6.5, "#d6d3d1", 0.12);
    for (let i = 0; i < 4; i++) {
      this.items.push({
        kind: "rolling_boulder",
        x: startX + i * 24,
        y: groundY - 190 - i * 36,
        vx: 360 + i * 48,
        vy: 60,
        groundY,
        r: 22 + (i % 2) * 7,
        rot: i,
        delay: i * 0.11,
        elapsed: 0,
        duration: 1.65,
      });
    }
  }

  // M9: Phục Kích Rừng Lam Sơn (Volley of Emerald Forest Ambush Arrows + Leaves)
  spawnEmeraldArrows(x, y) {
    this.vfx.triggerShake(4, "#34d399", 0.09);
    for (let i = 0; i < 9; i++) {
      this.items.push({
        kind: "emerald_arrow",
        x: x - (i % 3) * 24,
        y: y + (i - 4) * 16,
        vx: 820 + (i % 2) * 60,
        vy: (i - 4) * 9,
        delay: i * 0.035,
        elapsed: 0,
        duration: 1.05,
      });
    }
  }

  // ===================== ERA IV: TÂY SƠN & CẬN ĐẠI =====================

  // M10: Song Đao Lửa Sông Tiền (Intertwining Twin Flame Crescents)
  spawnFlameCrescents(x, y) {
    this.vfx.triggerShake(5.5, "#fb923c", 0.13);
    for (let i = 0; i < 2; i++) {
      this.items.push({
        kind: "flame_crescent",
        x: x + i * 32,
        y,
        baseY: y,
        vx: 690,
        sign: i === 0 ? 1 : -1,
        delay: i * 0.08,
        elapsed: 0,
        duration: 1.15,
      });
    }
  }

  // M10: Sóng Lửa Đốt Thuyền (Water-Rooted Blazing Oil-Fire River Wave!)
  spawnFireWaveRiver(x, waterY) {
    this.vfx.triggerShake(6.5, "#f97316", 0.15);
    this.items.push({
      kind: "fire_wave_river",
      x,
      baseY: waterY,
      vx: 440,
      elapsed: 0,
      duration: 1.55,
    });
  }

  // M11: Tường Khiên Rơm Ướt (Advancing Wet-Straw Assault Shield Wall!)
  spawnStrawShieldWall(x, groundY) {
    this.vfx.triggerShake(4.8, "#fde047", 0.1);
    for (let i = 0; i < 3; i++) {
      this.items.push({
        kind: "straw_shield",
        x: x + i * 26,
        y: groundY - 46 + (i - 1) * 10,
        vx: 330,
        delay: i * 0.07,
        elapsed: 0,
        duration: 1.45,
      });
    }
  }

  // M11: Hỏa Hổ Công Đồn (5 Zigzagging Hỏa Hổ Bamboo Fire-Rockets!)
  spawnFireRockets(x, y) {
    this.vfx.triggerShake(6, "#ef4444", 0.13);
    for (let i = 0; i < 5; i++) {
      this.items.push({
        kind: "hoa_ho_rocket",
        x: x + (i % 2) * 18,
        y: y + (i - 2) * 20,
        baseY: y + (i - 2) * 20,
        vx: 720,
        phase: i * 1.4,
        delay: i * 0.07,
        elapsed: 0,
        duration: 1.12,
        trail: [],
        hitDone: false,
      });
    }
  }

  // M12: Phát Bắn Hùm Thiêng (Precision Rifle Streak -> Roaring Spirit Tiger Head!)
  spawnTigerSniper(x, y, targetX = 910) {
    this.vfx.triggerShake(6.2, "#fde047", 0.14);
    this.items.push({
      kind: "tiger_sniper",
      x,
      y,
      targetX,
      elapsed: 0,
      duration: 1.28,
    });
  }

  // M12: Bẫy Chông Rừng Già (Spring-Loaded Jungle Spike Trap + Vines)
  spawnJungleTrap(startX, groundY) {
    this.vfx.triggerShake(5.5, "#86efac", 0.1);
    for (let i = 0; i < 4; i++) {
      this.items.push({
        kind: "jungle_trap",
        x: startX + i * 96,
        groundY,
        delay: i * 0.07,
        elapsed: 0,
        duration: 1.55,
      });
    }
  }

  // M12: Mã Tấu Du Kích (3 Rapid Crossing Guerrilla Steel Slashes)
  spawnMacheteFlurry(x, y) {
    this.vfx.triggerShake(4.8, "#f87171", 0.1);
    for (let i = 0; i < 3; i++) {
      this.items.push({
        kind: "machete_arc",
        x: x + 40 + i * 145,
        y: y + (i % 2 === 0 ? -18 : 16),
        ang: i % 2 === 0 ? -0.55 : 0.55,
        delay: i * 0.09,
        elapsed: 0,
        duration: 0.72,
      });
    }
  }

  // ===================== ERA V: ĐỘC LẬP & THỐNG NHẤT =====================

  // M13: Phát Súng Cứu Quốc (Golden-Star Patriotic Rifle Volley)
  spawnStarRifle(x, y) {
    this.vfx.triggerShake(4.2, "#fde047", 0.1);
    for (let i = 0; i < 3; i++) {
      this.items.push({
        kind: "star_bullet",
        x: x + i * 24,
        y: y + (i - 1) * 14,
        vx: 920,
        vy: (i - 1) * 12,
        delay: i * 0.07,
        elapsed: 0,
        duration: 0.85,
        trail: [],
      });
    }
  }

  // M13: Phá Kho Thóc Cứu Dân (Shattering Iron Chains + Cascading Golden Rice!)
  spawnBreakChainsRice(x, y) {
    this.vfx.triggerShake(6, "#fde047", 0.14);
    this.items.push({ kind: "break_chains_rice", x: x + 220, y: y - 10, elapsed: 0, duration: 1.45 });
  }

  // M13: Hồi Kèn Tổng Khởi Nghĩa (Expanding Brass-Bugle Crimson-Gold Star Soundwaves!)
  spawnBugleStarWave(x, y) {
    this.vfx.triggerShake(5, "#ef4444", 0.12);
    this.items.push({ kind: "bugle_wave", x, y, elapsed: 0, duration: 1.4 });
  }

  // M14: Lựu Pháo 105 Vượt Đèo (Steep Mountain Howitzer Shell Barrage)
  spawnHowitzerRain(targetX, groundY) {
    this.vfx.triggerShake(7.5, "#fb923c", 0.16);
    for (let i = 0; i < 4; i++) {
      this.items.push({
        kind: "howitzer_shell",
        x: targetX - 310 + i * 74,
        y: -25,
        vx: 195,
        vy: 140,
        gravity: 940,
        groundY,
        delay: i * 0.14,
        elapsed: 0,
        duration: 1.35,
        trail: [],
        hitDone: false,
      });
    }
  }

  // M14: Xung Phong Giao Thông Hào (Low Trench-Assault Bayonet Wave)
  spawnTrenchDash(x, groundY) {
    this.vfx.triggerShake(5.5, "#fde047", 0.11);
    this.items.push({ kind: "trench_dash", x, y: groundY - 22, vx: 680, elapsed: 0, duration: 1.05 });
  }

  // M15: Radar Xuyên Nhiễu Khóa Đích (Anti-Jamming Radar Reticle Locking B-52!)
  spawnRadarLock(targetX = 955, targetY = 205) {
    this.vfx.triggerShake(3.2, "#2dd4bf", 0.09);
    this.items.push({ kind: "radar_lock", x: targetX, y: targetY, elapsed: 0, duration: 1.75 });
  }

  // M15: Lưới Lửa Cao Xạ Hà Nội (Criss-Crossing Flak Tracers + Sky Flak Bursts!)
  spawnFlakSkyWeb(groundY) {
    this.vfx.triggerShake(6.5, "#fb923c", 0.14);
    this.items.push({ kind: "flak_web", groundY, elapsed: 0, duration: 1.55 });
  }

  // M16: Xe Tăng 390 Húc Cổng (Armored Tank Wedge + Flying Shattered Iron Palace Gate Bars!)
  spawnTankGateRam(x, groundY) {
    this.vfx.triggerShake(9, "#ef4444", 0.18);
    this.items.push({ kind: "tank_gate_ram", x, y: groundY - 36, vx: 580, elapsed: 0, duration: 1.38 });
  }

  // M16: Đạn Xuyên Giáp 100mm (Armor-Piercing Kinetic Tank Shell + Muzzle Rings)
  spawnTankApShell(x, y) {
    this.vfx.triggerShake(7, "#fef08a", 0.15);
    this.items.push({ kind: "tank_ap_shell", x, y, vx: 980, elapsed: 0, duration: 0.9, trail: [] });
  }

  // M16: Năm Cánh Quân Thần Tốc (5 Converging Tactical Campaign Arrows!)
  spawnFiveWingArrows(targetX, targetY) {
    this.vfx.triggerShake(6.5, "#fde047", 0.14);
    this.items.push({ kind: "five_wings", tx: targetX, ty: targetY, elapsed: 0, duration: 1.5 });
  }

  // ===================== ERA VI: BIỂN ĐẢO & KHÔNG GIAN SỐ =====================

  // M17: Sóng Sonar Hải Đồ (Nautical Chart Sonar Rings + Compass Grid)
  spawnSonarPulse(x, y) {
    this.vfx.triggerShake(3.2, "#38bdf8", 0.09);
    this.items.push({ kind: "sonar_pulse", x, y, elapsed: 0, duration: 1.55 });
  }

  // M17: Sóng Bạc Vượt Bão (Heroic Water-Rooted Silver Surge Wave Moving RIGHT!)
  spawnFriendlySurf(x, waterY) {
    this.vfx.spawnTidalWave(x, waterY, 1, 168);
  }

  // ===================== UPDATE LOOP =====================

  update(dt, boundsW = 1200, liveWaterY = null) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.elapsed += dt;
      const lt = it.elapsed - (it.delay || 0);
      if (lt < 0) continue;

      if (it.kind === "fire_boat" || it.kind === "fire_wave_river") {
        if (liveWaterY !== null) {
          if (it.kind === "fire_boat") it.y = liveWaterY;
          else it.baseY = liveWaterY;
        }
      }
      if (it.kind === "river_cheval" || it.kind === "flaming_stake") {
        if (liveWaterY !== null) it.waterY = liveWaterY;
      }

      if (it.vx) it.x += it.vx * dt;
      if (it.vy) it.y += it.vy * dt;
      if (it.gravity) it.vy += it.gravity * dt;

      if (it.kind === "rolling_boulder") {
        it.vy += 980 * dt;
        it.rot += dt * 7;
        if (it.y > it.groundY - it.r) {
          it.y = it.groundY - it.r;
          it.vy = -Math.abs(it.vy) * 0.56;
          this.vfx.triggerShake(2.8);
          this.vfx.spawnHitStar(it.x, it.groundY - 4, "#f5e3c3", 24, "star");
        }
      }

      if (it.kind === "chim_lac_bird") {
        it.y = it.baseY + Math.sin(lt * 10 + it.phase) * 18;
      }
      if (it.kind === "flame_crescent") {
        it.y = it.baseY + Math.sin(lt * 13) * 32 * it.sign;
      }
      if (it.kind === "hoa_ho_rocket") {
        it.y = it.baseY + Math.sin(lt * 16 + it.phase) * 20;
        it.trail.push({ x: it.x, y: it.y });
        if (it.trail.length > 12) it.trail.shift();
        if (!it.hitDone && (it.x > boundsW - 180 || lt >= it.duration - 0.05)) {
          it.hitDone = true;
          this.vfx.spawnHitStar(it.x, it.y, "#fb923c", 46, "fire");
        }
      }
      if (it.kind === "star_bullet" || it.kind === "tank_ap_shell" || it.kind === "howitzer_shell") {
        if (!it.trail) it.trail = [];
        it.trail.push({ x: it.x, y: it.y });
        if (it.trail.length > 11) it.trail.shift();
      }
      if (it.kind === "bronze_rain_arrow" && !it.hitDone && it.y >= it.groundY - 12) {
        it.hitDone = true;
        this.vfx.spawnHitStar(it.x, it.groundY - 10, "#fde047", 28, "star");
        this.items.splice(i, 1);
        continue;
      }
      if (it.kind === "howitzer_shell" && !it.hitDone && it.y >= it.groundY - 12) {
        it.hitDone = true;
        this.vfx.triggerShake(5.2, "#fb923c", 0.1);
        this.vfx.spawnHitStar(it.x, it.groundY - 14, "#fb923c", 56, "fire");
        this.items.splice(i, 1);
        continue;
      }
      if (it.kind === "fire_boat" && !it.hitDone && it.x > boundsW - 240) {
        it.hitDone = true;
        this.vfx.spawnHitStar(it.x, it.y - 24, "#fb923c", 60, "fire");
      }
      if (it.kind === "twin_sword_x" && !it.hitDone && it.x > boundsW - 210) {
        it.hitDone = true;
        this.vfx.spawnHitStar(it.x, it.y, "#fde047", 54, "slash");
      }

      if (lt >= it.duration || it.x > boundsW + 180) {
        this.items.splice(i, 1);
      }
    }
  }

  // ===================== RENDER LOOP =====================

  draw(ctx, rect = null) {
    for (const it of this.items) {
      const lt = it.elapsed - (it.delay || 0);
      if (lt <= 0) continue;
      const p = clamp(lt / it.duration, 0, 1);
      const alpha = p < 0.1 ? p / 0.1 : p > 0.78 ? (1 - p) / 0.22 : 1;

      switch (it.kind) {
        case "iron_whip":
          this._drawIronWhip(ctx, it, p, alpha);
          break;
        case "bamboo_cyclone":
          this._drawBambooCyclone(ctx, it, p, alpha);
          break;
        case "bronze_rain_arrow":
          this._drawBronzeArrow(ctx, it, alpha);
          break;
        case "coloa_spiral":
          this._drawCoLoaSpiral(ctx, it, p, alpha);
          break;
        case "twin_sword_x":
          this._drawTwinSwordX(ctx, it, p, alpha);
          break;
        case "elephant_phantom":
          this._drawElephantPhantom(ctx, it, p, alpha);
          break;
        case "chim_lac_bird":
          this._drawChimLacBird(ctx, it, lt, alpha);
          break;
        case "heavy_cleave":
          this._drawHeavyCleave(ctx, it, p, alpha);
          break;
        case "reed_blade":
          this._drawReedBlade(ctx, it, lt, alpha);
          break;
        case "karst_pillar":
          this._drawKarstPillar(ctx, it, lt, p);
          break;
        case "poem_scroll":
          this._drawPoemScroll(ctx, it, p, alpha);
          break;
        case "river_cheval":
          this._drawRiverCheval(ctx, it, lt, p);
          break;
        case "moon_slash":
          this._drawMoonSlash(ctx, it, alpha);
          break;
        case "fire_boat":
          this._drawFireBoat(ctx, it, lt, alpha);
          break;
        case "flaming_stake":
          this._drawFlamingStake(ctx, it, lt, p);
          break;
        case "thuanthien_beam":
          this._drawThuanThienBeam(ctx, it, p, alpha);
          break;
        case "rolling_boulder":
          this._drawRollingBoulder(ctx, it, alpha);
          break;
        case "emerald_arrow":
          this._drawEmeraldArrow(ctx, it, alpha);
          break;
        case "flame_crescent":
          this._drawFlameCrescent(ctx, it, lt, alpha);
          break;
        case "fire_wave_river":
          this._drawFireWaveRiver(ctx, it, lt, p);
          break;
        case "straw_shield":
          this._drawStrawShield(ctx, it, p, alpha);
          break;
        case "hoa_ho_rocket":
          this._drawHoaHoRocket(ctx, it, alpha);
          break;
        case "tiger_sniper":
          this._drawTigerSniper(ctx, it, p, alpha);
          break;
        case "jungle_trap":
          this._drawJungleTrap(ctx, it, lt, p);
          break;
        case "machete_arc":
          this._drawMacheteArc(ctx, it, p, alpha);
          break;
        case "star_bullet":
          this._drawStarBullet(ctx, it, alpha);
          break;
        case "break_chains_rice":
          this._drawBreakChainsRice(ctx, it, p, alpha);
          break;
        case "bugle_wave":
          this._drawBugleWave(ctx, it, p, alpha);
          break;
        case "howitzer_shell":
          this._drawHowitzerShell(ctx, it, alpha);
          break;
        case "trench_dash":
          this._drawTrenchDash(ctx, it, p, alpha);
          break;
        case "radar_lock":
          this._drawRadarLock(ctx, it, p, alpha);
          break;
        case "flak_web":
          this._drawFlakWeb(ctx, it, p, alpha, rect);
          break;
        case "tank_gate_ram":
          this._drawTankGateRam(ctx, it, p, alpha);
          break;
        case "tank_ap_shell":
          this._drawTankApShell(ctx, it, alpha);
          break;
        case "five_wings":
          this._drawFiveWings(ctx, it, p, alpha);
          break;
        case "sonar_pulse":
          this._drawSonarPulse(ctx, it, p, alpha);
          break;
      }
    }
  }

  // -------------------- INDIVIDUAL HAND-PAINTED DRAWERS --------------------

  _drawIronWhip(ctx, it, p, alpha) {
    const reach = easeOutCubic(Math.min(1, p * 2.4)) * 560;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Forged dark-iron whip curve
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(it.x, it.y);
    ctx.bezierCurveTo(it.x + reach * 0.35, it.y - 95, it.x + reach * 0.72, it.y + 62, it.x + reach, it.y - 12);
    ctx.stroke();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Jagged golden-cyan Phù Đổng thunderbolts crackling along the iron whip!
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const px = it.x + reach * t;
      const py = it.y + Math.sin(t * Math.PI * 2) * -46 + (s % 2 === 0 ? -18 : 18);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawBambooCyclone(ctx, it, p, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    // Swirling golden-green dust tornado funnel
    ctx.fillStyle = "rgba(134, 239, 172, 0.28)";
    ctx.strokeStyle = "#4d7c0f";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, 54);
    ctx.quadraticCurveTo(-58, -10, -76, -86);
    ctx.lineTo(76, -86);
    ctx.quadraticCurveTo(58, -10, 26, 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4 Uprooted Spinning Tre Đằng Ngà (Ivory-Gold Bamboo Stalks)
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(p * 11 + (Math.PI / 2) * i);
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          roundRectPath(c, -5, -72, 10, 120, 4);
        },
        { colorTop: "#fef08a", colorMid: "#84cc16", colorBottom: "#365314", gradY0: -72, gradY1: 48, texture: "wood", lineWidth: 2 }
      );
      ctx.restore();
    }
    ctx.restore();
  }

  _drawBronzeArrow(ctx, it, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(it.x, it.y);
    ctx.rotate(Math.atan2(it.vy, it.vx));
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    // 3-winged Âu Lạc bronze arrowhead!
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(8, -7.5);
    ctx.lineTo(12, 0);
    ctx.lineTo(8, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawCoLoaSpiral(ctx, it, p, alpha) {
    const reach = easeOutCubic(Math.min(1, p * 1.9)) * 460;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Swirling 9-ring earthen rampart spiral on the battlefield floor
    ctx.save();
    ctx.translate(it.x + reach * 0.55, it.y + 4);
    ctx.scale(1.85, 0.42);
    drawFolkSpiral(ctx, 0, 0, Math.max(24, reach * 0.45), p * 5, 3.2, "#fde047", 4.2);
    drawFolkSpiral(ctx, 0, 0, Math.max(20, reach * 0.41), p * 5 + 0.4, 3.0, "#b45309", 3.4);
    ctx.restore();

    // 3 Rising Painted Cổ Loa Rammed-Earth Citadel Battlements!
    for (let i = 0; i < 3; i++) {
      const rise = easeOutBack(clamp((p - i * 0.08) * 3, 0, 1));
      const bh = 68 * rise;
      if (bh < 6) continue;
      const bx = it.x + 85 + i * 145;
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(bx - 42, it.y + 10);
          c.lineTo(bx - 34, it.y - bh);
          c.lineTo(bx - 16, it.y - bh);
          c.lineTo(bx - 16, it.y - bh + 14);
          c.lineTo(bx + 16, it.y - bh + 14);
          c.lineTo(bx + 16, it.y - bh);
          c.lineTo(bx + 34, it.y - bh);
          c.lineTo(bx + 42, it.y + 10);
          c.closePath();
        },
        { colorTop: "#eab308", colorMid: "#a16207", colorBottom: "#451a03", gradY0: it.y - bh, gradY1: it.y + 10, texture: "paper", lineWidth: 2.3 }
      );
    }
    ctx.restore();
  }

  _drawTwinSwordX(ctx, it, p, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    // Trailing crimson silk ribbons
    ctx.strokeStyle = "rgba(220, 38, 38, 0.72)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12, -22);
    ctx.quadraticCurveTo(-68, -42 + Math.sin(p * 18) * 14, -120, -18);
    ctx.moveTo(-12, 22);
    ctx.quadraticCurveTo(-68, 42 - Math.sin(p * 18) * 14, -120, 18);
    ctx.stroke();

    // Glowing Crossing Twin Swords forming an iconic X!
    ctx.rotate(p * 6);
    for (const ang of [-0.72, 0.72]) {
      ctx.save();
      ctx.rotate(ang);
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-58, 0);
          c.quadraticCurveTo(0, -18, 62, 0);
          c.quadraticCurveTo(0, 18, -58, 0);
          c.closePath();
        },
        { colorTop: "#fffbeb", colorMid: "#fde047", colorBottom: "#dc2626", gradY0: -16, gradY1: 16, texture: "lacquer", lineWidth: 2.4 }
      );
      ctx.restore();
    }
    ctx.restore();
  }

  _drawElephantPhantom(ctx, it, p, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha * 0.94;

    // Swirling golden dust wake beneath elephant
    ctx.fillStyle = it.fiery ? "rgba(251, 146, 60, 0.45)" : "rgba(254, 240, 138, 0.42)";
    ctx.beginPath();
    ctx.ellipse(-34, 34, 68, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stylized Painted Vietnamese War-Elephant Spirit Head & Trunk!
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-64, -36);
        c.quadraticCurveTo(-10, -68, 44, -38);
        c.quadraticCurveTo(72, -18, 64, 14);
        c.quadraticCurveTo(88, 22, 92, -6);
        c.quadraticCurveTo(106, 26, 70, 42);
        c.quadraticCurveTo(36, 46, 18, 22);
        c.lineTo(-56, 36);
        c.closePath();
      },
      {
        colorTop: it.fiery ? "#fef08a" : "#fde68a",
        colorMid: it.fiery ? "#f97316" : "#d97706",
        colorBottom: it.fiery ? "#991b1b" : "#78350f",
        gradY0: -64,
        gradY1: 42,
        texture: "paper",
        lineWidth: 2.8,
      }
    );

    // Crimson brocade war-headpiece + curved ivory tusks
    ctx.fillStyle = "#dc2626";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -52);
    ctx.lineTo(36, -42);
    ctx.lineTo(24, -10);
    ctx.lineTo(-8, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved gleaming ivory tusk!
    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(42, 8);
    ctx.quadraticCurveTo(82, 16, 102, -16);
    ctx.quadraticCurveTo(78, 32, 36, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce glowing eye
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(34, -22, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath();
    ctx.arc(36, -22, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // If Quang Trung's Hỏa Hổ Elephant: blazing fire jet erupting from howdah tube!
    if (it.fiery) {
      const fg = ctx.createLinearGradient(20, -48, 175, -48);
      fg.addColorStop(0, "#fef08a");
      fg.addColorStop(0.55, "#f97316");
      fg.addColorStop(1, "rgba(220, 38, 38, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(22, -48);
      ctx.quadraticCurveTo(96, -82, 178, -56);
      ctx.quadraticCurveTo(106, -22, 22, -36);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawChimLacBird(ctx, it, lt, alpha) {
    const flap = Math.sin(lt * 22 + it.phase) * 9;
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(8, -4);
    ctx.lineTo(0, -18 - flap);
    ctx.lineTo(-8, -4);
    ctx.lineTo(-26, -8);
    ctx.lineTo(-16, 0);
    ctx.lineTo(-26, 8);
    ctx.lineTo(-8, 4);
    ctx.lineTo(0, 14 + flap * 0.5);
    ctx.lineTo(8, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawHeavyCleave(ctx, it, p, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    // Glowing golden furrow racing along ground
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(Math.max(220, it.x - 160), it.groundY + 4);
    ctx.lineTo(it.x + 28, it.groundY + 4);
    ctx.stroke();

    // Towering Heavy Silver-Crimson Đại Đao Cleave Blade
    ctx.translate(it.x, it.y + 8);
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-26, -96);
        c.quadraticCurveTo(46, -42, 48, 12);
        c.quadraticCurveTo(42, 62, -16, 94);
        c.quadraticCurveTo(14, 24, 14, -8);
        c.quadraticCurveTo(12, -46, -26, -96);
        c.closePath();
      },
      { colorTop: "#ffffff", colorMid: "#cbd5e1", colorBottom: "#b91c1c", gradY0: -96, gradY1: 94, texture: "lacquer", lineWidth: 2.8 }
    );
    ctx.restore();
  }

  _drawReedBlade(ctx, it, lt, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(Math.sin(lt * 10 + it.spin) * 0.35);
    ctx.globalAlpha = alpha;
    // White fluffy Hoa Lư reed plume flying like a wind-blade!
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.quadraticCurveTo(6, -12, -12, -3);
    ctx.quadraticCurveTo(6, 12, 26, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawKarstPillar(ctx, it, lt, p) {
    const rise = easeOutBack(clamp(lt / 0.25, 0, 1));
    const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
    const h = it.maxH * rise * fade;
    if (h < 8) return;
    const hw = it.w * 0.5;
    const by = it.groundY + 12;
    ctx.save();
    ctx.globalAlpha = clamp(fade, 0, 1);
    // Steep Stratified Ninh Bình Limestone Karst Tower (distinct from Mount Tản Viên!)
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(it.x - hw, by);
        c.lineTo(it.x - hw * 0.85, by - h * 0.62);
        c.lineTo(it.x - hw * 0.65, by - h);
        c.lineTo(it.x + hw * 0.55, by - h * 0.94);
        c.lineTo(it.x + hw * 0.82, by - h * 0.52);
        c.lineTo(it.x + hw, by);
        c.closePath();
      },
      { colorTop: "#94a3b8", colorMid: "#475569", colorBottom: "#1e293b", gradY0: by - h, gradY1: by, texture: "paper", lineWidth: 2.5 }
    );
    // Tiny green pine tuft crowning the limestone karst summit!
    ctx.fillStyle = "#166534";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(it.x - 4, by - h - 4, hw * 0.52, 8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawPoemScroll(ctx, it, p, alpha) {
    const unfurl = easeOutCubic(Math.min(1, p * 4.5));
    const scrollW = 368 * unfurl;
    const cx = it.x + 270;
    const cy = Math.max(132, it.y);
    ctx.save();
    ctx.globalAlpha = alpha;

    // Expanding golden/crimson soundwaves pulsing outward from the sacred proclamation!
    for (let r = 0; r < 3; r++) {
      const rad = Math.max(18, 42 + easeOutCubic(p) * 320 - r * 54);
      ctx.strokeStyle = it.crimson ? (r % 2 === 0 ? "#ef4444" : "#fde047") : r % 2 === 0 ? "#fde047" : "#fb923c";
      ctx.lineWidth = Math.max(1.5, 4.8 - r);
      ctx.beginPath();
      ctx.arc(it.x + 30, cy + 40, rad, -0.68, 0.68);
      ctx.stroke();
    }

    if (scrollW > 24) {
      // Luminous golden aura halo behind scroll
      ctx.fillStyle = it.crimson ? "rgba(239, 68, 68, 0.24)" : "rgba(254, 240, 138, 0.24)";
      roundRectPath(ctx, cx - scrollW / 2 - 8, cy - 36, scrollW + 16, 72, 12);
      ctx.fill();

      // Unfurling Silk-and-Parchment Scroll Body
      paintFolkShape(
        ctx,
        (c) => {
          roundRectPath(c, cx - scrollW / 2, cy - 30, scrollW, 60, 6);
        },
        {
          colorTop: it.crimson ? "#dc2626" : "#fffbeb",
          colorMid: it.crimson ? "#991b1b" : "#fef08a",
          colorBottom: it.crimson ? "#7f1d1d" : "#eab308",
          gradY0: cy - 30,
          gradY1: cy + 30,
          texture: "paper",
          lineWidth: 2.6,
        }
      );

      // Inner crimson-gold decorative border frame
      ctx.strokeStyle = it.crimson ? "#fde047" : "#b91c1c";
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, cx - scrollW / 2 + 8, cy - 23, Math.max(10, scrollW - 16), 46, 3);
      ctx.stroke();

      // Carved lacquer wooden scroll rollers on left & right ends
      for (const sx of [cx - scrollW / 2, cx + scrollW / 2]) {
        paintFolkShape(
          ctx,
          (c) => {
            roundRectPath(c, sx - 7, cy - 37, 14, 74, 5);
          },
          { colorTop: "#fde047", colorMid: "#92400e", colorBottom: "#451a03", gradY0: cy - 37, gradY1: cy + 37, texture: "wood", lineWidth: 2.2 }
        );
      }

      if (unfurl > 0.25) {
        drawFittedVietnameseText(ctx, it.text, cx, cy + 1, Math.max(40, scrollW - 38), {
          maxFont: 21,
          minFont: 11,
          weight: 800,
          family: '"Be Vietnam Pro", "Segoe UI", sans-serif',
          fill: it.crimson ? "#fef08a" : "#7c2d12",
        });
      }
    }
    ctx.restore();
  }

  _drawRiverCheval(ctx, it, lt, p) {
    const rise = easeOutBack(clamp(lt / 0.24, 0, 1));
    const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
    const h = 88 * rise * fade;
    if (h < 8) return;
    ctx.save();
    ctx.translate(it.x, it.waterY + 12);
    ctx.globalAlpha = clamp(fade, 0, 1);
    for (const ang of [-0.36, 0.36]) {
      ctx.save();
      ctx.rotate(ang);
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-6, 4);
          c.lineTo(-4, -h + 14);
          c.lineTo(0, -h);
          c.lineTo(4, -h + 14);
          c.lineTo(6, 4);
          c.closePath();
        },
        { colorTop: "#bef264", colorBottom: "#365314", gradY0: -h, gradY1: 4, texture: "wood", lineWidth: 2.1 }
      );
      ctx.restore();
    }
    // Rope lash at intersection + river splash foam
    ctx.fillStyle = "#fde68a";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -h * 0.42, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.ellipse(0, -2, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawMoonSlash(ctx, it, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#e0f2fe";
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-16, -42);
    ctx.quadraticCurveTo(34, -18, 34, 0);
    ctx.quadraticCurveTo(34, 18, -16, 42);
    ctx.quadraticCurveTo(10, 14, 10, 0);
    ctx.quadraticCurveTo(10, -14, -16, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSunStar(ctx, -18, 0, 9, 4, "#fef9c3");
    ctx.restore();
  }

  _drawFireBoat(ctx, it, lt, alpha) {
    const bob = Math.sin(lt * 10) * 4;
    ctx.save();
    ctx.translate(it.x, it.y + 8 + bob);
    ctx.globalAlpha = alpha;

    // Blazing straw & timber flames roaring above fire-boat!
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-36, -12);
    ctx.quadraticCurveTo(-24, -56 - Math.sin(lt * 16) * 8, -4, -30);
    ctx.quadraticCurveTo(6, -68 + Math.cos(lt * 14) * 8, 22, -26);
    ctx.quadraticCurveTo(34, -46, 42, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(-20, -12);
    ctx.quadraticCurveTo(4, -46, 24, -12);
    ctx.closePath();
    ctx.fill();

    // Curved Vietnamese wooden fire-boat hull
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-46, -14);
        c.lineTo(48, -14);
        c.quadraticCurveTo(36, 10, 0, 10);
        c.quadraticCurveTo(-36, 10, -46, -14);
        c.closePath();
      },
      { colorTop: "#92400e", colorBottom: "#451a03", gradY0: -14, gradY1: 10, texture: "wood", lineWidth: 2.4 }
    );
    ctx.restore();
  }

  _drawFlamingStake(ctx, it, lt, p) {
    const rise = easeOutBack(clamp(lt / 0.24, 0, 1));
    const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
    const h = it.maxH * rise * fade;
    if (h < 8) return;
    ctx.save();
    ctx.translate(it.x, it.waterY + 14);
    ctx.rotate(-0.18);
    ctx.globalAlpha = clamp(fade, 0, 1);

    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-9, 2);
        c.lineTo(-6, -h + 24);
        c.lineTo(0, -h);
        c.lineTo(6, -h + 24);
        c.lineTo(9, 2);
        c.closePath();
      },
      { colorTop: "#7c2d12", colorBottom: "#290d06", gradY0: -h, gradY1: 2, texture: "wood", lineWidth: 2.3 }
    );
    // Oil-soaked flame crown blazing around the stake tip!
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -h + 28);
    ctx.quadraticCurveTo(-20, -h - 6, 0, -h - 28 - Math.sin(lt * 18) * 6);
    ctx.quadraticCurveTo(20, -h - 6, 14, -h + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.ellipse(0, -h + 4, 7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawThuanThienBeam(ctx, it, p, alpha) {
    const reach = easeOutCubic(Math.min(1, p * 2.5)) * 700;
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(it.x, it.y, it.x + reach, it.y);
    g.addColorStop(0, "#fffbeb");
    g.addColorStop(0.4, "#fde047");
    g.addColorStop(0.75, "#34d399");
    g.addColorStop(1, "rgba(16, 185, 129, 0.15)");
    ctx.fillStyle = g;
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - 16);
    ctx.lineTo(it.x + reach - 42, it.y - 30);
    ctx.lineTo(it.x + reach + 18, it.y);
    ctx.lineTo(it.x + reach - 42, it.y + 30);
    ctx.lineTo(it.x, it.y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pure white sacred sword-blade inner core
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(it.x, it.y - 7, Math.max(10, reach - 20), 14);
    ctx.restore();
  }

  _drawRollingBoulder(ctx, it, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.rot);
    ctx.globalAlpha = alpha;
    const r = it.r;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(r, -4);
        c.lineTo(r * 0.55, -r * 0.9);
        c.lineTo(-r * 0.65, -r * 0.8);
        c.lineTo(-r, 2);
        c.lineTo(-r * 0.45, r * 0.92);
        c.lineTo(r * 0.72, r * 0.75);
        c.closePath();
      },
      { colorTop: "#a8a29e", colorMid: "#57534e", colorBottom: "#292524", gradY0: -r, gradY1: r, texture: "paper", lineWidth: 2.5 }
    );
    ctx.restore();
  }

  _drawEmeraldArrow(ctx, it, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(Math.atan2(it.vy, it.vx));
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(18, 0);
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(10, -6);
    ctx.lineTo(10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawFlameCrescent(ctx, it, lt, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(lt * 5 * it.sign);
    ctx.globalAlpha = alpha;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-18, -44);
        c.quadraticCurveTo(36, -16, 36, 0);
        c.quadraticCurveTo(36, 16, -18, 44);
        c.quadraticCurveTo(8, 14, 8, 0);
        c.quadraticCurveTo(8, -14, -18, -44);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#f97316", colorBottom: "#b91c1c", gradY0: -44, gradY1: 44, texture: "none", lineWidth: 2.4 }
    );
    ctx.restore();
  }

  _drawFireWaveRiver(ctx, it, lt, p) {
    const rise = easeOutBack(clamp(lt / 0.28, 0, 1));
    const subside = p > 0.76 ? (1 - p) / 0.24 : 1;
    const h = 132 * rise * subside;
    if (h < 10) return;
    ctx.save();
    ctx.translate(it.x, it.baseY + 24);
    ctx.globalAlpha = clamp(subside * 1.4, 0, 1);

    // Water-rooted blazing orange-crimson fire-wave rolling across Tiền River!
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-98, 4);
        c.bezierCurveTo(-72, -h * 0.85, 10, -h * 1.15, 76, -h * 0.64);
        c.lineTo(54, -h * 0.42);
        c.lineTo(78, -h * 0.28);
        c.quadraticCurveTo(52, -8, 86, 4);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#f97316", colorBottom: "#991b1b", gradY0: -h, gradY1: 4, texture: "paper", lineWidth: 2.6 }
    );
    // Glowing surf ember rim along water line
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-92, 0);
    ctx.quadraticCurveTo(0, -18, 86, 0);
    ctx.stroke();
    ctx.restore();
  }

  _drawStrawShield(ctx, it, p, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    // Woven golden wet-straw wooden shield panel (Khiên Rơm Ướt Quang Trung!)
    paintFolkShape(
      ctx,
      (c) => {
        roundRectPath(c, -18, -48, 36, 96, 8);
      },
      { colorTop: "#fde047", colorMid: "#ca8a04", colorBottom: "#713f12", gradY0: -48, gradY1: 48, texture: "fabric", lineWidth: 2.5 }
    );
    // Horizontal woven bamboo bands + water sheen droplets
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2;
    for (let y = -30; y <= 30; y += 20) {
      ctx.beginPath();
      ctx.moveTo(-16, y);
      ctx.lineTo(16, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#bae6fd";
    for (const [dx, dy] of [
      [22, -24],
      [26, 4],
      [20, 26],
    ]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawHoaHoRocket(ctx, it, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (it.trail.length >= 2) {
      for (let i = 1; i < it.trail.length; i++) {
        const p0 = it.trail[i - 1];
        const p1 = it.trail[i];
        const r = i / it.trail.length;
        ctx.strokeStyle = r > 0.5 ? "#fde047" : "#ef4444";
        ctx.lineWidth = r * 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }
    ctx.translate(it.x, it.y);
    // Bamboo fire-rocket tube + blazing warhead
    paintFolkShape(
      ctx,
      (c) => {
        roundRectPath(c, -22, -6, 36, 12, 4);
      },
      { colorTop: "#ef4444", colorBottom: "#7f1d1d", gradY0: -6, gradY1: 6, texture: "wood", lineWidth: 2 }
    );
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(12, -8);
    ctx.lineTo(12, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawTigerSniper(ctx, it, p, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    // Blazing sniper beam from Đề Thám's rifle to target
    const beamP = clamp(p * 3.5, 0, 1);
    const ex = it.x + (it.targetX - it.x) * beamP;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = Math.max(2, 7 * (1 - p * 0.7));
    ctx.beginPath();
    ctx.moveTo(it.x, it.y);
    ctx.lineTo(ex, it.y - 6);
    ctx.stroke();

    // Roaring Golden Spirit Tiger Head ("Hùm Thiêng Yên Thế") exploding on impact!
    if (p > 0.22) {
      const tp = clamp((p - 0.22) / 0.78, 0, 1);
      const sc = easeOutBack(Math.min(1, tp * 2.5));
      ctx.save();
      ctx.translate(it.targetX, it.y - 10);
      ctx.scale(sc, sc);
      ctx.globalAlpha = clamp((1 - tp) * 1.45, 0, 1);
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(0, -48);
          c.lineTo(36, -54);
          c.lineTo(44, -18);
          c.lineTo(54, 10);
          c.lineTo(28, 42);
          c.lineTo(0, 50);
          c.lineTo(-28, 42);
          c.lineTo(-54, 10);
          c.lineTo(-44, -18);
          c.lineTo(-36, -54);
          c.closePath();
        },
        { colorTop: "#fef08a", colorMid: "#f59e0b", colorBottom: "#b45309", gradY0: -52, gradY1: 50, texture: "paper", lineWidth: 2.6 }
      );
      // Bold Hàng Trống black tiger forehead stripes + fierce eyes + roaring fangs!
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.lineTo(16, -34);
      ctx.moveTo(-12, -24);
      ctx.lineTo(12, -24);
      ctx.moveTo(0, -40);
      ctx.lineTo(0, -18);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-18, -8, 8, 5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(18, -8, 8, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.arc(-18, -8, 3, 0, Math.PI * 2);
      ctx.arc(18, -8, 3, 0, Math.PI * 2);
      ctx.fill();
      // Roaring jaws + white fangs
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.ellipse(0, 20, 22, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-14, 10);
      ctx.lineTo(-9, 24);
      ctx.lineTo(-4, 10);
      ctx.moveTo(14, 10);
      ctx.lineTo(9, 24);
      ctx.lineTo(4, 10);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawJungleTrap(ctx, it, lt, p) {
    const rise = easeOutBack(clamp(lt / 0.2, 0, 1));
    const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
    const h = 92 * rise * fade;
    if (h < 8) return;
    ctx.save();
    ctx.translate(it.x, it.groundY + 10);
    ctx.globalAlpha = clamp(fade, 0, 1);
    for (const [dx, rot] of [
      [-14, -0.24],
      [0, 0],
      [14, 0.24],
    ]) {
      ctx.save();
      ctx.translate(dx, 0);
      ctx.rotate(rot);
      paintFolkShape(
        ctx,
        (c) => {
          c.beginPath();
          c.moveTo(-5, 0);
          c.lineTo(0, -h);
          c.lineTo(5, 0);
          c.closePath();
        },
        { colorTop: "#d9f99d", colorBottom: "#14532d", gradY0: -h, gradY1: 0, texture: "wood", lineWidth: 2 }
      );
      ctx.restore();
    }
    ctx.restore();
  }

  _drawMacheteArc(ctx, it, p, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.ang);
    ctx.globalAlpha = alpha;
    const sweep = easeOutCubic(Math.min(1, p * 2.2));
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, 56, -1.1, -1.1 + sweep * 2.2);
    ctx.stroke();
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 44, -0.9, -0.9 + sweep * 1.9);
    ctx.stroke();
    ctx.restore();
  }

  _drawStarBullet(ctx, it, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (it.trail.length >= 2) {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(it.trail[0].x, it.trail[0].y);
      for (const pt of it.trail) ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    drawSunStar(ctx, it.x, it.y, 13, 5, "#fef08a", FOLK_INK);
    ctx.restore();
  }

  _drawBreakChainsRice(ctx, it, p, alpha) {
    const spread = easeOutCubic(p) * 185;
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    // Shattering iron chain links bursting outward!
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + 0.3;
      const cx = Math.cos(a) * spread;
      const cy = Math.sin(a) * spread * 0.65;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a + p * 5);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Cascading glowing golden paddy rice stalks (Bông Lúa Vàng Cứu Dân!)
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      const rx = Math.cos(a) * spread * 0.88;
      const ry = Math.sin(a) * spread * 0.55 - 12;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(a);
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 1.6;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.ellipse(g * 9, -4, 6, 3, -0.4, 0, Math.PI * 2);
        ctx.ellipse(g * 9, 4, 6, 3, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _drawBugleWave(ctx, it, p, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let r = 0; r < 3; r++) {
      const rad = Math.max(16, 40 + easeOutCubic(p) * 380 - r * 62);
      ctx.strokeStyle = r % 2 === 0 ? "#ef4444" : "#fde047";
      ctx.lineWidth = 5.5 - r;
      ctx.beginPath();
      ctx.arc(it.x, it.y, rad, -0.64, 0.64);
      ctx.stroke();
      const sa = -0.35 + r * 0.35;
      drawSunStar(ctx, it.x + Math.cos(sa) * rad, it.y + Math.sin(sa) * rad, 11, 5, "#fef08a", FOLK_INK);
    }
    ctx.restore();
  }

  _drawHowitzerShell(ctx, it, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (it.trail.length >= 2) {
      ctx.strokeStyle = "rgba(251, 146, 60, 0.72)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(it.trail[0].x, it.trail[0].y);
      for (const pt of it.trail) ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    ctx.translate(it.x, it.y);
    ctx.rotate(Math.atan2(it.vy, it.vx));
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(22, 0);
        c.quadraticCurveTo(10, -8, -16, -7);
        c.lineTo(-16, 7);
        c.quadraticCurveTo(10, 8, 22, 0);
        c.closePath();
      },
      { colorTop: "#fde047", colorMid: "#65a30d", colorBottom: "#365314", gradY0: -8, gradY1: 8, texture: "lacquer", lineWidth: 2 }
    );
    ctx.restore();
  }

  _drawTrenchDash(ctx, it, p, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-64, -36);
        c.lineTo(74, 0);
        c.lineTo(-64, 36);
        c.lineTo(-20, 0);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#65a30d", colorBottom: "#365314", gradY0: -36, gradY1: 36, texture: "paper", lineWidth: 2.5 }
    );
    ctx.restore();
  }

  _drawRadarLock(ctx, it, p, alpha) {
    const r = Math.max(24, 96 - easeOutCubic(Math.min(1, p * 2.2)) * 34);
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    // Rotating target lock corners
    ctx.save();
    ctx.rotate(p * 3.5);
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(r + 8, -14);
      ctx.lineTo(r + 8, 14);
      ctx.moveTo(r - 12, 0);
      ctx.lineTo(r + 16, 0);
      ctx.stroke();
    }
    ctx.restore();
    // Crisp vector lock-on pill below reticle
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2;
    roundRectPath(ctx, -64, r + 14, 128, 24, 10);
    ctx.fill();
    ctx.stroke();
    drawFittedVietnameseText(ctx, "ĐÃ KHÓA B-52", 0, r + 26.5, 114, {
      maxFont: 11,
      minFont: 8,
      weight: 800,
      fill: "#fef08a",
    });
    ctx.restore();
  }

  _drawFlakWeb(ctx, it, p, alpha, rect) {
    const w = rect ? rect.w : 1200;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Criss-crossing upward 100mm anti-aircraft tracer beams
    const bursts = [
      { bx: 240, tx: 540, ty: 145 },
      { bx: 310, tx: 680, ty: 110 },
      { bx: 380, tx: 810, ty: 160 },
      { bx: 450, tx: 920, ty: 120 },
      { bx: 520, tx: 1030, ty: 175 },
      { bx: 340, tx: 750, ty: 205 },
    ];
    for (let i = 0; i < bursts.length; i++) {
      const b = bursts[i];
      const lp = clamp((p - i * 0.06) * 2.4, 0, 1);
      if (lp <= 0) continue;
      const ex = b.bx + (b.tx - b.bx) * Math.min(1, lp * 1.4);
      const ey = it.groundY - 12 + (b.ty - (it.groundY - 12)) * Math.min(1, lp * 1.4);
      ctx.strokeStyle = i % 2 === 0 ? "#fde047" : "#fb923c";
      ctx.lineWidth = 3.2;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(b.bx, it.groundY - 12);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      if (lp > 0.55) {
        const bp = (lp - 0.55) / 0.45;
        const br = Math.max(8, 34 * easeOutBack(bp));
        ctx.fillStyle = "rgba(30, 41, 59, 0.82)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(b.tx, b.ty, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawSunStar(ctx, b.tx, b.ty, br * 0.62, 8, "#f97316", "#fef08a");
      }
    }
    ctx.restore();
  }

  _drawTankGateRam(ctx, it, p, alpha) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.globalAlpha = alpha;

    // Massive Crimson-Gold Armored Shock-Wedge of Tank 390
    paintFolkShape(
      ctx,
      (c) => {
        c.beginPath();
        c.moveTo(-68, -48);
        c.quadraticCurveTo(38, -44, 86, 0);
        c.quadraticCurveTo(38, 44, -68, 48);
        c.quadraticCurveTo(10, 0, -68, -48);
        c.closePath();
      },
      { colorTop: "#fef08a", colorMid: "#ef4444", colorBottom: "#991b1b", gradY0: -48, gradY1: 48, texture: "lacquer", lineWidth: 2.8 }
    );

    // 6 Shattering, Spinning Black Iron Palace-Gate Bars with Golden Spear Finials Flying Ahead!
    for (let i = 0; i < 6; i++) {
      const fx = 54 + i * 28 + p * 95;
      const fy = -32 + (i % 3) * 28 - Math.sin(p * Math.PI) * (42 + i * 10);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(p * 6.5 * (i % 2 === 0 ? 1 : -1) + i);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(0, 24);
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(-5, -22);
      ctx.lineTo(5, -22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawTankApShell(ctx, it, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (it.trail.length >= 2) {
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(it.trail[0].x, it.trail[0].y);
      for (const pt of it.trail) ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    ctx.translate(it.x, it.y);
    // Kinetic piercing spear round + shock-cone!
    ctx.strokeStyle = "rgba(254, 240, 138, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -26);
    ctx.lineTo(28, 0);
    ctx.lineTo(-22, 26);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = FOLK_INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(-14, -8);
    ctx.lineTo(-14, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawFiveWings(ctx, it, p, alpha) {
    // 5 Converging Strategic Campaign Arrows launching cleanly AHEAD of Tank 390 (hero face 100% clear!)
    const origins = [
      { x: 430, y: 110, ctrlX: 660, ctrlY: 145 },
      { x: 385, y: 190, ctrlX: 640, ctrlY: 220 },
      { x: 375, y: 275, ctrlX: 640, ctrlY: 295 },
      { x: 385, y: 365, ctrlX: 640, ctrlY: 365 },
      { x: 440, y: 432, ctrlX: 685, ctrlY: 425 },
    ];
    const prog = easeOutCubic(Math.min(1, p * 2.1));
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < origins.length; i++) {
      const o = origins[i];
      const t = prog;
      const omt = 1 - t;
      const cx = omt * omt * o.x + 2 * omt * t * o.ctrlX + t * t * it.tx;
      const cy = omt * omt * o.y + 2 * omt * t * o.ctrlY + t * t * it.ty;
      const txSlope = 2 * omt * (o.ctrlX - o.x) + 2 * t * (it.tx - o.ctrlX);
      const tySlope = 2 * omt * (o.ctrlY - o.y) + 2 * t * (it.ty - o.ctrlY);

      ctx.strokeStyle = i % 2 === 0 ? "#dc2626" : "#0284c7";
      ctx.lineWidth = 9.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.quadraticCurveTo(o.x + (o.ctrlX - o.x) * t, o.y + (o.ctrlY - o.y) * t, cx, cy);
      ctx.stroke();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3.6;
      ctx.stroke();

      const ang = Math.atan2(tySlope, txSlope);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = FOLK_INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-10, -11);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-10, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawSonarPulse(ctx, it, p, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let r = 0; r < 3; r++) {
      const rad = Math.max(16, 36 + easeOutCubic(p) * 340 - r * 68);
      ctx.strokeStyle = r % 2 === 0 ? "#38bdf8" : "#fef08a";
      ctx.lineWidth = 4 - r * 0.8;
      ctx.beginPath();
      ctx.arc(it.x, it.y, rad, -0.85, 0.85);
      ctx.stroke();
    }
    // Sweeping compass radar needle
    const sweepA = -0.75 + p * 1.5;
    ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y);
    ctx.lineTo(it.x + Math.cos(sweepA) * 320, it.y + Math.sin(sweepA) * 320);
    ctx.stroke();
    ctx.restore();
  }
}
