let context;
let impact;
let bus;
// Everything goes through a boost + limiter so the sounds are loud without clipping.
function master() {
  if (!bus) {
    const gain=context.createGain(), limiter=context.createDynamicsCompressor();
    gain.gain.value=4.5;
    limiter.threshold.value=-8;limiter.knee.value=6;limiter.ratio.value=12;limiter.attack.value=.002;limiter.release.value=.12;
    gain.connect(limiter).connect(context.destination);
    bus=gain;
  }
  return bus;
}

export function armBoardAudio() {
  const BrowserAudio = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!BrowserAudio) return Promise.resolve();
  try {
    context ??= new BrowserAudio();
    if (context.state === 'suspended') return context.resume().catch(() => {});
  } catch {
    // Chess remains playable when audio output isn't available.
  }
  return Promise.resolve();
}

function strike(time, {low, high, decay, volume}) {
  const tone = context.createOscillator();
  const gain = context.createGain();
  tone.type = 'sine';
  tone.frequency.setValueAtTime(high, time);
  tone.frequency.exponentialRampToValueAtTime(low, time + decay * .65);
  gain.gain.setValueAtTime(.001, time);
  gain.gain.exponentialRampToValueAtTime(volume, time + .002);
  gain.gain.exponentialRampToValueAtTime(.001, time + decay);
  tone.connect(gain).connect(master());
  tone.start(time);
  tone.stop(time + decay + .01);
}

function tap(time, volume, frequency) {
  if (!impact) {
    const frames = Math.round(context.sampleRate * .055);
    impact = context.createBuffer(1, frames, context.sampleRate);
    const samples = impact.getChannelData(0);
    for (let i = 0; i < frames; i++) {
      samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frames * .18));
    }
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = impact;
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = .8;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master());
  source.start(time);
}

export function playBoardSound(event) {
  if (context?.state !== 'running') return;
  const when = context.currentTime + .008;
  if (event === 'capture') {
    tap(when, .33, 1550);
    strike(when, {low:122,high:240,decay:.105,volume:.17});
    tap(when+.039, .11, 880);
  } else if (event === 'brilliant' || event === 'great') {
    const notes = event === 'brilliant' ? [523,659,784,1047,1319] : [659,880];
    notes.forEach((pitch,index) => {
      strike(when+.19+.07*index, {low:pitch*.998,high:pitch,decay:.42,volume:.075});
      strike(when+.19+.07*index, {low:pitch*2*.998,high:pitch*2,decay:.3,volume:.025});
    });
  } else if (event === 'mistake' || event === 'blunder') {
    const notes = event === 'blunder' ? [233,175,117] : [294,247];
    notes.forEach((pitch,index) => strike(when+.16+.09*index, {low:pitch*.9,high:pitch,decay:.3,volume:.11}));
    if (event === 'blunder') tap(when+.16, .12, 520);
  } else if (event === 'check' || event === 'finish') {
    const notes = event === 'check' ? [440,587] : [392,494,587];
    notes.forEach((pitch,index) => strike(when+.065*index, {low:pitch*.993,high:pitch,decay:.19,volume:.09}));
    tap(when, .10, 1750);
  } else {
    tap(when, .26, 2100);
    strike(when, {low:150,high:330,decay:.085,volume:.12});
    strike(when, {low:70,high:110,decay:.07,volume:.07});
    if (event === 'castle') tap(when+.044, .15, 1450);
  }
}
globalThis.chessAudio={state:()=>context?.state||'none',sample:()=>context?.sampleRate};
