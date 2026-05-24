// Web Audio API Ambient Sound Synthesizer for SmartStudy focus sessions
// Generates persistent, high-quality relaxing atmospheres in real-time.

class AmbientSoundSynthesizer {
  private ctx: AudioContext | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private lfoNode: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private oscLeft: OscillatorNode | null = null;
  private oscRight: OscillatorNode | null = null;
  private pannerLeft: StereoPannerNode | null = null;
  private pannerRight: StereoPannerNode | null = null;
  private currentType: 'rain' | 'waves' | 'beats' | 'white' | 'none' = 'none';

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Generates 4.8 seconds of random noise buffer to loop seamlessly
  private createNoiseBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error("Context not ready");
    const bufferSize = this.ctx.sampleRate * 4.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Fill with pink-colored rolling noise for a warmer, less harsh sound
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      data[i] = pink * 0.11; // normalize gain slightly
    }
    return buffer;
  }

  public play(type: 'rain' | 'waves' | 'beats' | 'white' | 'none') {
    this.stop();
    if (type === 'none') {
      this.currentType = 'none';
      return;
    }

    try {
      this.initCtx();
      if (!this.ctx) return;

      this.currentType = type;
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      this.gainNode.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 1.2); // Smooth fade in
      this.gainNode.connect(this.ctx.destination);

      if (type === 'white' || type === 'rain' || type === 'waves') {
        const noiseBuffer = this.createNoiseBuffer();
        this.sourceNode = this.ctx.createBufferSource();
        this.sourceNode.buffer = noiseBuffer;
        this.sourceNode.loop = true;

        if (type === 'white') {
          // Pure comforting static warm noise
          this.sourceNode.connect(this.gainNode);
        } else if (type === 'rain') {
          // Low-pass filtered noise to simulate acoustic rain rumble
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(800, this.ctx.currentTime);
          
          this.sourceNode.connect(filter);
          filter.connect(this.gainNode);

          // Add random high pitch rain "splashes/drips" via a subtle sound wave sequencer
          this.sequenceRainDrops(filter);
        } else if (type === 'waves') {
          // Slow modulated lowpass filter using an LFO for majestic ambient surf swooshes
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(400, this.ctx.currentTime);

          this.lfoNode = this.ctx.createOscillator();
          this.lfoNode.frequency.setValueAtTime(0.08, this.ctx.currentTime); // very slow wave cycle

          this.lfoGain = this.ctx.createGain();
          this.lfoGain.gain.setValueAtTime(250, this.ctx.currentTime); // Modulation depth

          this.lfoNode.connect(this.lfoGain);
          this.lfoGain.connect(filter.frequency); // sweeps filter freq up & down!

          this.sourceNode.connect(filter);
          filter.connect(this.gainNode);

          this.lfoNode.start();
        }

        this.sourceNode.start(0);
      } else if (type === 'beats') {
        // Pure stereo Binaural Brainwave Focus beats to entrain the brain's Alpha state
        // Play 160Hz in left ear, 170Hz in right ear to construct a perfect 10Hz brain resonance
        this.oscLeft = this.ctx.createOscillator();
        this.oscLeft.type = 'sine';
        this.oscLeft.frequency.setValueAtTime(160, this.ctx.currentTime);

        this.oscRight = this.ctx.createOscillator();
        this.oscRight.type = 'sine';
        this.oscRight.frequency.setValueAtTime(170, this.ctx.currentTime);

        this.pannerLeft = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
        this.pannerRight = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

        const leftGain = this.ctx.createGain();
        leftGain.gain.setValueAtTime(0.06, this.ctx.currentTime); // comfortable soft volume

        const rightGain = this.ctx.createGain();
        rightGain.gain.setValueAtTime(0.06, this.ctx.currentTime);

        if (this.pannerLeft && this.pannerRight) {
          this.pannerLeft.pan.setValueAtTime(-1, this.ctx.currentTime); // hard left
          this.pannerRight.pan.setValueAtTime(1, this.ctx.currentTime); // hard right

          this.oscLeft.connect(this.pannerLeft);
          this.pannerLeft.connect(leftGain);

          this.oscRight.connect(this.pannerRight);
          this.pannerRight.connect(rightGain);
        } else {
          this.oscLeft.connect(leftGain);
          this.oscRight.connect(rightGain);
        }

        leftGain.connect(this.gainNode);
        rightGain.connect(this.gainNode);

        this.oscLeft.start();
        this.oscRight.start();
      }
    } catch (e) {
      console.warn("Failed synthesizing ambient focus sound:", e);
    }
  }

  // Sequentially generates random droplet splatters
  private sequenceRainDrops(destination: AudioNode) {
    if (!this.ctx || this.currentType !== 'rain') return;
    
    const nextDropDelay = 150 + Math.random() * 400; // random millisecond pacing
    setTimeout(() => {
      if (this.currentType === 'rain' && this.ctx && this.gainNode) {
        try {
          // Synthesize a single raindrop click
          const osc = this.ctx.createOscillator();
          const pGain = this.ctx.createGain();
          const bp = this.ctx.createBiquadFilter();
          
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(2000 + Math.random() * 3000, this.ctx.currentTime);
          bp.Q.setValueAtTime(2, this.ctx.currentTime);

          pGain.gain.setValueAtTime(0, this.ctx.currentTime);
          pGain.gain.linearRampToValueAtTime(0.04 * Math.random(), this.ctx.currentTime + 0.01);
          pGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.12);

          osc.type = 'sine';
          osc.frequency.setValueAtTime(1500, this.ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);

          osc.connect(bp);
          bp.connect(pGain);
          pGain.connect(this.gainNode);

          osc.start();
          osc.stop(this.ctx.currentTime + 0.15);
        } catch (e) {}
        
        // Loop recursively
        this.sequenceRainDrops(destination);
      }
    }, nextDropDelay);
  }

  public stop() {
    try {
      if (this.gainNode && this.ctx) {
        // Elegant quick fade-out click preventive measures
        this.gainNode.gain.cancelScheduledValues(this.ctx.currentTime);
        this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, this.ctx.currentTime);
        this.gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.35);
      }

      setTimeout(() => {
        if (this.sourceNode) {
          this.sourceNode.stop();
          this.sourceNode.disconnect();
          this.sourceNode = null;
        }
        if (this.lfoNode) {
          this.lfoNode.stop();
          this.lfoNode.disconnect();
          this.lfoNode = null;
        }
        if (this.oscLeft) {
          this.oscLeft.stop();
          this.oscLeft.disconnect();
          this.oscLeft = null;
        }
        if (this.oscRight) {
          this.oscRight.stop();
          this.oscRight.disconnect();
          this.oscRight = null;
        }
        if (this.gainNode) {
          this.gainNode.disconnect();
          this.gainNode = null;
        }
        this.currentType = 'none';
      }, 400);

    } catch (e) {
      // safe catch
    }
  }

  public getType() {
    return this.currentType;
  }
}

export const ambientSynth = new AmbientSoundSynthesizer();
