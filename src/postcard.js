/**
 * High-Resolution Keepsake Christmas Postcard PNG Generator (1800x1200)
 */
import { getSceneImage } from './snow.js';

export function downloadPostcard({ players, round1Summary, finalSummary, almondWinner }) {
  const c = document.createElement('canvas');
  c.width = 1800;
  c.height = 1200;
  const ctx = c.getContext('2d');

  // Deep emerald Nordic card base
  ctx.fillStyle = '#071718';
  ctx.fillRect(0, 0, 1800, 1200);

  // Top snowy Nyhavn photo
  const img = getSceneImage('nyhavn') || getSceneImage('salon');
  if (img && img.naturalWidth) {
    const scale = Math.max(1800 / img.naturalWidth, 720 / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (1800 - dw) / 2, (720 - dh) / 2 - 40, dw, dh);
  }

  // Smooth gradient fade into dark emerald footer
  const grad = ctx.createLinearGradient(0, 360, 0, 740);
  grad.addColorStop(0, 'rgba(7, 23, 24, 0)');
  grad.addColorStop(0.65, 'rgba(7, 23, 24, 0.82)');
  grad.addColorStop(1, '#071718');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 360, 1800, 420);

  // Elegant gold border
  ctx.strokeStyle = 'rgba(235, 198, 120, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 1744, 1144);

  // Title block
  ctx.fillStyle = '#f2d38a';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText('DECEMBER 18, 2026   ·   NYHAVN, COPENHAGEN   ·   GLÆDELIG JUL', 80, 610);

  ctx.fillStyle = '#fff6e3';
  ctx.font = '400 112px "Instrument Serif", Georgia, serif';
  ctx.fillText('Christmas on Nyhavn', 76, 728);

  // Horizontal rule
  ctx.fillStyle = 'rgba(235, 198, 120, 0.35)';
  ctx.fillRect(80, 766, 1640, 2);

  // 4 Player Souvenir Columns
  const colW = 1640 / Math.max(1, players.length);
  players.forEach((name, i) => {
    const x = 80 + i * colW;
    const isAlmond = almondWinner === name;

    ctx.fillStyle = '#fff6e3';
    ctx.font = '400 50px "Instrument Serif", Georgia, serif';
    ctx.fillText(name + (isAlmond ? ' ★' : ''), x, 845);

    ctx.fillStyle = '#e7be6c';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText('ALMOST WON', x, 895);

    ctx.fillStyle = '#d7e6e2';
    ctx.font = '500 24px "Inter", sans-serif';
    wrapLine(ctx, round1Summary[name] || 'Mystery Gift', x, 930, colW - 36, 30);

    ctx.fillStyle = '#e7be6c';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText('CUSTOMS LET YOU KEEP', x, 1008);

    ctx.fillStyle = '#fff6e3';
    ctx.font = '600 25px "Inter", sans-serif';
    wrapLine(ctx, finalSummary[name] || 'Cozy Memories', x, 1044, colW - 36, 32);

    if (isAlmond) {
      ctx.fillStyle = '#f7d98c';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText('★ FOUND THE ALMOND', x, 1125);
    }
  });

  const a = document.createElement('a');
  a.download = 'Christmas-on-Nyhavn-2026.png';
  a.href = c.toDataURL('image/png');
  a.click();
}

function wrapLine(ctx, text, x, y, maxW, lineH) {
  const words = String(text).split(' ');
  let line = '';
  let curY = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, curY);
      line = w;
      curY += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
}
