import {
  drawSonTinhCartoon,
  drawThuyTinhCartoon,
  drawNgoQuyenCartoon,
  drawCartoonEnemy as drawBaseEnemy,
} from "./cartoonPuppets.js";
import {
  drawThanhGiongCartoon,
  drawAnDuongVuongCartoon,
  drawHaiBaTrungCartoon,
  drawDinhBoLinhCartoon,
  drawLyThuongKietCartoon,
  drawTranHungDaoCartoon,
  drawLeLoiCartoon,
} from "./heroesAncient.js";
import {
  drawNguyenHueCartoon,
  drawQuangTrungCartoon,
  drawDeThamCartoon,
  drawVietMinh1945Cartoon,
  drawDienBien1954Cartoon,
  drawPhongKhong1972Cartoon,
  drawXeTang390Cartoon,
  drawHaiQuanCartoon,
  drawChienSiSoCartoon,
} from "./heroesModern.js";
import {
  drawThachLinhBoss,
  drawTrieuDaSiegeBoss,
  drawToDinhChariotBoss,
  drawSuQuanWarlordBoss,
  drawQuachQuyBargeBoss,
  drawOMaNhiFlagshipBoss,
  drawLieuThangCavalryBoss,
} from "./bossesEra1to3.js";
import {
  drawSiameseBargeBoss,
  drawTonSiNghiFortBoss,
  drawColonialBlockhouseBoss,
  drawGarrison1945Boss,
  drawHamDoCatBoss,
  drawB52Boss,
  drawPhongTuyen1975Boss,
  drawSteelAggressorShipBoss,
  drawRansomwareDeepfakeBoss,
} from "./bossesEra4to6.js";
import { drawStageMinionDetailed } from "./minions18.js";

/**
 * PHASE 1B (v3 — OPPONENTS MASTER CRAFT)
 * UNIFIED DISPATCHER FOR ALL 18 HEROES, 18 BESPOKE BOSSES & 13 DETAILED MINION CLASSES
 */

export function drawHeroById(ctx, heroId, state, now) {
  switch (heroId) {
    case "sontinh":
      return drawSonTinhCartoon(ctx, state, now);
    case "thanhgiong":
      return drawThanhGiongCartoon(ctx, state, now);
    case "anduongvuong":
      return drawAnDuongVuongCartoon(ctx, state, now);
    case "haibatrung":
      return drawHaiBaTrungCartoon(ctx, state, now);
    case "ngoquyen":
      return drawNgoQuyenCartoon(ctx, state, now);
    case "dinhbolinh":
      return drawDinhBoLinhCartoon(ctx, state, now);
    case "lythuongkiet":
      return drawLyThuongKietCartoon(ctx, state, now);
    case "tranhungdao":
      return drawTranHungDaoCartoon(ctx, state, now);
    case "leloi":
      return drawLeLoiCartoon(ctx, state, now);
    case "nguyenhue":
      return drawNguyenHueCartoon(ctx, state, now);
    case "quangtrung":
      return drawQuangTrungCartoon(ctx, state, now);
    case "detham":
      return drawDeThamCartoon(ctx, state, now);
    case "vietminh1945":
      return drawVietMinh1945Cartoon(ctx, state, now);
    case "dienbien1954":
      return drawDienBien1954Cartoon(ctx, state, now);
    case "phongkhong1972":
      return drawPhongKhong1972Cartoon(ctx, state, now);
    case "xetang390":
      return drawXeTang390Cartoon(ctx, state, now);
    case "haiquan":
      return drawHaiQuanCartoon(ctx, state, now);
    case "chiensiso":
      return drawChienSiSoCartoon(ctx, state, now);
    default:
      return drawSonTinhCartoon(ctx, state, now);
  }
}

export function drawBossById(ctx, bossId, state, now) {
  const { x = 955, y = 265, scale = 1.15, thrust = 0 } = state;

  switch (bossId) {
    case "thuytinh":
      return drawThuyTinhCartoon(ctx, { x, y: y - 16, scale: scale * 1.06, thrust }, now);
    case "soai_thuyen_nam_han":
      return drawBaseEnemy(ctx, "soai_thuyen_nam_han", x, y + 66, now, scale * 1.2);
    case "thachlinh":
      return drawThachLinhBoss(ctx, x, y + 12, scale, now, thrust);
    case "trieuda":
      return drawTrieuDaSiegeBoss(ctx, x, y + 26, scale * 1.04, now);
    case "todinh":
      return drawToDinhChariotBoss(ctx, x, y + 22, scale, now, thrust);
    case "suquan":
      return drawSuQuanWarlordBoss(ctx, x, y + 14, scale, now, thrust);
    case "quachquy":
      return drawQuachQuyBargeBoss(ctx, x, y + 28, scale, now, thrust);
    case "omanhi":
      return drawOMaNhiFlagshipBoss(ctx, x, y + 12, scale * 1.12, now);
    case "lieuthang":
      return drawLieuThangCavalryBoss(ctx, x, y + 16, scale, now, thrust);
    case "thuyen_xiem":
      return drawSiameseBargeBoss(ctx, x, y + 14, scale * 1.12, now);
    case "tonsigh":
      return drawTonSiNghiFortBoss(ctx, x, y + 26, scale, now, thrust);
    case "don_thucdan":
      return drawColonialBlockhouseBoss(ctx, x, y + 32, scale * 1.04, now);
    case "don_phatxit":
      return drawGarrison1945Boss(ctx, x, y + 34, scale * 1.02, now);
    case "ham_docat":
      return drawHamDoCatBoss(ctx, x, y + 36, scale * 1.08, now);
    case "b52_boss":
      return drawB52Boss(ctx, x, y - 34, scale * 1.15, now);
    case "phongtuyen1975":
      return drawPhongTuyen1975Boss(ctx, x, y + 34, scale * 1.08, now);
    case "tau_xampham":
      return drawSteelAggressorShipBoss(ctx, x, y + 52, scale * 1.14, now);
    case "boss_ransomware":
      return drawRansomwareDeepfakeBoss(ctx, x, y + 4, scale * 1.08, now);
    default:
      return drawThuyTinhCartoon(ctx, { x, y, scale, thrust }, now);
  }
}

export function drawStageMinion(ctx, kind, x, y, now, scale = 1) {
  return drawStageMinionDetailed(ctx, kind, x, y, now, scale);
}
