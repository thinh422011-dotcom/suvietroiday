/**
 * PHASE 3 — PROCEDURAL VIETNAMESE PENTATONIC SOUNDTRACK & NORTHERN MALE HISTORICAL NARRATOR
 *
 * Audio & Voice Engine tailored for authentic Vietnamese historical storytelling:
 *  1. Authentic Vietnamese Pentatonic Music (`Hò – Xự – Xang – Xê – Cống` Đàn Tranh, Trống Đồng, Chiêng Đồng)
 *     with automatic gentle music ducking while the narrator is speaking!
 *  2. Bulletproof 3-Tier Northern Vietnamese Male Historical Voice (`Giọng Nam Miền Bắc · Trầm Ấm Sử Thi`):
 *     - Tier 1: Native Browser `Microsoft NamMinh Online (Natural)` (Vietnamese Male Northern neural voice)
 *               via Web Speech API with Chromium anti-cancel delay, GC pin, sentence chunking & start watchdog!
 *     - Tier 2: Same-origin Local Server `/api/tts?q=...` (serves cached `vi-VN-NamMinhNeural` MP3 -> Google VI MP3)
 *               so Chrome, Brave, Firefox & Edge ALL get crisp Northern Vietnamese narration!
 *     - Tier 3: Direct no-referrer HTML5 `<audio>` fallback (works immediately on Ctrl+F5 even without restarting server!)
 *               + final fallback to any installed `vi` Web Speech voice tuned deep & regal!
 */

const PENTA_PEACEFUL = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
const PENTA_OMINOUS = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0];
const PENTA_VICTORY = [293.66, 392.0, 440.0, 587.33, 659.25, 783.99, 880.0];

function splitVietnameseChunks(text, maxLen = 155) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const rawParts = clean.match(/[^.!?;:]+[.!?;:]*/g) || [clean];
  const chunks = [];
  let buf = "";

  for (const part of rawParts) {
    const piece = part.trim();
    if (!piece) continue;
    if ((buf + " " + piece).trim().length <= maxLen) {
      buf = (buf ? buf + " " : "") + piece;
    } else {
      if (buf) chunks.push(buf);
      if (piece.length <= maxLen) {
        buf = piece;
      } else {
        // Split very long clause at commas or spaces
        const subParts = piece.split(/(?<=,)\s+/);
        let sub = "";
        for (const sp of subParts) {
          if ((sub + " " + sp).trim().length <= maxLen) {
            sub = (sub ? sub + " " : "") + sp;
          } else {
            if (sub) chunks.push(sub);
            sub = sp;
          }
        }
        buf = sub;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

export class StoryAudioEngine {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.voiceEnabled = true; // ON by default so Northern Vietnamese historical narrator speaks immediately!
    this.currentMood = "peaceful";
    this._loopTimer = null;
    this._stepIdx = 0;

    // Voice narration state & anti-GC / anti-overlap token
    this.isSpeaking = false;
    this.voiceStatus = "ready"; // "ready" | "speaking" | "off" | "blocked"
    this.voiceProvider = "auto";
    this.onVoiceStatusChange = null;
    this._speechToken = 0;
    this._activeAudio = null;
    this._activeBlobUrl = null;
    this._activeUtterance = null;
    this._speechTimer = null;
    this._watchdogTimer = null;
    this._cachedVoices = [];
    this._lastText = "";
    const isLocalHost =
      typeof window !== "undefined" &&
      /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname || "");
    this._apiTtsAvailable = isLocalHost ? null : false; // Skip /api/tts 404 round-trip on GitHub Pages / static hosts!
    this._staticPackAvailable = null; // Auto-detects ./audio/story/m01_intro_0.mp3 on first narration!
    this._prefetchedAudio = null;
    this._prefetchedUrl = "";
    this._lastSceneKey = "";

    this._initVoiceDiscovery();
  }

  _initVoiceDiscovery() {
    if (typeof window === "undefined" || typeof window.speechSynthesis === "undefined") return;
    const refresh = () => {
      try {
        this._cachedVoices = window.speechSynthesis.getVoices() || [];
      } catch (_) {
        this._cachedVoices = [];
      }
    };
    refresh();
    try {
      window.speechSynthesis.onvoiceschanged = refresh;
    } catch (_) {}
  }

  _setVoiceStatus(status, provider = this.voiceProvider) {
    this.voiceStatus = status;
    this.voiceProvider = provider;
    this.isSpeaking = status === "speaking";
    if (typeof this.onVoiceStatusChange === "function") {
      this.onVoiceStatusChange(status, provider);
    }
  }

  _findBrowserVietnameseVoices() {
    if (typeof window === "undefined" || typeof window.speechSynthesis === "undefined") {
      return { male: null, any: null };
    }
    let list = this._cachedVoices;
    if (!list || list.length === 0) {
      try {
        list = window.speechSynthesis.getVoices() || [];
        this._cachedVoices = list;
      } catch (_) {
        list = [];
      }
    }
    const viList = list.filter((v) => v && v.lang && v.lang.toLowerCase().startsWith("vi"));
    // Strictly prefer Northern Vietnamese Male neural voices (`Microsoft NamMinh Online (Natural)`!)
    const male =
      viList.find((v) => /namminh|nam minh/i.test(v.name)) ||
      viList.find((v) => /male|nam\b|\ban\b/i.test(v.name) && !/hoaimy|female/i.test(v.name)) ||
      null;
    const any =
      male ||
      viList.find((v) => /natural|online|google/i.test(v.name)) ||
      viList[0] ||
      null;
    return { male, any };
  }

  _ensureCtx() {
    if (!this.musicEnabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch (_) {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlockAudio() {
    this._ensureCtx();
    if (this.voiceEnabled && this.voiceStatus === "blocked" && this._lastText) {
      this.speakVietnamese(this._lastText, null, this._lastSceneKey);
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (!this.musicEnabled) {
      this.stopAmbience();
    } else {
      this.startAmbience(this.currentMood);
    }
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);
    if (!this.voiceEnabled) {
      this.stopSpeech();
      this._setVoiceStatus("off");
    } else {
      this._setVoiceStatus("ready");
    }
  }

  _duckFactor() {
    return this.isSpeaking ? 0.4 : 1.0;
  }

  /**
   * Plucked Vietnamese Đàn Tranh string synthesis (warm triangle + crisp overtone decay).
   */
  playDanTranhNote(freq, gainPeak = 0.085, duration = 1.35) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const ducked = gainPeak * this._duckFactor();

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc1.frequency.exponentialRampToValueAtTime(freq * 1.006, now + 0.14);
    osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.35);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(ducked, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  playBronzeDrum(accent = 1) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(132 * accent, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14 * accent * this._duckFactor(), now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playChapterGong(mood = "royal") {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const base = mood === "ominous" || mood === "battle" ? 146.83 : mood === "victory" ? 293.66 : 196.0;
    const now = ctx.currentTime;

    for (const [mult, amp, dur] of [
      [1, 0.085, 2.2],
      [1.5, 0.04, 1.7],
      [2.02, 0.025, 1.3],
    ]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base * mult, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp * this._duckFactor(), now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    if (mood === "victory") {
      setTimeout(() => this.playDanTranhNote(587.33, 0.075, 1.1), 160);
      setTimeout(() => this.playDanTranhNote(783.99, 0.085, 1.4), 320);
    } else if (mood === "battle") {
      this.playBronzeDrum(1.0);
      setTimeout(() => this.playBronzeDrum(0.85), 240);
    }
  }

  startAmbience(mood = "peaceful") {
    this.currentMood = mood;
    this.stopAmbience();
    if (!this.musicEnabled) return;

    const tempoMs = mood === "battle" ? 420 : mood === "ominous" ? 640 : mood === "victory" ? 500 : 720;
    const scale =
      mood === "ominous" || mood === "battle"
        ? PENTA_OMINOUS
        : mood === "victory"
        ? PENTA_VICTORY
        : PENTA_PEACEFUL;

    const pattern =
      mood === "battle"
        ? [0, 3, 2, 4, 0, 5, 3, 2]
        : mood === "victory"
        ? [0, 2, 3, 5, 4, 6, 5, 3]
        : [0, 2, 4, 5, 3, 2, 1, 4];

    this._stepIdx = 0;
    this._loopTimer = setInterval(() => {
      if (!this.musicEnabled) return;
      const idx = pattern[this._stepIdx % pattern.length] % scale.length;
      const freq = scale[idx];
      if (this.currentMood === "battle") {
        if (this._stepIdx % 2 === 0) this.playBronzeDrum(this._stepIdx % 4 === 0 ? 0.95 : 0.68);
        if (this._stepIdx % 2 === 1) this.playDanTranhNote(freq, 0.05, 0.75);
      } else {
        this.playDanTranhNote(freq, this.currentMood === "victory" ? 0.068 : 0.05, 1.25);
        if (this.currentMood === "ominous" && this._stepIdx % 4 === 0) {
          this.playBronzeDrum(0.6);
        }
      }
      this._stepIdx++;
    }, tempoMs);
  }

  stopAmbience() {
    if (this._loopTimer) {
      clearInterval(this._loopTimer);
      this._loopTimer = null;
    }
  }

  // ==================== 4-TIER NORTHERN VIETNAMESE MALE NARRATOR ENGINE ====================

  _waitForVoicesReady(timeoutMs = 450) {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || typeof window.speechSynthesis === "undefined") {
        resolve();
        return;
      }
      const cur = this._findBrowserVietnameseVoices();
      if (cur.male) {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        try {
          this._cachedVoices = window.speechSynthesis.getVoices() || [];
        } catch (_) {}
        resolve();
      };
      const prevHandler = window.speechSynthesis.onvoiceschanged;
      window.speechSynthesis.onvoiceschanged = () => {
        if (typeof prevHandler === "function") {
          try { prevHandler(); } catch (_) {}
        }
        const check = this._findBrowserVietnameseVoices();
        if (check.male || (this._cachedVoices && this._cachedVoices.length > 0)) {
          finish();
        }
      };
      setTimeout(finish, timeoutMs);
    });
  }

  async speakVietnamese(text, onComplete = null, sceneKey = "") {
    this.stopSpeech();
    this._lastText = text || "";
    this._lastSceneKey = sceneKey || "";
    if (!this.voiceEnabled || !text) {
      this._setVoiceStatus(this.voiceEnabled ? "ready" : "off");
      return;
    }

    const token = ++this._speechToken;
    const chunks = splitVietnameseChunks(text, 185);
    if (chunks.length === 0) return;

    // TIER 0: Pre-baked Static Nam Minh MP3 Pack (`./audio/story/m01_intro_0.mp3`) — works on ALL browsers & GitHub Pages!
    const isHttpOrigin = typeof window !== "undefined" && /^https?:$/i.test(window.location.protocol);
    if (sceneKey && isHttpOrigin && this._staticPackAvailable !== false) {
      try {
        const staticUrl = `./audio/story/${sceneKey}.mp3`;
        const res = await fetch(staticUrl, { cache: "force-cache" });
        if (token !== this._speechToken) return;
        if (res.ok) {
          this._staticPackAvailable = true;
          const blob = await res.blob();
          if (token !== this._speechToken) return;
          const blobUrl = URL.createObjectURL(blob);
          this._playAudioChunkUrl(
            blobUrl,
            true,
            "namminh-static",
            false,
            token,
            () => {
              this._setVoiceStatus("ready", "namminh-static");
              if (typeof onComplete === "function") onComplete();
            },
            () => this._continueBrowserAndFallbackTts(chunks, token, onComplete)
          );
          return;
        } else if (res.status === 404) {
          this._staticPackAvailable = false;
        }
      } catch (_) {
        if (token !== this._speechToken) return;
        this._staticPackAvailable = false;
      }
    }

    await this._continueBrowserAndFallbackTts(chunks, token, onComplete);
  }

  async _continueBrowserAndFallbackTts(chunks, token, onComplete) {
    if (token !== this._speechToken || !this.voiceEnabled) return;

    // Wait briefly for Edge's online `Microsoft NamMinh Online (Natural)` neural voice list to populate on GitHub Pages!
    await this._waitForVoicesReady(420);
    if (token !== this._speechToken || !this.voiceEnabled) return;

    const { male: nativeMaleVoice, any: nativeAnyVi } = this._findBrowserVietnameseVoices();

    // TIER 1: Native Browser Northern Male Neural Voice (`Microsoft NamMinh Online (Natural)` in Microsoft Edge!)
    if (nativeMaleVoice) {
      this._speakViaWebSpeechChunks(chunks, 0, token, nativeMaleVoice, true, onComplete, () => {
        // Watchdog fallback if browser voice stalls!
        if (token === this._speechToken) {
          this._speakViaAudioTtsChunks(chunks, 0, token, onComplete, nativeAnyVi);
        }
      });
      return;
    }

    // TIER 2 & 3: Local Server `/api/tts` -> Direct HTML5 Audio (1.18x brisk + pre-buffered!) -> Browser Fallback
    this._speakViaAudioTtsChunks(chunks, 0, token, onComplete, nativeAnyVi);
  }

  _speakViaWebSpeechChunks(chunks, idx, token, voiceObj, isMaleVoice, onComplete, onStallFallback) {
    if (token !== this._speechToken || !this.voiceEnabled) return;
    if (idx >= chunks.length) {
      this._setVoiceStatus("ready", isMaleVoice ? "namminh-browser" : "vi-browser");
      if (typeof onComplete === "function") onComplete();
      return;
    }

    if (typeof window.speechSynthesis === "undefined") {
      if (onStallFallback) onStallFallback();
      return;
    }

    // Small 55ms delay prevents Chromium/Edge silent-cancel bug when speaking right after cancel()
    this._speechTimer = setTimeout(() => {
      if (token !== this._speechToken || !this.voiceEnabled) return;
      try {
        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        utter.lang = "vi-VN";
        if (voiceObj) utter.voice = voiceObj;
        // Crisp, fluent historical storytelling cadence (never sluggish or dragging!)
        utter.rate = isMaleVoice ? 1.08 : 1.16;
        utter.pitch = isMaleVoice ? 0.95 : 0.94;
        utter.volume = 1.0;

        this._activeUtterance = utter; // Pin against Chromium garbage collection!
        let started = false;

        utter.onstart = () => {
          if (token !== this._speechToken) return;
          started = true;
          clearTimeout(this._watchdogTimer);
          this._setVoiceStatus("speaking", isMaleVoice ? "namminh-browser" : "vi-browser");
        };

        utter.onend = () => {
          if (token !== this._speechToken) return;
          clearTimeout(this._watchdogTimer);
          this._speakViaWebSpeechChunks(chunks, idx + 1, token, voiceObj, isMaleVoice, onComplete, null);
        };

        utter.onerror = () => {
          if (token !== this._speechToken) return;
          clearTimeout(this._watchdogTimer);
          if (!started && onStallFallback) {
            onStallFallback();
          } else {
            this._setVoiceStatus("ready");
          }
        };

        window.speechSynthesis.speak(utter);

        // If browser speech engine silently drops the utterance (no onstart within 1.5s), fail over cleanly!
        clearTimeout(this._watchdogTimer);
        if (onStallFallback) {
          this._watchdogTimer = setTimeout(() => {
            if (!started && token === this._speechToken) {
              try { window.speechSynthesis.cancel(); } catch (_) {}
              onStallFallback();
            }
          }, 1500);
        }
      } catch (_) {
        if (onStallFallback) onStallFallback();
      }
    }, idx === 0 ? 40 : 0);
  }

  async _speakViaAudioTtsChunks(chunks, idx, token, onComplete, nativeFallbackVoice) {
    if (token !== this._speechToken || !this.voiceEnabled) return;
    if (idx >= chunks.length) {
      this._setVoiceStatus("ready", this.voiceProvider);
      if (typeof onComplete === "function") onComplete();
      return;
    }

    const textChunk = chunks[idx];
    const encoded = encodeURIComponent(textChunk);
    const isHttpOrigin = typeof window !== "undefined" && /^https?:$/i.test(window.location.protocol);

    // Try Tier 2: Same-origin `/api/tts` (serves real `vi-VN-NamMinhNeural` Northern Male voice from server.ps1!)
    if (isHttpOrigin && this._apiTtsAvailable !== false) {
      try {
        const res = await fetch(`/api/tts?q=${encoded}`, { cache: "force-cache" });
        if (token !== this._speechToken) return;
        if (res.ok) {
          this._apiTtsAvailable = true;
          const voiceTag = res.headers.get("X-TTS-Voice") || "namminh";
          const blob = await res.blob();
          if (token !== this._speechToken) return;
          const blobUrl = URL.createObjectURL(blob);
          this._playAudioChunkUrl(
            blobUrl,
            true,
            voiceTag === "namminh" ? "namminh-neural" : "google-vi-warm",
            voiceTag !== "namminh",
            token,
            () => this._speakViaAudioTtsChunks(chunks, idx + 1, token, onComplete, nativeFallbackVoice),
            () => this._tryDirectOrBrowserFallback(chunks, idx, token, onComplete, nativeFallbackVoice)
          );
          return;
        } else if (res.status === 404) {
          // Server hasn't been restarted yet -> remember & jump directly to Tier 3!
          this._apiTtsAvailable = false;
        }
      } catch (_) {
        if (token !== this._speechToken) return;
      }
    }

    // Tier 3: Direct no-referrer HTML5 `<audio>` Vietnamese TTS (works immediately on Ctrl+F5!)
    this._tryDirectOrBrowserFallback(chunks, idx, token, onComplete, nativeFallbackVoice);
  }

  _tryDirectOrBrowserFallback(chunks, idx, token, onComplete, nativeFallbackVoice) {
    if (token !== this._speechToken || !this.voiceEnabled) return;
    const encoded = encodeURIComponent(chunks[idx]);
    const directUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=${encoded}`;

    // Pre-buffer the next sentence chunk right now so there is ZERO pause between sentences on GitHub Pages!
    if (idx + 1 < chunks.length) {
      const nextUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=${encodeURIComponent(chunks[idx + 1])}`;
      if (this._prefetchedUrl !== nextUrl) {
        try {
          const pre = new Audio();
          pre.preload = "auto";
          pre.src = nextUrl;
          this._prefetchedAudio = pre;
          this._prefetchedUrl = nextUrl;
        } catch (_) {}
      }
    }

    this._playAudioChunkUrl(
      directUrl,
      false,
      "direct-vi-fast",
      true,
      token,
      () => this._speakViaAudioTtsChunks(chunks, idx + 1, token, onComplete, nativeFallbackVoice),
      () => {
        // Final fallback: any available browser Vietnamese Web Speech voice at brisk natural speed
        if (token !== this._speechToken) return;
        if (nativeFallbackVoice) {
          this._speakViaWebSpeechChunks(chunks, idx, token, nativeFallbackVoice, false, onComplete, null);
        } else {
          this._setVoiceStatus("ready");
        }
      }
    );
  }

  _playAudioChunkUrl(url, isBlob, providerTag, isFallbackVoice, token, onEnded, onFailed) {
    if (token !== this._speechToken) {
      if (isBlob) { try { URL.revokeObjectURL(url); } catch (_) {} }
      return;
    }

    this._cleanupActiveAudio();
    let audio;
    if (!isBlob && this._prefetchedAudio && this._prefetchedUrl === url) {
      audio = this._prefetchedAudio;
      this._prefetchedAudio = null;
      this._prefetchedUrl = "";
    } else {
      audio = new Audio();
      audio.preload = "auto";
      audio.src = url;
    }
    audio.volume = 1.0;

    // Keep preservesPitch = true for crystal-clear articulation & brisk storytelling pace (1.18x fallback, 1.06x NamMinh!)
    try {
      if ("preservesPitch" in audio) audio.preservesPitch = true;
      if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = true;
      if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;
    } catch (_) {}
    audio.playbackRate = isFallbackVoice ? 1.18 : 1.06;

    this._activeAudio = audio;
    this._activeBlobUrl = isBlob ? url : null;

    let finished = false;
    const finishOnce = (cb) => {
      if (finished) return;
      finished = true;
      clearTimeout(this._watchdogTimer);
      if (this._activeAudio === audio) {
        this._cleanupActiveAudio();
      }
      if (token === this._speechToken && typeof cb === "function") cb();
    };

    audio.onplaying = () => {
      if (token !== this._speechToken) return;
      clearTimeout(this._watchdogTimer);
      this._setVoiceStatus("speaking", providerTag);
    };
    audio.onended = () => finishOnce(onEnded);
    audio.onerror = () => finishOnce(onFailed);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        if (token !== this._speechToken) return;
        if (err && err.name === "NotAllowedError") {
          // Autoplay blocked prior to first user click -> remember & auto-resume on first click!
          this._setVoiceStatus("blocked", providerTag);
        } else {
          finishOnce(onFailed);
        }
      });
    }
  }

  _cleanupActiveAudio() {
    if (this._activeAudio) {
      try {
        this._activeAudio.onplaying = null;
        this._activeAudio.onended = null;
        this._activeAudio.onerror = null;
        this._activeAudio.pause();
        this._activeAudio.src = "";
      } catch (_) {}
      this._activeAudio = null;
    }
    if (this._activeBlobUrl) {
      try { URL.revokeObjectURL(this._activeBlobUrl); } catch (_) {}
      this._activeBlobUrl = null;
    }
  }

  stopSpeech() {
    this._speechToken++;
    clearTimeout(this._speechTimer);
    clearTimeout(this._watchdogTimer);
    this._speechTimer = null;
    this._watchdogTimer = null;
    this._activeUtterance = null;
    this._cleanupActiveAudio();

    if (typeof window !== "undefined" && typeof window.speechSynthesis !== "undefined") {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    this.isSpeaking = false;
    if (this.voiceEnabled && this.voiceStatus === "speaking") {
      this._setVoiceStatus("ready");
    }
  }

  stopAll() {
    this.stopAmbience();
    this.stopSpeech();
  }
}
