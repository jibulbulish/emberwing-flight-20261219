// Engine and wind, synthesized with WebAudio: a puttering flat-four whose
// note follows the throttle, slipstream that rises with airspeed, a chime for
// each gate and a warning horn in the stall. Starts on first input.

let ctx = null, engineOsc = null, engineGain = null, windGain = null, windFilter = null;

export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass'; engineFilter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    engineOsc.connect(engineFilter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
    const noise = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buf; noise.loop = true;
    windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass'; windFilter.frequency.value = 700; windFilter.Q.value = 0.6;
    windGain = ctx.createGain(); windGain.gain.value = 0.0;
    noise.connect(windFilter).connect(windGain).connect(ctx.destination);
    noise.start();
  } catch { ctx = null; }
}

export function updateAudio(f) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const rpm = 34 + f.throttle * 62 + f.speed * 0.12;
  engineOsc.frequency.setTargetAtTime(rpm, t, 0.08);
  engineGain.gain.setTargetAtTime(f.crashed ? 0 : 0.015 + f.throttle * 0.05, t, 0.1);
  windFilter.frequency.setTargetAtTime(380 + f.speed * 14, t, 0.15);
  windGain.gain.setTargetAtTime(Math.min(0.11, f.speed * 0.0011), t, 0.15);
}

export function chime() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [880, 1318].forEach((freq, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t + i * 0.09);
    g.gain.exponentialRampToValueAtTime(0.16, t + i * 0.09 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.5);
    o.connect(g).connect(ctx.destination);
    o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.55);
  });
}

export function thud() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(96, t);
  o.frequency.exponentialRampToValueAtTime(38, t + 0.4);
  g.gain.setValueAtTime(0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + 0.5);
}
