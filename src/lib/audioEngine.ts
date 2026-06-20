import { Genre } from '../types';

export class AudioEngine {
  ctx: AudioContext | null = null;
  masterGain!: GainNode;
  
  // FX
  delay!: DelayNode;
  delayFeedback!: GainNode;
  delayGain!: GainNode;
  reverb!: ConvolverNode;
  reverbGain!: GainNode;
  distortion!: WaveShaperNode;
  distortionGain!: GainNode;
  dryGain!: GainNode;
  inputNode!: GainNode;

  // Recording
  dest!: MediaStreamAudioDestinationNode;
  recorder: MediaRecorder | null = null;
  chunks: Blob[] = [];

  // Sequencer
  isPlaying: boolean = false;
  bpm: number = 120;
  currentStep: number = 0;
  nextNoteTime: number = 0;
  timerId: number | null = null;
  grid: boolean[][] = Array(8).fill(null).map(() => Array(16).fill(false));
  genre: Genre = 'electronic';
  
  // Callbacks for UI
  onStepChange: ((step: number) => void) | null = null;
  onRecordingComplete: ((url: string) => void) | null = null;

  init() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.7;

    // Build FX chain (Parallel)
    this.inputNode = this.ctx.createGain();
    this.inputNode.gain.value = 1.0;

    // Dry signal
    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 1.0;
    this.inputNode.connect(this.dryGain);
    this.dryGain.connect(this.masterGain);

    // Distortion
    this.distortion = this.ctx.createWaveShaper();
    this.distortion.curve = this.makeDistortionCurve(50);
    this.distortion.oversample = '4x';
    this.distortionGain = this.ctx.createGain();
    this.distortionGain.gain.value = 0;
    this.inputNode.connect(this.distortion);
    this.distortion.connect(this.distortionGain);
    this.distortionGain.connect(this.masterGain);

    // Delay
    this.delay = this.ctx.createDelay();
    this.delay.delayTime.value = 0.3; // 300ms
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.4;
    this.delay.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delay);
    this.delayGain = this.ctx.createGain();
    this.delayGain.gain.value = 0;
    this.inputNode.connect(this.delay);
    this.delay.connect(this.delayGain);
    this.delayGain.connect(this.masterGain);

    // Reverb
    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = this.createReverbBuffer();
    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0;
    this.inputNode.connect(this.reverb);
    this.reverb.connect(this.reverbGain);
    this.reverbGain.connect(this.masterGain);

    // Output
    this.masterGain.connect(this.ctx.destination);

    // Recorder destination
    this.dest = this.ctx.createMediaStreamDestination();
    this.masterGain.connect(this.dest);
  }

  // Generate synthetic impulse response for reverb
  private createReverbBuffer(): AudioBuffer {
    const sampleRate = this.ctx!.sampleRate;
    const length = sampleRate * 2.5; // 2.5 seconds
    const buffer = this.ctx!.createBuffer(2, length, sampleRate);
    for (let c = 0; c < 2; c++) {
      const channelData = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.15));
      }
    }
    return buffer;
  }

  private makeDistortionCurve(amount: number): Float32Array {
    const k = amount;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  setVolume(val: number) {
    if (this.masterGain) this.masterGain.gain.value = val;
  }

  setFx(type: 'delay' | 'reverb' | 'distortion', val: number) {
    if (!this.ctx) return;
    if (type === 'delay') this.delayGain.gain.value = val;
    if (type === 'reverb') this.reverbGain.gain.value = val;
    if (type === 'distortion') {
      this.distortionGain.gain.value = val;
      // Slight dry reduction when distortion goes up to avoid blown out levels
      this.dryGain.gain.value = 1.0 - (val * 0.5); 
    }
  }

  playNote(freq: number, isGrid: boolean = false, time: number = this.ctx?.currentTime || 0) {
    if (!this.ctx) this.init();
    if (!this.ctx) return; // Should be initialized now
    
    // Resume context if suspended (policy requirement)
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    
    osc.connect(env);
    env.connect(this.inputNode);
    
    osc.frequency.setValueAtTime(freq, time);
    
    // Apply genre styling
    if (this.genre === 'electronic') {
      osc.type = isGrid ? 'square' : 'sawtooth';
      env.gain.setValueAtTime(0, time);
      env.gain.linearRampToValueAtTime(0.3, time + 0.05);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
      osc.start(time);
      osc.stop(time + 0.5);
    } else if (this.genre === 'rock') {
      osc.type = 'sawtooth';
      env.gain.setValueAtTime(0, time);
      env.gain.linearRampToValueAtTime(0.4, time + 0.02);
      env.gain.exponentialRampToValueAtTime(0.1, time + 0.2);
      env.gain.linearRampToValueAtTime(0.001, time + 0.8);
      osc.start(time);
      osc.stop(time + 0.8);
    } else { // pop
      osc.type = isGrid ? 'triangle' : 'sine';
      env.gain.setValueAtTime(0, time);
      env.gain.linearRampToValueAtTime(0.4, time + 0.05);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.8);
      osc.start(time);
      osc.stop(time + 0.8);
    }
  }

  private scheduleNote(stepNumber: number, time: number) {
    if (this.onStepChange) {
       const uiDelay = time - this.ctx!.currentTime;
       setTimeout(() => {
          if (this.isPlaying && this.onStepChange) this.onStepChange(stepNumber);
       }, Math.max(0, uiDelay * 1000));
    }

    // C Major Pentatonic ish starting C4
    const PITCHES = [523.25, 440.00, 392.00, 329.63, 293.66, 261.63, 220.00, 196.00];

    for (let row = 0; row < 8; row++) {
      if (this.grid[row][stepNumber]) {
        this.playNote(PITCHES[row], true, time);
      }
    }
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / this.bpm;
    this.nextNoteTime += 0.25 * secondsPerBeat; // 16th notes
    this.currentStep++;
    if (this.currentStep === 16) {
      this.currentStep = 0;
    }
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;
    
    while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
      this.scheduleNote(this.currentStep, this.nextNoteTime);
      this.nextNote();
    }
    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  togglePlayback() {
    if (!this.ctx) this.init();
    if (this.ctx?.state === 'suspended') this.ctx.resume();
    
    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) {
      this.currentStep = 0;
      this.nextNoteTime = this.ctx!.currentTime + 0.05;
      this.scheduler();
    } else {
      if (this.timerId) clearTimeout(this.timerId);
    }
  }

  startRecording() {
    if (!this.ctx) this.init();
    if (this.ctx?.state === 'suspended') this.ctx.resume();
    
    this.chunks = [];
    // Try to record as webm, fallback to whatever browser supports if needed.
    const options = MediaRecorder.isTypeSupported('audio/webm') ? { mimeType: 'audio/webm' } : undefined;
    this.recorder = new MediaRecorder(this.dest.stream, options);
    
    this.recorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    
    this.recorder.onstop = () => {
       const type = options?.mimeType || 'audio/webm';
       const blob = new Blob(this.chunks, { type });
       if (this.onRecordingComplete) {
         this.onRecordingComplete(URL.createObjectURL(blob));
       }
    };
    
    this.recorder.start();
  }
  
  stopRecording() {
    if (this.recorder && this.recorder.state === 'recording') {
       this.recorder.stop();
    }
  }
}

export const engine = new AudioEngine();
