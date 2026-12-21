// Audio prosedural WebAudio 100% offline (tanpa berkas suara eksternal).
// Detak jantung berlapis, dentang lonceng umpan, dengung genset, desis Bayang Gelap, kilat strobe & pin.
export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let droneOsc = null;
  let droneGain = null;
  let muted = false;
  let heartbeatAcc = 0;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.24;
      masterGain.connect(ctx.destination);

      droneOsc = ctx.createOscillator();
      droneOsc.type = 'sawtooth';
      droneOsc.frequency.value = 50;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 120;
      droneGain = ctx.createGain();
      droneGain.gain.value = 0.025;
      droneOsc.connect(filter);
      filter.connect(droneGain);
      droneGain.connect(masterGain);
      droneOsc.start();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freqStart, freqEnd, duration, gainPeak, type = 'sine') {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst(duration, gainPeak, filterFreq = 600) {
    const ac = ensureContext();
    if (!ac) return;
    const bufferSize = Math.max(128, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / bufferSize) * 4.5);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = ac.createGain();
    g.gain.value = gainPeak;
    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start();
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      if (masterGain) masterGain.gain.value = muted ? 0 : 0.24;
      return !muted;
    },
    playFootstep(sprinting) {
      playNoiseBurst(0.09, sprinting ? 0.24 : 0.11, sprinting ? 440 : 280);
    },
    playClick() {
      playTone(780, 260, 0.06, 0.14, 'square');
    },
    playPickup() {
      playTone(440, 880, 0.16, 0.18, 'triangle');
    },
    playPinLock() {
      playTone(620, 920, 0.09, 0.12, 'triangle');
    },
    playBell() {
      // Dentang lonceng kuningan berlapis untuk memancing Gema Saksi
      playTone(520, 495, 0.65, 0.24, 'sine');
      playTone(1040, 980, 0.55, 0.15, 'triangle');
      playTone(1560, 1480, 0.42, 0.08, 'sine');
    },
    playBayangHiss() {
      playNoiseBurst(0.32, 0.24, 2200);
      playTone(880, 320, 0.26, 0.14, 'sawtooth');
    },
    playDoor() {
      playTone(140, 75, 0.22, 0.16, 'sawtooth');
    },
    playBurst() {
      playNoiseBurst(0.30, 0.34, 1700);
      playTone(1020, 180, 0.26, 0.24, 'sawtooth');
    },
    playGensetStart() {
      playTone(52, 108, 0.85, 0.28, 'sawtooth');
    },
    playJumpscare() {
      playNoiseBurst(0.65, 0.42, 320);
      playTone(220, 42, 0.7, 0.35, 'sawtooth');
    },
    update(dt, { heartBpm, entityDistance, gensetOn, playing }) {
      if (!ctx || muted) return;
      if (droneOsc && droneGain) {
        droneOsc.frequency.setTargetAtTime(gensetOn ? 66 : 46, ctx.currentTime, 0.2);
        droneGain.gain.setTargetAtTime(playing ? (gensetOn ? 0.09 : 0.032) : 0.01, ctx.currentTime, 0.2);
      }
      if (!playing) return;
      const interval = 60 / Math.max(55, heartBpm);
      heartbeatAcc += dt;
      if (heartbeatAcc >= interval) {
        heartbeatAcc = 0;
        const closeness = Math.max(0, 1 - entityDistance / 10);
        const vol = 0.09 + closeness * 0.18;
        playTone(74, 38, 0.11, vol, 'sine');
        setTimeout(() => {
          if (!muted && ctx) playTone(62, 32, 0.09, vol * 0.7, 'sine');
        }, 130);
      }
    },
  };
}
