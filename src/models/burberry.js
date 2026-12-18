import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/**
 * Heritage British Tartan Check Luxury Handbag (Burberry-inspired structured satchel)
 * Classic warm camel/black/white/red woven check canvas + espresso leather + gold padlock.
 */
export function burberry() {
  const g = new T.Group();

  // Procedural high-resolution heritage tartan check fabric canvas
  const tc = document.createElement('canvas');
  tc.width = tc.height = 1024;
  const ctx = tc.getContext('2d');

  // Rich warm camel wool/canvas base
  ctx.fillStyle = '#c9a675';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle woven twill diagonal grain
  ctx.strokeStyle = 'rgba(92, 66, 36, 0.08)';
  ctx.lineWidth = 2;
  for (let i = -1024; i < 2048; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 1024, 1024);
    ctx.stroke();
  }

  // Repeat unit: 256px
  const drawStripes = (vertical) => {
    for (let base = 0; base < 1024; base += 256) {
      const bands = [
        [24, 24, 'rgba(20, 18, 16, 0.86)'],
        [56, 20, 'rgba(20, 18, 16, 0.86)'],
        [84, 24, 'rgba(20, 18, 16, 0.86)'],
        [168, 40, 'rgba(247, 242, 232, 0.82)'],
        [184, 8, 'rgba(176, 26, 28, 0.92)'],
      ];
      for (const [offset, width, color] of bands) {
        ctx.fillStyle = color;
        if (vertical) ctx.fillRect(base + offset, 0, width, 1024);
        else ctx.fillRect(0, base + offset, 1024, width);
      }
    }
  };
  drawStripes(true);
  drawStripes(false);

  const plaidTex = new T.CanvasTexture(tc);
  plaidTex.colorSpace = T.SRGBColorSpace;
  plaidTex.wrapS = plaidTex.wrapT = T.RepeatWrapping;
  plaidTex.repeat.set(1.15, 0.85);
  plaidTex.anisotropy = 8;

  const plaidMat = new T.MeshStandardMaterial({
    map: plaidTex,
    roughness: 0.72,
    metalness: 0.04,
  });
  const leather = new T.MeshStandardMaterial({ color: 0x2d1b12, roughness: 0.36, metalness: 0.08 });
  const trim = new T.MeshStandardMaterial({ color: 0x3f2518, roughness: 0.32, metalness: 0.1 });
  const gold = new T.MeshStandardMaterial({ color: 0xe6bf68, roughness: 0.2, metalness: 0.95 });

  // Structured trapezoidal handbag body (slight taper top)
  const body = new T.Mesh(new RoundedBoxGeometry(2.18, 1.56, 0.86, 5, 0.12), plaidMat);
  body.position.y = -0.15;
  g.add(body);

  // Rich dark espresso leather base + side gussets + top collar
  const bottomLeather = new T.Mesh(new RoundedBoxGeometry(2.24, 0.28, 0.92, 4, 0.08), leather);
  bottomLeather.position.y = -0.84;
  g.add(bottomLeather);

  const topCollar = new T.Mesh(new RoundedBoxGeometry(2.12, 0.16, 0.76, 4, 0.05), leather);
  topCollar.position.y = 0.62;
  g.add(topCollar);

  // Decorative vertical leather belting straps front & back
  for (const sz of [-1, 1]) {
    for (const sx of [-0.56, 0.56]) {
      const strap = new T.Mesh(new RoundedBoxGeometry(0.14, 1.54, 0.05, 2, 0.015), trim);
      strap.position.set(sx, -0.14, sz * 0.435);
      g.add(strap);

      // Gold D-ring anchor plates at top of straps
      const plate = new T.Mesh(new RoundedBoxGeometry(0.17, 0.16, 0.06, 2, 0.018), gold);
      plate.position.set(sx, 0.52, sz * 0.44);
      g.add(plate);

      const stud = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.07, 12), gold);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(sx, 0.52, sz * 0.45);
      g.add(stud);
    }

    // Horizontal cinch belt across top front
    const belt = new T.Mesh(new RoundedBoxGeometry(2.22, 0.11, 0.045, 2, 0.015), leather);
    belt.position.set(0, 0.34, sz * 0.44);
    g.add(belt);
  }

  // Front gold signature buckle & dangling padlock charm
  const buckle = new T.Mesh(new RoundedBoxGeometry(0.32, 0.17, 0.07, 2, 0.02), gold);
  buckle.position.set(0, 0.34, 0.46);
  g.add(buckle);

  // Gold logo plaque at upper center front
  const pc = document.createElement('canvas');
  pc.width = 512;
  pc.height = 160;
  const pctx = pc.getContext('2d');
  pctx.fillStyle = '#2d1b12';
  pctx.fillRect(0, 0, 512, 160);
  pctx.strokeStyle = '#e6bf68';
  pctx.lineWidth = 6;
  pctx.strokeRect(10, 10, 492, 140);
  pctx.fillStyle = '#f3d488';
  pctx.font = '700 48px Georgia, serif';
  pctx.textAlign = 'center';
  pctx.fillText('B U R B E R R Y', 256, 86);
  pctx.font = '600 22px Arial, sans-serif';
  pctx.fillText('LONDON  ·  HERITAGE', 256, 124);
  const plaqueTex = new T.CanvasTexture(pc);
  plaqueTex.colorSpace = T.SRGBColorSpace;
  const plaque = new T.Mesh(
    new T.PlaneGeometry(0.56, 0.175),
    new T.MeshStandardMaterial({ map: plaqueTex, roughness: 0.3, metalness: 0.25 })
  );
  plaque.position.set(0, 0.08, 0.438);
  g.add(plaque);

  // Rolled leather arch handles (front and back)
  const handleCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.56, 0.56, 0),
    new T.Vector3(-0.52, 1.05, 0),
    new T.Vector3(-0.22, 1.32, 0),
    new T.Vector3(0.22, 1.32, 0),
    new T.Vector3(0.52, 1.05, 0),
    new T.Vector3(0.56, 0.56, 0),
  ]);
  const handleGeo = new T.TubeGeometry(handleCurve, 32, 0.055, 14, false);
  for (const sz of [-1, 1]) {
    const h = new T.Mesh(handleGeo, leather);
    h.position.z = sz * 0.34;
    g.add(h);
  }

  // Hanging leather clochette & gold padlock charm on right front handle
  const charm = new T.Group();
  charm.position.set(0.56, 0.54, 0.44);
  const tether = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.36, 8), leather);
  tether.position.y = -0.18;
  charm.add(tether);
  const lockBody = new T.Mesh(new RoundedBoxGeometry(0.18, 0.22, 0.075, 2, 0.018), gold);
  lockBody.position.y = -0.44;
  charm.add(lockBody);
  const shackle = new T.Mesh(new T.TorusGeometry(0.055, 0.015, 8, 20, Math.PI), gold);
  shackle.position.y = -0.33;
  charm.add(shackle);
  g.add(charm);

  // Four gold protective feet on bottom
  for (const sx of [-0.82, 0.82]) {
    for (const sz of [-0.28, 0.28]) {
      const foot = new T.Mesh(new T.CylinderGeometry(0.05, 0.065, 0.07, 16), gold);
      foot.position.set(sx, -1.0, sz);
      g.add(foot);
    }
  }

  g.userData.tick = (t) => {
    charm.rotation.z = Math.sin(t * 1.9) * 0.07;
  };
  return g;
}
