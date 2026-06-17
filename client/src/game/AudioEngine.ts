export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  
  // Oscillators for synthetic engine sounds
  private engineOscillator: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  
  private driftNoise: AudioBufferSourceNode | null = null;
  private driftGain: GainNode | null = null;

  private isInitialized = false;

  public init() {
    if (this.isInitialized) return;
    
    // AudioContext must be created after a user gesture
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5; // Master volume
    this.masterGain.connect(this.ctx.destination);

    this.setupEngineSound();
    this.setupDriftSound();

    this.isInitialized = true;
  }

  private setupEngineSound() {
    if (!this.ctx || !this.masterGain) return;

    this.engineOscillator = this.ctx.createOscillator();
    this.engineOscillator.type = 'sawtooth';
    this.engineOscillator.frequency.value = 50; // Base idle frequency

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0; // Starts muted

    this.engineOscillator.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOscillator.start();
  }

  private setupDriftSound() {
    if (!this.ctx || !this.masterGain) return;

    // Create white noise buffer for drift/tire screech
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds of noise
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 1000;

    this.driftGain = this.ctx.createGain();
    this.driftGain.gain.value = 0;

    // We don't start the buffer source yet, we'll recreate it on demand, 
    // or just loop a created one. Let's loop it.
    this.driftNoise = this.ctx.createBufferSource();
    this.driftNoise.buffer = buffer;
    this.driftNoise.loop = true;

    this.driftNoise.connect(noiseFilter);
    noiseFilter.connect(this.driftGain);
    this.driftGain.connect(this.masterGain);

    this.driftNoise.start();
  }

  public updateEngine(speed: number, maxSpeed: number, isAccelerating: boolean) {
    if (!this.isInitialized || !this.engineOscillator || !this.engineGain) return;

    // Pitch bends up with speed
    const normalizedSpeed = Math.min(Math.abs(speed) / maxSpeed, 1);
    const targetFreq = 50 + (normalizedSpeed * 150); // 50Hz to 200Hz
    const pitchMod = isAccelerating ? 1.2 : 1.0;
    
    this.engineOscillator.frequency.setTargetAtTime(targetFreq * pitchMod, this.ctx!.currentTime, 0.1);

    // Volume increases slightly with speed
    const targetVolume = isAccelerating ? 0.3 : 0.1 + (normalizedSpeed * 0.1);
    this.engineGain.gain.setTargetAtTime(targetVolume, this.ctx!.currentTime, 0.1);
  }

  public updateDrift(isDrifting: boolean) {
    if (!this.isInitialized || !this.driftGain) return;
    const targetVolume = isDrifting ? 0.4 : 0;
    this.driftGain.gain.setTargetAtTime(targetVolume, this.ctx!.currentTime, 0.05);
  }

  public playNitroSound() {
    if (!this.isInitialized || !this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    // Frequency sweep down
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  public playCountdown(type: 'beep' | 'go') {
    if (!this.isInitialized || !this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    if (type === 'beep') {
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } else {
      osc.frequency.setValueAtTime(880, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    }

    osc.connect(gain);
    gain.connect(this.masterGain);
  }

  public stopAll() {
    if (this.engineGain) this.engineGain.gain.value = 0;
    if (this.driftGain) this.driftGain.gain.value = 0;
  }
}
