const clamp = (v: number, a: number, b: number): number =>
  Math.max(a, Math.min(b, v));

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export type AudioModeKey =
  | 'notmilk'
  | 'notmayo'
  | 'notburger'
  | 'notchicken'
  | 'lab';

type StringInstrument = 'lute' | 'theorbo' | 'virginal' | 'harp';

interface ModePalette {
  name: string;
  bass: [number, number, number, number];
  scale: [number, number, number, number, number, number, number, number];
  chord: [number, number, number, number];
  gambaRoot: number;
  gambaFifth: number;
}

const MODE_PALETTES: Record<AudioModeKey, ModePalette> = {
  notmilk: {
    name: 'D Dorian',
    bass: [146.83, 220.0, 174.61, 196.0],
    scale: [293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33],
    chord: [293.66, 349.23, 440.0, 587.33],
    gambaRoot: 146.83,
    gambaFifth: 220.0,
  },
  notmayo: {
    name: 'G Mixolydian',
    bass: [196.0, 146.83, 174.61, 196.0],
    scale: [293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33],
    chord: [196.0, 293.66, 392.0, 493.88],
    gambaRoot: 196.0,
    gambaFifth: 293.66,
  },
  notburger: {
    name: 'A Aeolian',
    bass: [110.0, 164.81, 146.83, 164.81],
    scale: [220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0],
    chord: [220.0, 261.63, 329.63, 440.0],
    gambaRoot: 110.0,
    gambaFifth: 164.81,
  },
  notchicken: {
    name: 'F Lydian',
    bass: [174.61, 130.81, 196.0, 174.61],
    scale: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25],
    chord: [261.63, 349.23, 440.0, 523.25],
    gambaRoot: 174.61,
    gambaFifth: 261.63,
  },
  lab: {
    name: 'C Dorian Ricercar',
    bass: [130.81, 196.0, 146.83, 196.0],
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88, 523.25, 587.33],
    chord: [261.63, 329.63, 392.0, 523.25],
    gambaRoot: 130.81,
    gambaFifth: 196.0,
  },
};

// 32-eighth-note flowing Renaissance Pavane / Romanesca melody (-1 only for subtle lyrical breath while companion lute/theorbo & consort pad sustain underneath)
const PAVANE_DESCANT: readonly number[] = [
  0, -1, 2, -1, 4, -1, 3, 2,
  1, -1, 2, -1, 4, -1, 5, -1,
  4, -1, 3, 2, 1, -1, 0, -1,
  2, -1, 3, -1, 4, -1, 2, -1,
];
const PAVANE_ACCOMP: readonly number[] = [
  0, -1, 2, 1, -1, 2, 3, 2,
  1, -1, 2, 0, -1, 2, 3, 1,
  2, -1, 1, 2, -1, 3, 2, 0,
  1, -1, 2, 3, -1, 2, 1, 3,
];

class OrganicAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private soundboard: BiquadFilterNode | null = null;
  private ambientBus: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private stringCache = new Map<string, AudioBuffer>();

  private enabled = true;
  private mode: AudioModeKey = 'notmilk';
  private modalDucked = false;

  // Bowed Viola da Gamba proximity consort
  private gambaOsc1: OscillatorNode | null = null;
  private gambaOsc2: OscillatorNode | null = null;
  private gambaOsc3: OscillatorNode | null = null;
  private gambaFilter: BiquadFilterNode | null = null;
  private gambaGain: GainNode | null = null;
  private gambaLfo: OscillatorNode | null = null;
  private gambaLfoGain: GainNode | null = null;

  // Continuous whisper-soft consort organetto/gamba breathing pad (prevents dead silence)
  private padOscRoot: OscillatorNode | null = null;
  private padOscFifth: OscillatorNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private padGain: GainNode | null = null;

  // Generative modal Renaissance pavane scheduler
  private ambientTimer: number | null = null;
  private nextBeatTime = 0;
  private beatStep = 0;
  private barCount = 0;
  private visListenerAttached = false;

  init(): void {
    if (this.ctx) {
      this.resume();
      this.startAmbientScheduler();
      return;
    }
    try {
      const AC =
        window.AudioContext || (window as WebkitWindow).webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.86 : 0.0001;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio.value = 2.8;
      comp.attack.value = 0.015;
      comp.release.value = 0.25;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      // Stone-and-wood Renaissance chamber reverb (1.85s) with discrete early reflections + lowpass damping
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.85);
      const ir = this.ctx.createBuffer(2, len, sr);
      const earlyMs = [0.017, 0.033, 0.054, 0.079];
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const white = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.35) * 0.24;
          lp = lp * 0.72 + white * 0.28;
          d[i] = lp;
        }
        earlyMs.forEach((sec, idx) => {
          const pos = Math.min(len - 1, Math.floor((sec + ch * 0.0025) * sr));
          d[pos] += (ch === 0 ? 1 : -0.9) * (0.28 - idx * 0.05);
        });
      }
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = ir;
      const revGain = this.ctx.createGain();
      revGain.gain.value = 0.34;
      this.reverb.connect(revGain);
      revGain.connect(this.master);

      // Wooden lute/harpsichord soundboard bus (body warmth + rolled air)
      const bodyLow = this.ctx.createBiquadFilter();
      bodyLow.type = 'peaking';
      bodyLow.frequency.value = 230;
      bodyLow.Q.value = 1.1;
      bodyLow.gain.value = 3.5;

      const bodyMid = this.ctx.createBiquadFilter();
      bodyMid.type = 'peaking';
      bodyMid.frequency.value = 520;
      bodyMid.Q.value = 1.2;
      bodyMid.gain.value = 2.0;

      this.soundboard = this.ctx.createBiquadFilter();
      this.soundboard.type = 'lowpass';
      this.soundboard.frequency.value = 4800;
      this.soundboard.Q.value = 0.7;

      bodyLow.connect(bodyMid);
      bodyMid.connect(this.soundboard);
      this.soundboard.connect(this.master);
      this.soundboard.connect(this.reverb);
      // Store entry node as soundboard? Connect callers to bodyLow via helper:
      this.soundboardInput = bodyLow;

      // Ambient chamber bus (auto-ducks under modals)
      this.ambientBus = this.ctx.createGain();
      this.ambientBus.gain.value = this.modalDucked ? 0.11 : 0.22;
      this.ambientBus.connect(this.soundboardInput);

      // Organic noise buffer for breath chiff, vellum whisper, & mortar foley
      this.noiseBuf = this.ctx.createBuffer(1, Math.floor(sr * 0.16), sr);
      const nd = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < nd.length; i++) {
        nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length);
      }

      this.setupGambaConsort();
      this.setupAmbientPad();
      this.attachVisibilityHandler();
      this.startAmbientScheduler();
    } catch {
      this.ctx = null;
    }
  }

  private soundboardInput: BiquadFilterNode | null = null;

  private attachVisibilityHandler(): void {
    if (this.visListenerAttached || typeof document === 'undefined') return;
    this.visListenerAttached = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        if (this.ctx.state === 'running') {
          void this.ctx.suspend();
        }
      } else if (this.enabled) {
        this.resume();
        this.nextBeatTime = Math.max(this.nextBeatTime, this.ctx.currentTime + 0.08);
      }
    });
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  setMode(mode: AudioModeKey): void {
    this.mode = mode;
    const pal = MODE_PALETTES[mode];
    if (this.ctx) {
      const t = this.ctx.currentTime;
      if (this.gambaOsc1 && this.gambaOsc2 && this.gambaOsc3) {
        this.gambaOsc1.frequency.setTargetAtTime(pal.gambaRoot, t, 0.12);
        this.gambaOsc2.frequency.setTargetAtTime(pal.gambaFifth, t, 0.12);
        this.gambaOsc3.frequency.setTargetAtTime(pal.gambaRoot * 2, t, 0.12);
      }
      if (this.padOscRoot && this.padOscFifth) {
        this.padOscRoot.frequency.setTargetAtTime(pal.bass[0], t, 0.25);
        this.padOscFifth.frequency.setTargetAtTime(pal.bass[0] * 1.4983, t, 0.25);
      }
    }
  }

  setModalDuck(ducked: boolean): void {
    this.modalDucked = ducked;
    if (this.ambientBus && this.ctx) {
      this.ambientBus.gain.setTargetAtTime(
        ducked ? 0.11 : 0.22,
        this.ctx.currentTime,
        0.18
      );
    }
  }

  private setupGambaConsort(): void {
    if (!this.ctx || !this.master || !this.reverb) return;
    const pal = MODE_PALETTES[this.mode];

    this.gambaOsc1 = this.ctx.createOscillator();
    this.gambaOsc1.type = 'sawtooth';
    this.gambaOsc1.frequency.value = pal.gambaRoot;

    this.gambaOsc2 = this.ctx.createOscillator();
    this.gambaOsc2.type = 'triangle';
    this.gambaOsc2.frequency.value = pal.gambaFifth;

    this.gambaOsc3 = this.ctx.createOscillator();
    this.gambaOsc3.type = 'sine';
    this.gambaOsc3.frequency.value = pal.gambaRoot * 2;

    const bodyFormant = this.ctx.createBiquadFilter();
    bodyFormant.type = 'peaking';
    bodyFormant.frequency.value = 260;
    bodyFormant.Q.value = 1.6;
    bodyFormant.gain.value = 4.5;

    this.gambaFilter = this.ctx.createBiquadFilter();
    this.gambaFilter.type = 'lowpass';
    this.gambaFilter.frequency.value = 320;
    this.gambaFilter.Q.value = 1.1;

    this.gambaGain = this.ctx.createGain();
    this.gambaGain.gain.value = 0.0001;

    const g1 = this.ctx.createGain();
    g1.gain.value = 0.24;
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.36;
    const g3 = this.ctx.createGain();
    g3.gain.value = 0.16;

    this.gambaOsc1.connect(g1);
    g1.connect(bodyFormant);
    this.gambaOsc2.connect(g2);
    g2.connect(bodyFormant);
    this.gambaOsc3.connect(g3);
    g3.connect(bodyFormant);

    bodyFormant.connect(this.gambaFilter);
    this.gambaFilter.connect(this.gambaGain);
    this.gambaGain.connect(this.master);
    this.gambaGain.connect(this.reverb);

    // Subtle bow vibrato / tremor LFO
    this.gambaLfo = this.ctx.createOscillator();
    this.gambaLfo.frequency.value = 4.3;
    this.gambaLfoGain = this.ctx.createGain();
    this.gambaLfoGain.gain.value = 0;
    this.gambaLfo.connect(this.gambaLfoGain);
    this.gambaLfoGain.connect(this.gambaOsc1.detune);
    this.gambaLfoGain.connect(this.gambaOsc2.detune);

    this.gambaOsc1.start();
    this.gambaOsc2.start();
    this.gambaOsc3.start();
    this.gambaLfo.start();
  }

  private setupAmbientPad(): void {
    if (!this.ctx || !this.ambientBus || !this.reverb) return;
    const pal = MODE_PALETTES[this.mode];

    this.padOscRoot = this.ctx.createOscillator();
    this.padOscRoot.type = 'triangle';
    this.padOscRoot.frequency.value = pal.bass[0];

    this.padOscFifth = this.ctx.createOscillator();
    this.padOscFifth.type = 'sine';
    this.padOscFifth.frequency.value = pal.bass[0] * 1.4983;

    this.padFilter = this.ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 420;
    this.padFilter.Q.value = 0.7;

    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.032;

    const rG = this.ctx.createGain();
    rG.gain.value = 0.62;
    const fG = this.ctx.createGain();
    fG.gain.value = 0.38;

    this.padOscRoot.connect(rG);
    rG.connect(this.padFilter);
    this.padOscFifth.connect(fG);
    fG.connect(this.padFilter);
    this.padFilter.connect(this.padGain);
    this.padGain.connect(this.ambientBus);
    this.padGain.connect(this.reverb);

    this.padOscRoot.start();
    this.padOscFifth.start();
  }

  private getPluckedBuffer(
    freq: number,
    instrument: StringInstrument,
    dur: number
  ): AudioBuffer | null {
    if (!this.ctx) return null;
    const safeFreq = clamp(freq, 55, 2200);
    const safeDur = clamp(dur, 0.18, 4.5);
    const key = `${instrument}:${Math.round(safeFreq * 10)}:${safeDur.toFixed(1)}`;
    const cached = this.stringCache.get(key);
    if (cached) return cached;

    const sr = this.ctx.sampleRate;
    const total = Math.max(64, Math.floor(sr * safeDur));
    const period = Math.max(8, Math.round(sr / safeFreq));
    const buf = this.ctx.createBuffer(1, total, sr);
    const data = buf.getChannelData(0);

    const cfg =
      instrument === 'theorbo'
        ? { pickPos: 0.38, smoothPasses: 3, damp: 0.48, sustainSec: 3.4 }
        : instrument === 'virginal'
          ? { pickPos: 0.14, smoothPasses: 0, damp: 0.22, sustainSec: 1.9 }
          : instrument === 'harp'
            ? { pickPos: 0.34, smoothPasses: 3, damp: 0.46, sustainSec: 2.3 }
            : { pickPos: 0.28, smoothPasses: 2, damp: 0.42, sustainSec: 2.5 };

    // Frequency-compensated decay so upper registers sustain warmly without dropping early
    const decay = clamp(
      Math.pow(0.0035, 1 / Math.max(40, safeFreq * cfg.sustainSec)),
      0.985,
      0.9994
    );

    // Excitation burst shaped by pluck-position comb
    const raw = new Float32Array(period);
    for (let i = 0; i < period; i++) {
      raw[i] = Math.random() * 2 - 1;
    }
    const combOffset = Math.max(1, Math.floor(period * cfg.pickPos));
    for (let i = 0; i < period; i++) {
      const delayed = i >= combOffset ? raw[i - combOffset] : 0;
      data[i] = raw[i] - delayed * 0.72;
    }
    for (let p = 0; p < cfg.smoothPasses; p++) {
      let prev = data[period - 1];
      for (let i = 0; i < period; i++) {
        const cur = data[i];
        data[i] = 0.5 * cur + 0.5 * prev;
        prev = cur;
      }
    }

    // Two-point weighted waveguide decay loop
    for (let i = period; i < total; i++) {
      const a = data[i - period];
      const b = data[i - period - 1 >= 0 ? i - period - 1 : i - period];
      data[i] = decay * ((1 - cfg.damp) * a + cfg.damp * b);
    }

    // Peak normalize & click-free fade-in / tail fade-out
    let maxAbs = 0.001;
    for (let i = 0; i < total; i++) {
      const av = Math.abs(data[i]);
      if (av > maxAbs) maxAbs = av;
    }
    const norm = 0.9 / maxAbs;
    const fadeIn = Math.min(total, Math.floor(sr * 0.004));
    const fadeOut = Math.min(total, Math.floor(sr * 0.03));
    for (let i = 0; i < total; i++) {
      let env = norm;
      if (i < fadeIn) env *= i / fadeIn;
      if (i > total - fadeOut) env *= (total - i) / fadeOut;
      data[i] *= env;
    }

    if (this.stringCache.size > 96) {
      const oldest = this.stringCache.keys().next().value;
      if (oldest) this.stringCache.delete(oldest);
    }
    this.stringCache.set(key, buf);
    return buf;
  }

  private playInstrumentNote(
    freq: number,
    instrument: StringInstrument,
    delay: number,
    pan: number,
    peak: number,
    dur: number,
    toAmbient = false
  ): void {
    if (!this.ctx || !this.master || !this.reverb || !this.soundboardInput) return;
    const buf = this.getPluckedBuffer(freq, instrument, dur);
    if (!buf) return;

    const t = Math.max(this.ctx.currentTime, this.ctx.currentTime + delay);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(clamp(peak, 0.001, 0.8), t);

    const dest =
      toAmbient && this.ambientBus ? this.ambientBus : this.soundboardInput;

    src.connect(g);
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = clamp(pan, -0.85, 0.85);
      g.connect(panner);
      panner.connect(dest);
    } else {
      g.connect(dest);
    }

    src.start(t);
    src.stop(t + dur + 0.04);
  }

  private playRecorder(
    freq: number,
    delay: number,
    dur: number,
    peak = 0.05,
    pan = 0,
    toAmbient = true
  ): void {
    if (!this.ctx || !this.soundboardInput) return;
    const t = Math.max(this.ctx.currentTime, this.ctx.currentTime + delay);
    const safeFreq = clamp(freq, 180, 1400);

    const fund = this.ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(safeFreq * 0.992, t);
    fund.frequency.exponentialRampToValueAtTime(safeFreq, t + 0.08);

    const over = this.ctx.createOscillator();
    over.type = 'triangle';
    over.frequency.value = safeFreq * 2;

    const og = this.ctx.createGain();
    og.gain.value = 0.08;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1480;
    lp.Q.value = 0.8;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.11);
    env.gain.setValueAtTime(peak * 0.88, t + Math.max(0.14, dur - 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    // Subtle Renaissance consort vibrato after attack
    const vib = this.ctx.createOscillator();
    vib.frequency.value = 4.6;
    const vg = this.ctx.createGain();
    vg.gain.setValueAtTime(0, t);
    vg.gain.linearRampToValueAtTime(7, t + 0.22);
    vib.connect(vg);
    vg.connect(fund.detune);

    fund.connect(lp);
    over.connect(og);
    og.connect(lp);
    lp.connect(env);

    const dest =
      toAmbient && this.ambientBus ? this.ambientBus : this.soundboardInput;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const p = this.ctx.createStereoPanner();
      p.pan.value = clamp(pan, -0.7, 0.7);
      env.connect(p);
      p.connect(dest);
    } else {
      env.connect(dest);
    }

    // Soft wooden fipple breath onset
    if (this.noiseBuf) {
      const breath = this.ctx.createBufferSource();
      breath.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1650;
      bp.Q.value = 2.2;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.linearRampToValueAtTime(peak * 0.45, t + 0.015);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
      breath.connect(bp);
      bp.connect(bg);
      bg.connect(dest);
      breath.start(t);
      breath.stop(t + 0.075);
    }

    fund.start(t);
    over.start(t);
    vib.start(t);
    fund.stop(t + dur + 0.04);
    over.stop(t + dur + 0.04);
    vib.stop(t + dur + 0.04);
  }

  private startAmbientScheduler(): void {
    if (this.ambientTimer !== null || !this.ctx) return;
    this.nextBeatTime = this.ctx.currentTime + 0.12;
    this.beatStep = 0;

    const STEP_SEC = 0.45; // Continuous 32-eighth-note Renaissance Pavane / Romanesca

    this.ambientTimer = window.setInterval(() => {
      if (!this.ctx || !this.enabled || document.hidden) return;
      if (this.ctx.state !== 'running') return;

      const lookAhead = this.ctx.currentTime + 0.45;
      if (this.nextBeatTime < this.ctx.currentTime - 0.25) {
        this.nextBeatTime = this.ctx.currentTime + 0.05;
      }

      while (this.nextBeatTime < lookAhead) {
        const rel = this.nextBeatTime - this.ctx.currentTime;
        const pal = MODE_PALETTES[this.mode];
        const step = this.beatStep % 32;
        const rubato = (Math.random() - 0.5) * 0.012;

        // Voice 1: Theorbo bass roots + gentle pad harmonic shift every bar half
        if (step % 8 === 0) {
          const bassIdx = Math.floor(step / 8) % 4;
          const bassFreq = pal.bass[bassIdx];
          this.playInstrumentNote(bassFreq, 'theorbo', rel, -0.2, 0.21, 3.2, true);
          if (this.padOscRoot && this.padOscFifth) {
            const targetTime = this.ctx.currentTime + Math.max(0, rel);
            this.padOscRoot.frequency.setTargetAtTime(bassFreq, targetTime, 0.22);
            this.padOscFifth.frequency.setTargetAtTime(
              bassFreq * 1.4983,
              targetTime,
              0.22
            );
          }
        } else if (step % 8 === 4) {
          const bassIdx = Math.floor(step / 8) % 4;
          this.playInstrumentNote(
            pal.bass[bassIdx] * 1.4983,
            'theorbo',
            rel + 0.01,
            -0.12,
            0.12,
            2.1,
            true
          );
        }

        // Voice 2: Continuous flowing lute / harp chordal accompaniment bridging across bars
        const accIdx = PAVANE_ACCOMP[step];
        if (accIdx >= 0) {
          const accFreq = pal.chord[accIdx % pal.chord.length];
          this.playInstrumentNote(
            accFreq,
            step % 4 === 3 ? 'harp' : 'lute',
            rel + rubato,
            step % 2 === 0 ? -0.18 : 0.18,
            step % 4 === 3 ? 0.095 : 0.115,
            1.9,
            true
          );
        }

        // Voice 3: Lyrical recorder legato arch + lute descant melody
        const melDeg = PAVANE_DESCANT[step];
        if (melDeg >= 0) {
          const alt = this.barCount % 2 === 1 && (step === 14 || step === 28) ? 1 : 0;
          const melFreq = pal.scale[(melDeg + alt) % pal.scale.length];
          this.playInstrumentNote(
            melFreq,
            'lute',
            rel + rubato * 0.7,
            0.22,
            0.135,
            2.1,
            true
          );
        }

        if (step % 8 === 0 && (step === 0 || step === 16 || this.barCount % 2 === 1)) {
          const recDeg = step === 0 ? 4 : step === 16 ? 2 : 3;
          this.playRecorder(
            pal.scale[recDeg],
            rel + 0.03,
            2.15,
            0.052,
            -0.22,
            true
          );
        }

        this.beatStep++;
        if (this.beatStep % 32 === 0) {
          this.barCount++;
        }
        this.nextBeatTime += STEP_SEC;
      }
    }, 120);
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (on) this.init();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        on ? 0.86 : 0.0001,
        this.ctx.currentTime,
        0.06
      );
    }
    if (on && this.ctx) {
      this.nextBeatTime = Math.max(this.nextBeatTime, this.ctx.currentTime + 0.1);
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  updateShimmer(prox: number, active: boolean): void {
    if (
      !this.ctx ||
      !this.enabled ||
      !this.gambaGain ||
      !this.gambaFilter ||
      !this.gambaLfoGain
    ) {
      return;
    }
    const t = this.ctx.currentTime;
    if (active && prox > 0.08) {
      const p = clamp(prox, 0, 1);
      this.gambaGain.gain.setTargetAtTime(
        0.0001 + 0.15 * Math.pow(p, 1.3),
        t,
        0.08
      );
      this.gambaFilter.frequency.setTargetAtTime(280 + p * 920, t, 0.07);
      this.gambaLfoGain.gain.setTargetAtTime(14 * p, t, 0.1);
    } else {
      this.gambaGain.gain.setTargetAtTime(0.0001, t, 0.14);
      this.gambaLfoGain.gain.setTargetAtTime(0, t, 0.1);
    }
  }

  pickup(noteIndex = 0): void {
    if (!this.ctx || !this.enabled || !this.soundboardInput || !this.reverb) {
      return;
    }
    const pal = MODE_PALETTES[this.mode];
    const idx = ((noteIndex % pal.scale.length) + pal.scale.length) % pal.scale.length;
    const freq = pal.scale[idx];
    const t = this.ctx.currentTime;

    // Warm crystalline Renaissance gut-harp pluck tuned to the plant's modal note
    this.playInstrumentNote(freq, 'harp', 0, (idx - 3.5) * 0.08, 0.125, 1.35);

    // Delicate 12th-fret harmonic bloom (zero harsh noise thuds)
    const harm = this.ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.value = freq * 2;
    const hg = this.ctx.createGain();
    hg.gain.setValueAtTime(0.0001, t);
    hg.gain.linearRampToValueAtTime(0.032, t + 0.018);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    harm.connect(hg);
    hg.connect(this.soundboardInput);
    hg.connect(this.reverb);
    harm.start(t);
    harm.stop(t + 0.46);
  }

  putDown(noteIndex = 0): void {
    if (!this.ctx || !this.enabled) return;
    const pal = MODE_PALETTES[this.mode];
    const idx = ((noteIndex % pal.chord.length) + pal.chord.length) % pal.chord.length;
    this.playInstrumentNote(
      pal.chord[idx] * 0.5,
      'harp',
      0,
      -0.06,
      0.055,
      0.95
    );
  }

  tapInspect(): void {
    if (!this.ctx || !this.enabled) return;
    const pal = MODE_PALETTES[this.mode];
    this.playInstrumentNote(pal.scale[4], 'harp', 0, 0.08, 0.095, 1.15);
    this.playInstrumentNote(pal.scale[7], 'virginal', 0.045, 0.16, 0.05, 0.85);
  }

  pageTurn(): void {
    if (!this.ctx || !this.enabled || !this.master) return;
    const t = this.ctx.currentTime;
    const pal = MODE_PALETTES[this.mode];
    this.playInstrumentNote(pal.scale[4], 'virginal', 0.015, 0.15, 0.07, 0.55);
    if (this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, t);
      bp.frequency.exponentialRampToValueAtTime(880, t + 0.068);
      bp.Q.value = 1.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.048, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      n.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      n.start(t);
      n.stop(t + 0.085);
    }
  }

  pluck(
    freq: number,
    delay: number,
    pan: number,
    peak = 0.22,
    dur = 1.35
  ): void {
    this.playInstrumentNote(freq, 'lute', delay, pan, peak, dur, false);
  }

  bondArpeggio(): void {
    if (!this.ctx || !this.enabled || !this.master || !this.reverb) return;
    const t = this.ctx.currentTime;
    // Soft beeswax-seal press thud
    const o = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(118, t);
    o.frequency.exponentialRampToValueAtTime(68, t + 0.065);
    wg.gain.setValueAtTime(0.0001, t);
    wg.gain.linearRampToValueAtTime(0.14, t + 0.006);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(wg);
    wg.connect(this.master);
    o.start(t);
    o.stop(t + 0.1);

    const pal = MODE_PALETTES[this.mode];
    const pans = [-0.32, -0.1, 0.12, 0.34];
    pal.chord.forEach((f, i) =>
      this.playInstrumentNote(f, 'lute', i * 0.065, pans[i], 0.25 - i * 0.015, 1.55)
    );
  }

  eyeSynthesis(): void {
    if (!this.ctx || !this.enabled) return;
    const pal = MODE_PALETTES[this.mode];
    [
      pal.chord[0],
      pal.chord[1],
      pal.chord[2],
      pal.chord[3],
      pal.chord[1] * 2,
    ].forEach((f, i) =>
      this.playInstrumentNote(
        f,
        i >= 3 ? 'virginal' : 'lute',
        i * 0.062,
        (i - 2) * 0.18,
        0.2,
        1.75
      )
    );
    this.playRecorder(pal.chord[2], 0.09, 1.4, 0.065, 0, false);
  }

  climaxChord(): void {
    if (!this.ctx || !this.enabled) return;
    const pal = MODE_PALETTES[this.mode];
    const root = pal.chord[0];
    // Grand Renaissance Picardy-Third Consort Cadence (Theorbo + 5-course Lute + Virginal + Recorder)
    this.playInstrumentNote(pal.gambaRoot, 'theorbo', 0, -0.22, 0.28, 3.6);
    [root, root * 1.2599, root * 1.4983, root * 2, root * 2.5198].forEach(
      (f, i) => {
        this.playInstrumentNote(
          f,
          i >= 3 ? 'virginal' : 'lute',
          0.08 + i * 0.095,
          (i / 4) * 1.1 - 0.55,
          0.2,
          3.2
        );
      }
    );
    this.playRecorder(root * 2, 0.24, 2.2, 0.075, 0.18, false);
    this.playRecorder(root * 2.5198, 0.36, 2.0, 0.06, -0.18, false);
  }

  mismatchWoodblock(): void {
    if (!this.ctx || !this.enabled || !this.master || !this.reverb) return;
    const master = this.master;
    const reverb = this.reverb;
    const ctx = this.ctx;
    // Acoustic walnut apothecary mortar double-knock + damped minor lute fifth
    [310.0, 245.0].forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.088;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.052);
      bp.type = 'bandpass';
      bp.frequency.value = 460;
      bp.Q.value = 1.9;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.16, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(bp);
      bp.connect(g);
      g.connect(master);
      g.connect(reverb);
      o.start(t);
      o.stop(t + 0.125);
    });
    const pal = MODE_PALETTES[this.mode];
    this.playInstrumentNote(pal.gambaRoot * 1.5, 'lute', 0.02, -0.1, 0.11, 0.28);
  }

  shutterClick(): void {
    if (!this.ctx || !this.enabled || !this.noiseBuf || !this.master) return;
    // Double brass astrolabe escapement tick
    [
      { delay: 0, freq: 2400, amp: 0.08 },
      { delay: 0.028, freq: 1850, amp: 0.055 },
    ].forEach((step) => {
      if (!this.ctx || !this.noiseBuf || !this.master) return;
      const t = this.ctx.currentTime + step.delay;
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = step.freq;
      bp.Q.value = 3.1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(step.amp, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
      n.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      n.start(t);
      n.stop(t + 0.028);
    });
  }

  happyChime(): void {
    if (!this.ctx || !this.enabled) return;
    const pal = MODE_PALETTES[this.mode];
    [pal.scale[4], pal.scale[7]].forEach((f, i) =>
      this.playInstrumentNote(
        f,
        i === 0 ? 'lute' : 'virginal',
        i * 0.085,
        i ? 0.24 : -0.24,
        0.13,
        1.0
      )
    );
  }

  curiousChirp(): void {
    if (!this.ctx || !this.enabled) return;
    const pal = MODE_PALETTES[this.mode];
    [pal.scale[2], pal.scale[4]].forEach((f, i) =>
      this.playInstrumentNote(
        f,
        i === 0 ? 'virginal' : 'lute',
        i * 0.11,
        i ? 0.14 : -0.14,
        0.055,
        0.65
      )
    );
  }
}

export const organicAudio = new OrganicAudioEngine();
