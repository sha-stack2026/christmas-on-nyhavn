import * as T from 'three';

/**
 * The $5 Chick-fil-A Consolation Gift Card — presented with deadpan museum reverence.
 */
export function chickfila() {
  const g = new T.Group();
  const w = 2.0, h = 1.26, r = 0.085;
  const outline = new T.Shape();
  outline.moveTo(-w / 2 + r, -h / 2);
  for (let i = 0; i < 4; i++) {
    const x = [1, 1, -1, -1][i] * (w / 2 - r);
    const y = [-1, 1, 1, -1][i] * (h / 2 - r);
    outline.absarc(x, y, r, (i - 1) * Math.PI / 2, i * Math.PI / 2, false);
  }

  const core = new T.ExtrudeGeometry(outline, {
    steps: 1,
    depth: 0.022,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelThickness: 0.004,
    bevelSize: 0.004,
  });
  const edge = new T.Mesh(core, new T.MeshStandardMaterial({ color: 0xf4ecec, roughness: 0.3, metalness: 0.15 }));
  edge.position.z = -0.011;
  g.add(edge);

  const geo = new T.ShapeGeometry(outline, 28);
  const uv = geo.attributes.uv;
  const po = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / w + 0.5, po.getY(i) / h + 0.5);

  // Front face
  const fc = document.createElement('canvas');
  fc.width = 1280;
  fc.height = 806;
  const ctx = fc.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 1280, 806);
  bg.addColorStop(0, '#dd0031');
  bg.addColorStop(1, '#a90024');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 806);

  // Subtle glossy diagonal sheen band
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(760, 0);
  ctx.lineTo(420, 806);
  ctx.lineTo(0, 806);
  ctx.closePath();
  ctx.fill();

  // Crisp inner white border
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 34, 1212, 738);

  // Top badge
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '700 30px Arial, sans-serif';
  ctx.fillText('CONSOLATION  EDITION   ·   MY PLEASURE', 74, 114);

  // Big bold Chick-fil-A style script title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 118px Georgia, serif';
  ctx.fillText('Chick-fil-A', 72, 290);

  // Giant $5 circle badge
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(1054, 248, 134, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8002b';
  ctx.font = '900 128px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('$5', 1054, 290);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3f5';
  ctx.font = '600 44px Georgia, serif';
  ctx.fillText('Good for one chicken sandwich.', 74, 468);
  ctx.fillStyle = 'rgba(255,240,242,0.85)';
  ctx.font = '500 34px Arial, sans-serif';
  ctx.fillText('(Waffle fries sold separately. Closed Sundays.)', 74, 534);

  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(74, 628, 1132, 3);
  ctx.fillStyle = '#ffdfe5';
  ctx.font = '700 28px monospace';
  ctx.fillText('TAX NOT INCLUDED  ·  NO ROLEX FOUND', 74, 704);

  const frontTex = new T.CanvasTexture(fc);
  frontTex.colorSpace = T.SRGBColorSpace;
  frontTex.anisotropy = 8;

  // Back face
  const bc = document.createElement('canvas');
  bc.width = 1280;
  bc.height = 806;
  const bctx = bc.getContext('2d');
  bctx.fillStyle = '#f8f5f2';
  bctx.fillRect(0, 0, 1280, 806);
  bctx.fillStyle = '#1b1a1c';
  bctx.fillRect(0, 84, 1280, 146);
  bctx.fillStyle = '#a90024';
  bctx.font = 'bold 46px Georgia, serif';
  bctx.fillText('You were SO close to keeping luxury.', 78, 360);
  bctx.fillStyle = '#444';
  bctx.font = '500 30px Arial, sans-serif';
  bctx.fillText('Redeemable only in your imagination · Julehygge Sync V2', 78, 434);
  bctx.fillStyle = '#111';
  for (let x = 78; x < 680; ) {
    const bw = 4 + Math.floor(Math.random() * 12);
    bctx.fillRect(x, 535, bw, 150);
    x += bw + 6;
  }
  bctx.font = '700 34px monospace';
  bctx.fillText('PIN: 0005  ·  VALUE $5.00', 740, 624);

  const backTex = new T.CanvasTexture(bc);
  backTex.colorSpace = T.SRGBColorSpace;

  const makeFace = (tex, side) => {
    const m = new T.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const mesh = new T.Mesh(geo, m);
    mesh.position.z = side * 0.0155;
    mesh.rotation.y = side < 0 ? Math.PI : 0;
    g.add(mesh);
  };
  makeFace(frontTex, 1);
  makeFace(backTex, -1);

  return g;
}
