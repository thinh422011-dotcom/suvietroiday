/**
 * PHASE 4 — PROCEDURAL VIETNAMESE COMBAT SFX & HEROIC BATTLE SOUNDTRACK
 *
 * 100% Web Audio API (ZERO external audio dependencies, instant 0ms response!):
 *  - Heroic Đông Sơn War Drum (`Trống Trận Đông Sơn`) & Pentatonic Battle BGM (`Hào Khí Sử Việt`)
 *  - Distinct tactical combat SFX:
 *     * 4 Hero Skill Cast archetypes (primary strike, terrain rumble, fire/AOE roar, bronze shield chime)
 *     * Crisp Enemy Hit, Critical Strike & Floating Heritage Scroll pickup chime
 *     * Perfect Aura Parry Bell (`Phản Đòn Hoàn Hảo!`)
 *     * Dramatic Boss Arrival War-Horn & Double Thunder-Gong (`Cảnh Báo Boss!`)
 *     * Boss Enrage Shockwave, Hero Hurt Crunch, Victory Fanfare & Defeat Toll
 */

const BATTLE_SCALE = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]; // A minor heroic pentatonic
const BOSS_SCALE = [196.0, 233.08, 261.63, 293.66, 349.23, 392.0, 466.16]; // G minor dramatic pentatonic

export class BattleAudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.bgmEnabled = true;
    this._bgmTimer = null;
    this._bgmStep = 0;
    this._bossIntensity = false;
    this._noiseBuf = null;
  }

  _ensureCtx() {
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

  _getNoiseBuffer(ctx) {
    if (this._noiseBuf) return this._noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.6);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuf = buf;
    return buf;
  }

  unlock() {
    this._ensureCtx();
  }

  setSfxEnabled(on) {
    this.sfxEnabled = Boolean(on);
  }

  setBgmEnabled(on) {
    this.bgmEnabled = Boolean(on);
    if (!this.bgmEnabled) this.stopBgm();
    else this.startBgm(this._bossIntensity);
  }

  // ==================== HEROIC BATTLE BGM LOOP ====================

  startBgm(isBossPhase = false) {
    this._bossIntensity = Boolean(isBossPhase);
    this.stopBgm();
    if (!this.bgmEnabled) return;

    const tempoMs = this._bossIntensity ? 215 : 265;
    const melody = this._bossIntensity
      ? [0, 3, 2, 5, 4, 3, 6, 4, 0, 2, 4, 5, 3, 2, 1, 0]
      : [0, 2, 3, 5, 4, 3, 2, 0, 0, 4, 5, 7, 5, 4, 3, 2];
    const scale = this._bossIntensity ? BOSS_SCALE : BATTLE_SCALE;

    this._bgmStep = 0;
    this._bgmTimer = setInterval(() => {
      if (!this.bgmEnabled) return;
      const ctx = this._ensureCtx();
      if (!ctx || ctx.state !== "running") return;
      const step = this._bgmStep++;

      // Driving Đông Sơn War Drum beat on downbeats & syncopation
      if (step % 4 === 0) {
        this._playDrumTone(ctx, this._bossIntensity ? 128 : 116, 44, 0.11, 0.24);
      } else if (step % 4 === 2) {
        this._playDrumTone(ctx, 168, 72, 0.065, 0.14);
      } else if (this._bossIntensity && step % 4 === 3) {
        this._playDrumTone(ctx, 198, 92, 0.045, 0.09);
      }

      // Plucked heroic Vietnamese zither / lute lead
      if (step % 2 === 0 || (this._bossIntensity && step % 4 === 3)) {
        const note = scale[melody[step % melody.length] % scale.length];
        this._playPluck(ctx, note, this._bossIntensity ? 0.046 : 0.04, 0.42);
      }

      // Subtle bronze cymbal shimmer every 8 beats
      if (step % 8 === 4) {
        this._playNoiseBurst(ctx, 4200, 0.022, 0.08, "highpass");
      }
    }, tempoMs);
  }

  stopBgm() {
    if (this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    }
  }

  // ==================== LOW-LEVEL SYNTH PRIMITIVES ====================

  _playDrumTone(ctx, fStart, fEnd, peak, dur) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(28, fEnd), now + dur * 0.85);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  _playPluck(ctx, freq, peak, dur) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(2200, now);
    filt.frequency.exponentialRampToValueAtTime(600, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(filt);
    filt.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  _playNoiseBurst(ctx, cutoff, peak, dur, filterType = "bandpass") {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this._getNoiseBuffer(ctx);
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(cutoff, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filt);
    filt.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  // ==================== TACTICAL COMBAT SFX ====================

  playSkillCast(slotIdx) {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (slotIdx === 0) {
      // Chiêu 1: Crisp piercing strike / arrow / jade bolt whoosh
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
      this._playNoiseBurst(ctx, 2600, 0.06, 0.1, "bandpass");
    } else if (slotIdx === 1) {
      // Chiêu 2: Heavy earth / stakes / mountain upheaval rumble
      this._playDrumTone(ctx, 165, 42, 0.18, 0.34);
      this._playNoiseBurst(ctx, 420, 0.11, 0.28, "lowpass");
    } else if (slotIdx === 2) {
      // Chiêu 3: Sweeping AOE fire / storm / volley roar
      this._playNoiseBurst(ctx, 1100, 0.14, 0.42, "bandpass");
      this._playDrumTone(ctx, 210, 62, 0.14, 0.32);
      this._playPluck(ctx, 587.33, 0.08, 0.36);
    } else {
      // Chiêu 4: Resonant Đông Sơn Bronze Aura Shield chime!
      for (const [f, amp, dur] of [
        [392.0, 0.09, 0.85],
        [587.33, 0.07, 0.72],
        [783.99, 0.05, 0.62],
      ]) {
        this._playPluck(ctx, f, amp, dur);
      }
    }
  }

  playEnemyHit(isCrit = false) {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._playDrumTone(ctx, isCrit ? 280 : 190, 58, isCrit ? 0.14 : 0.09, 0.12);
    this._playNoiseBurst(ctx, isCrit ? 2200 : 1400, isCrit ? 0.09 : 0.055, 0.07, "bandpass");
    if (isCrit) {
      this._playPluck(ctx, 880, 0.065, 0.22);
    }
  }

  playEnemyDefeat() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._playDrumTone(ctx, 180, 48, 0.12, 0.18);
    this._playPluck(ctx, 523.25, 0.06, 0.22);
  }

  playShieldParry() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    // Sparkling metallic bronze reflection bell!
    this._playPluck(ctx, 783.99, 0.11, 0.55);
    setTimeout(() => {
      if (this.ctx) this._playPluck(this.ctx, 1174.66, 0.09, 0.5);
    }, 55);
  }

  playScrollPickup() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._playPluck(ctx, 587.33, 0.085, 0.28);
    setTimeout(() => {
      if (this.ctx) this._playPluck(this.ctx, 880.0, 0.09, 0.35);
    }, 75);
  }

  playHeroHurt() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._playDrumTone(ctx, 150, 36, 0.2, 0.28);
    this._playNoiseBurst(ctx, 620, 0.15, 0.22, "lowpass");
  }

  playBossWarning() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    // Dramatic Vietnamese War-Horn (`Tù Và`) + Double Thunder Bronze Gong!
    const now = ctx.currentTime;
    const horn = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    horn.type = "sawtooth";
    horn.frequency.setValueAtTime(110, now);
    horn.frequency.linearRampToValueAtTime(146.83, now + 0.35);
    horn.frequency.setValueAtTime(146.83, now + 1.05);
    horn.frequency.exponentialRampToValueAtTime(98, now + 1.45);
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(740, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.13, now + 0.12);
    g.gain.setValueAtTime(0.11, now + 0.95);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    horn.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    horn.start(now);
    horn.stop(now + 1.55);

    this._playDrumTone(ctx, 140, 38, 0.22, 0.45);
    setTimeout(() => {
      if (this.ctx) this._playDrumTone(this.ctx, 148, 36, 0.24, 0.52);
    }, 320);
    setTimeout(() => {
      if (this.ctx) this._playDrumTone(this.ctx, 165, 34, 0.26, 0.65);
    }, 640);
  }

  playBossTelegraph() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.22);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playVictoryFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const notes = [293.66, 392.0, 440.0, 587.33, 783.99];
    notes.forEach((f, i) => {
      setTimeout(() => {
        if (!this.ctx) return;
        this._playPluck(this.ctx, f, 0.1, 0.9);
        if (i === 0 || i === notes.length - 1) {
          this._playDrumTone(this.ctx, 146.83, 48, 0.16, 0.35);
        }
      }, i * 115);
    });
  }

  playDefeatToll() {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const notes = [293.66, 261.63, 220.0, 174.61];
    notes.forEach((f, i) => {
      setTimeout(() => {
        if (!this.ctx) return;
        this._playPluck(this.ctx, f, 0.085, 0.95);
      }, i * 170);
    });
    this._playDrumTone(ctx, 115, 34, 0.18, 0.6);
  }

  stopAll() {
    this.stopBgm();
  }
}
