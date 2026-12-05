const clamp = (v: number, a: number, b: number): number =>
  Math.max(a, Math.min(b, v));

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

class OrganicAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private enabled = true;

  private shim1: OscillatorNode | null = null;
  private shim2: OscillatorNode | null = null;
  private shim3: OscillatorNode | null = null;
  private shimFilter: BiquadFilterNode | null = null;
  private shimGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;

  init(): void {
    if (this.ctx) {
      this.resume();
      return;
    }
    try {
      const AC =
        window.AudioContext || (window as WebkitWindow).webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.85 : 0.0001;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -15;
      comp.ratio.value = 3;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      const len = Math.floor(this.ctx.sampleRate * 1.4);
      const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5) * 0.22;
        }
      }
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = ir;
      const revGain = this.ctx.createGain();
      revGain.gain.value = 0.25;
      this.reverb.connect(revGain);
      revGain.connect(this.master);

      this.noiseBuf = this.ctx.createBuffer(
        1,
        Math.floor(this.ctx.sampleRate * 0.09),
        this.ctx.sampleRate
      );
      const nd = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < nd.length; i++) {
        nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length);
      }

      this.setupShimmer();
    } catch {
      this.ctx = null;
    }
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private setupShimmer(): void {
    if (!this.ctx || !this.master || !this.reverb) return;

    this.shim1 = this.ctx.createOscillator();
    this.shim1.type = 'triangle';
    this.shim1.frequency.value = 220;

    this.shim2 = this.ctx.createOscillator();
    this.shim2.type = 'sine';
    this.shim2.frequency.value = 329.63;

    this.shim3 = this.ctx.createOscillator();
    this.shim3.type = 'sine';
    this.shim3.frequency.value = 440;

    this.shimFilter = this.ctx.createBiquadFilter();
    this.shimFilter.type = 'lowpass';
    this.shimFilter.frequency.value = 520;
    this.shimFilter.Q.value = 1.4;

    this.shimGain = this.ctx.createGain();
    this.shimGain.gain.value = 0.0001;

    const g1 = this.ctx.createGain();
    g1.gain.value = 0.6;
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.34;
    const g3 = this.ctx.createGain();
    g3.gain.value = 0.2;

    this.shim1.connect(g1);
    g1.connect(this.shimFilter);
    this.shim2.connect(g2);
    g2.connect(this.shimFilter);
    this.shim3.connect(g3);
    g3.connect(this.shimFilter);

    this.shimFilter.connect(this.shimGain);
    this.shimGain.connect(this.master);
    this.shimGain.connect(this.reverb);

    this.lfo = this.ctx.createOscillator();
    this.lfo.frequency.value = 3.2;
    this.lfoGain = this.ctx.createGain();
    this.lfoGain.gain.value = 0;
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.shimGain.gain);

    this.shim1.start();
    this.shim2.start();
    this.shim3.start();
    this.lfo.start();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (on) this.init();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        on ? 0.85 : 0.0001,
        this.ctx.currentTime,
        0.05
      );
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  updateShimmer(prox: number, active: boolean): void {
    if (
      !this.ctx ||
      !this.enabled ||
      !this.shimGain ||
      !this.shimFilter ||
      !this.lfoGain
    ) {
      return;
    }
    const t = this.ctx.currentTime;
    if (active && prox > 0.08) {
      const p = clamp(prox, 0, 1);
      this.shimGain.gain.setTargetAtTime(
        0.0001 + 0.26 * Math.pow(p, 1.35),
        t,
        0.06
      );
      this.shimFilter.frequency.setTargetAtTime(520 + p * 2500, t, 0.06);
      this.lfoGain.gain.setTargetAtTime(0.03 * p, t, 0.08);
    } else {
      this.shimGain.gain.setTargetAtTime(0.0001, t, 0.14);
      this.lfoGain.gain.setTargetAtTime(0, t, 0.1);
    }
  }

  pickup(): void {
    if (!this.ctx || !this.enabled || !this.master || !this.reverb) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(195, t);
    o.frequency.exponentialRampToValueAtTime(290, t + 0.045);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    o.connect(g);
    g.connect(this.master);
    g.connect(this.reverb);
    o.start(t);
    o.stop(t + 0.085);

    if (this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1750;
      bp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(0.08, t + 0.004);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      n.start(t);
      n.stop(t + 0.038);
    }
  }

  pluck(
    freq: number,
    delay: number,
    pan: number,
    peak = 0.22,
    dur = 1.35
  ): void {
    if (!this.ctx || !this.enabled || !this.master || !this.reverb) return;
    const t = this.ctx.currentTime + delay;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    o1.type = 'triangle';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq * 1.004, t);
    o1.frequency.exponentialRampToValueAtTime(freq, t + 0.025);
    o2.frequency.setValueAtTime(freq * 2.0, t);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 1.1;
    lp.frequency.setValueAtTime(freq * 4.5, t);
    lp.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 0.35);

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(peak, t + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(0.055, t + 0.004);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    o1.connect(g1);
    g1.connect(lp);
    o2.connect(g2);
    g2.connect(lp);

    if (typeof this.ctx.createStereoPanner === 'function') {
      const out = this.ctx.createStereoPanner();
      out.pan.value = pan;
      out.connect(this.master);
      out.connect(this.reverb);
      lp.connect(out);
    } else {
      lp.connect(this.master);
    }

    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.05);
    o2.stop(t + 0.22);
  }

  bondArpeggio(): void {
    const pans = [-0.35, -0.12, 0.12, 0.35];
    [293.66, 369.99, 440.0, 587.33].forEach((f, i) =>
      this.pluck(f, i * 0.082, pans[i], 0.24 - i * 0.015)
    );
  }

  eyeSynthesis(): void {
    [329.63, 440.0, 493.88, 659.25, 739.99].forEach((f, i) =>
      this.pluck(f, i * 0.07, (i - 2) * 0.2, 0.22, 1.6)
    );
  }

  climaxChord(): void {
    if (!this.ctx || !this.enabled) return;
    [293.66, 369.99, 440.0, 554.37, 659.25, 880.0].forEach((f, i) => {
      this.pluck(f, i * 0.1, (i / 5) * 1.2 - 0.6, 0.18, 4.2);
    });
  }

  mismatchWoodblock(): void {
    if (!this.ctx || !this.enabled || !this.master || !this.reverb) return;
    const master = this.master;
    const reverb = this.reverb;
    const ctx = this.ctx;
    [392.0, 329.63].forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.085;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.91, t + 0.055);
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 1.6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.15, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.115);
      o.connect(bp);
      bp.connect(g);
      g.connect(master);
      g.connect(reverb);
      o.start(t);
      o.stop(t + 0.13);
    });
  }

  shutterClick(): void {
    if (!this.ctx || !this.enabled || !this.noiseBuf || !this.master) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2800;
    hp.Q.value = 2.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    n.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    n.start(t);
    n.stop(t + 0.04);
  }

  happyChime(): void {
    if (!this.ctx || !this.enabled) return;
    [987.77, 1318.51].forEach((f, i) =>
      this.pluck(f, i * 0.09, i ? 0.25 : -0.25, 0.09, 0.9)
    );
  }
}

export const organicAudio = new OrganicAudioEngine();
