import { LobbyViewController } from "./ui/lobbyView.js";
import { StoryCinemaController } from "./ui/storyCinemaView.js";
import { BattleViewController } from "./ui/battleView.js";
import { RecordsHallView } from "./ui/recordsView.js";
import { initGuideView } from "./ui/guideView.js";
import { DojoViewController } from "./ui/dojoView.js";
import { setArtShowcaseActive, selectArtShowcaseStage } from "./artShowcase.js";

/**
 * PHASE 4 — MASTER APPLICATION ROUTER ("SỬ VIỆT RỐI DÂY")
 * Full Campaign Loop: Lobby -> Story Intro -> Real 18-Stage Tactical Combat -> Story Epilogue -> Next Stage!
 * Cleanly pauses inactive canvas loops, story/battle audio engines & webcam streams automatically.
 */

const VIEWS = {
  lobby: document.getElementById("viewLobby"),
  story: document.getElementById("viewStory"),
  battle: document.getElementById("viewBattle"),
  records: document.getElementById("viewRecords"),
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
  onStartBossRush() {
    battle.startBossRush(battle.difficulty);
    switchView("battle");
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
    battle.startStage(stageNum, battle.difficulty);
    switchView("battle");
  },
  onBackLobby() {
    switchView("lobby");
  },
  onSelectStage(stageNum) {
    lobby.selectStage(stageNum);
    dojo.setStage(stageNum);
  },
});

const battle = new BattleViewController({
  onBackLobby() {
    lobby.refreshProgressBadges();
    switchView("lobby");
  },
  onWatchEpilogue(stageNum) {
    lobby.selectStage(stageNum);
    lobby.refreshProgressBadges();
    story.loadStory(stageNum, "epilogue", true);
    switchView("story");
  },
  onEnterDojo(stageNum) {
    dojo.setStage(stageNum);
    switchView("dojo");
  },
  onOpenRecords() {
    records.refresh();
    switchView("records");
  },
  onStageCleared(stageNum) {
    lobby.refreshProgressBadges();
    records.refresh();
  },
});

const records = new RecordsHallView({
  onStartBossRush() {
    battle.startBossRush(battle.difficulty);
    switchView("battle");
  },
  onPlayStage(stageNum) {
    lobby.selectStage(stageNum);
    battle.startStage(stageNum, battle.difficulty);
    switchView("battle");
  },
  onBackLobby() {
    switchView("lobby");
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

  // Auto-expand to near-fullscreen immersion during Battle Mode (hides global header for huge arena!)
  document.body.classList.toggle("battle-immersion", viewId === "battle");

  // Activate ONLY the visible canvas loop (saves 100% CPU, stops inactive audio & turns off inactive webcams!)
  lobby.setActive(viewId === "lobby");
  story.setActive(viewId === "story");
  battle.setActive(viewId === "battle");
  records.setActive(viewId === "records");
  dojo.setActive(viewId === "dojo");
  setArtShowcaseActive(viewId === "gallery");

  if (viewId === "lobby") {
    lobby.refreshProgressBadges();
  } else if (viewId === "gallery") {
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
    } else if (target === "battle") {
      battle.startStage(lobby.selectedStageNum, battle.difficulty);
    }
    switchView(target);
  });
});

// Expose clean hook for inspection & automated QA verification
window.__suVietApp = {
  switchView,
  lobby,
  story,
  battle,
  records,
  dojo,
  getCurrentView: () => currentView,
};

// Boot on Lobby (or optional `?view=battle|story|guide|dojo|gallery&stage=1&diff=hard`)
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
} else if (bootView === "battle") {
  const bootDiff = params.get("diff") === "hard" ? "hard" : "normal";
  if (params.get("rush") === "1") {
    battle.startBossRush(bootDiff);
  } else {
    battle.startStage(safeBootStage, bootDiff);
  }
}
switchView(bootView && VIEWS[bootView] ? bootView : "lobby");
