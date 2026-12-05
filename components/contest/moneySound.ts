/**
 * Synthesised sound for the money rain (Web Audio, no audio files):
 * metallic coin clinks with a small bounce, paper rustle for notes, a whoosh for close drops,
 * a bell chime when the trophy is full, and a quiet ambient pad while the scene is on screen.
 * Enabled on load; browsers that block autoplay are unlocked by the first user gesture.
 */
export type SoundState = "waiting" | "on" | "off" | "unavailable";

export class MoneySound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private dry!: GainNode;
  private wet!: GainNode;
  private noise!: AudioBuffer;
  private pad: GainNode | null = null;
  private recent: number[] = [];
  private amb = 0;
  private disposed = false;
  private confirmPending = false;
  private confirmationTimer?: ReturnType<typeof setTimeout>;
  private stopAuto?: () => void;
  private unlockEl: HTMLAudioElement | null = null;
  enabled = false;

  constructor(private onState: (state: SoundState) => void = () => {}) {}

  get playing() { return this.enabled && this.ctx?.state === "running"; }

  /** iOS mutes Web Audio while the ringer switch is on silent unless the page asks for media playback. */
  private iosPlayback() {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) {
      try {
        session.type = "playback";
      } catch {}
      return;
    }
    // Older iOS: playing any <audio> element during the tap switches the page to the playback category.
    if (!this.unlockEl) {
      const rate = 8000;
      const n = 800;
      const buf = new ArrayBuffer(44 + n);
      const v = new DataView(buf);
      const str = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      str(0, "RIFF");
      v.setUint32(4, 36 + n, true);
      str(8, "WAVEfmt ");
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, rate, true);
      v.setUint32(28, rate, true);
      v.setUint16(32, 1, true);
      v.setUint16(34, 8, true);
      str(36, "data");
      v.setUint32(40, n, true);
      for (let i = 0; i < n; i++) v.setUint8(44 + i, 128); // 8-bit silence
      const el = new Audio(URL.createObjectURL(new Blob([buf], { type: "audio/wav" })));
      el.loop = true;
      el.setAttribute("playsinline", "");
      this.unlockEl = el;
    }
    void this.unlockEl.play().catch(() => {});
  }

  /** Report the real playback state and play confirmation only after audio is running. */
  private syncState = () => {
    if (this.disposed) return;
    this.onState(!this.enabled ? "off" : this.playing ? "on" : "waiting");
    if (this.playing && this.confirmPending) {
      this.confirmPending = false;
      this.recent = [];
      this.coin(-0.2);
      clearTimeout(this.confirmationTimer);
      this.confirmationTimer = setTimeout(() => this.coin(0.25, 0.4), 160);
    }
  };

  private resume = () => {
    if (this.disposed || !this.enabled || !this.ctx) return;
    this.syncState();
    if (this.ctx.state !== "running") {
      void this.ctx.resume().then(this.syncState, this.syncState);
    }
  };

  private onVisible = () => {
    if (document.visibilityState === "visible") this.resume();
  };

  private ensure() {
    this.iosPlayback();
    if (this.ctx) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    ctx.addEventListener("statechange", this.syncState);
    document.addEventListener("visibilitychange", this.onVisible);

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(comp);

    this.dry = ctx.createGain();
    this.dry.connect(this.master);
    // small hall: decaying stereo noise impulse
    const len = Math.floor(ctx.sampleRate * 1.6);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const verb = ctx.createConvolver();
    verb.buffer = ir;
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.22;
    this.wet.connect(verb);
    verb.connect(this.master);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const n = this.noise.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

    // ambient pad: soft open fifths, low-passed
    const padGain = ctx.createGain();
    padGain.gain.value = 0.05 * this.amb;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    lp.connect(padGain);
    padGain.connect(this.dry);
    padGain.connect(this.wet);
    for (const [f, g] of [
      [110, 0.5],
      [164.8, 0.35],
      [220.4, 0.3],
      [329.2, 0.12],
    ] as const) {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = g;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + Math.random() * 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = g * 0.4;
      lfo.connect(lfoGain);
      lfoGain.connect(og.gain);
      o.connect(og);
      og.connect(lp);
      o.start();
      lfo.start();
    }
    this.pad = padGain;
  }

  /** Keep resume inside the gesture handler; its promise may resolve after the click ends. */
  setEnabled(on: boolean, confirm = true) {
    if (this.disposed) return;
    this.enabled = on;
    if (on) {
      if (confirm) this.confirmPending = true;
      this.ensure();
      if (!this.ctx) {
        this.onState("unavailable");
        return;
      }
    } else {
      this.confirmPending = false;
      clearTimeout(this.confirmationTimer);
      this.unlockEl?.pause();
    }
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.setTargetAtTime(on ? 1 : 0, t, 0.03);
    }
    this.syncState();
    if (on) this.resume();
  }

  /** 0..1 — how present the ambient pad is. Remembered until the audio graph exists. */
  setAmbience(level: number) {
    this.amb = level;
    if (!this.ctx || !this.pad) return;
    this.pad.gain.setTargetAtTime(0.05 * level, this.ctx.currentTime, 0.4);
  }

  /** Keep fast scrolling from turning into a wall of noise. */
  private allow() {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return false;
    const now = this.ctx.currentTime;
    this.recent = this.recent.filter((t) => now - t < 0.12);
    if (this.recent.length >= 5) return false;
    this.recent.push(now);
    return true;
  }

  private out(pan: number, wet = 1) {
    const ctx = this.ctx!;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(this.dry);
    if (wet > 0) {
      const w = ctx.createGain();
      w.gain.value = wet;
      p.connect(w);
      w.connect(this.wet);
    }
    return p;
  }

  private ring(at: number, freq: number, strength: number, dest: AudioNode, decayScale = 1) {
    const ctx = this.ctx!;
    const ratios = [1, 1.53, 2.31, 2.97, 3.76];
    const gains = [0.5, 0.3, 0.22, 0.12, 0.08];
    const decays = [0.34, 0.22, 0.16, 0.1, 0.07];
    ratios.forEach((r, i) => {
      const o = ctx.createOscillator();
      o.frequency.value = freq * r * (1 + (Math.random() - 0.5) * 0.01);
      const g = ctx.createGain();
      const end = at + decays[i] * decayScale * (0.8 + Math.random() * 0.4);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(gains[i] * strength * 0.5, at + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g);
      g.connect(dest);
      o.start(at);
      o.stop(end + 0.02);
    });
    // contact click
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 4500;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.25 * strength, at);
    cg.gain.exponentialRampToValueAtTime(0.0001, at + 0.018);
    src.connect(hp);
    hp.connect(cg);
    cg.connect(dest);
    src.start(at, Math.random() * 0.5, 0.03);
  }

  /** Coin landing; `depth` 0..1 makes later clinks (coin on coin) a touch lower and fuller. */
  coin(pan: number, depth = 0) {
    if (!this.allow()) return;
    const t = this.ctx!.currentTime + 0.005;
    const dest = this.out(pan, 0.6);
    const f = (2300 + Math.random() * 1300) * (1 - 0.2 * depth);
    this.ring(t, f, 1, dest);
    const b1 = 0.06 + Math.random() * 0.04;
    this.ring(t + b1, f * (1.01 + Math.random() * 0.03), 0.42, dest, 0.7);
    this.ring(t + b1 + 0.045 + Math.random() * 0.02, f * 1.02, 0.18, dest, 0.5);
  }

  /** Paper note settling: band-passed, crackly noise. */
  note(pan: number) {
    if (!this.allow()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime + 0.005;
    const dur = 0.16 + Math.random() * 0.12;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800 + Math.random() * 1500;
    bp.Q.value = 0.7;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 700;
    const g = ctx.createGain();
    const curve = new Float32Array(32);
    for (let i = 0; i < curve.length; i++) {
      const k = i / (curve.length - 1);
      curve[i] = 0.32 * Math.min(1, k * 8) * Math.pow(1 - k, 1.6) * (0.45 + Math.random() * 0.55);
    }
    curve[curve.length - 1] = 0;
    g.gain.setValueCurveAtTime(curve, t, dur);
    src.connect(bp);
    bp.connect(hp);
    hp.connect(g);
    g.connect(this.out(pan, 0.3));
    src.start(t, Math.random() * 0.6, dur + 0.05);
  }

  /** Close drop passing the camera. */
  whoosh(pan: number) {
    if (!this.allow()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime + 0.005;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(320, t);
    bp.frequency.exponentialRampToValueAtTime(1500, t + 0.32);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan, t);
    p.pan.linearRampToValueAtTime(pan * 0.3, t + 0.5);
    src.connect(bp);
    bp.connect(g);
    g.connect(p);
    p.connect(this.dry);
    src.start(t);
    src.stop(t + 0.55);
  }

  /** Trophy full: a soft rising bell arpeggio. */
  chime() {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.01;
    [1318.5, 1568, 1975.5, 2637].forEach((f, i) => {
      const at = t + i * 0.09;
      const dest = this.out((i - 1.5) * 0.25, 1.4);
      [1, 2.76, 5.4].forEach((r, j) => {
        const o = ctx.createOscillator();
        o.frequency.value = f * r;
        const g = ctx.createGain();
        const peak = [0.09, 0.035, 0.012][j];
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(peak, at + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 1.4 / (j + 1));
        o.connect(g);
        g.connect(dest);
        o.start(at);
        o.stop(at + 1.5);
      });
    });
  }

  /** Default-on request, with trusted gesture retries and recovery after interruptions. */
  autoStart() {
    this.stopAuto?.();
    const events = ["click", "pointerup", "keydown", "touchend"] as const;
    const handler = (e: Event) => {
      // Let the toggle decide whether to unlock or mute, without a capture-phase race.
      if ((e.target as Element | null)?.closest?.("[data-sound-toggle]")) return;
      if (!this.enabled || this.playing || this.disposed) return;
      this.setEnabled(true, false);
    };
    events.forEach((event) => window.addEventListener(event, handler, { capture: true, passive: true }));
    this.stopAuto = () => events.forEach((event) => window.removeEventListener(event, handler, true));
    this.setEnabled(true);
  }

  mute() {
    this.setEnabled(false);
  }

  dispose() {
    this.disposed = true;
    this.enabled = false;
    this.confirmPending = false;
    clearTimeout(this.confirmationTimer);
    this.stopAuto?.();
    document.removeEventListener("visibilitychange", this.onVisible);
    this.unlockEl?.pause();
    if (this.unlockEl) URL.revokeObjectURL(this.unlockEl.src);
    this.unlockEl = null;
    this.ctx?.removeEventListener("statechange", this.syncState);
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}
