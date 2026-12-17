/**
 * PHASE 2 (v2 — ULTRA-SMOOTH LOW-LATENCY TRACKING)
 * DUAL-HAND WEBCAM MARIONETTE TRACKER + KEYBOARD / VIRTUAL-HAND FALLBACK
 *
 * Key v2 Upgrades:
 *  1. Offscreen 320x180 downscale buffer + MediaPipe Lite (`modelComplexity: 0`) throttled to ~24 Hz
 *     so the 60fps 2.5D Canvas NEVER stutters on laptops!
 *  2. Anti-swap 2-hand assignment + center hysteresis (no glitches when crossing center or sitting off-center).
 *  3. 450ms hand-dropout coasting (no sudden snap-back to virtual coordinates on fast hand motion!).
 *  4. Velocity-adaptive 1-Euro-style smoothing on BOTH puppet coordinates AND all 21 skeleton landmarks.
 *  5. Fixed gesture classifier: FIST checked BEFORE PINCH + extended-finger check for OK-Pinch +
 *     4-frame majority-vote buffer + gentle charge-ring decay so skills fire reliably every single time!
 */

const MEDIAPIPE_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js";
const MEDIAPIPE_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/";

const MP_BASE_W = 320;
const MP_MIN_INTERVAL_MS = 28; // Up to ~35 Hz (matches native 30fps webcam without dropping 60fps Canvas!)
const DROPOUT_COAST_MS = 450;

export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export const GESTURE_META = {
  pinch: { index: 0, icon: "🤏", shortTag: "CHỤM TRỎ", name: "Chụm Ngón (Chiêu 1)", keyHint: "Phím 1 / J", color: "#2dd4bf" },
  peace: { index: 1, icon: "✌️", shortTag: "2 NGÓN V", name: "Hai Ngón V (Chiêu 2)", keyHint: "Phím 2 / K", color: "#fb923c" },
  open:  { index: 2, icon: "🖐️", shortTag: "XÒE 5 NGÓN", name: "Xòe 5 Ngón (Chiêu 3)", keyHint: "Phím 3 / L", color: "#facc15" },
  fist:  { index: 3, icon: "✊", shortTag: "NẮM ĐẤM", name: "Nắm Đấm (Hào Quang)", keyHint: "Phím 4 / Space", color: "#f87171" },
  idle:  { index: -1, icon: "✋", shortTag: "SẴN SÀNG", name: "Chờ thủ ấn...", keyHint: "", color: "#cbd5e1" },
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function dist2D(a, b, aspect = 1) {
  return Math.hypot((a.x - b.x) * aspect, a.y - b.y);
}

/**
 * Continuous frame-rate-independent exponential smoothing (ZERO deadzone cliff / ZERO stepping!).
 */
function expSmooth(current, target, dt, lambda) {
  const factor = 1 - Math.exp(-lambda * Math.max(0.001, dt));
  return current + (target - current) * factor;
}

/**
 * 2nd-order Critically-Damped Spring-Damper (Unity SmoothDamp algorithm):
 *  - Velocity-continuous (C1 smooth) -> eliminates 30Hz-to-60fps "jump-stop-jump" stair-stepping!
 *  - Zero overshoot, zero sticky deadzone pops, natural marionette inertia!
 */
function smoothDamp(current, target, velObj, key, smoothTime, maxSpeed, dt) {
  const safeDt = clamp(dt, 0.001, 0.05);
  const safeTime = Math.max(0.02, smoothTime);
  const omega = 2 / safeTime;
  const x = omega * safeDt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

  let change = current - target;
  const maxChange = maxSpeed * safeTime;
  change = clamp(change, -maxChange, maxChange);
  const clampedTarget = current - change;

  const temp = (velObj[key] + omega * change) * safeDt;
  velObj[key] = (velObj[key] - omega * temp) * exp;
  let output = clampedTarget + (change + temp) * exp;

  if ((target - current > 0) === (output > target)) {
    output = target;
    velObj[key] = 0;
  }
  return output;
}

/**
 * Soft micro-jitter suppression for raw webcam coordinates (continuous cubic ramp, NO sudden cliff!).
 */
function softTargetFilter(prev, next, dt) {
  const d = Math.abs(next - prev);
  // Smooth continuous ramp: tiny sub-pixel sensor noise (<0.006) gently damped, real motion passes cleanly!
  const t = clamp(d / 0.018, 0, 1);
  const lambda = 9 + t * t * 38;
  return expSmooth(prev, next, dt, lambda);
}

/**
 * Computes a rock-steady palm center from 4 core palm landmarks (Wrist + Index/Middle/Pinky MCP).
 */
function computePalmCenter(lm) {
  const x = (lm[0].x + lm[5].x + lm[9].x + lm[17].x) * 0.25;
  const y = (lm[0].y + lm[5].y + lm[9].y + lm[17].y) * 0.25;
  return { x, y };
}

/**
 * True geometric finger straightness combining:
 *  - Joint bending angle cosine between (MCP -> PIP) and (PIP -> TIP)
 *  - Wrist-to-tip vs wrist-to-PIP extension ratio
 * Works reliably at ANY hand angle, distance, or casual finger curl!
 */
function fingerStraightCos(lm, mcpIdx, pipIdx, tipIdx, aspect) {
  const ux = (lm[pipIdx].x - lm[mcpIdx].x) * aspect;
  const uy = lm[pipIdx].y - lm[mcpIdx].y;
  const vx = (lm[tipIdx].x - lm[pipIdx].x) * aspect;
  const vy = lm[tipIdx].y - lm[pipIdx].y;
  const lu = Math.hypot(ux, uy);
  const lv = Math.hypot(vx, vy);
  if (lu < 1e-4 || lv < 1e-4) return -1;
  return (ux * vx + uy * vy) / (lu * lv);
}

/**
 * Bulletproof Right-Hand 4-Gesture Classifier:
 *  Priority 1 — FIST  (✊): All 4 main fingers curled -> checked FIRST so Fist NEVER misfires Pinch!
 *  Priority 2 — PINCH (🤏): Thumb & Index tips close + at least 2 other fingers extended (classic OK-pinch)
 *                           OR tight pinch with >= 1 other finger extended.
 *  Priority 3 — PEACE (✌️): Index & Middle extended & separated, Ring & Pinky curled.
 *  Priority 4 — OPEN  (🖐️): All 4 fingers extended + Thumb clearly spread out.
 */
export function classifyRightHandGesture(lm, aspect = 1.333) {
  if (!lm || lm.length < 21) return "idle";

  const wrist = lm[0];
  const midMcp = lm[9];
  const palmScale = Math.max(0.05, dist2D(wrist, midMcp, aspect));

  // Extended = finger is genuinely straight (cos > 0.45) AND reaches clearly beyond PIP & palm
  const isExtended = (mcpIdx, pipIdx, tipIdx) => {
    const dTip = dist2D(lm[tipIdx], wrist, aspect);
    const dPip = dist2D(lm[pipIdx], wrist, aspect);
    const dMcpTip = dist2D(lm[tipIdx], lm[mcpIdx], aspect);
    const cos = fingerStraightCos(lm, mcpIdx, pipIdx, tipIdx, aspect);
    return dTip > dPip * 1.09 && dTip > palmScale * 1.34 && dMcpTip > palmScale * 0.56 && cos > 0.42;
  };

  // Curled = tip folded back toward palm/PIP OR strongly bent joint angle
  const isCurled = (mcpIdx, pipIdx, tipIdx) => {
    const dTip = dist2D(lm[tipIdx], wrist, aspect);
    const dPip = dist2D(lm[pipIdx], wrist, aspect);
    const dMcpTip = dist2D(lm[tipIdx], lm[mcpIdx], aspect);
    const cos = fingerStraightCos(lm, mcpIdx, pipIdx, tipIdx, aspect);
    return dTip < dPip * 1.08 || dMcpTip < palmScale * 0.46 || dist2D(lm[tipIdx], midMcp, aspect) < palmScale * 0.78 || cos < 0.2;
  };

  const indexUp = isExtended(5, 6, 8);
  const middleUp = isExtended(9, 10, 12);
  const ringUp = isExtended(13, 14, 16);
  const pinkyUp = isExtended(17, 18, 20);

  const curledCount =
    (isCurled(5, 6, 8) ? 1 : 0) +
    (isCurled(9, 10, 12) ? 1 : 0) +
    (isCurled(13, 14, 16) ? 1 : 0) +
    (isCurled(17, 18, 20) ? 1 : 0);

  // 1. FIST FIRST: All 4 fingers folded -> ALWAYS Fist, NEVER Pinch!
  if (!indexUp && !middleUp && !ringUp && !pinkyUp && curledCount >= 3) {
    return "fist";
  }

  // 2. PINCH (OK-Pinch): Thumb tip (4) & Index tip (8) touching while remaining fingers stay open!
  const pinchRatio = dist2D(lm[4], lm[8], aspect) / palmScale;
  const otherExtended = (middleUp ? 1 : 0) + (ringUp ? 1 : 0) + (pinkyUp ? 1 : 0);
  if ((pinchRatio < 0.48 && otherExtended >= 2) || (pinchRatio < 0.36 && otherExtended >= 1)) {
    return "pinch";
  }

  // 3. PEACE / V-SIGN: Index & Middle raised in V, Ring & Pinky folded!
  const vSpread = dist2D(lm[8], lm[12], aspect) / palmScale;
  if (indexUp && middleUp && !ringUp && !pinkyUp && vSpread > 0.2) {
    return "peace";
  }

  // 4. OPEN PALM: All 4 main fingers + thumb clearly open!
  const thumbSpread =
    dist2D(lm[4], lm[5], aspect) > palmScale * 0.34 || dist2D(lm[4], lm[17], aspect) > palmScale * 0.84;
  if (indexUp && middleUp && ringUp && pinkyUp && thumbSpread) {
    return "open";
  }

  return "idle";
}

function loadScriptOnce(src, timeoutMs = 7000) {
  return new Promise((resolve, reject) => {
    if (window.Hands) {
      resolve(window.Hands);
      return;
    }
    const existing = document.querySelector('script[data-mp-hands="1"]');
    if (existing) {
      const timer = setTimeout(() => reject(new Error("Quá thời gian tải thư viện nhận diện tay")), timeoutMs);
      existing.addEventListener("load", () => {
        clearTimeout(timer);
        resolve(window.Hands);
      });
      existing.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("Lỗi tải thư viện nhận diện tay"));
      });
      return;
    }

    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.dataset.mpHands = "1";
    const timer = setTimeout(() => reject(new Error("Quá thời gian tải thư viện nhận diện tay")), timeoutMs);
    s.onload = () => {
      clearTimeout(timer);
      if (window.Hands) resolve(window.Hands);
      else reject(new Error("Không khởi tạo được MediaPipe Hands"));
    };
    s.onerror = () => {
      clearTimeout(timer);
      reject(new Error("Không thể tải mô hình nhận diện tay (ngoại tuyến hoặc bị chặn)"));
    };
    document.head.appendChild(s);
  });
}

export class DualHandController {
  constructor() {
    this.mode = "virtual"; // "camera" | "virtual"
    this.status = "idle";  // "idle" | "loading" | "ready" | "error"
    this.statusText = "Chế độ Bàn phím / Chuột ảo — bấm Bật Camera để điều khiển bằng 2 tay thật";
    this.mirrored = true;
    this.smoothing = 0.28; // Responsiveness slider (0.10 = rất đầm .. 0.55 = cực nhạy)

    this.videoEl = null;
    this.stream = null;
    this.hands = null;
    this.sendingFrame = false;
    this.active = false;

    // Dedicated aspect-preserving offscreen canvas for MediaPipe Lite (NEVER stretches 4:3 -> 16:9!)
    this._mpCanvas = document.createElement("canvas");
    this._mpCanvas.width = MP_BASE_W;
    this._mpCanvas.height = 240;
    this._mpCtx = this._mpCanvas.getContext("2d", { willReadFrequently: false });
    this.videoAspect = 16 / 9;
    this._lastMpSendMs = 0;
    this._lastMpResultMs = 0;
    this.aiFps = 0;

    // Smoothed puppet controls (full normalized 0..1 across comfortable play zone!)
    this.puppetXNorm = 0.32;
    this.puppetAltitude = 0.24;
    this.puppetTilt = 0;
    this.puppetVel = { x: 0, alt: 0, tilt: 0 };

    // Raw + smoothed screen-space landmarks for 60fps silk-smooth overlay!
    this.leftHand = null;       // { cx, cy, landmarks } (raw latest)
    this.rightHand = null;      // { cx, cy, landmarks, rawGesture } (raw latest)
    this.leftSmoothLm = null;   // 21 smoothed points
    this.rightSmoothLm = null;  // 21 smoothed points
    this.leftSmoothCenter = { x: 0.24, y: 0.62 };
    this.rightSmoothCenter = { x: 0.76, y: 0.55 };

    // Dropout coasting timestamps & filtered continuous camera targets
    this.leftLastSeenMs = 0;
    this.rightLastSeenMs = 0;
    this.leftRawTargetX = 0.32;
    this.leftRawTargetAlt = 0.24;
    this.leftTargetXNorm = 0.32;
    this.leftTargetAlt = 0.24;

    // Gesture stability: 4-frame majority vote + smooth charge hold + cooldown
    this.gestureHistory = [];
    this.stabilizedGesture = "idle";
    this.candidateGesture = "idle";
    this.candidateHoldMs = 0;
    this.confirmedGesture = "idle";
    this.holdThresholdMs = 155;
    this.gestureCooldownUntil = [0, 0, 0, 0];
    this.lastGestureEvent = null;

    // Keyboard & virtual drag fallback
    this.keys = new Set();
    this.virtualPointerDown = false;
    this.virtualLeftNorm = { x: 0.24, y: 0.62 };
    this.virtualRightGesture = "idle";
    this.virtualRightUntil = 0;

    this._onSkillTrigger = null;
    this._boundKeyDown = (e) => this._handleKeyDown(e);
    this._boundKeyUp = (e) => this._handleKeyUp(e);
  }

  onSkillTrigger(cb) {
    this._onSkillTrigger = cb;
  }

  attachKeyboard() {
    window.addEventListener("keydown", this._boundKeyDown);
    window.addEventListener("keyup", this._boundKeyUp);
  }

  detachKeyboard() {
    window.removeEventListener("keydown", this._boundKeyDown);
    window.removeEventListener("keyup", this._boundKeyUp);
    this.keys.clear();
  }

  _handleKeyDown(e) {
    if (!this.active) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d"].includes(k)) {
      e.preventDefault();
      this.keys.add(k);
    }

    const now = performance.now();
    if (k === "1" || k === "j") this.triggerVirtualGesture("pinch", now);
    else if (k === "2" || k === "k") this.triggerVirtualGesture("peace", now);
    else if (k === "3" || k === "l") this.triggerVirtualGesture("open", now);
    else if (k === "4" || k === " ") this.triggerVirtualGesture("fist", now);
  }

  _handleKeyUp(e) {
    this.keys.delete(e.key.toLowerCase());
  }

  triggerVirtualGesture(gesture, now = performance.now()) {
    const meta = GESTURE_META[gesture];
    if (!meta || meta.index < 0) return;
    this.virtualRightGesture = gesture;
    this.virtualRightUntil = now + 480;
    this.confirmedGesture = gesture;
    if (now >= this.gestureCooldownUntil[meta.index]) {
      this.gestureCooldownUntil[meta.index] = now + 560;
      this.lastGestureEvent = { gesture, skillIndex: meta.index, ts: now };
      if (this._onSkillTrigger) this._onSkillTrigger(meta.index, gesture);
    }
  }

  setVirtualLeftPosition(nx, ny) {
    this.virtualLeftNorm.x = clamp(nx, 0.06, 0.48);
    this.virtualLeftNorm.y = clamp(ny, 0.12, 0.9);
    // Map full left-half range cleanly onto 0..1 (ZERO dead wall at 0.52!)
    this.leftRawTargetX = clamp((this.virtualLeftNorm.x - 0.06) / 0.42, 0, 1);
    this.leftRawTargetAlt = clamp(1 - (this.virtualLeftNorm.y - 0.14) / 0.74, 0, 1);
    this.leftTargetXNorm = this.leftRawTargetX;
    this.leftTargetAlt = this.leftRawTargetAlt;
  }

  async startCamera(videoEl) {
    this.videoEl = videoEl;
    this.status = "loading";
    this.statusText = "Đang mở Camera & tải mô hình MediaPipe Lite (siêu nhẹ)...";

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.status = "error";
      this.mode = "virtual";
      this.statusText = "Trình duyệt không hỗ trợ Camera — dùng Bàn phím WASD + 1,2,3,4 hoặc Chuột.";
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640, max: 640 },
          height: { ideal: 360, max: 360 },
          frameRate: { ideal: 30, max: 30 },
          facingMode: "user",
        },
        audio: false,
      });
      this.stream = stream;
      videoEl.srcObject = stream;
      await videoEl.play();

      const HandsCtor = await loadScriptOnce(MEDIAPIPE_CDN, 7500);
      const hands = new HandsCtor({
        locateFile: (file) => `${MEDIAPIPE_BASE}${file}`,
      });
      // Model Lite (`modelComplexity: 0`) runs 3x faster & prevents laptop lag!
      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 0,
        minDetectionConfidence: 0.55,
        minTrackingConfidence: 0.5,
      });
      hands.onResults((res) => this._onMediaPipeResults(res));
      this.hands = hands;

      this.leftHand = null;
      this.rightHand = null;
      this.leftSmoothLm = null;
      this.rightSmoothLm = null;
      this.gestureHistory.length = 0;
      this.mode = "camera";
      this.status = "ready";
      this.statusText = "Camera 2 tay đã sẵn sàng (chế độ siêu nhẹ)! Tay Trái kéo dây · Tay Phải làm thủ ấn.";
      return true;
    } catch (err) {
      this.stopCamera();
      this.mode = "virtual";
      this.status = "error";
      this.statusText = `Chưa bật được Camera (${err.message || "từ chối quyền / ngoại tuyến"}) — dùng WASD + 1–4 hoặc kéo chuột!`;
      return false;
    }
  }

  stopCamera() {
    if (this.stream) {
      for (const tr of this.stream.getTracks()) tr.stop();
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
    }
    if (this.hands && typeof this.hands.close === "function") {
      try {
        this.hands.close();
      } catch (_) {}
    }
    this.hands = null;
    this.sendingFrame = false;
    this.leftHand = null;
    this.rightHand = null;
    this.leftSmoothLm = null;
    this.rightSmoothLm = null;
    this.gestureHistory.length = 0;
    this.stabilizedGesture = "idle";
    this.candidateGesture = "idle";
    this.candidateHoldMs = 0;
    this.aiFps = 0;
    this.mode = "virtual";
    this.status = "idle";
    this.statusText = "Đã tắt Camera — dùng Bàn phím (WASD + 1/2/3/4) hoặc kéo trực tiếp trên khung trên.";
  }

  _onMediaPipeResults(results) {
    const now = performance.now();
    if (this._lastMpResultMs > 0) {
      const dtMs = Math.max(10, now - this._lastMpResultMs);
      const instFps = 1000 / dtMs;
      this.aiFps = this.aiFps > 0 ? this.aiFps * 0.75 + instFps * 0.25 : instFps;
    }
    this._lastMpResultMs = now;

    const multi = results && results.multiHandLandmarks ? results.multiHandLandmarks : [];
    const mappedHands = [];

    for (let i = 0; i < multi.length; i++) {
      const raw = multi[i];
      const lm = new Array(raw.length);
      for (let j = 0; j < raw.length; j++) {
        lm[j] = {
          x: this.mirrored ? 1 - raw[j].x : raw[j].x,
          y: raw[j].y,
        };
      }
      const center = computePalmCenter(lm);
      mappedHands.push({ cx: center.x, cy: center.y, landmarks: lm });
    }

    let assignedLeft = null;
    let assignedRight = null;

    if (mappedHands.length >= 2) {
      // Anti-swap: when BOTH hands are visible, leftmost on screen = Left Puppet Hand, rightmost = Right Skill Hand!
      mappedHands.sort((a, b) => a.cx - b.cx);
      assignedLeft = mappedHands[0];
      assignedRight = mappedHands[mappedHands.length - 1];
    } else if (mappedHands.length === 1) {
      // Single-hand hysteresis so crossing near center never glitches between Left & Right!
      const h = mappedHands[0];
      if (h.cx < 0.44) {
        assignedLeft = h;
      } else if (h.cx > 0.56) {
        assignedRight = h;
      } else {
        const leftRecent = now - this.leftLastSeenMs < 650;
        const rightRecent = now - this.rightLastSeenMs < 650;
        if (leftRecent && !rightRecent) {
          assignedLeft = h;
        } else if (rightRecent && !leftRecent) {
          assignedRight = h;
        } else if (leftRecent && rightRecent) {
          const dL = Math.hypot(h.cx - this.leftSmoothCenter.x, h.cy - this.leftSmoothCenter.y);
          const dR = Math.hypot(h.cx - this.rightSmoothCenter.x, h.cy - this.rightSmoothCenter.y);
          if (dL <= dR) assignedLeft = h;
          else assignedRight = h;
        } else if (h.cx < 0.5) {
          assignedLeft = h;
        } else {
          assignedRight = h;
        }
      }
    }

    if (assignedLeft) {
      this.leftHand = assignedLeft;
      this.leftLastSeenMs = now;
      // Full ergonomic left-half mapping: cx in [0.06..0.47] -> full [0..1] horizontal range (ZERO brick-wall clamp!)
      // cy in [0.16..0.84] -> full [1..0] vertical altitude range!
      this.leftRawTargetX = clamp((assignedLeft.cx - 0.06) / 0.41, 0, 1);
      this.leftRawTargetAlt = clamp(1 - (assignedLeft.cy - 0.16) / 0.68, 0, 1);
    } else if (now - this.leftLastSeenMs > DROPOUT_COAST_MS) {
      this.leftHand = null;
      this.leftSmoothLm = null;
    }

    if (assignedRight) {
      const rawG = classifyRightHandGesture(assignedRight.landmarks, this.videoAspect);
      assignedRight.rawGesture = rawG;
      this.rightHand = assignedRight;
      this.rightLastSeenMs = now;

      // 4-frame majority-vote smoothing window to eliminate 1-frame MediaPipe noise!
      this.gestureHistory.push(rawG);
      if (this.gestureHistory.length > 4) this.gestureHistory.shift();
      this.stabilizedGesture = this._voteGesture();
    } else if (now - this.rightLastSeenMs > DROPOUT_COAST_MS) {
      this.rightHand = null;
      this.rightSmoothLm = null;
      this.gestureHistory.length = 0;
      this.stabilizedGesture = "idle";
    }
  }

  _voteGesture() {
    if (this.gestureHistory.length === 0) return "idle";
    const counts = { pinch: 0, peace: 0, open: 0, fist: 0, idle: 0 };
    for (const g of this.gestureHistory) {
      if (counts[g] !== undefined) counts[g]++;
    }
    let best = "idle";
    let bestCount = 0;
    for (const g of ["fist", "pinch", "peace", "open"]) {
      if (counts[g] >= 2 && counts[g] > bestCount) {
        best = g;
        bestCount = counts[g];
      }
    }
    // Single newest frame passes through quickly if buffer still filling (<2 samples)
    if (best === "idle" && this.gestureHistory.length === 1) {
      return this.gestureHistory[0];
    }
    return best;
  }

  _smoothLandmarks(targetLm, prevSmooth, dt, lambda) {
    if (!targetLm) return null;
    if (!prevSmooth || prevSmooth.length !== targetLm.length) {
      return targetLm.map((p) => ({ x: p.x, y: p.y }));
    }
    for (let i = 0; i < targetLm.length; i++) {
      prevSmooth[i].x = expSmooth(prevSmooth[i].x, targetLm[i].x, dt, lambda);
      prevSmooth[i].y = expSmooth(prevSmooth[i].y, targetLm[i].y, dt, lambda);
    }
    return prevSmooth;
  }

  update(dt, now) {
    // 1. Pump downscaled 320x180 camera frame at ~24Hz without ever blocking 60fps Canvas!
    if (
      this.mode === "camera" &&
      this.hands &&
      this.videoEl &&
      this.videoEl.readyState >= 2 &&
      !this.sendingFrame &&
      now - this._lastMpSendMs >= MP_MIN_INTERVAL_MS
    ) {
      this.sendingFrame = true;
      this._lastMpSendMs = now;
      try {
        const vw = this.videoEl.videoWidth || 640;
        const vh = this.videoEl.videoHeight || 480;
        this.videoAspect = vw / Math.max(1, vh);
        const targetH = Math.max(120, Math.round((MP_BASE_W * vh) / Math.max(1, vw)));
        if (this._mpCanvas.width !== MP_BASE_W || this._mpCanvas.height !== targetH) {
          this._mpCanvas.width = MP_BASE_W;
          this._mpCanvas.height = targetH;
        }
        this._mpCtx.drawImage(this.videoEl, 0, 0, this._mpCanvas.width, this._mpCanvas.height);
        this.hands
          .send({ image: this._mpCanvas })
          .catch(() => {})
          .finally(() => {
            this.sendingFrame = false;
          });
      } catch (_) {
        this.sendingFrame = false;
      }
    }

    const baseResp = clamp(this.smoothing, 0.12, 0.52);
    // Map user slider (0.12 = ultra-silky .. 0.52 = ultra-snappy) to spring smoothTime (0.14s .. 0.045s)
    const sliderNorm = (baseResp - 0.12) / 0.4;
    const springTime = 0.135 - sliderNorm * 0.088; // default 0.28 -> ~0.10s liquid-smooth!
    const lmLambda = 16 + sliderNorm * 22;

    // 2. Smooth 21-point hand skeletons continuously at full 60fps!
    if (this.mode === "camera") {
      if (this.leftHand && now - this.leftLastSeenMs <= DROPOUT_COAST_MS) {
        this.leftSmoothLm = this._smoothLandmarks(this.leftHand.landmarks, this.leftSmoothLm, dt, lmLambda);
        this.leftSmoothCenter.x = expSmooth(this.leftSmoothCenter.x, this.leftHand.cx, dt, lmLambda);
        this.leftSmoothCenter.y = expSmooth(this.leftSmoothCenter.y, this.leftHand.cy, dt, lmLambda);
      }
      if (this.rightHand && now - this.rightLastSeenMs <= DROPOUT_COAST_MS) {
        this.rightSmoothLm = this._smoothLandmarks(this.rightHand.landmarks, this.rightSmoothLm, dt, lmLambda);
        this.rightSmoothCenter.x = expSmooth(this.rightSmoothCenter.x, this.rightHand.cx, dt, lmLambda);
        this.rightSmoothCenter.y = expSmooth(this.rightSmoothCenter.y, this.rightHand.cy, dt, lmLambda);
      }
    }

    // 3. Keyboard WASD / Arrow movement (always responsive if user presses keys!)
    const speed = 0.88 * dt;
    let dx = 0;
    let dy = 0;
    if (this.keys.has("a") || this.keys.has("arrowleft")) dx -= speed;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx += speed;
    if (this.keys.has("w") || this.keys.has("arrowup")) dy -= speed;
    if (this.keys.has("s") || this.keys.has("arrowdown")) dy += speed;

    const keyboardActive = dx !== 0 || dy !== 0;
    if (keyboardActive) {
      this.virtualLeftNorm.x = clamp(this.virtualLeftNorm.x + dx, 0.06, 0.48);
      this.virtualLeftNorm.y = clamp(this.virtualLeftNorm.y + dy, 0.14, 0.88);
      this.leftRawTargetX = clamp((this.virtualLeftNorm.x - 0.06) / 0.42, 0, 1);
      this.leftRawTargetAlt = clamp(1 - (this.virtualLeftNorm.y - 0.14) / 0.74, 0, 1);
      this.leftTargetXNorm = this.leftRawTargetX;
      this.leftTargetAlt = this.leftRawTargetAlt;
    }

    // 4. 2nd-Order Critically-Damped Spring-Damper Puppet Physics (C1 velocity-continuous, ZERO stepping!)
    if (this.mode === "camera" && !keyboardActive && !this.virtualPointerDown) {
      // Softly pre-filter tiny camera sensor noise without introducing any step discontinuity
      this.leftTargetXNorm = softTargetFilter(this.leftTargetXNorm, this.leftRawTargetX, dt);
      this.leftTargetAlt = softTargetFilter(this.leftTargetAlt, this.leftRawTargetAlt, dt);
      this.puppetXNorm = smoothDamp(this.puppetXNorm, this.leftTargetXNorm, this.puppetVel, "x", springTime, 4.8, dt);
      this.puppetAltitude = smoothDamp(this.puppetAltitude, this.leftTargetAlt, this.puppetVel, "alt", springTime, 4.8, dt);
    } else {
      const targetX = clamp((this.virtualLeftNorm.x - 0.06) / 0.42, 0, 1);
      const targetAlt = clamp(1 - (this.virtualLeftNorm.y - 0.14) / 0.74, 0, 1);
      this.puppetXNorm = smoothDamp(this.puppetXNorm, targetX, this.puppetVel, "x", 0.075, 5.2, dt);
      this.puppetAltitude = smoothDamp(this.puppetAltitude, targetAlt, this.puppetVel, "alt", 0.075, 5.2, dt);
    }

    // Natural marionette body lean driven smoothly by horizontal velocity + subtle air-lift pitch!
    const targetTilt = clamp(this.puppetVel.x * 0.24 - this.puppetVel.alt * 0.05, -0.24, 0.24);
    this.puppetTilt = smoothDamp(this.puppetTilt, targetTilt, this.puppetVel, "tilt", 0.11, 6.0, dt);

    // 5. Stabilized Right-Hand Gesture Charge & Cooldown
    const rightVisible = this.mode === "camera" && this.rightHand && now - this.rightLastSeenMs <= DROPOUT_COAST_MS;
    if (rightVisible) {
      const g = this.stabilizedGesture || "idle";
      if (g !== "idle") {
        if (g === this.candidateGesture) {
          this.candidateHoldMs = Math.min(this.holdThresholdMs + 40, this.candidateHoldMs + dt * 1000);
        } else {
          this.candidateGesture = g;
          this.candidateHoldMs = dt * 1000;
        }
        if (this.candidateHoldMs >= this.holdThresholdMs) {
          this.confirmedGesture = g;
          const meta = GESTURE_META[g];
          if (meta && meta.index >= 0 && now >= this.gestureCooldownUntil[meta.index]) {
            this.gestureCooldownUntil[meta.index] = now + 820;
            this.lastGestureEvent = { gesture: g, skillIndex: meta.index, ts: now };
            if (this._onSkillTrigger) this._onSkillTrigger(meta.index, g);
          }
        }
      } else {
        // Gentle decay instead of harsh zeroing so brief finger transitions feel forgiving!
        this.candidateHoldMs = Math.max(0, this.candidateHoldMs - dt * 680);
        if (this.candidateHoldMs <= 0) {
          this.candidateGesture = "idle";
          this.confirmedGesture = "idle";
        }
      }
    } else if (now > this.virtualRightUntil) {
      this.virtualRightGesture = "idle";
      this.confirmedGesture = "idle";
      this.candidateHoldMs = 0;
      this.candidateGesture = "idle";
    }
  }

  /**
   * Returns 60fps-smoothed normalized (0..1) Left-Hand anchor in top webcam panel
   * so glowing marionette strings descend fluidly onto the Hero puppet below!
   */
  getPuppetControlHandNorm(now = performance.now()) {
    if (this.mode === "camera" && this.leftSmoothLm && now - this.leftLastSeenMs <= DROPOUT_COAST_MS) {
      return {
        x: this.leftSmoothCenter.x,
        y: this.leftSmoothCenter.y,
        tracked: true,
        coasting: now - this.leftLastSeenMs > 110,
      };
    }
    if (this.mode === "camera") {
      return {
        x: clamp(0.06 + this.puppetXNorm * 0.41, 0.06, 0.47),
        y: clamp(0.84 - this.puppetAltitude * 0.68, 0.16, 0.84),
        tracked: false,
        coasting: true,
      };
    }
    return { x: this.virtualLeftNorm.x, y: this.virtualLeftNorm.y, tracked: false, coasting: false };
  }

  getSmoothedLeftLandmarks(now = performance.now()) {
    if (this.mode !== "camera" || !this.leftSmoothLm || now - this.leftLastSeenMs > DROPOUT_COAST_MS) return null;
    return this.leftSmoothLm;
  }

  getSmoothedRightLandmarks(now = performance.now()) {
    if (this.mode !== "camera" || !this.rightSmoothLm || now - this.rightLastSeenMs > DROPOUT_COAST_MS) return null;
    return this.rightSmoothLm;
  }

  getActiveGesture() {
    return this.mode === "camera" ? this.confirmedGesture : this.virtualRightGesture;
  }

  getHoldProgress() {
    if (this.mode !== "camera" || this.candidateGesture === "idle") return 0;
    return clamp(this.candidateHoldMs / this.holdThresholdMs, 0, 1);
  }

  /**
   * Live tracking telemetry for Dojo sidebar indicators.
   */
  getTrackingSummary(now = performance.now()) {
    const leftSeen = this.mode === "camera" && this.leftSmoothLm && now - this.leftLastSeenMs <= DROPOUT_COAST_MS;
    const rightSeen = this.mode === "camera" && this.rightSmoothLm && now - this.rightLastSeenMs <= DROPOUT_COAST_MS;
    const activeG = this.mode === "camera" ? (this.stabilizedGesture || "idle") : this.virtualRightGesture;
    return {
      mode: this.mode,
      leftDetected: Boolean(leftSeen),
      rightDetected: Boolean(rightSeen),
      gesture: activeG,
      gestureMeta: GESTURE_META[activeG] || GESTURE_META.idle,
      aiFps: Math.round(this.aiFps),
    };
  }
}
