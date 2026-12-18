// All sources are synthetic. The context is created on demand after a gesture.
let ctx, master, mix, hall, bed, white, level = 0.85;
const rnd = (a, b) => a + Math.random() * (b - a);
const wire = (node, out) => { node.connect(out); return node; };
function gain(out, x = 1) {
  const g = wire(ctx.createGain(), out);
  g.gain.value = x;
  return g;
}
function filter(out, type, hz, q = .7) {
  const f = wire(ctx.createBiquadFilter(), out);
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  return f;
}
function buffer(seconds, channels = 1) {
  return ctx.createBuffer(channels, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
}
export function silence(){
  level=0;
  if (!ctx) return;
  master.disconnect();
  ctx.close().catch(()=>{});
  ctx=master=mix=hall=bed=white=undefined;
}
function init() {
  if (document.hidden || !level) return false;
  if(!ctx&&navigator.userActivation&&!navigator.userActivation.hasBeenActive)return false;
  if (!ctx) {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return false;
    ctx = new Audio();
    master = gain(ctx.destination, level);
    mix = wire(ctx.createDynamicsCompressor(), master);
    mix.threshold.value = -13;
    mix.knee.value = 5;
    mix.ratio.value = 6;
    mix.attack.value = .004;
    mix.release.value = .18;
    // Diffuse, dark reflections after a short open-air predelay.
    const ir = buffer(2.6, 2);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let k = Math.floor(.043 * ctx.sampleRate); k < data.length; k++) {
        const t = k / ctx.sampleRate;
        data[k] = rnd(-1, 1) * Math.exp(-2.9 * t) * Math.min(1, (t - .042) * 23);
      }
      for (const delay of [.063, .11, .174, .31, .51]) {
        data[Math.round(ctx.sampleRate * (delay + rnd(0, .012)))] += 6 * Math.exp(-3 * delay);
      }
    }
    hall = wire(ctx.createConvolver(), filter(mix, 'lowpass', 2900));
    hall.buffer = ir;
    white = buffer(7.931);
    const data = white.getChannelData(0);
    for (let k = 0; k < data.length; k++) data[k] = rnd(-1, 1);
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
  return true;
}
export function volume(n) {
  if (!Number.isFinite(+n)) return;
  level = Math.min(1, Math.max(0, +n));
  if (master) master.gain.setTargetAtTime(level, ctx.currentTime, .025);
}
function pos(out, pan) {
  if (!pan || !ctx.createStereoPanner) return out;
  const p = wire(ctx.createStereoPanner(), out);
  p.pan.value = pan;
  return p;
}
function room(wet) {
  const g = gain(mix);
  if (wet) g.connect(gain(hall, wet));
  return g;
}
function shape(out, start, duration, peak, attack, hold = 0) {
  const g = gain(out, 0);
  const a = g.gain;
  a.setValueAtTime(0, start);
  a.linearRampToValueAtTime(peak, start + attack);
  if (hold) a.linearRampToValueAtTime(.96 * peak, start + attack + hold);
  a.exponentialRampToValueAtTime(peak * .001, start + duration);
  return g;
}
function tone(out, t, f, len, amp, attack = .002, hold = 0, end = f, type = 'sine') {
  const o = wire(ctx.createOscillator(), shape(out, t, len, amp, attack, hold));
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (end !== f) o.frequency.exponentialRampToValueAtTime(end, t + len * .78);
  o.start(t);
  o.stop(t + len + .005);
  return o;
}
function hiss(out, t, low, high, len, amp, attack = .002, hold = 0, sample = white) {
  const g = shape(out, t, len, amp, attack, hold);
  const s = wire(ctx.createBufferSource(), filter(filter(g, 'highpass', low), 'lowpass', high));
  s.buffer = sample;
  s.loop = true;
  s.start(t, rnd(0, sample.duration));
  s.stop(t + len + .005);
}
// Generate individual brittle transients with independent decay, pitch and pressure.
function crackle(seconds, count, speed) {
  const b = buffer(seconds), y = b.getChannelData(0), sr = b.sampleRate;
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * y.length);
    const scale = rnd(.06, 1) ** 2;
    const decay = sr * rnd(.0008, .009) / speed;
    const rad = 2 * Math.PI * rnd(330, 1860) * speed / sr;
    for (let j = 0; j < 6 * decay && k + j < y.length; j++) {
      y[k + j] += scale * Math.exp(-j / decay) * (.64 * Math.sin(j * rad) + rnd(-.6, .6));
    }
  }
  return b;
}
function latch(g, t, k = 1) {
  hiss(g, t, 1100, 7200, .035, .13 * k);
  tone(g, t, 2210, .042, .039 * k);
  tone(g, t + .021, 460, .075, .078 * k, .001, 0, 277);
  hiss(g, t + .023, 160, 1800, .08, .2 * k);
}
function bronze(g, t, pitch, k) {
  hiss(g, t, 800, 5200, .038, .15 * k);
  // Inharmonic bell modes, each with its own decay, plus a beating prime.
  for (const [ratio, len, strength] of [
    [.5, 2.1, .44], [1, 3.3, .83], [1.004, 2.7, .37], [1.19, 2.2, .59],
    [1.507, 1.5, .25], [2.025, 1.44, .51], [2.71, .9, .22], [4.12, .55, .26], [5.45, .23, .24]
  ]) tone(g, t, pitch * ratio, len, k * .073 * strength, .002);
}
function depart(t) {
  const g = gain(room(.37), .46);
  latch(g, t);
  // Shaft engages in stages, then pressure reaches three slightly mistuned horns.
  for (let i = 0; i < 7; i++) {
    const at = t + .12 + .23 * i - .014 * i * i;
    tone(g, at, 111, .39, .12 - i * .01, .006, 0, 37);
    hiss(g, at, 65, 470, .32, .4 - i * .03);
  }
  hiss(g, t + .2, 47, 340, 6.35, .73, 1.29, 1.15);
  hiss(g, t + .9, 470, 2280, 4.3, .16, .69);
  tone(g, t + .5, 43, 6.5, .055, 1.2, 1.6, 65);
  const horn = filter(gain(room(.84), .43), 'lowpass', 1380, .6);
  const wave = ctx.createPeriodicWave(new Float32Array(12),
    new Float32Array([0, 1, .67, .5, .247, .19, .145, .118, .074, .04, .018, .013]));
  for (const [f, lag, strength, pan] of [[130.5, 0, .151, -.21], [196.3, .053, .102, .18], [155.3, .143, .089, .04]]) {
    const at = t + 1.52 + lag;
    const feed = pos(horn, pan);
    const o = tone(feed, at, f * .87, 5.25, strength, .23, 2.54 - lag);
    o.setPeriodicWave(wave);
    const p = o.frequency;
    p.exponentialRampToValueAtTime(f * 1.006, at + .205);
    for (let i = 1; i <= 24; i++) p.linearRampToValueAtTime(f * rnd(.997, 1.003), at + .21 + i * .104);
    p.exponentialRampToValueAtTime(f * .93, at + 3.14);
    p.exponentialRampToValueAtTime(f * .85, at + 5.23);
    hiss(feed, at, 190, 1110, 4.35, .058, .13, 2.58 - lag);
  }
  hiss(g, t + 4.24, 155, 1420, 2.52, .21, .2);
}
export function sound(name) {
  if (!init() || !level) return;
  const t = ctx.currentTime + .012;
  if (name === 'ringOnce') return ringOnce(t);
  if (name === 'depart') return depart(t);
  const g = room(({bell: .42, unbox: .15, radio: .045, click: .065, steal: .11, chime: .51})[name] || 0);
  switch (name) {
    case 'cargo0':
      latch(g,t,.77);latch(g,t+.24,.63);for(const d of [.55,.733])tone(g,t+d,1070,.14,.053,.006,.041,1220);break;
    case 'cargo1':
      for(let i=0;i<32;i++)hiss(g,t+i*.009,1200,2950,.025,.086);
      for(const d of [.51,.75]){hiss(g,t+d,80,590,.34,.14,.012,.068);tone(g,t+d,142,.153,.049,.012,0,62)}
      break;
    case 'cargo2':
      bronze(g,t,741,.62);bronze(g,t+.391,742,.39);hiss(g,t+.68,590,3000,.72,.058,.13,.12);break;
    case 'cargo3':
      for(let i=0;i<11;i++)hiss(g,t+i*.044,840,4400,.063,.042,.008,.004);
      hiss(g,t+.6,320,1200,.43,.089,.11);tone(g,t+.91,154,.064,.033,.003,0,84);break;
    case 'challenge':{
      const h=room(.38);
      for(const [t0,f] of [[0,442],[.14,662],[.26,886]])tone(h,t+t0,f,.57,.047,.01,0,f*.994);
      tone(h,t,84,.91,.065,.07,0,54);break;
    }
    case 'engine':{
      const f=filter(room(.18),'lowpass',1160,.5);
      for(const [hz,vol] of [[43,.09],[86,.11],[129,.045],[258,.024]]){
        const engine=tone(f,t,hz,2.56,vol,.095,1.4,hz,'triangle');
        engine.frequency.cancelScheduledValues(t+.001);
        [[.19,1.39],[.44,1.12],[1.13,3.08],[1.37,2.25],[1.64,2.85],[2.43,.88]].forEach(([at,k])=>engine.frequency.exponentialRampToValueAtTime(hz*k,t+at));
      }
      hiss(f,t,100,670,2.41,.3,.77,.52);break;
    }
    case 'finalHorn':{
      const h=filter(room(.68),'lowpass',880,.56);
      for(const hz of [130.5,196,155.4]){
       tone(h,t,hz*.92,2.92,.091,.17,1.17,hz,'sawtooth');
       tone(h,t+.05,hz*1.002,3.71,.035,.18,1.22,hz*.99);
      }
      hiss(h,t,128,880,2.83,.209,.31,1.02);break;
    }
    case 'pet':
      tone(g,t,530,.34,.026,.004,0,525);tone(g,t+.087,792,.45,.019);break;
    case 'tick':
      latch(g,t,.52);tone(g,t+.05,227,.24,.032,.011,0,162);break;
    case 'coffee':
    case 'liftNote':{
      const at=name==='coffee'?t+.77:t;
      hiss(g,at,1800,4400,.68,.071,.25);
      [392,587,784,988,1175,1568].forEach((f,i)=>tone(room(.42),at+.09*i,f,1.5,.036,.014));
      break;
    }
    case 'bell':
      bronze(pos(g, -.09), t, 591, 1);
      bronze(pos(g, .09), t + .416, 591.6, .9);
      break;
    case 'click':
      latch(g, t);
      break;
    case 'radio':
      latch(g, t, .66);
      hiss(g, t + .04, 400, 4400, .66, .13, .065, .24);
      tone(g, t + .077, 1630, .29, .024, .047, .054, 421);
      tone(g, t + .224, 455, .205, .019, .031, .017, 1790);
      hiss(g, t + .365, 180, 1250, .087, .45);
      tone(g, t + .47, 698.46, .171, .063, .011, .099);
      tone(g, t + .68, 523.25, .325, .073, .011, .14);
      break;
    case 'unbox': {
      const paper = crackle(.957, 380, 1.55);
      for (const [start, dur, pan] of [[0, .23, -.35], [.135, .35, .28], [.34, .44, -.06]]) {
        const side = pos(g, pan);
        hiss(side, t + start, 470, 6850, dur, .19, .042, dur * .26, paper);
        hiss(side, t + start, 1100, 4900, dur, .093, .051, dur * .19);
      }
      tone(g, t + .64, 828, .91, .061, .003, 0, 831);
      tone(g, t + .64, 2136, .47, .021);
      tone(g, t + .64, 416, 1.18, .035);
      break;
    }
    case 'steal':
      for (let i = 0; i < 11; i++) {
        const at = t + .026 * i + .0026 * i * i;
        hiss(g, at, 1200, 5800, .046, .16);
        tone(g, at, 1150 - 43 * i, .065, .051, .001, 0, 510);
      }
      bronze(g, t + .61, 985, .6);
      break;
    case 'chime':
      for (const [offset, f, pan] of [[0, 392, -.32], [.36, 587.33, -.15], [.62, 554.37, .12], [1.23, 293.66, .3]]) {
        const p = pos(g, pan);
        tone(p, t + offset, f, 3.1, .074, .026);
        tone(p, t + offset, f * 2.002, 2.35, .026, .014);
        tone(p, t + offset, f * 3.01, .91, .013, .01);
        tone(p, t + offset, f / 2, 3.51, .041, .04);
      }
      break;
  }
}
// Continuous beds use independent modulation instead of JS timers.
export function ambient(scene) {
  if (!['office', 'sea', 'salon'].includes(scene)) scene = 'off';
  if (!ctx && scene === 'off') return;
  if (!init() || bed?.name === scene) return;
  const t = ctx.currentTime;
  if (bed) {
    bed.g.gain.setTargetAtTime(0, t, .313);
    for (const src of bed.sources) src.stop(t + 2.3);
    bed = null;
  }
  if (scene === 'off') return;
  const g = gain(mix, 0);
  bed = {name: scene, g, sources: []};
  g.gain.setTargetAtTime(({office: .45, sea: .34, salon: .65})[scene], t, .56);
  function start(source, at = 0) {
    bed.sources.push(source);
    if (source.buffer) source.start(t, at);
    else source.start(t);
  }
  function oscillate(out, hz, amp) {
    const o = wire(ctx.createOscillator(), gain(out, amp));
    o.frequency.value = hz;
    start(o);
  }
  function wash(low, high, strength, pan, rate, depth, b = white) {
    const v = gain(pos(g, pan), strength);
    oscillate(v.gain, rate, depth * strength);
    oscillate(v.gain, rate * .3721, depth * strength * .32);
    const s = wire(ctx.createBufferSource(), filter(filter(v, 'highpass', low), 'lowpass', high));
    s.buffer = b;
    s.loop = true;
    s.playbackRate.value = rnd(.9, 1.1);
    start(s, rnd(0, b.duration));
  }
  if (scene === 'office') {
    oscillate(g, 59.8, .01);
    oscillate(g, 119.53, .005);
    wash(42, 124, .25, -.08, .052, .68);
    wash(230, 1070, .056, .44, .097, .52);
    wash(950, 6100, .03, -.47, .14, .27);
    wash(430, 4100, .037, .29, .093, .38, crackle(9.07, 1850, 1.71));
  } else {
    const k = scene === 'sea' ? 1 : .54;
    const motor = gain(g, k);
    oscillate(motor.gain, 5.21, .19 * k);
    for (const [f, a] of [[44, .016], [66.21, .009], [88.3, .01], [132.16, .005], [175.61, .0025]]) {
      oscillate(motor, f, a);
    }
    if (scene === 'sea') {
      wash(44, 215, .22, 0, .098, .57);
      wash(103, 710, .11, -.52, .119, .7);
      wash(520, 3820, .035, .61, .16, .69);
      wash(182, 393, .083, .12, .051, .51);
    } else {
      wash(61, 208, .119, .18, .077, .34);
      wash(430, 2040, .021, -.32, .212, .43);
      wash(161, 3620, .088, -.29, .178, .33, crackle(10.34, 495, .79));
      wash(870, 5800, .063, .4, .095, .29, crackle(8.991, 1310, 1.48));
    }
  }
}
// Vintage two-tone desk ringer
function ringOnce(t){
 const g=gain(room(.12),.26);
 for(let n=0;n<11;n++){
  const k=n%2,at=t+.078*n;
  for(const [f,a,d] of [[k?865:745,.18,.31],[k?1741:1510,.09,.26],[k?2811:2472,.053,.19],[k?3331:3050,.026,.13]])tone(g,at,f,d,a,.003,0,f*.999);
  hiss(g,at,990,4800,.032,.091,.001);
 }
}
