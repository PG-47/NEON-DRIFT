// Procedural Web Audio engine — zero external .mp3 downloads required

export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let rainGain = null;
  let droneGain = null;
  let droneFilter = null;
  let initialized = false;
  let muted = false;

  function init() {
    if (initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.35;
    masterGain.connect(ctx.destination);

    // --- Soft Rain Ambience (filtered white noise) ---
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1100;
    rainFilter.Q.value = 0.7;

    rainGain = ctx.createGain();
    rainGain.gain.value = 0.14;

    noise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);
    noise.start();

    // --- Low Cyberpunk Synth Drone ---
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55; // Low A1

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 82.41; // E2 fifth

    droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 180;

    droneGain = ctx.createGain();
    droneGain.gain.value = 0.11;

    osc1.connect(droneFilter);
    osc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);
    osc1.start();
    osc2.start();

    initialized = true;
  }

  function setIndoorMode(isIndoor) {
    if (!initialized || !rainGain || !droneFilter) return;
    const now = ctx.currentTime;
    rainGain.gain.setTargetAtTime(isIndoor ? 0.025 : 0.14, now, 0.25);
    droneFilter.frequency.setTargetAtTime(isIndoor ? 340 : 180, now, 0.35);
  }

  function playBeep(freq = 660, duration = 0.09, type = 'sine', volume = 0.2) {
    if (!initialized || muted || !ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(volume, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(g);
    g.connect(masterGain);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  function playSuccess() {
    playBeep(523.25, 0.12, 'triangle', 0.22);
    setTimeout(() => playBeep(659.25, 0.14, 'triangle', 0.22), 90);
    setTimeout(() => playBeep(783.99, 0.22, 'triangle', 0.24), 190);
  }

  function toggleMute() {
    if (!initialized) init();
    muted = !muted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.35, ctx.currentTime, 0.08);
    }
    return muted;
  }

  return {
    init,
    setIndoorMode,
    playBeep,
    playSuccess,
    toggleMute
  };
}
