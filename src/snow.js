/**
 * Cinematic Scene Backdrop + Layered Falling Snow & Candlelight Glow Canvas
 */

const SCENES = {
  nyhavn: './assets/scenes/nyhavn.jpg',
  cabin: './assets/scenes/cabin-chest.jpg',
  vault: './assets/scenes/vault.jpg',
  salon: './assets/scenes/salon.webp',
  wake: './assets/scenes/wake.webp',
};

const W = 1600;
const H = 900;
const images = {};
const flakes = Array.from({ length: 420 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  z: Math.random() ** 1.8 + 0.2,
  phase: Math.random() * Math.PI * 2,
}));

let canvas, ctx;
let currentScene = 'nyhavn';
let rafId = 0;
let lastNow = 0;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initBackdrop(el) {
  canvas = el;
  canvas.width = W;
  canvas.height = H;
  ctx = canvas.getContext('2d', { alpha: false });
  for (const [k, src] of Object.entries(SCENES)) {
    const img = new Image();
    img.src = src;
    images[k] = img;
  }
  lastNow = performance.now();
  draw(lastNow);
}

export function setBackdrop(sceneKey) {
  if (!SCENES[sceneKey]) return;
  currentScene = sceneKey;
}

function drawCover(img) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;
  const scale = Math.max(W / iw, H / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
}

function drawCandleGlow(x, y, radius, now, seed = 0) {
  const r = reduceMotion() ? radius : radius + Math.sin(now * 0.008 + seed) * 5 + Math.cos(now * 0.017 + seed) * 3;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, 'rgba(255, 224, 150, 0.30)');
  grad.addColorStop(0.45, 'rgba(255, 178, 72, 0.12)');
  grad.addColorStop(1, 'rgba(255, 160, 50, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function draw(now) {
  const dt = Math.min(0.06, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  const img = images[currentScene];

  if (!img || !img.complete || !img.naturalWidth) {
    ctx.fillStyle = '#07141a';
    ctx.fillRect(0, 0, W, H);
    rafId = requestAnimationFrame(draw);
    return;
  }

  drawCover(img);

  // Subtle vignette for UI readability
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.22, W * 0.5, H * 0.5, W * 0.72);
  vig.addColorStop(0, 'rgba(4, 12, 16, 0)');
  vig.addColorStop(1, 'rgba(4, 12, 16, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  if (!reduceMotion()) {
    ctx.save();
    // Clip snow appropriately for interior scenes
    if (currentScene === 'cabin') {
      ctx.beginPath();
      ctx.rect(0, 95, 1140, 345);
      ctx.clip();
    } else if (currentScene === 'vault') {
      ctx.beginPath();
      ctx.arc(140, 412, 110, 0, Math.PI * 2);
      ctx.arc(1465, 412, 110, 0, Math.PI * 2);
      ctx.clip();
    } else if (currentScene === 'salon') {
      ctx.beginPath();
      ctx.roundRect(475, 92, 300, 240, 18);
      ctx.roundRect(820, 90, 308, 244, 18);
      ctx.roundRect(254, 92, 124, 228, 15);
      ctx.clip();
    }

    const speed = currentScene === 'wake' ? 2.1 : currentScene === 'nyhavn' ? 0.92 : 0.55;
    ctx.fillStyle = '#fffaf0';
    for (const f of flakes) {
      const vx = (22 + Math.sin(now * 0.0012 + f.phase) * 26) * speed * f.z;
      const vy = (62 + f.z * 32) * speed;
      f.x = (f.x - vx * dt + W) % W;
      f.y = (f.y + vy * dt) % H;
      ctx.globalAlpha = Math.min(0.8, f.z * (currentScene === 'nyhavn' ? 0.55 : 0.45));
      ctx.beginPath();
      ctx.arc(f.x, f.y, 0.9 + f.z * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Flickering warm candlelight halos
  if (currentScene === 'cabin') {
    drawCandleGlow(350, 460, 72, now, 1);
    drawCandleGlow(454, 385, 76, now, 2);
    drawCandleGlow(1070, 380, 68, now, 3);
    drawCandleGlow(1148, 418, 62, now, 4);
    drawCandleGlow(1288, 500, 82, now, 5);
  } else if (currentScene === 'salon') {
    drawCandleGlow(704, 305, 68, now, 1);
    drawCandleGlow(756, 280, 68, now, 2);
  }

  rafId = requestAnimationFrame(draw);
}

export function getSceneImage(key) {
  return images[key];
}
