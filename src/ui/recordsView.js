import { CAMPAIGN_STAGES, getStageByNum } from "../data/campaign18.js";
import { loadCampaignProgress, loadBossRushRecord } from "../game/battleEngine.js";
import { drawHeroById } from "../art/bossesAndEnemies18.js";
import {
  paintFolkShape,
  drawSunStar,
  roundRectPath,
  drawFittedVietnameseText,
} from "../art/watercolorEngine.js";

/**
 * PHASE 5B — SỔ VÀNG SỬ VIỆT (HỒ SƠ THÀNH TÍCH, HUY CHƯƠNG 18 MÀN, XUẤT ẢNH PNG & BOSS RUSH)
 */

function computeHistoricalTitle(clearedCount, sRanks, bossRushBest) {
  if (clearedCount >= 18 && (sRanks >= 12 || bossRushBest >= 18)) {
    return { title: "QUỐC SƯ SỬ VIỆT", tier: "legend" };
  }
  if (clearedCount >= 12 || bossRushBest >= 12) {
    return { title: "ĐẠI TƯỚNG BÁCH CHIẾN", tier: "master" };
  }
  if (clearedCount >= 5 || bossRushBest >= 5) {
    return { title: "HÀO KIỆT LẠC VIỆT", tier: "hero" };
  }
  if (clearedCount >= 1 || bossRushBest >= 1) {
    return { title: "CHIẾN BINH RỐI DÂY", tier: "initiate" };
  }
  return { title: "TÂN BINH KHAI SỬ", tier: "rookie" };
}

export class RecordsHallView {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.active = false;

    this.titleBadgeEl = document.getElementById("recordsTitleBadge");
    this.statClearedEl = document.getElementById("recStatCleared");
    this.statSRanksEl = document.getElementById("recStatSRanks");
    this.statTotalScoreEl = document.getElementById("recStatTotalScore");
    this.statBossRushEl = document.getElementById("recStatBossRush");
    this.medalGridEl = document.getElementById("recordsMedalGrid");
    this.exportStatusEl = document.getElementById("recordsExportStatus");

    this.btnStartBossRush = document.getElementById("btnRecordsBossRush");
    this.btnExportPng = document.getElementById("btnRecordsExportPng");
    this.btnBackLobby = document.getElementById("btnRecordsBackLobby");

    this._bindEvents();
    this.refresh();
  }

  _bindEvents() {
    if (this.btnStartBossRush && this.callbacks.onStartBossRush) {
      this.btnStartBossRush.addEventListener("click", () => this.callbacks.onStartBossRush());
    }
    if (this.btnExportPng) {
      this.btnExportPng.addEventListener("click", () => this.exportCertificatePng());
    }
    if (this.btnBackLobby && this.callbacks.onBackLobby) {
      this.btnBackLobby.addEventListener("click", () => this.callbacks.onBackLobby());
    }
  }

  setActive(active) {
    this.active = active;
    if (active) this.refresh();
  }

  getSummary() {
    const prog = loadCampaignProgress();
    const cleared = prog.cleared || {};
    const rush = loadBossRushRecord();

    let clearedCount = 0;
    let sRanks = 0;
    let totalScore = 0;
    let highestStage = 1;

    for (const st of CAMPAIGN_STAGES) {
      const rec = cleared[st.num];
      if (rec) {
        clearedCount++;
        if (rec.bestRank === "S") sRanks++;
        totalScore += Number(rec.bestScore) || 0;
        highestStage = st.num;
      }
    }
    const rankInfo = computeHistoricalTitle(clearedCount, sRanks, rush.bestBosses);
    return { cleared, rush, clearedCount, sRanks, totalScore, highestStage, rankInfo };
  }

  refresh() {
    const s = this.getSummary();

    if (this.titleBadgeEl) {
      this.titleBadgeEl.textContent = s.rankInfo.title;
      this.titleBadgeEl.dataset.tier = s.rankInfo.tier;
    }
    if (this.statClearedEl) this.statClearedEl.textContent = `${s.clearedCount} / 18`;
    if (this.statSRanksEl) this.statSRanksEl.textContent = `${s.sRanks} / 18`;
    if (this.statTotalScoreEl) this.statTotalScoreEl.textContent = s.totalScore.toLocaleString("vi-VN");
    if (this.statBossRushEl) {
      const timeTag =
        s.rush.bestTimeSec > 0
          ? ` (${Math.floor(s.rush.bestTimeSec / 60)}:${String(s.rush.bestTimeSec % 60).padStart(2, "0")})`
          : "";
      this.statBossRushEl.textContent = `${s.rush.bestBosses} / 18 Boss${timeTag}`;
    }

    if (!this.medalGridEl) return;
    this.medalGridEl.innerHTML = "";

    for (const st of CAMPAIGN_STAGES) {
      const rec = s.cleared[st.num];
      const rank = rec ? rec.bestRank : "";
      const card = document.createElement("button");
      card.type = "button";
      card.className = `record-medal-card ${rec ? "is-cleared" : ""} ${rank === "S" ? "is-s-rank" : ""}`;
      card.innerHTML = `
        <span class="rec-medal-num">M${st.num}</span>
        <span class="rec-medal-info">
          <strong>${st.shortName}</strong>
          <small>${rec ? `${rec.bestScore.toLocaleString("vi-VN")} điểm` : st.year}</small>
        </span>
        <span class="rec-rank-chip" data-rank="${rank || "NONE"}">${rank || "—"}</span>
      `;
      card.title = `Chiến đấu ngay Màn ${st.num}: ${st.shortName}`;
      card.addEventListener("click", () => {
        if (this.callbacks.onPlayStage) this.callbacks.onPlayStage(st.num);
      });
      this.medalGridEl.appendChild(card);
    }
  }

  /**
   * Renders a rich 1200x630 Vietnamese Đông Sơn & Lacquer Achievement Card onto an offscreen canvas
   * and triggers a clean PNG download for sharing!
   */
  renderCertificateCanvas() {
    const s = this.getSummary();
    const heroStage = getStageByNum(s.highestStage);
    const W = 1200;
    const H = 630;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Crimson-Gold Lacquer Certificate Backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1f090c");
    bg.addColorStop(0.5, "#3b1014");
    bg.addColorStop(1, "#18070a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle Giant Đông Sơn Sun Watermark
    ctx.save();
    ctx.globalAlpha = 0.22;
    drawSunStar(ctx, W * 0.78, H * 0.5, 220, 16, "#fde047", "#b45309");
    ctx.restore();

    // Double Golden Lacquer Border Frame
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    roundRectPath(ctx, 24, 24, W - 48, H - 48, 22);
    ctx.stroke();
    ctx.strokeStyle = "rgba(253, 224, 71, 0.35)";
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, 36, 36, W - 72, H - 72, 16);
    ctx.stroke();

    // Header Title
    drawFittedVietnameseText(ctx, "SỔ VÀNG THÀNH TÍCH · SỬ VIỆT RỐI DÂY", W * 0.5, 82, 920, {
      maxFont: 22,
      minFont: 16,
      weight: 800,
      fill: "#fde047",
      stroke: "#1f090c",
    });
    drawFittedVietnameseText(ctx, `DANH HIỆU: ${s.rankInfo.title}`, W * 0.5, 136, 960, {
      maxFont: 42,
      minFont: 24,
      weight: 900,
      fill: "#ffffff",
      stroke: "#2b0709",
    });

    // Left Side: 4 KPI Parchment Plaques
    const kpis = [
      ["MÀN CHƠI ĐÃ VƯỢT", `${s.clearedCount} / 18`],
      ["HUY CHƯƠNG HẠNG S", `${s.sRanks} / 18`],
      ["TỔNG ĐIỂM CHIẾN CÔNG", s.totalScore.toLocaleString("vi-VN")],
      ["ĐẤU LIÊN HOÀN 18 BOSS", `${s.rush.bestBosses} / 18 BOSS`],
    ];
    kpis.forEach(([label, val], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const px = 72 + col * 340;
      const py = 192 + row * 116;
      paintFolkShape(ctx, (c) => roundRectPath(c, px, py, 316, 96, 14), {
        colorTop: "#f9eed4",
        colorBottom: "#e5cf9f",
        gradY0: py,
        gradY1: py + 96,
        texture: "paper",
        lineWidth: 2.5,
      });
      drawFittedVietnameseText(ctx, label, px + 158, py + 30, 290, {
        maxFont: 13.5,
        minFont: 10,
        weight: 800,
        fill: "#7c2d12",
        stroke: null,
      });
      drawFittedVietnameseText(ctx, val, px + 158, py + 66, 290, {
        maxFont: 28,
        minFont: 18,
        weight: 900,
        fill: "#991b1b",
        stroke: null,
      });
    });

    // Bottom Left: 18 Stage Medal Strip
    drawFittedVietnameseText(ctx, "18 CHẶNG LỊCH SỬ VIỆT NAM", 400, 450, 640, {
      maxFont: 14,
      minFont: 11,
      weight: 800,
      fill: "#fde68a",
      stroke: null,
    });
    for (let i = 1; i <= 18; i++) {
      const rec = s.cleared[i];
      const rank = rec ? rec.bestRank : "";
      const mx = 84 + ((i - 1) % 9) * 74;
      const my = 492 + Math.floor((i - 1) / 9) * 58;
      ctx.fillStyle = rank === "S" ? "#facc15" : rank === "A" ? "#2dd4bf" : rank === "B" ? "#fb923c" : "rgba(255,255,255,0.12)";
      ctx.strokeStyle = rec ? "#fef08a" : "rgba(255,255,255,0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, my, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawFittedVietnameseText(ctx, rec ? rank : String(i), mx, my + 1, 34, {
        maxFont: 15,
        minFont: 11,
        weight: 900,
        fill: rec ? "#2b0909" : "#d6c5a1",
        stroke: null,
      });
    }

    // Right Side: Hero Showcase Medallion!
    paintFolkShape(ctx, (c) => roundRectPath(c, 772, 192, 356, 366, 20), {
      colorTop: "#2c1118",
      colorBottom: "#140609",
      gradY0: 192,
      gradY1: 558,
      texture: "lacquer",
      lineWidth: 2.8,
    });
    drawSunStar(ctx, 950, 354, 118, 12, "rgba(250, 204, 21, 0.35)", "rgba(180, 83, 9, 0.2)");
    drawHeroById(
      ctx,
      heroStage.heroId,
      { x: 950, y: 416, scale: 1.55, tilt: 0, runPhase: 0, expression: "epic", staffPowered: true },
      0
    );
    drawFittedVietnameseText(ctx, heroStage.heroName, 950, 526, 326, {
      maxFont: 15.5,
      minFont: 11,
      weight: 800,
      fill: "#fef08a",
      stroke: "#1f090c",
    });

    return canvas;
  }

  exportCertificatePng() {
    try {
      const canvas = this.renderCertificateCanvas();
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = "so-vang-su-viet-roi-day.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (this.exportStatusEl) {
        this.exportStatusEl.textContent = "Đã tải ảnh thẻ thành tích (so-vang-su-viet-roi-day.png)!";
      }
      return true;
    } catch (_) {
      if (this.exportStatusEl) {
        this.exportStatusEl.textContent = "Không thể xuất ảnh trong trình duyệt này.";
      }
      return false;
    }
  }
}
