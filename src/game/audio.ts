import {
  RADIO_GENRES,
  RadioStateSnapshot,
  fetchLiveRadioStationsForGenre,
  getStationsForGenre,
} from './radioService';

export class GameAudio {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private voiceEnabled = true;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private hornMasterGain: GainNode | null = null;
  private hornOscs: OscillatorNode[] = [];
  private hornFilter: BiquadFilterNode | null = null;
  private hornLowpass: BiquadFilterNode | null = null;
  private hornActive = false;
  private hornProfileCurrent: 'car' | 'suv' | 'truck' = 'car';
  private engineGain: GainNode | null = null;
  private engineSampleSource: AudioBufferSourceNode | null = null;
  private engineSampleFilter: BiquadFilterNode | null = null;
  private engineSampleGain: GainNode | null = null;
  private engineActiveProfile: 'sedan' | 'sport' | 'heavy' | null = null;
  private engineBuffers: Partial<Record<'sedan' | 'sport' | 'heavy', AudioBuffer>> = {};
  private engineLoadStarted = false;
  private engineSmoothedSpeed = 0;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenPhase = 0;

  // Gangnam Style procedural synth loop state
  private danceTimer: number | null = null;
  private danceStep = 0;
  private clapBuffer: AudioBuffer | null = null;

  // Ringtone & alarm loop state + Real Internet Radio HTMLAudioElement
  private ringTimer: number | null = null;
  private alarmTimer: number | null = null;
  private radioEl: HTMLAudioElement | null = null;
  private radioPlaying = false;
  private radioLoading = false;
  private radioGenreId = 'russian';
  private radioStationIdx = 0;
  private radioVolume = 0.72;
  private radioError: string | null = null;
  private radioFailCount = 0;
  private radioStallTimer: number | null = null;
  private radioListeners = new Set<(st: RadioStateSnapshot) => void>();

  // Granular volume multipliers (0..1)
  private vehicleVol = 0.78;
  private ambientVol = 0.75;
  private sfxVol = 0.85;

  // Continuous City, Wind/Ocean & Passing-Traffic Soundscape
  private ambientNoiseBuf: AudioBuffer | null = null;
  private ambientCitySrc: AudioBufferSourceNode | null = null;
  private ambientCityFilter: BiquadFilterNode | null = null;
  private ambientCityGain: GainNode | null = null;
  private ambientWindSrc: AudioBufferSourceNode | null = null;
  private ambientWindFilter: BiquadFilterNode | null = null;
  private ambientWindGain: GainNode | null = null;
  private ambientPassSrc: AudioBufferSourceNode | null = null;
  private ambientPassFilter: BiquadFilterNode | null = null;
  private ambientPassGain: GainNode | null = null;
  private ambientPhase = 0;
  private birdTimer = 2.5;
  private distantHornTimer = 7.5;

  public setVolumes(vehicle: number, ambient: number, sfx: number, radio?: number): void {
    this.vehicleVol = Math.max(0, Math.min(1, vehicle));
    this.ambientVol = Math.max(0, Math.min(1, ambient));
    this.sfxVol = Math.max(0, Math.min(1, sfx));
    if (typeof radio === 'number') {
      this.setRadioVolume(radio);
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopGangnamTrack();
      this.stopRadio();
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      if (this.engineSampleGain && this.ctx) {
        this.engineSampleGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      if (this.sirenGain && this.ctx) {
        this.sirenGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      if (this.hornMasterGain && this.ctx) {
        this.hornMasterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
        this.hornActive = false;
      }
      if (this.ambientCityGain && this.ctx) {
        this.ambientCityGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      }
      if (this.ambientWindGain && this.ctx) {
        this.ambientWindGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      }
      if (this.ambientPassGain && this.ctx) {
        this.ambientPassGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      }
    }
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public unlock(): void {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.ensureEngineSamplesLoaded();
  }

  private ensureEngineSamplesLoaded(): void {
    if (this.engineLoadStarted || !this.ctx || typeof fetch === 'undefined') return;
    this.engineLoadStarted = true;
    const files: Array<['sedan' | 'sport' | 'heavy', string]> = [
      ['sedan', '/assets/audio/engine_sedan.mp3'],
      ['sport', '/assets/audio/engine_sport.mp3'],
      ['heavy', '/assets/audio/engine_heavy.mp3'],
    ];
    for (const [profile, url] of files) {
      void fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(`HTTP ${res.status}`))))
        .then((arr) => {
          if (!this.ctx) return null;
          return this.ctx.decodeAudioData(arr.slice(0));
        })
        .then((buf) => {
          if (buf) {
            this.engineBuffers[profile] = buf;
          }
        })
        .catch(() => {
          // keep fallback synth if sample fails to load or decode
        });
    }
  }

  private resolveEngineProfile(vehicleKind?: string): 'sedan' | 'sport' | 'heavy' {
    switch (vehicleKind) {
      case 'sports':
      case 'muscle':
      case 'police':
      case 'jetski':
        return 'sport';
      case 'suv':
      case 'bus':
      case 'omon_van':
      case 'army_truck':
      case 'army_tank':
      case 'motorboat':
      case 'speedboat':
        return 'heavy';
      default:
        return 'sedan';
    }
  }

  private stopEngineSampleSource(): void {
    if (this.engineSampleSource) {
      try {
        this.engineSampleSource.stop();
        this.engineSampleSource.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.engineSampleSource = null;
      this.engineActiveProfile = null;
    }
  }

  public speakRussian(text: string): void {
    this.unlock();
    this.playRadioBeep();
    if (!this.voiceEnabled || !this.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ru-RU';
      utter.rate = 1.02;
      utter.pitch = 0.94;
      const voices = window.speechSynthesis.getVoices();
      const ruVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ru'));
      if (ruVoice) utter.voice = ruVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if speech synthesis is unsupported
    }
  }

  public stopSpeech(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  public speakCharacterLine(
    speaker: 'narrator' | 'jimmy' | 'mark' | 'agent' | 'viktor',
    text: string
  ): void {
    this.unlock();
    if (!this.voiceEnabled || !this.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ru-RU';
      const profiles: Record<string, { rate: number; pitch: number }> = {
        narrator: { rate: 0.94, pitch: 0.85 },
        jimmy: { rate: 1.02, pitch: 1.06 },
        mark: { rate: 0.95, pitch: 0.76 },
        agent: { rate: 1.04, pitch: 0.91 },
        viktor: { rate: 1.07, pitch: 0.81 },
      };
      const prof = profiles[speaker] ?? profiles.narrator;
      utter.rate = prof.rate;
      utter.pitch = prof.pitch;
      const voices = window.speechSynthesis.getVoices();
      const ruVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ru'));
      if (ruVoices.length > 0) {
        const idx =
          speaker === 'jimmy' ? 0 : speaker === 'mark' ? ruVoices.length - 1 : Math.min(1, ruVoices.length - 1);
        utter.voice = ruVoices[idx];
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if speech synthesis is unavailable
    }
  }

  public playCinematicSting(mood: 'calm' | 'tense' | 'reveal' | 'raid' | 'sad' | 'hope'): void {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const chordMap: Record<string, number[]> = {
      calm: [196, 246.94, 293.66],
      tense: [146.83, 174.61, 207.65],
      reveal: [130.81, 155.56, 196.0],
      raid: [110.0, 146.83, 207.65],
      sad: [164.81, 196.0, 246.94],
      hope: [220.0, 277.18, 329.63],
    };
    const freqs = chordMap[mood] ?? chordMap.calm;
    freqs.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = mood === 'raid' || mood === 'reveal' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(mood === 'raid' ? 680 : 520, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.036, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.85);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + 1.9);
    });
  }

  public playRadioBeep(): void {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.setValueAtTime(1480, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playRhythmHit(quality: 'perfect' | 'good' | 'miss'): void {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = quality === 'miss' ? 'sawtooth' : 'triangle';
    if (quality === 'perfect') {
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    } else if (quality === 'good') {
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(784, now + 0.07);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    } else {
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.1);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    }
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public startGangnamTrack(): void {
    this.unlock();
    if (!this.ctx || !this.enabled || this.danceTimer !== null) return;
    this.danceStep = 0;

    // 132 BPM 16th-note groove (~113ms per step) matching bouncy horse-ride synth riff
    // B minor / D major club pattern
    const leadPattern = [
      246.94, 0, 246.94, 0, 246.94, 0, 293.66, 0,
      246.94, 0, 246.94, 0, 220.0, 246.94, 293.66, 0,
      369.99, 0, 369.99, 0, 329.63, 0, 293.66, 0,
      246.94, 246.94, 293.66, 0, 329.63, 0, 293.66, 0,
    ];
    const bassPattern = [
      123.47, 0, 123.47, 123.47, 0, 123.47, 146.83, 0,
      123.47, 0, 123.47, 123.47, 110.0, 0, 146.83, 0,
      92.5, 0, 92.5, 92.5, 0, 92.5, 110.0, 0,
      123.47, 0, 146.83, 0, 164.81, 0, 146.83, 0,
    ];

    const stepMs = 114; // ~131.5 BPM
    this.danceTimer = window.setInterval(() => {
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const idx = this.danceStep % 32;

      // Four-on-the-floor kick on steps 0,4,8,12...
      if (idx % 4 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(145, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        kGain.gain.setValueAtTime(0.32, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        kick.connect(kGain);
        kGain.connect(this.ctx.destination);
        kick.start(now);
        kick.stop(now + 0.14);
      }

      // Snare / Clap on 4, 12, 20, 28 (reuses cached buffer to prevent GC stutter)
      if (idx % 8 === 4) {
        if (!this.clapBuffer) {
          const bufSize = Math.floor(this.ctx.sampleRate * 0.09);
          const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
          }
          this.clapBuffer = buf;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.clapBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1100;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.18, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        noise.connect(hp);
        hp.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
      }

      // Punchy Sawtooth Synth Lead
      const leadFreq = leadPattern[idx];
      if (leadFreq > 0) {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(leadFreq * 2, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, now);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.105);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.11);
      }

      // Sub/Saw Bass
      const bassFreq = bassPattern[idx];
      if (bassFreq > 0) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bassFreq, now);
        bGain.gain.setValueAtTime(0.16, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        bOsc.connect(bGain);
        bGain.connect(this.ctx.destination);
        bOsc.start(now);
        bOsc.stop(now + 0.11);
      }

      this.danceStep++;
    }, stepMs);
  }

  public stopGangnamTrack(): void {
    if (this.danceTimer !== null) {
      clearInterval(this.danceTimer);
      this.danceTimer = null;
    }
  }

  private ensureAmbientNodes(): void {
    if (!this.ctx || this.ambientCityGain) return;
    const len = Math.floor(this.ctx.sampleRate * 3.0);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      // Seamless wrap fade at edges
      const edge = Math.min(1, i / 800, (len - 1 - i) / 800);
      data[i] = (b0 + b1 + b2 + white * 0.04) * 0.55 * edge;
    }
    this.ambientNoiseBuf = buf;

    // 1. Urban traffic & street hum bed
    const citySrc = this.ctx.createBufferSource();
    citySrc.buffer = buf;
    citySrc.loop = true;
    const cityF = this.ctx.createBiquadFilter();
    cityF.type = 'lowpass';
    cityF.frequency.value = 310;
    const cityG = this.ctx.createGain();
    cityG.gain.value = 0;
    citySrc.connect(cityF);
    cityF.connect(cityG);
    cityG.connect(this.ctx.destination);
    citySrc.start();
    this.ambientCitySrc = citySrc;
    this.ambientCityFilter = cityF;
    this.ambientCityGain = cityG;

    // 2. Wind / ocean surf / rain layer
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = buf;
    windSrc.loop = true;
    const windF = this.ctx.createBiquadFilter();
    windF.type = 'bandpass';
    windF.frequency.value = 460;
    windF.Q.value = 0.65;
    const windG = this.ctx.createGain();
    windG.gain.value = 0;
    windSrc.connect(windF);
    windF.connect(windG);
    windG.connect(this.ctx.destination);
    windSrc.start(0, 1.1);
    this.ambientWindSrc = windSrc;
    this.ambientWindFilter = windF;
    this.ambientWindGain = windG;

    // 3. Nearby passing traffic rumble/whoosh
    const passSrc = this.ctx.createBufferSource();
    passSrc.buffer = buf;
    passSrc.loop = true;
    const passF = this.ctx.createBiquadFilter();
    passF.type = 'bandpass';
    passF.frequency.value = 260;
    passF.Q.value = 0.8;
    const passG = this.ctx.createGain();
    passG.gain.value = 0;
    passSrc.connect(passF);
    passF.connect(passG);
    passG.connect(this.ctx.destination);
    passSrc.start(0, 0.5);
    this.ambientPassSrc = passSrc;
    this.ambientPassFilter = passF;
    this.ambientPassGain = passG;
  }

  private playBirdChirp(isCoast: boolean): void {
    if (!this.ctx || !this.enabled || this.ambientVol <= 0.02) return;
    const now = this.ctx.currentTime;
    const pulses = isCoast ? 2 : 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pulses; i++) {
      const start = now + i * (isCoast ? 0.22 : 0.12);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      if (isCoast) {
        const f = 1450 + Math.random() * 350;
        osc.frequency.setValueAtTime(f, start);
        osc.frequency.exponentialRampToValueAtTime(f * 0.72, start + 0.17);
        g.gain.setValueAtTime(0.0005, start);
        g.gain.linearRampToValueAtTime(0.022 * this.ambientVol, start + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0004, start + 0.18);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.19);
      } else {
        const f = 2600 + Math.random() * 1400;
        osc.frequency.setValueAtTime(f, start);
        osc.frequency.exponentialRampToValueAtTime(f * 1.24, start + 0.045);
        osc.frequency.exponentialRampToValueAtTime(f * 0.88, start + 0.09);
        g.gain.setValueAtTime(0.0004, start);
        g.gain.linearRampToValueAtTime(0.016 * this.ambientVol, start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0004, start + 0.095);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.1);
      }
    }
  }

  private playCricketChirp(): void {
    if (!this.ctx || !this.enabled || this.ambientVol <= 0.02) return;
    const now = this.ctx.currentTime;
    const base = 4150 + Math.random() * 450;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t);
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(0.01 * this.ambientVol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0003, t + 0.036);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    }
  }

  private playDistantCityHorn(): void {
    if (!this.ctx || !this.enabled || this.ambientVol <= 0.02) return;
    const now = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 680;
    const g = this.ctx.createGain();
    const vol = 0.024 * this.ambientVol;
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.28);
    lp.connect(g);
    g.connect(this.ctx.destination);
    const base = 365 + Math.random() * 65;
    [base, base * 1.25].forEach((f) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      o.connect(lp);
      o.start(now);
      o.stop(now + 0.29);
    });
  }

  public playFootstep(sprinting: boolean, inWater: boolean): void {
    if (!this.ctx || !this.enabled || this.ambientVol <= 0.02) return;
    const now = this.ctx.currentTime;
    const vol = (sprinting ? 0.08 : 0.052) * this.ambientVol;
    const dur = inWater ? 0.14 : 0.065;
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * (inWater ? 0.42 : 0.28)));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = inWater ? 'bandpass' : 'lowpass';
    flt.frequency.value = inWater ? 760 + Math.random() * 240 : 480 + Math.random() * 180;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
  }

  public updateContinuous(
    speedRatio: number,
    inVehicle: boolean,
    wantedLevel: number,
    dt: number,
    vehicleKind?: string,
    ambientInfo?: {
      zone: 'city' | 'coast' | 'forest' | 'village' | 'port';
      isNight: boolean;
      isRaining: boolean;
      nearTraffic: number;
    }
  ): void {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const rawSpd = Math.min(1.45, Math.max(0, Math.abs(speedRatio)));
    this.engineSmoothedSpeed += (rawSpd - this.engineSmoothedSpeed) * Math.min(1, dt * 6.5);
    const spd = this.engineSmoothedSpeed;

    if (inVehicle) {
      const profile = this.resolveEngineProfile(vehicleKind);
      const isBoatOrTank =
        vehicleKind === 'speedboat' ||
        vehicleKind === 'motorboat' ||
        vehicleKind === 'jetski' ||
        vehicleKind === 'army_tank';

      let rpmNorm = Math.min(1, spd / 1.15);
      if (!isBoatOrTank && spd > 0.04) {
        const scaled = Math.min(3.99, spd * 3.85);
        const gearIdx = Math.floor(scaled);
        const gearFrac = scaled - gearIdx;
        const baseRpm = gearIdx === 0 ? 0.14 : 0.34 + gearIdx * 0.08;
        rpmNorm = Math.min(1.08, baseRpm + gearFrac * (0.64 - gearIdx * 0.05));
      }

      const buf = this.engineBuffers[profile];
      if (buf) {
        if (this.engineGain) {
          this.engineGain.gain.setTargetAtTime(0, now, 0.05);
        }
        if (!this.engineSampleFilter || !this.engineSampleGain) {
          this.engineSampleFilter = this.ctx.createBiquadFilter();
          this.engineSampleFilter.type = 'lowpass';
          this.engineSampleFilter.Q.value = 1.1;
          this.engineSampleGain = this.ctx.createGain();
          this.engineSampleGain.gain.value = 0;
          this.engineSampleFilter.connect(this.engineSampleGain);
          this.engineSampleGain.connect(this.ctx.destination);
        }
        if (!this.engineSampleSource || this.engineActiveProfile !== profile) {
          this.stopEngineSampleSource();
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          src.loopStart = Math.min(0.045, buf.duration * 0.05);
          src.loopEnd = Math.max(src.loopStart + 0.4, buf.duration - 0.055);
          src.connect(this.engineSampleFilter);
          src.start(0);
          this.engineSampleSource = src;
          this.engineActiveProfile = profile;
        }

        const minRate = profile === 'sport' ? 0.68 : profile === 'heavy' ? 0.64 : 0.72;
        const maxRate = profile === 'sport' ? 1.88 : profile === 'heavy' ? 1.56 : 1.72;
        const rate = minRate + rpmNorm * (maxRate - minRate);
        const cutoffBase = profile === 'heavy' ? 520 : profile === 'sport' ? 880 : 680;
        const cutoffSpan = profile === 'sport' ? 4200 : profile === 'heavy' ? 2400 : 3200;
        const baseTargetGain =
          (profile === 'sport' ? 0.24 : profile === 'heavy' ? 0.28 : 0.23) +
          Math.min(1, spd) * 0.16;

        this.engineSampleSource.playbackRate.setTargetAtTime(rate, now, 0.055);
        this.engineSampleFilter.frequency.setTargetAtTime(cutoffBase + rpmNorm * cutoffSpan, now, 0.06);
        this.engineSampleGain.gain.setTargetAtTime(baseTargetGain * this.vehicleVol, now, 0.08);
      } else {
        if (!this.engineOsc || !this.engineSubOsc || !this.engineFilter || !this.engineGain) {
          this.engineOsc = this.ctx.createOscillator();
          this.engineOsc.type = 'sawtooth';
          this.engineSubOsc = this.ctx.createOscillator();
          this.engineSubOsc.type = 'triangle';
          this.engineFilter = this.ctx.createBiquadFilter();
          this.engineFilter.type = 'lowpass';
          this.engineFilter.frequency.value = 380;
          this.engineGain = this.ctx.createGain();
          this.engineGain.gain.value = 0;
          this.engineOsc.connect(this.engineFilter);
          this.engineSubOsc.connect(this.engineFilter);
          this.engineFilter.connect(this.engineGain);
          this.engineGain.connect(this.ctx.destination);
          this.engineOsc.start();
          this.engineSubOsc.start();
        }
        const baseFreq = profile === 'heavy' ? 42 : profile === 'sport' ? 62 : 50;
        const freq = baseFreq + rpmNorm * (profile === 'sport' ? 145 : 108);
        this.engineOsc.frequency.setTargetAtTime(freq, now, 0.06);
        this.engineSubOsc.frequency.setTargetAtTime(freq * 0.5, now, 0.06);
        this.engineFilter.frequency.setTargetAtTime(280 + rpmNorm * 950, now, 0.07);
        this.engineGain.gain.setTargetAtTime((0.05 + Math.min(1, spd) * 0.055) * this.vehicleVol, now, 0.08);
      }
    } else {
      if (this.engineSampleGain) {
        this.engineSampleGain.gain.setTargetAtTime(0, now, 0.09);
      }
      if (this.engineGain) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }

    // Continuous City, Wind/Ocean & Passing Traffic Soundscape
    this.ensureAmbientNodes();
    if (this.ambientCityGain && this.ambientWindGain && this.ambientPassGain && this.ambientCityFilter && this.ambientWindFilter && this.ambientPassFilter) {
      this.ambientPhase += dt;
      const zone = ambientInfo?.zone ?? 'city';
      const isNight = ambientInfo?.isNight ?? false;
      const isRaining = ambientInfo?.isRaining ?? false;
      const nearTraffic = ambientInfo?.nearTraffic ?? 0;
      const cabinDamp = inVehicle ? 0.42 : 1.0;

      const urbanBase =
        zone === 'city' ? 0.065 : zone === 'port' ? 0.055 : zone === 'coast' ? 0.032 : zone === 'village' ? 0.018 : 0.01;
      const targetCityGain = urbanBase * (isNight ? 0.65 : 1.0) * cabinDamp * this.ambientVol;
      this.ambientCityFilter.frequency.setTargetAtTime(inVehicle ? 210 : 340, now, 0.25);
      this.ambientCityGain.gain.setTargetAtTime(targetCityGain, now, 0.25);

      const waveSwell = 0.72 + 0.28 * Math.sin(this.ambientPhase * 0.48);
      const windBase = isRaining
        ? 0.085
        : zone === 'coast'
        ? 0.065 * waveSwell
        : zone === 'forest'
        ? 0.044 * waveSwell
        : 0.024 * waveSwell;
      const windFreq = isRaining ? 1150 : zone === 'coast' ? 380 + waveSwell * 240 : 520;
      this.ambientWindFilter.frequency.setTargetAtTime(windFreq, now, 0.25);
      this.ambientWindGain.gain.setTargetAtTime(windBase * cabinDamp * this.ambientVol, now, 0.25);

      const passGain = Math.min(1, nearTraffic) * (inVehicle ? 0.04 : 0.13) * this.ambientVol;
      this.ambientPassFilter.frequency.setTargetAtTime(220 + nearTraffic * 480, now, 0.08);
      this.ambientPassGain.gain.setTargetAtTime(passGain, now, 0.08);

      // Periodic Birds / Crickets / Distant Urban Horns
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = isNight ? 3.2 + Math.random() * 4.5 : 4.2 + Math.random() * 5.8;
        if (!inVehicle && !isRaining) {
          if (isNight && (zone === 'forest' || zone === 'village' || zone === 'coast')) {
            this.playCricketChirp();
          } else if (!isNight) {
            this.playBirdChirp(zone === 'coast' || zone === 'port');
          }
        }
      }

      if (zone === 'city' || zone === 'port') {
        this.distantHornTimer -= dt;
        if (this.distantHornTimer <= 0) {
          this.distantHornTimer = 7.5 + Math.random() * 10.5;
          this.playDistantCityHorn();
        }
      }
    }

    if (wantedLevel > 0) {
      if (!this.sirenOsc || !this.sirenGain) {
        this.sirenOsc = this.ctx.createOscillator();
        this.sirenOsc.type = 'triangle';
        this.sirenGain = this.ctx.createGain();
        this.sirenGain.gain.value = 0;
        this.sirenOsc.connect(this.sirenGain);
        this.sirenGain.connect(this.ctx.destination);
        this.sirenOsc.start();
      }
      this.sirenPhase += dt * 4.5;
      const hiLo = Math.sin(this.sirenPhase) > 0 ? 780 : 590;
      this.sirenOsc.frequency.setTargetAtTime(hiLo, now, 0.03);
      this.sirenGain.gain.setTargetAtTime(0.032 * this.vehicleVol, now, 0.08);
    } else if (this.sirenGain) {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.1);
    }
  }

  public playPunch(): void {
    this.unlock();
    if (!this.ctx || !this.enabled || this.sfxVol <= 0.01) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.11);
    gain.gain.setValueAtTime(0.18 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playCrash(): void {
    this.unlock();
    if (!this.ctx || !this.enabled || this.vehicleVol <= 0.01) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.18);
    gain.gain.setValueAtTime(0.22 * this.vehicleVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playGunshot(kind: 'pistol' | 'smg' | 'shotgun' | 'rifle' = 'pistol'): void {
    this.unlock();
    if (!this.ctx || !this.enabled || this.sfxVol <= 0.01) return;
    const now = this.ctx.currentTime;
    const dur = kind === 'shotgun' ? 0.24 : kind === 'smg' ? 0.09 : 0.15;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.26));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value =
      kind === 'shotgun' ? 420 : kind === 'rifle' ? 760 : kind === 'smg' ? 1200 : 950;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime((kind === 'shotgun' ? 0.38 : kind === 'smg' ? 0.2 : 0.28) * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  public playPickup(): void {
    this.unlock();
    if (!this.ctx || !this.enabled || this.sfxVol <= 0.01) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(990, now + 0.06);
    gain.gain.setValueAtTime(0.14 * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playMissionComplete(): void {
    this.unlock();
    if (!this.ctx || !this.enabled || this.sfxVol <= 0.01) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.14 * this.sfxVol, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.3);
    });
  }

  private createHornClipCurve(): Float32Array<ArrayBuffer> {
    const samples = 256;
    const curve = new Float32Array(new ArrayBuffer(samples * 4));
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / (samples - 1) - 1;
      // Soft metallic diaphragm saturation (gives authentic horn brassiness without harsh digital buzz)
      curve[i] = Math.tanh(x * 2.4) * 0.9;
    }
    return curve;
  }

  private getHornSpec(profile: 'car' | 'suv' | 'truck'): { freqs: [number, number]; bandpass: number; lowpass: number; q: number; gain: number } {
    if (profile === 'truck') {
      return { freqs: [175, 220], bandpass: 520, lowpass: 1350, q: 1.5, gain: 0.28 };
    }
    if (profile === 'suv') {
      return { freqs: [330, 415], bandpass: 920, lowpass: 2150, q: 1.65, gain: 0.22 };
    }
    // Classic European/American dual-tone car horn (major third ~G4/B4 or F4/A4 blend)
    return { freqs: [402, 504], bandpass: 1180, lowpass: 2550, q: 1.8, gain: 0.2 };
  }

  private ensureHornNodes(): void {
    if (!this.ctx || this.hornMasterGain) return;
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.createHornClipCurve();
    shaper.oversample = '2x';

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'peaking';
    bp.frequency.value = 1180;
    bp.Q.value = 1.8;
    bp.gain.value = 7.5;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2550;
    lp.Q.value = 1.1;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 140;

    const master = this.ctx.createGain();
    master.gain.value = 0;

    shaper.connect(bp);
    bp.connect(lp);
    lp.connect(hp);
    hp.connect(master);
    master.connect(this.ctx.destination);

    // 4 analog-detuned diaphragm oscillators (2 fundamental voices + slight richness detune)
    const freqs = [402, 403.6, 504, 502.2];
    const oscs: OscillatorNode[] = [];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const voiceGain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.value = f;
      voiceGain.gain.value = idx % 2 === 0 ? 0.28 : 0.12;
      osc.connect(voiceGain);
      voiceGain.connect(shaper);
      osc.start();
      oscs.push(osc);
    });

    this.hornOscs = oscs;
    this.hornFilter = bp;
    this.hornLowpass = lp;
    this.hornMasterGain = master;
  }

  public setHornActive(active: boolean, profile: 'car' | 'suv' | 'truck' = 'car'): void {
    if (active) {
      this.unlock();
      if (!this.ctx || !this.enabled) return;
      this.ensureHornNodes();
      if (!this.hornMasterGain || !this.hornFilter || !this.hornLowpass) return;
      const now = this.ctx.currentTime;
      const spec = this.getHornSpec(profile);
      this.hornProfileCurrent = profile;
      const targetFreqs = [spec.freqs[0], spec.freqs[0] * 1.004, spec.freqs[1], spec.freqs[1] * 0.996];
      this.hornOscs.forEach((osc, idx) => {
        osc.frequency.setTargetAtTime(targetFreqs[idx], now, 0.008);
      });
      this.hornFilter.frequency.setTargetAtTime(spec.bandpass, now, 0.01);
      this.hornFilter.Q.setTargetAtTime(spec.q, now, 0.01);
      this.hornLowpass.frequency.setTargetAtTime(spec.lowpass, now, 0.01);
      if (!this.hornActive) {
        this.hornActive = true;
        this.hornMasterGain.gain.cancelScheduledValues(now);
        this.hornMasterGain.gain.setValueAtTime(this.hornMasterGain.gain.value, now);
        // Snappy automotive diaphragm attack (16ms) up to steady loud blast
        this.hornMasterGain.gain.linearRampToValueAtTime(spec.gain * this.vehicleVol, now + 0.016);
      }
    } else {
      if (!this.hornActive && !this.hornMasterGain) return;
      this.hornActive = false;
      if (this.hornMasterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.hornMasterGain.gain.cancelScheduledValues(now);
        this.hornMasterGain.gain.setValueAtTime(this.hornMasterGain.gain.value, now);
        this.hornMasterGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.048);
        this.hornMasterGain.gain.setValueAtTime(0, now + 0.055);
      }
    }
  }

  public playHorn(profile?: 'car' | 'suv' | 'truck'): void {
    this.unlock();
    if (!this.ctx || !this.enabled || this.vehicleVol <= 0.01) return;
    const p = profile ?? this.hornProfileCurrent;
    const spec = this.getHornSpec(p);
    const now = this.ctx.currentTime;
    const hVol = spec.gain * this.vehicleVol;

    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.createHornClipCurve();
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'peaking';
    bp.frequency.value = spec.bandpass;
    bp.Q.value = spec.q;
    bp.gain.value = 7.5;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = spec.lowpass;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(hVol, now + 0.016);
    master.gain.setValueAtTime(hVol * 0.96, now + 0.3);
    master.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);

    shaper.connect(bp);
    bp.connect(lp);
    lp.connect(master);
    master.connect(this.ctx.destination);

    const freqs = [spec.freqs[0], spec.freqs[0] * 1.004, spec.freqs[1], spec.freqs[1] * 0.996];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const vg = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f, now);
      vg.gain.value = idx % 2 === 0 ? 0.28 : 0.12;
      osc.connect(vg);
      vg.connect(shaper);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }

  public playWindshieldShatter(): void {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    // 1. Heavy metallic crash thump
    const thumpOsc = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thumpOsc.type = 'triangle';
    thumpOsc.frequency.setValueAtTime(140, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(28, now + 0.24);
    thumpGain.gain.setValueAtTime(0.32, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(this.ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.27);

    // 2. High-frequency laminated glass burst noise
    const dur = 0.42;
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const t = i / bufSize;
      // Sharp initial crack + crackling shard tail
      const env = Math.exp(-t * 6.5) * (t < 0.06 ? 1.0 : 0.55 + Math.random() * 0.45);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2400;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now);

    // 3. Crystalline falling glass shard tinkles
    [3400, 4850, 2900, 5600, 4120].forEach((freq, idx) => {
      if (!this.ctx) return;
      const start = now + 0.04 + idx * 0.045 + Math.random() * 0.03;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, start + 0.09);
      g.gain.setValueAtTime(0.045, start);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.1);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + 0.11);
    });
  }

  public playDoor(): void {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.07);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playDtmf(key: string): void {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const dtmfMap: Record<string, [number, number]> = {
      '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
      '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
      '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
      '*': [941, 1209], '0': [941, 1336], '#': [941, 1477],
    };
    const pair = dtmfMap[key] ?? [770, 1336];
    const now = this.ctx.currentTime;
    for (const freq of pair) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }

  public playShutter(): void {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.06);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.2));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    noise.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  public playMessagePop(): void {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(1120, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public startRingtone(): void {
    this.unlock();
    this.stopRingtone();
    if (!this.ctx || !this.enabled) return;
    const chime = () => {
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      [440, 480].forEach((freq) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.9);
      });
    };
    chime();
    this.ringTimer = window.setInterval(chime, 1600);
  }

  public stopRingtone(): void {
    if (this.ringTimer !== null) {
      clearInterval(this.ringTimer);
      this.ringTimer = null;
    }
  }

  public startAlarmRing(): void {
    this.unlock();
    this.stopAlarmRing();
    if (!this.ctx || !this.enabled) return;
    const pulse = () => {
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      [880, 1108.73, 1318.5].forEach((f, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.11);
        gain.gain.setValueAtTime(0.11, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.2);
      });
    };
    pulse();
    this.alarmTimer = window.setInterval(pulse, 950);
  }

  public stopAlarmRing(): void {
    if (this.alarmTimer !== null) {
      clearInterval(this.alarmTimer);
      this.alarmTimer = null;
    }
  }

  private ensureRadioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (this.radioEl) return this.radioEl;
    const el = new Audio();
    el.preload = 'none';
    // NOTE: Do NOT set crossOrigin="anonymous" because many Icecast/Shoutcast internet radio streams lack CORS headers
    el.volume = this.radioVolume;
    const markLive = () => {
      if (!this.radioPlaying) return;
      this.radioLoading = false;
      this.radioError = null;
      this.radioFailCount = 0;
      this.clearRadioStallTimer();
      this.notifyRadioListeners();
    };
    el.addEventListener('playing', markLive);
    el.addEventListener('canplay', markLive);
    el.addEventListener('timeupdate', () => {
      if (this.radioPlaying && this.radioLoading && !el.paused) {
        markLive();
      }
    });
    el.addEventListener('waiting', () => {
      if (this.radioPlaying) {
        this.radioLoading = true;
        this.notifyRadioListeners();
      }
    });
    el.addEventListener('error', () => {
      this.clearRadioStallTimer();
      if (!this.radioPlaying) return;
      this.handleRadioFailover();
    });
    this.radioEl = el;
    return el;
  }

  private clearRadioStallTimer(): void {
    if (this.radioStallTimer !== null) {
      clearTimeout(this.radioStallTimer);
      this.radioStallTimer = null;
    }
  }

  private handleRadioFailover(): void {
    const stations = getStationsForGenre(this.radioGenreId);
    this.radioFailCount++;
    if (stations.length > 1 && this.radioFailCount < stations.length) {
      this.radioStationIdx = (this.radioStationIdx + 1) % stations.length;
      this.playCurrentRadioStation();
    } else {
      this.radioLoading = false;
      this.radioPlaying = false;
      this.radioError = 'Поток временно недоступен — выберите другую волну';
      this.notifyRadioListeners();
    }
  }

  private playCurrentRadioStation(): void {
    if (!this.enabled) return;
    const el = this.ensureRadioElement();
    const stations = getStationsForGenre(this.radioGenreId);
    if (!el || stations.length === 0) return;

    this.radioStationIdx = ((this.radioStationIdx % stations.length) + stations.length) % stations.length;
    const station = stations[this.radioStationIdx];
    this.radioPlaying = true;
    this.radioLoading = true;
    this.radioError = null;
    this.clearRadioStallTimer();
    this.notifyRadioListeners();

    try {
      el.pause();
      el.src = station.url;
      el.load();
      el.volume = this.radioVolume;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          if (!this.radioPlaying) return;
          const name = err instanceof Error ? err.name : '';
          if (name === 'NotAllowedError') {
            this.clearRadioStallTimer();
            this.radioLoading = false;
            this.radioPlaying = false;
            this.radioError = 'Нажмите ▶ ещё раз для запуска звука';
            this.notifyRadioListeners();
            return;
          }
          if (name !== 'AbortError') {
            this.handleRadioFailover();
          }
        });
      }
      this.radioStallTimer = window.setTimeout(() => {
        if (this.radioPlaying && this.radioLoading) {
          this.handleRadioFailover();
        }
      }, 3800);
    } catch {
      this.handleRadioFailover();
    }
  }

  public getRadioState(): RadioStateSnapshot {
    const genre = RADIO_GENRES.find((g) => g.id === this.radioGenreId) ?? RADIO_GENRES[0];
    const stations = getStationsForGenre(genre.id);
    const idx = stations.length > 0 ? ((this.radioStationIdx % stations.length) + stations.length) % stations.length : 0;
    const station = stations[idx];
    return {
      playing: this.radioPlaying,
      loading: this.radioLoading,
      genreId: genre.id,
      genreName: genre.name,
      stationName: station?.name ?? 'Радио FM',
      stationIndex: idx,
      stationsCount: stations.length,
      volume: this.radioVolume,
      error: this.radioError,
    };
  }

  public subscribeRadio(cb: (st: RadioStateSnapshot) => void): () => void {
    this.radioListeners.add(cb);
    cb(this.getRadioState());
    return () => {
      this.radioListeners.delete(cb);
    };
  }

  private notifyRadioListeners(): void {
    const snap = this.getRadioState();
    this.radioListeners.forEach((cb) => cb(snap));
  }

  public startRadio(genreId?: string, stationIdx?: number): void {
    this.unlock();
    this.stopGangnamTrack();
    if (!this.enabled) return;
    if (genreId) {
      this.radioGenreId = genreId;
      void fetchLiveRadioStationsForGenre(genreId).then(() => this.notifyRadioListeners());
    } else {
      void fetchLiveRadioStationsForGenre(this.radioGenreId).then(() => this.notifyRadioListeners());
    }
    if (typeof stationIdx === 'number') {
      this.radioStationIdx = stationIdx;
    }
    this.radioFailCount = 0;
    this.playCurrentRadioStation();
  }

  public stopRadio(): void {
    this.clearRadioStallTimer();
    this.radioPlaying = false;
    this.radioLoading = false;
    if (this.radioEl) {
      try {
        this.radioEl.pause();
        this.radioEl.removeAttribute('src');
        this.radioEl.load();
      } catch {
        // ignore
      }
    }
    this.notifyRadioListeners();
  }

  public toggleRadio(): void {
    if (this.radioPlaying) {
      this.stopRadio();
    } else {
      this.startRadio();
    }
  }

  public setRadioGenre(genreId: string, autoPlay = true): void {
    this.radioGenreId = genreId;
    this.radioStationIdx = 0;
    this.radioFailCount = 0;
    void fetchLiveRadioStationsForGenre(genreId).then(() => this.notifyRadioListeners());
    if (autoPlay || this.radioPlaying) {
      this.startRadio(genreId, 0);
    } else {
      this.notifyRadioListeners();
    }
  }

  public nextRadioStation(): void {
    const stations = getStationsForGenre(this.radioGenreId);
    if (stations.length === 0) return;
    this.radioStationIdx = (this.radioStationIdx + 1) % stations.length;
    this.radioFailCount = 0;
    this.startRadio(this.radioGenreId, this.radioStationIdx);
  }

  public prevRadioStation(): void {
    const stations = getStationsForGenre(this.radioGenreId);
    if (stations.length === 0) return;
    this.radioStationIdx = (this.radioStationIdx - 1 + stations.length) % stations.length;
    this.radioFailCount = 0;
    this.startRadio(this.radioGenreId, this.radioStationIdx);
  }

  public setRadioVolume(volume: number): void {
    this.radioVolume = Math.max(0.05, Math.min(1, volume));
    if (this.radioEl) {
      this.radioEl.volume = this.radioVolume;
    }
    this.notifyRadioListeners();
  }

  public dispose(): void {
    try {
      this.stopGangnamTrack();
      this.stopRadio();
      this.stopRingtone();
      this.stopAlarmRing();
      this.stopEngineSampleSource();
      this.ambientCitySrc?.stop();
      this.ambientWindSrc?.stop();
      this.ambientPassSrc?.stop();
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.sirenOsc?.stop();
      for (const osc of this.hornOscs) osc.stop();
      this.hornOscs = [];
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      void this.ctx?.close();
    } catch {
      // ignore cleanup errors
    }
  }
}
