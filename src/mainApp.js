import { LobbyViewController } from "./ui/lobbyView.js";
import { StoryCinemaController } from "./ui/storyCinemaView.js";
import { initGuideView } from "./ui/guideView.js";
import { DojoViewController } from "./ui/dojoView.js";
import { setArtShowcaseActive, selectArtShowcaseStage } from "./artShowcase.js";

/**
 * PHASE 3 — MASTER APPLICATION ROUTER ("SỬ VIỆT RỐI DÂY")
 * Cleanly manages view transitions across Lobby, 18-Stage Animated Story Cinema, Guide, Training Dojo & Art Gallery,
 * pausing inactive canvas loops, audio engines & webcam streams automatically.
 */

const VIEWS = {
  lobby: document.getElementById("viewLobby"),
  story: document.getElementById("viewStory"),
  guide: document.getElementById("viewGuide"),
  dojo: document.getElementById("viewDojo"),
  gallery: document.getElementById("viewGallery"),
};

const navButtons = document.querySelectorAll(".top-nav-btn");
let currentView = "lobby";

const lobby = new LobbyViewController({
  onStartStory(stageNum) {
    story.loadStory(stageNum, "intro", true);
    switchView("story");
  },
  onEnterDojo(stageNum) {
    dojo.setStage(stageNum);
    switchView("dojo");
  },
  onOpenGuide() {
    switchView("guide");
  },
  onOpenGallery(stageNum) {
    selectArtShowcaseStage(stageNum);
    switchView("gallery");
  },
});

const story = new StoryCinemaController({
  onEnterBattle(stageNum) {
    dojo.setStage(stageNum);
    switchView("dojo");
  },
  onBackLobby() {
    switchView("lobby");
  },
  onSelectStage(stageNum) {
    lobby.selectStage(stageNum);
    dojo.setStage(stageNum);
  },
});

const dojo = new DojoViewController({
  onBackLobby() {
    switchView("lobby");
  },
});

initGuideView({
  onEnterDojo() {
    dojo.setStage(lobby.selectedStageNum);
    switchView("dojo");
  },
  onBackLobby() {
    switchView("lobby");
  },
});

export function switchView(viewId) {
  if (!VIEWS[viewId]) return;
  currentView = viewId;

  for (const [id, el] of Object.entries(VIEWS)) {
    if (el) el.classList.toggle("hidden", id !== viewId);
  }
  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });

  // Activate ONLY the visible canvas loop (saves 100% CPU, stops story audio & turns off camera when leaving Dojo!)
  lobby.setActive(viewId === "lobby");
  story.setActive(viewId === "story");
  dojo.setActive(viewId === "dojo");
  setArtShowcaseActive(viewId === "gallery");

  if (viewId === "gallery") {
    selectArtShowcaseStage(lobby.selectedStageNum);
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.view;
    if (target === "dojo") {
      dojo.setStage(lobby.selectedStageNum);
    } else if (target === "story") {
      story.loadStory(lobby.selectedStageNum, "intro", true);
    }
    switchView(target);
  });
});

// Expose clean hook for inspection & automated QA verification
window.__suVietApp = {
  switchView,
  lobby,
  story,
  dojo,
  getCurrentView: () => currentView,
};

// Boot on Lobby (or optional `?view=story|guide|dojo|gallery&stage=1&act=intro|epilogue&scene=0&end=1`)
const rawParams = window.location.search.slice(1) || window.location.hash.slice(1);
const params = new URLSearchParams(rawParams);
const bootStage = Number(params.get("stage"));
const safeBootStage = !Number.isNaN(bootStage) && bootStage >= 1 && bootStage <= 18 ? bootStage : 1;
if (!Number.isNaN(bootStage) && bootStage >= 1 && bootStage <= 18) {
  lobby.selectStage(bootStage);
  dojo.setStage(bootStage);
  selectArtShowcaseStage(bootStage);
}
const bootView = params.get("view");
if (bootView === "story") {
  const bootAct = params.get("act") === "epilogue" ? "epilogue" : "intro";
  const bootSceneParam = params.get("scene");
  const hasScene = bootSceneParam !== null && !Number.isNaN(Number(bootSceneParam));
  const showEnd = params.get("end") === "1";
  story.loadStory(safeBootStage, bootAct, !hasScene);
  if (hasScene) {
    story.jumpToScene(Number(bootSceneParam), 3.0, showEnd);
  }
}
switchView(bootView && VIEWS[bootView] ? bootView : "lobby");
