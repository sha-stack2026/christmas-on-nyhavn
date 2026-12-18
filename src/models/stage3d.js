import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rolex } from './rolex.js';
import { burberry } from './burberry.js';
import { chickfila } from './chickfila.js';
import { porsche } from './sportscar.js';
import { book, japan } from './holiday.js';
import { coffee } from './coffee.js';
import { tokyo, kyoto, okinawa } from './sights.js';

function wrappedGift(boxIndex = 0) {
  const g = new T.Group();
  const palettes = [
    { wrap: 0x8f1d24, ribbon: 0xe6be68 }, // Deep Danish crimson + gold
    { wrap: 0x164a37, ribbon: 0xf1d084 }, // Pine emerald + champagne gold
    { wrap: 0x1d3557, ribbon: 0xe6be68 }, // Copenhagen harbor navy + gold
    { wrap: 0x7b2d3b, ribbon: 0xf5e6c8 }, // Mulled gløgg burgundy + cream
  ];
  const pal = palettes[boxIndex % palettes.length];
  const wrapMat = new T.MeshStandardMaterial({ color: pal.wrap, roughness: 0.58, metalness: 0.08 });
  const ribMat = new T.MeshStandardMaterial({ color: pal.ribbon, roughness: 0.24, metalness: 0.72 });

  const box = new T.Mesh(new RoundedBoxGeometry(1.75, 1.38, 1.75, 4, 0.05), wrapMat);
  box.position.y = -0.1;
  g.add(box);

  const lid = new T.Mesh(new RoundedBoxGeometry(1.86, 0.28, 1.86, 4, 0.045), wrapMat);
  lid.position.y = 0.62;
  g.add(lid);

  const rib1 = new T.Mesh(new RoundedBoxGeometry(0.22, 1.56, 1.9, 2, 0.015), ribMat);
  rib1.position.y = 0.02;
  g.add(rib1);

  const rib2 = new T.Mesh(new RoundedBoxGeometry(1.9, 1.56, 0.22, 2, 0.015), ribMat);
  rib2.position.y = 0.02;
  g.add(rib2);

  // Sculpted bow loops on top
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const loop = new T.Mesh(new T.TorusGeometry(0.26, 0.062, 12, 28), ribMat);
    loop.position.set(Math.cos(a) * 0.22, 0.9, Math.sin(a) * 0.22);
    loop.rotation.set(0.45 * Math.sin(a), -a, 0.45 * Math.cos(a));
    g.add(loop);
  }
  const knot = new T.Mesh(new T.SphereGeometry(0.12, 18, 14), ribMat);
  knot.position.y = 0.84;
  g.add(knot);

  // Number tag on front
  const tc = document.createElement('canvas');
  tc.width = 320;
  tc.height = 192;
  const ctx = tc.getContext('2d');
  ctx.fillStyle = '#fbf3de';
  ctx.fillRect(0, 0, 320, 192);
  ctx.strokeStyle = '#c59746';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 300, 172);
  ctx.fillStyle = '#241c15';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('NYHAVN VAULT', 160, 56);
  ctx.font = 'bold 88px Georgia, serif';
  ctx.fillText('№ ' + (boxIndex + 1), 160, 148);
  const tagTex = new T.CanvasTexture(tc);
  tagTex.colorSpace = T.SRGBColorSpace;
  const tag = new T.Mesh(
    new T.PlaneGeometry(0.68, 0.41),
    new T.MeshStandardMaterial({ map: tagTex, roughness: 0.6 })
  );
  tag.position.set(0.38, -0.05, 0.89);
  tag.rotation.z = -0.08;
  g.add(tag);

  return g;
}

const MAKERS = {
  rolex,
  burberry,
  tokyo: japan,
  tokyoSight: tokyo,
  kyotoSight: kyoto,
  okinawaSight: okinawa,
  book,
  porsche,
  starbucks: coffee,
  chickfila,
  parcel0: () => wrappedGift(0),
  parcel1: () => wrappedGift(1),
  parcel2: () => wrappedGift(2),
  parcel3: () => wrappedGift(3),
};

const PROFILES = {
  rolex: { yaw: -0.25, pitch: 0.12, dist: 4.5, exposure: 1.08 },
  burberry: { yaw: 0.48, pitch: 0.18, dist: 4.7, exposure: 1.04 },
  tokyo: { yaw: 0.34, pitch: 0.16, dist: 4.85, exposure: 0.98 },
  tokyoSight: { yaw: 0.49, pitch: 0.14, dist: 4.65, exposure: 0.98 },
  kyotoSight: { yaw: 0.38, pitch: 0.2, dist: 4.8, exposure: 0.98 },
  okinawaSight: { yaw: 0.7, pitch: 0.24, dist: 5.1, exposure: 1.0 },
  book: { yaw: 0.18, pitch: 0.1, dist: 5.1, exposure: 0.96 },
  porsche: { yaw: 0.65, pitch: 0.22, dist: 4.15, exposure: 1.04 },
  starbucks: { yaw: 0.22, pitch: 0.08, dist: 4.35, exposure: 1.05 },
  chickfila: { yaw: 0.24, pitch: 0.08, dist: 4.35, exposure: 1.05 },
  parcel0: { yaw: 0.45, pitch: 0.28, dist: 4.9, exposure: 1.0 },
  parcel1: { yaw: 0.45, pitch: 0.28, dist: 4.9, exposure: 1.0 },
  parcel2: { yaw: 0.45, pitch: 0.28, dist: 4.9, exposure: 1.0 },
  parcel3: { yaw: 0.45, pitch: 0.28, dist: 4.9, exposure: 1.0 },
};

let renderer, scene, camera, canvas, holder;
const cache = new Map();
let active = false;
let currentKey = null;
let currentObj = null;
let rafId = 0;
let t0 = 0;
let prevTime = 0;
let drag = null;
let yawOffset = 0;
let pitchOffset = 0;
let manualHoldUntil = 0;
let webglBroken = false;

function initRenderer() {
  canvas = document.createElement('canvas');
  canvas.className = 'stage3d-canvas';
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
    || canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('WebGL unavailable');
  renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  scene.environment = pmrem.fromScene(env, 0.035).texture;
  scene.environmentIntensity = 0.9;
  env.dispose();
  pmrem.dispose();

  camera = new T.PerspectiveCamera(30, 1, 0.05, 60);

  const keyLight = new T.DirectionalLight(0xffe1aa, 2.25);
  keyLight.position.set(-2.2, 6, 2.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const rimLight = new T.DirectionalLight(0xffcb88, 1.9);
  rimLight.position.set(2.5, 3.2, -4.0);
  scene.add(rimLight);

  const fillLight = new T.DirectionalLight(0x9ec8f0, 0.72);
  fillLight.position.set(3.2, 1.4, 2.2);
  scene.add(fillLight);

  holder = new T.Group();
  scene.add(holder);

  canvas.onpointerdown = (e) => {
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    yawOffset -= (e.clientX - drag.x) * 0.011;
    pitchOffset += (e.clientY - drag.y) * 0.008;
    drag = { x: e.clientX, y: e.clientY };
    manualHoldUntil = performance.now() + 2600;
  };
  canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
  canvas.setAttribute('aria-label', 'Drag to rotate 3D gift');
}

function getModel(key) {
  if (!cache.has(key)) {
    const raw = (MAKERS[key] || MAKERS.parcel0)();
    const box = new T.Box3().setFromObject(raw);
    const center = box.getCenter(new T.Vector3());
    const size = box.getSize(new T.Vector3());
    const wrap = new T.Group();
    raw.position.sub(center);
    wrap.add(raw);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    wrap.scale.setScalar(2.05 / maxDim);
    wrap.userData.tick = (t) => raw.userData.tick?.(t);
    cache.set(key, wrap);
  }
  return cache.get(key);
}

function resize() {
  if (!canvas || !renderer) return;
  const parent = canvas.parentElement;
  if (!parent) return;
  const w = parent.clientWidth || 640;
  const h = parent.clientHeight || 420;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

window.addEventListener('resize', () => {
  if (active && !webglBroken) resize();
});

function tick(now) {
  if (!active) return;
  const dt = Math.min(0.12, Math.max(0, (now - prevTime) / 1000));
  prevTime = now;
  if (!drag && now > manualHoldUntil) t0 += dt;

  const prof = PROFILES[currentKey] || PROFILES.parcel0;
  const wide = Math.min(1, camera.aspect || 1);
  const dist = prof.dist / wide;
  const yaw = prof.yaw + t0 * 0.42 + yawOffset;
  const pitch = Math.max(-0.45, Math.min(1.15, prof.pitch + Math.sin(t0 * 0.65) * 0.05 + pitchOffset));
  const target = new T.Vector3(0, Math.sin(t0 * 1.7) * 0.055, 0);

  camera.position.set(
    dist * Math.sin(yaw) * Math.cos(pitch),
    dist * Math.sin(pitch),
    dist * Math.cos(yaw) * Math.cos(pitch)
  ).add(target);
  camera.lookAt(target);

  currentObj?.userData.tick?.(now / 1000);
  renderer.render(scene, camera);
  rafId = requestAnimationFrame(tick);
}

export function hide3D() {
  cancelAnimationFrame(rafId);
  active = false;
  drag = null;
}

export function show3D(key, container, fallbackImg = '') {
  hide3D();
  if (!container) return;
  try {
    if (webglBroken) throw new Error('WebGL disabled');
    if (!renderer) initRenderer();
    holder.clear();
    currentKey = key;
    currentObj = getModel(key);
    holder.add(currentObj);
    const prof = PROFILES[key] || PROFILES.parcel0;
    renderer.toneMappingExposure = prof.exposure;
    container.replaceChildren(canvas);
    resize();
    prevTime = performance.now();
    t0 = 0;
    yawOffset = 0;
    pitchOffset = 0;
    manualHoldUntil = 0;
    active = true;
    tick(prevTime);
  } catch (err) {
    webglBroken = true;
    hide3D();
    if (fallbackImg) {
      const img = document.createElement('img');
      img.src = fallbackImg;
      img.alt = key;
      img.className = 'stage3d-fallback';
      container.replaceChildren(img);
    }
  }
}
