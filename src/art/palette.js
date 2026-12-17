/**
 * PHASE 1 — VIETNAMESE CARTOON STORYBOOK ART BIBLE & COLOR PALETTE
 *
 * Core Visual Principle (Figure-Ground Harmony):
 * - Background layers (Sky -> Far Peaks -> Mid Architecture) use harmonized, softer saturation
 *   and atmospheric haze so the eye NEVER gets tired or cluttered.
 * - Playable foreground actors (Puppets, Enemies, Projectiles, Collectibles) use crisp
 *   warm ink outlines (#2a1810), clean cel-shading, and warm/cool contrast so everything reads instantly.
 */

export const ART_STYLE = {
  ink: "#2a1810",
  inkSoft: "#4a2e1f",
  rimWarm: "#fff4d2",
  rimCool: "#d8f3ff",
  goldMain: "#f4b942",
  goldLight: "#fde68a",
  goldDeep: "#b46b1a",
  cinnabar: "#c93b2b",
  cinnabarDeep: "#7e1d18",
  jade: "#2a9d8f",
  jadeLight: "#7ae5d3",
};

export const STAGE_THEMES = {
  sontinh: {
    id: "sontinh",
    title: "Màn 1 · Sơn Tinh – Thủy Tinh (Đỉnh Tản Viên & Sông Đà)",
    skyTop: "#1f2b52",
    skyMid: "#5b486e",
    skyHorizon: "#df8b6b",
    sunColor: "#fff4cf",
    sunGlow: "rgba(255, 232, 168, 0.35)",
    cloudFill: "#f5dec0",
    cloudShadow: "#d4a889",
    farMountain: "#443d63",
    farMist: "rgba(230, 165, 138, 0.28)",
    midArchTint: "#5a465c",
    midArchRoof: "#3c2e42",
    midHill: "#3c3b4c",
    midHillRim: "#c9966b",
    groundTop: "#c49454",
    groundSide: "#6e4726",
    groundDeep: "#362011",
    waterBack: "rgba(38, 108, 126, 0.72)",
    waterFront: "rgba(27, 89, 108, 0.88)",
    waterFoam: "#e6f8ff",
    fgSilhouette: "#2a1c14",
    fgRiceGold: "#d49c37",
    fgFlower: "#f294a5",
  },

  bachdang: {
    id: "bachdang",
    title: "Màn 2 · Ngô Quyền – Đại Thắng Sông Bạch Đằng (938)",
    skyTop: "#1c2d48",
    skyMid: "#3c5472",
    skyHorizon: "#d99d66",
    sunColor: "#ffefc2",
    sunGlow: "rgba(255, 212, 138, 0.38)",
    cloudFill: "#efe0c4",
    cloudShadow: "#b59b84",
    farMountain: "#364961",
    farMist: "rgba(218, 178, 136, 0.3)",
    midArchTint: "#445466",
    midArchRoof: "#2a3542",
    midHill: "#2e4042",
    midHillRim: "#b59460",
    groundTop: "#527d87",
    groundSide: "#2a525e",
    groundDeep: "#142c36",
    waterBack: "rgba(34, 88, 106, 0.82)",
    waterFront: "rgba(21, 64, 82, 0.92)",
    waterFoam: "#dff4fa",
    fgSilhouette: "#1a2328",
    fgStakeWood: "#5e3c22",
    fgStakeIron: "#9fb0bd",
  },
};

/**
 * Generates a subtle, warm Dó-paper texture canvas (256x256) used gently over the whole diorama
 * so flat cel-shaded cartoon art carries authentic handcrafted Vietnamese paper warmth.
 */
export function createCartoonPaperPattern(ctx) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");

  let seed = 8831;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 4;
    g.fillStyle =
      rand() > 0.5
        ? `rgba(255, 245, 224, ${0.02 + rand() * 0.03})`
        : `rgba(74, 46, 26, ${0.015 + rand() * 0.025})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  g.lineWidth = 0.7;
  for (let i = 0; i < 60; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 8 + rand() * 14;
    const a = rand() * Math.PI * 2;
    g.strokeStyle = rand() > 0.5 ? "rgba(255,248,230,0.045)" : "rgba(80,48,26,0.045)";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }

  return ctx.createPattern(c, "repeat");
}
