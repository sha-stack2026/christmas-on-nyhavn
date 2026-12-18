import * as T from 'three';

/**
 * 18k Yellow Gold & Emerald Sunburst Rolex Day-Date 40
 * Floating museum-grade procedural 3D luxury watch with ticking sweep hand.
 */
export function rolex() {
  const g = new T.Group();
  const gold = new T.MeshStandardMaterial({ color: 0xe6be6a, roughness: 0.19, metalness: 0.96 });
  const brushedGold = new T.MeshStandardMaterial({ color: 0xd9ae57, roughness: 0.34, metalness: 0.92 });
  const darkGold = new T.MeshStandardMaterial({ color: 0x9b7428, roughness: 0.42, metalness: 0.85 });

  // Build crisp emerald sunburst dial texture
  const dc = document.createElement('canvas');
  dc.width = dc.height = 1024;
  const ctx = dc.getContext('2d');
  const cx = 512, cy = 512;
  const grad = ctx.createRadialGradient(cx - 40, cy - 60, 24, cx, cy, 480);
  grad.addColorStop(0, '#0f7348');
  grad.addColorStop(0.55, '#074e31');
  grad.addColorStop(1, '#032919');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle sunburst rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 180; i++) {
    ctx.rotate((Math.PI * 2) / 180);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130,255,190,0.035)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, -2, 480, 4);
  }
  ctx.restore();

  // Outer minute railroad track
  ctx.strokeStyle = 'rgba(242, 212, 138, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 438, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isFive = i % 5 === 0;
    ctx.strokeStyle = isFive ? '#f8dc91' : 'rgba(242,212,138,0.55)';
    ctx.lineWidth = isFive ? 6 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (isFive ? 402 : 418), cy + Math.sin(a) * (isFive ? 402 : 418));
    ctx.lineTo(cx + Math.cos(a) * 438, cy + Math.sin(a) * 438);
    ctx.stroke();
  }

  // Day arc window at 12 o'clock
  ctx.fillStyle = '#faf5e8';
  ctx.beginPath();
  ctx.arc(cx, cy, 342, -Math.PI * 0.63, -Math.PI * 0.37);
  ctx.arc(cx, cy, 275, -Math.PI * 0.37, -Math.PI * 0.63, true);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d7ac54';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#151916';
  ctx.font = '700 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('F R I D A Y', cx, 214);

  // Date window at 3 o'clock
  ctx.fillStyle = '#faf5e8';
  ctx.fillRect(722, 466, 118, 92);
  ctx.strokeStyle = '#e0b75e';
  ctx.lineWidth = 6;
  ctx.strokeRect(722, 466, 118, 92);
  ctx.fillStyle = '#121512';
  ctx.font = 'bold 62px Georgia, serif';
  ctx.fillText('18', 781, 533);

  // Crown emblem + typography
  ctx.fillStyle = '#f4d382';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('♛', cx, 324);
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('R O L E X', cx, 382);
  ctx.font = '600 22px Arial, sans-serif';
  ctx.fillStyle = '#e6c574';
  ctx.fillText('OYSTER PERPETUAL', cx, 418);
  ctx.fillText('DAY-DATE', cx, 448);

  ctx.font = '600 20px Arial, sans-serif';
  ctx.fillStyle = 'rgba(242,216,149,0.9)';
  ctx.fillText('SUPERLATIVE CHRONOMETER', cx, 676);
  ctx.fillText('OFFICIALLY CERTIFIED', cx, 704);
  ctx.font = '600 18px Arial, sans-serif';
  ctx.fillText('NYHAVN EDITION', cx, 742);

  const dialTex = new T.CanvasTexture(dc);
  dialTex.colorSpace = T.SRGBColorSpace;
  dialTex.anisotropy = 8;

  // Watch head container tilted slightly for hero display
  const head = new T.Group();
  head.position.set(0, 0.22, 0.54);
  g.add(head);

  // Case body & lugs
  const caseCyl = new T.Mesh(new T.CylinderGeometry(0.95, 0.92, 0.34, 64), gold);
  caseCyl.rotation.x = Math.PI / 2;
  head.add(caseCyl);

  const caseBack = new T.Mesh(new T.CylinderGeometry(0.86, 0.78, 0.14, 48), brushedGold);
  caseBack.rotation.x = Math.PI / 2;
  caseBack.position.z = -0.2;
  head.add(caseBack);

  // Four sculpted tapered lugs nestled cleanly around the case
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const lug = new T.Mesh(new T.BoxGeometry(0.22, 0.44, 0.24), brushedGold);
      lug.position.set(sx * 0.46, sy * 0.88, -0.04);
      lug.rotation.z = sx * sy * -0.22;
      lug.rotation.x = sy * 0.24;
      head.add(lug);
    }
  }

  // Signature 48-facet fluted 18k gold bezel
  const bezelBase = new T.Mesh(new T.TorusGeometry(0.89, 0.105, 16, 72), gold);
  bezelBase.position.z = 0.16;
  head.add(bezelBase);

  const fluteGeo = new T.BoxGeometry(0.042, 0.14, 0.085);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const f = new T.Mesh(fluteGeo, i % 2 === 0 ? gold : brushedGold);
    f.position.set(Math.cos(a) * 0.89, Math.sin(a) * 0.89, 0.19);
    f.rotation.z = a + Math.PI / 2;
    head.add(f);
  }

  // Emerald sunburst dial face
  const dial = new T.Mesh(
    new T.CircleGeometry(0.81, 64),
    new T.MeshStandardMaterial({ map: dialTex, roughness: 0.28, metalness: 0.25 })
  );
  dial.position.z = 0.175;
  head.add(dial);

  // Raised 3D gold baton hour markers (skip 12 and 3 windows)
  for (let i = 0; i < 12; i++) {
    if (i === 0 || i === 3) continue;
    const a = Math.PI / 2 - (i / 12) * Math.PI * 2;
    const marker = new T.Mesh(new T.BoxGeometry(0.045, 0.145, 0.028), gold);
    marker.position.set(Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0.192);
    marker.rotation.z = a - Math.PI / 2;
    head.add(marker);
  }

  // Hands (Hour, Minute, Animated Sweeping Second)
  const hourPivot = new T.Group();
  hourPivot.position.z = 0.21;
  hourPivot.rotation.z = Math.PI * 0.34; // ~10:10 luxury watch display angle
  const hourHand = new T.Mesh(new T.BoxGeometry(0.055, 0.44, 0.016), gold);
  hourHand.position.y = 0.16;
  hourPivot.add(hourHand);
  head.add(hourPivot);

  const minPivot = new T.Group();
  minPivot.position.z = 0.228;
  minPivot.rotation.z = -Math.PI * 0.32;
  const minHand = new T.Mesh(new T.BoxGeometry(0.04, 0.63, 0.015), gold);
  minHand.position.y = 0.24;
  minPivot.add(minHand);
  head.add(minPivot);

  const secPivot = new T.Group();
  secPivot.position.z = 0.244;
  const secHand = new T.Mesh(new T.BoxGeometry(0.015, 0.78, 0.01), gold);
  secHand.position.y = 0.22;
  secPivot.add(secHand);
  head.add(secPivot);

  const centerPin = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.05, 24), gold);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.235;
  head.add(centerPin);

  // Sapphire crystal + Cyclops date magnifier bubble
  const crystal = new T.Mesh(
    new T.CylinderGeometry(0.82, 0.82, 0.03, 64),
    new T.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1,
      reflectivity: 1,
    })
  );
  crystal.rotation.x = Math.PI / 2;
  crystal.position.z = 0.265;
  head.add(crystal);

  const cyclops = new T.Mesh(
    new T.SphereGeometry(0.14, 24, 16),
    new T.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      clearcoat: 1,
    })
  );
  cyclops.scale.set(1.1, 0.85, 0.35);
  cyclops.position.set(0.45, 0.0, 0.282);
  head.add(cyclops);

  // Fluted winding crown at 3 o'clock
  const crown = new T.Mesh(new T.CylinderGeometry(0.135, 0.135, 0.16, 20), gold);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(1.02, 0, 0);
  head.add(crown);

  // President 3-link 18k gold bracelet — tight, flush interlocking links
  const linkCount = 38;
  for (let i = 0; i < linkCount; i++) {
    const theta = (i / linkCount) * Math.PI * 2;
    const y = Math.cos(theta) * 1.44 - 0.14;
    const z = Math.sin(theta) * 0.94 - 0.36;
    if (z > 0.22 && Math.abs(y - 0.22) < 0.86) continue;

    const linkGroup = new T.Group();
    linkGroup.position.set(0, y, z);
    const dy = -Math.sin(theta) * 1.44;
    const dz = Math.cos(theta) * 0.94;
    linkGroup.rotation.x = Math.atan2(dy, dz);

    // Three flush semi-circular President links (polished center, brushed outer)
    const centerLink = new T.Mesh(new T.CylinderGeometry(0.115, 0.115, 0.34, 16), gold);
    centerLink.rotation.z = Math.PI / 2;
    linkGroup.add(centerLink);

    for (const sx of [-1, 1]) {
      const sideLink = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.25, 16), brushedGold);
      sideLink.rotation.z = Math.PI / 2;
      sideLink.position.x = sx * 0.31;
      linkGroup.add(sideLink);
    }
    const pin = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 0.88, 10), darkGold);
    pin.rotation.z = Math.PI / 2;
    linkGroup.add(pin);

    g.add(linkGroup);
  }

  g.rotation.y = -0.3;
  g.userData.tick = (t) => {
    secPivot.rotation.z = -t * (Math.PI * 2) / 14;
  };
  return g;
}
