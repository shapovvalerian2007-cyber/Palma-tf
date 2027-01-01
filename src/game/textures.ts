import * as THREE from 'three';

export interface ProceduralTextures {
  road: THREE.CanvasTexture;
  highway: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  skyscraper: THREE.CanvasTexture;
  stuccoHouse: THREE.CanvasTexture;
  brickBuilding: THREE.CanvasTexture;
  interiorFloor: THREE.CanvasTexture;
  protagonistFace: THREE.CanvasTexture;
  hulkBossFace: THREE.CanvasTexture;
  protagonistTorso: THREE.CanvasTexture;
  protagonistSleevePatch: THREE.CanvasTexture;
  roadBump: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  stuccoBump: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
  dispose: () => void;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createSignTexture(title: string, bgHex: string, textHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = textHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = textHex;
  ctx.font = 'bold 54px Oswald, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextures {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // 1. Asphalt Road Texture
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 512;
  roadCanvas.height = 512;
  const rctx = roadCanvas.getContext('2d')!;
  rctx.fillStyle = '#23262d';
  rctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 28 + Math.floor(Math.random() * 26);
    rctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    rctx.fillRect(x, y, 2, 2);
  }
  rctx.fillStyle = '#eab308';
  rctx.fillRect(248, 0, 5, 512);
  rctx.fillRect(259, 0, 5, 512);
  rctx.fillStyle = '#d4d4d8';
  for (let y = 16; y < 512; y += 64) {
    rctx.fillRect(126, y, 4, 34);
    rctx.fillRect(382, y, 4, 34);
  }
  rctx.fillStyle = '#3f3f46';
  rctx.fillRect(0, 0, 14, 512);
  rctx.fillRect(498, 0, 14, 512);
  const road = configureTexture(roadCanvas, maxAniso, 1, 1);
  road.wrapS = THREE.RepeatWrapping;
  road.wrapT = THREE.RepeatWrapping;

  // 1b. 6-Lane Expressway Highway Texture (3 lanes per direction + shoulder lines + center barrier markings)
  const hwCanvas = document.createElement('canvas');
  hwCanvas.width = 512;
  hwCanvas.height = 512;
  const hctx = hwCanvas.getContext('2d')!;
  hctx.fillStyle = '#1b1f26';
  hctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 22 + Math.floor(Math.random() * 24);
    hctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    hctx.fillRect(x, y, 2, 2);
  }
  // Asphalt outer shoulders
  hctx.fillStyle = '#2d333d';
  hctx.fillRect(0, 0, 32, 512);
  hctx.fillRect(480, 0, 32, 512);
  // Crisp white shoulder edge lines
  hctx.fillStyle = '#f1f5f9';
  hctx.fillRect(32, 0, 5, 512);
  hctx.fillRect(475, 0, 5, 512);
  // Yellow median edge lines
  hctx.fillStyle = '#facc15';
  hctx.fillRect(236, 0, 5, 512);
  hctx.fillRect(271, 0, 5, 512);
  // Concrete median center strip
  hctx.fillStyle = '#64748b';
  hctx.fillRect(241, 0, 30, 512);
  // Dashed lane lines (3 lanes each side)
  hctx.fillStyle = '#e2e8f0';
  for (let y = 18; y < 512; y += 72) {
    hctx.fillRect(102, y, 4, 34);
    hctx.fillRect(169, y, 4, 34);
    hctx.fillRect(339, y, 4, 34);
    hctx.fillRect(406, y, 4, 34);
  }
  const highway = configureTexture(hwCanvas, maxAniso, 1, 1);
  highway.wrapS = THREE.RepeatWrapping;
  highway.wrapT = THREE.RepeatWrapping;

  // 2. Sidewalk Concrete
  const swCanvas = document.createElement('canvas');
  swCanvas.width = 256;
  swCanvas.height = 256;
  const swCtx = swCanvas.getContext('2d')!;
  swCtx.fillStyle = '#9ca3af';
  swCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    swCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    swCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  swCtx.strokeStyle = '#6b7280';
  swCtx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    swCtx.beginPath();
    swCtx.moveTo(i, 0);
    swCtx.lineTo(i, 256);
    swCtx.stroke();
    swCtx.beginPath();
    swCtx.moveTo(0, i);
    swCtx.lineTo(256, i);
    swCtx.stroke();
  }
  const sidewalk = configureTexture(swCanvas, maxAniso, 38, 38);

  // 3. Grass
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 256;
  grassCanvas.height = 256;
  const gCtx = grassCanvas.getContext('2d')!;
  gCtx.fillStyle = '#4d7c43';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3800; i++) {
    gCtx.fillStyle = Math.random() > 0.5 ? '#5a8e4e' : '#3f6a37';
    gCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const grass = configureTexture(grassCanvas, maxAniso, 12, 12);

  // 4. Beach Sand
  const sandCanvas = document.createElement('canvas');
  sandCanvas.width = 256;
  sandCanvas.height = 256;
  const sCtx = sandCanvas.getContext('2d')!;
  sCtx.fillStyle = '#e4c992';
  sCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    sCtx.fillStyle = Math.random() > 0.5 ? '#edd7a6' : '#d6b67c';
    sCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sand = configureTexture(sandCanvas, maxAniso, 14, 14);

  // 5. Skyscraper Glass Grid (richer reflections & mullions)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 256;
  skyCanvas.height = 512;
  const skCtx = skyCanvas.getContext('2d')!;
  skCtx.fillStyle = '#1e293b';
  skCtx.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 504; y += 26) {
    skCtx.fillStyle = '#0f172a';
    skCtx.fillRect(0, y - 4, 256, 4);
    for (let x = 10; x < 246; x += 28) {
      const lit = Math.random() > 0.3;
      skCtx.fillStyle = lit ? '#60a5fa' : '#334155';
      skCtx.fillRect(x, y, 20, 18);
      if (lit) {
        skCtx.fillStyle = 'rgba(255, 245, 200, 0.42)';
        skCtx.fillRect(x + 2, y + 2, 9, 7);
      }
    }
  }
  const skyscraper = configureTexture(skyCanvas, maxAniso, 1, 1);

  // 6. Stucco House Facade
  const stCanvas = document.createElement('canvas');
  stCanvas.width = 256;
  stCanvas.height = 256;
  const stCtx = stCanvas.getContext('2d')!;
  stCtx.fillStyle = '#e7dcc8';
  stCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    stCtx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.04)';
    stCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  stCtx.fillStyle = '#3f2e21';
  stCtx.fillRect(0, 224, 256, 32);
  stCtx.fillStyle = '#1f2937';
  stCtx.fillRect(28, 68, 52, 64);
  stCtx.fillRect(176, 68, 52, 64);
  stCtx.fillStyle = '#93c5fd';
  stCtx.fillRect(34, 74, 18, 24);
  stCtx.fillRect(56, 74, 18, 24);
  stCtx.fillRect(182, 74, 18, 24);
  stCtx.fillRect(204, 74, 18, 24);
  const stuccoHouse = configureTexture(stCanvas, maxAniso, 1, 1);

  // 7. Brick Commercial Building
  const brCanvas = document.createElement('canvas');
  brCanvas.width = 256;
  brCanvas.height = 256;
  const brCtx = brCanvas.getContext('2d')!;
  brCtx.fillStyle = '#8d4b3b';
  brCtx.fillRect(0, 0, 256, 256);
  brCtx.strokeStyle = '#6d372a';
  brCtx.lineWidth = 1;
  for (let y = 0; y < 256; y += 16) {
    brCtx.beginPath();
    brCtx.moveTo(0, y);
    brCtx.lineTo(256, y);
    brCtx.stroke();
  }
  for (let y = 24; y < 180; y += 68) {
    for (let x = 24; x < 220; x += 64) {
      brCtx.fillStyle = '#1e293b';
      brCtx.fillRect(x, y, 38, 44);
      brCtx.fillStyle = '#bae6fd';
      brCtx.fillRect(x + 4, y + 4, 30, 36);
    }
  }
  const brickBuilding = configureTexture(brCanvas, maxAniso, 1, 1);

  // 8. Interior Tile / Marble Floor
  const intCanvas = document.createElement('canvas');
  intCanvas.width = 256;
  intCanvas.height = 256;
  const iCtx = intCanvas.getContext('2d')!;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      iCtx.fillStyle = ((x + y) / 32) % 2 === 0 ? '#d6d3d1' : '#a8a29e';
      iCtx.fillRect(x, y, 32, 32);
    }
  }
  const interiorFloor = configureTexture(intCanvas, maxAniso, 4, 4);

  // 9. Protagonist Face Texture (instant crisp facial fallback + clean photo overlay)
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 256;
  faceCanvas.height = 256;
  const fCtx = faceCanvas.getContext('2d')!;
  const drawFallbackFace = () => {
    fCtx.fillStyle = '#d6a48a';
    fCtx.fillRect(0, 0, 256, 256);
    // Subtle cheek & forehead shading
    const shGrad = fCtx.createRadialGradient(128, 122, 30, 128, 128, 145);
    shGrad.addColorStop(0, '#e3b89e');
    shGrad.addColorStop(1, '#ba8368');
    fCtx.fillStyle = shGrad;
    fCtx.fillRect(0, 0, 256, 256);
    // Eyebrows
    fCtx.fillStyle = '#475569';
    fCtx.fillRect(56, 86, 52, 12);
    fCtx.fillRect(148, 86, 52, 12);
    // Eyes
    fCtx.fillStyle = '#f8fafc';
    fCtx.fillRect(62, 108, 40, 18);
    fCtx.fillRect(154, 108, 40, 18);
    fCtx.fillStyle = '#1e293b';
    fCtx.fillRect(76, 110, 14, 14);
    fCtx.fillRect(168, 110, 14, 14);
    // Nose bridge & shadow
    fCtx.fillStyle = '#b98268';
    fCtx.fillRect(118, 118, 20, 46);
    fCtx.fillStyle = '#9c6851';
    fCtx.fillRect(110, 158, 36, 10);
    // Slight confident smile
    fCtx.strokeStyle = '#7c4538';
    fCtx.lineWidth = 7;
    fCtx.lineCap = 'round';
    fCtx.beginPath();
    fCtx.moveTo(90, 194);
    fCtx.quadraticCurveTo(128, 210, 166, 192);
    fCtx.stroke();
  };
  drawFallbackFace();
  const protagonistFace = configureTexture(faceCanvas, maxAniso, 1, 1);

  const img = new Image();
  img.src = '/assets/aistudio/i-13_9f1f6511.jpeg';
  img.onload = () => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const sx = img.width * 0.36;
    const sy = img.height * 0.04;
    const sw = img.width * 0.25;
    const sh = img.height * 0.36;
    fCtx.fillStyle = '#cfa087';
    fCtx.fillRect(0, 0, 256, 256);
    fCtx.save();
    fCtx.beginPath();
    fCtx.ellipse(128, 128, 118, 124, 0, 0, Math.PI * 2);
    fCtx.clip();
    fCtx.drawImage(img, sx, sy, sw, sh, 8, 6, 240, 244);
    fCtx.restore();
    const grad = fCtx.createRadialGradient(128, 128, 84, 128, 128, 128);
    grad.addColorStop(0, 'rgba(207, 160, 135, 0)');
    grad.addColorStop(1, 'rgba(207, 160, 135, 0.9)');
    fCtx.fillStyle = grad;
    fCtx.fillRect(0, 0, 256, 256);
    protagonistFace.needsUpdate = true;
  };
  img.onerror = () => {
    // Keep crisp fallback face drawn above
    protagonistFace.needsUpdate = true;
  };

  // 10. Protagonist Navy Half-Zip Sweater Torso Texture
  const torsoCanvas = document.createElement('canvas');
  torsoCanvas.width = 256;
  torsoCanvas.height = 256;
  const tCtx = torsoCanvas.getContext('2d')!;
  tCtx.fillStyle = '#0f172a';
  tCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    tCtx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.08)';
    tCtx.fillRect(0, y, 256, 2);
  }
  tCtx.fillStyle = '#cfa087';
  tCtx.beginPath();
  tCtx.moveTo(106, 0);
  tCtx.lineTo(150, 0);
  tCtx.lineTo(128, 76);
  tCtx.closePath();
  tCtx.fill();
  tCtx.strokeStyle = '#94a3b8';
  tCtx.lineWidth = 4;
  tCtx.beginPath();
  tCtx.moveTo(106, 0);
  tCtx.lineTo(128, 76);
  tCtx.lineTo(150, 0);
  tCtx.stroke();
  tCtx.beginPath();
  tCtx.moveTo(128, 76);
  tCtx.lineTo(128, 128);
  tCtx.stroke();
  tCtx.fillStyle = '#cbd5e1';
  tCtx.fillRect(123, 74, 10, 14);
  tCtx.strokeStyle = '#dc2626';
  tCtx.lineWidth = 4;
  tCtx.beginPath();
  tCtx.moveTo(176, 86);
  tCtx.lineTo(202, 118);
  tCtx.lineTo(176, 150);
  tCtx.lineTo(150, 118);
  tCtx.closePath();
  tCtx.stroke();
  tCtx.fillStyle = '#dc2626';
  tCtx.font = 'bold 18px sans-serif';
  tCtx.textAlign = 'center';
  tCtx.fillText('J.E', 176, 124);
  const protagonistTorso = configureTexture(torsoCanvas, maxAniso, 1, 1);

  // 11. Left Sleeve with US Flag Patch
  const sleeveCanvas = document.createElement('canvas');
  sleeveCanvas.width = 128;
  sleeveCanvas.height = 128;
  const slCtx = sleeveCanvas.getContext('2d')!;
  slCtx.fillStyle = '#0f172a';
  slCtx.fillRect(0, 0, 128, 128);
  slCtx.fillStyle = '#f8fafc';
  slCtx.fillRect(36, 40, 56, 34);
  slCtx.fillStyle = '#dc2626';
  for (let i = 0; i < 7; i += 2) {
    slCtx.fillRect(36, 40 + i * 5, 56, 3);
  }
  slCtx.fillStyle = '#1d4ed8';
  slCtx.fillRect(36, 40, 24, 18);
  slCtx.strokeStyle = '#fbbf24';
  slCtx.lineWidth = 2;
  slCtx.strokeRect(36, 40, 56, 34);
  const protagonistSleevePatch = configureTexture(sleeveCanvas, maxAniso, 1, 1);

  // 11. Procedural Relief / Bump Maps for rich PBR surface lighting
  const roadBumpCanvas = document.createElement('canvas');
  roadBumpCanvas.width = 256;
  roadBumpCanvas.height = 256;
  const rbCtx = roadBumpCanvas.getContext('2d')!;
  rbCtx.fillStyle = '#808080';
  rbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const v = 96 + Math.floor(Math.random() * 68);
    rbCtx.fillStyle = `rgb(${v},${v},${v})`;
    rbCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const roadBump = new THREE.CanvasTexture(roadBumpCanvas);
  roadBump.wrapS = THREE.RepeatWrapping;
  roadBump.wrapT = THREE.RepeatWrapping;
  roadBump.repeat.set(2, 6);
  roadBump.anisotropy = Math.min(8, maxAniso);

  const brickBumpCanvas = document.createElement('canvas');
  brickBumpCanvas.width = 256;
  brickBumpCanvas.height = 256;
  const bbCtx = brickBumpCanvas.getContext('2d')!;
  bbCtx.fillStyle = '#b4b4b4';
  bbCtx.fillRect(0, 0, 256, 256);
  bbCtx.strokeStyle = '#383838';
  bbCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 16) {
    bbCtx.beginPath();
    bbCtx.moveTo(0, y);
    bbCtx.lineTo(256, y);
    bbCtx.stroke();
    const off = ((y / 16) % 2) * 16;
    for (let x = off; x < 256; x += 32) {
      bbCtx.beginPath();
      bbCtx.moveTo(x, y);
      bbCtx.lineTo(x, y + 16);
      bbCtx.stroke();
    }
  }
  // Recess windows deep in bump map
  bbCtx.fillStyle = '#181818';
  for (let y = 24; y < 180; y += 68) {
    for (let x = 24; x < 220; x += 64) {
      bbCtx.fillRect(x, y, 38, 44);
    }
  }
  const brickBump = new THREE.CanvasTexture(brickBumpCanvas);
  brickBump.wrapS = THREE.RepeatWrapping;
  brickBump.wrapT = THREE.RepeatWrapping;

  const stuccoBumpCanvas = document.createElement('canvas');
  stuccoBumpCanvas.width = 128;
  stuccoBumpCanvas.height = 128;
  const stbCtx = stuccoBumpCanvas.getContext('2d')!;
  stbCtx.fillStyle = '#808080';
  stbCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 3600; i++) {
    const v = 104 + Math.floor(Math.random() * 52);
    stbCtx.fillStyle = `rgb(${v},${v},${v})`;
    stbCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const stuccoBump = new THREE.CanvasTexture(stuccoBumpCanvas);
  stuccoBump.wrapS = THREE.RepeatWrapping;
  stuccoBump.wrapT = THREE.RepeatWrapping;

  const swBumpCanvas = document.createElement('canvas');
  swBumpCanvas.width = 128;
  swBumpCanvas.height = 128;
  const swbCtx = swBumpCanvas.getContext('2d')!;
  swbCtx.fillStyle = '#b0b0b0';
  swbCtx.fillRect(0, 0, 128, 128);
  swbCtx.strokeStyle = '#303030';
  swbCtx.lineWidth = 3;
  for (let i = 0; i <= 128; i += 32) {
    swbCtx.beginPath();
    swbCtx.moveTo(i, 0);
    swbCtx.lineTo(i, 128);
    swbCtx.stroke();
    swbCtx.beginPath();
    swbCtx.moveTo(0, i);
    swbCtx.lineTo(128, i);
    swbCtx.stroke();
  }
  const sidewalkBump = new THREE.CanvasTexture(swBumpCanvas);
  sidewalkBump.wrapS = THREE.RepeatWrapping;
  sidewalkBump.wrapT = THREE.RepeatWrapping;
  sidewalkBump.repeat.set(38, 38);

  // 12. Tileable Ocean Wave Normal Map (multi-octave sinusoidal ripple field)
  const wSize = 256;
  const wCanvas = document.createElement('canvas');
  wCanvas.width = wSize;
  wCanvas.height = wSize;
  const wCtx = wCanvas.getContext('2d')!;
  const wImg = wCtx.createImageData(wSize, wSize);
  const wData = wImg.data;
  const TAU = Math.PI * 2;
  for (let y = 0; y < wSize; y++) {
    const v = (y / wSize) * TAU;
    for (let x = 0; x < wSize; x++) {
      const u = (x / wSize) * TAU;
      // Analytical partial derivatives of seamless layered wave field
      const dhdx =
        Math.cos(u * 3 + v * 1) * 0.42 +
        Math.cos(u * 5 - v * 2) * 0.28 +
        Math.cos(u * 7 + v * 4) * 0.18 +
        Math.cos(u * 11 - v * 6) * 0.12;
      const dhdy =
        Math.cos(v * 3 + u * 2) * 0.36 +
        Math.cos(v * 5 - u * 3) * 0.26 +
        Math.cos(v * 9 + u * 2) * 0.16 +
        Math.cos(v * 13 - u * 5) * 0.10;
      const nx = -dhdx * 0.45;
      const ny = -dhdy * 0.45;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      const idx = (y * wSize + x) * 4;
      wData[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      wData[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      wData[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      wData[idx + 3] = 255;
    }
  }
  wCtx.putImageData(wImg, 0, 0);
  const waterNormal = new THREE.CanvasTexture(wCanvas);
  waterNormal.wrapS = THREE.RepeatWrapping;
  waterNormal.wrapT = THREE.RepeatWrapping;
  waterNormal.repeat.set(95, 95);
  waterNormal.anisotropy = Math.min(8, maxAniso);

  // 13. Green Giant Boss Face Texture (real universal JPEG crop converted from user upload)
  const hCanvas = document.createElement('canvas');
  hCanvas.width = 256;
  hCanvas.height = 256;
  const hCtx = hCanvas.getContext('2d')!;
  hCtx.fillStyle = '#5c7c32';
  hCtx.fillRect(0, 0, 256, 256);
  // Subtle fallback muscular face features until photo loads
  hCtx.fillStyle = '#4a6427';
  hCtx.fillRect(58, 86, 52, 16);
  hCtx.fillRect(146, 86, 52, 16);
  hCtx.fillStyle = '#1f2937';
  hCtx.fillRect(72, 108, 24, 18);
  hCtx.fillRect(160, 108, 24, 18);
  hCtx.fillStyle = '#364d1a';
  hCtx.fillRect(92, 178, 72, 12);
  const hulkBossFace = new THREE.CanvasTexture(hCanvas);
  hulkBossFace.colorSpace = THREE.SRGBColorSpace;
  hulkBossFace.needsUpdate = true;
  const bossImg = new Image();
  bossImg.onload = () => {
    hCtx.drawImage(bossImg, 0, 0, 256, 256);
    hulkBossFace.needsUpdate = true;
  };
  bossImg.src = '/assets/hulk_face.jpg';

  // 14. Upgrade surface materials to real seamless 2K Poly Haven CC0 photographic textures!
  const isSmallMobile =
    typeof window !== 'undefined' &&
    window.innerWidth < 768 &&
    (navigator as unknown as { deviceMemory?: number }).deviceMemory !== undefined &&
    ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4) <= 2;
  const photoRes = isSmallMobile ? 1024 : 2048;

  const load2k = (src: string, onLoad: (img: HTMLImageElement) => void) => {
    const img = new Image();
    img.onload = () => onLoad(img);
    img.src = src;
  };
  const applyPhoto = (
    target: THREE.CanvasTexture,
    img: HTMLImageElement,
    size = photoRes,
    tint?: string,
    drawOverlay?: (ctx: CanvasRenderingContext2D, s: number) => void
  ) => {
    const c = target.image as HTMLCanvasElement;
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0, size, size);
    if (tint) {
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, size, size);
    }
    if (drawOverlay) drawOverlay(ctx, size);
    target.anisotropy = Math.min(8, maxAniso);
    target.needsUpdate = true;
  };

  load2k('/assets/textures/asphalt_2k.jpg', (img) => {
    // City street texture: real 2K asphalt + exact 512px-scaled double-yellow & dashed lines!
    applyPhoto(road, img, photoRes, 'rgba(18,22,28,0.34)', (ctx, s) => {
      const k = s / 512;
      ctx.fillStyle = '#eab308';
      ctx.fillRect(248 * k, 0, 5 * k, s);
      ctx.fillRect(259 * k, 0, 5 * k, s);
      ctx.fillStyle = '#e5e7eb';
      for (let y = 16; y < 512; y += 64) {
        ctx.fillRect(126 * k, y * k, 4 * k, 34 * k);
        ctx.fillRect(382 * k, y * k, 4 * k, 34 * k);
      }
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(0, 0, 14 * k, s);
      ctx.fillRect(498 * k, 0, 14 * k, s);
    });
    // 6-lane Expressway Highway texture: darker rich 2K asphalt + exact 3-lane markings!
    applyPhoto(highway, img, photoRes, 'rgba(10,14,20,0.46)', (ctx, s) => {
      const k = s / 512;
      ctx.fillStyle = 'rgba(45,51,61,0.72)';
      ctx.fillRect(0, 0, 32 * k, s);
      ctx.fillRect(480 * k, 0, 32 * k, s);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(32 * k, 0, 5 * k, s);
      ctx.fillRect(475 * k, 0, 5 * k, s);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(236 * k, 0, 5 * k, s);
      ctx.fillRect(271 * k, 0, 5 * k, s);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(241 * k, 0, 30 * k, s);
      ctx.fillStyle = '#e2e8f0';
      for (let y = 18; y < 512; y += 72) {
        ctx.fillRect(102 * k, y * k, 4 * k, 34 * k);
        ctx.fillRect(169 * k, y * k, 4 * k, 34 * k);
        ctx.fillRect(339 * k, y * k, 4 * k, 34 * k);
        ctx.fillRect(406 * k, y * k, 4 * k, 34 * k);
      }
    });
    // Also upgrade roadBump directly from real 2K asphalt grain
    const bc = roadBump.image as HTMLCanvasElement;
    bc.width = 1024;
    bc.height = 1024;
    const bctx = bc.getContext('2d')!;
    bctx.filter = 'grayscale(100%) contrast(165%)';
    bctx.drawImage(img, 0, 0, 1024, 1024);
    roadBump.needsUpdate = true;
  });

  load2k('/assets/textures/concrete_2k.jpg', (img) => {
    applyPhoto(sidewalk, img, photoRes, 'rgba(180,185,192,0.16)', (ctx, s) => {
      const k = s / 1024;
      ctx.strokeStyle = 'rgba(71,85,105,0.52)';
      ctx.lineWidth = 5 * k;
      for (let i = 0; i <= s; i += 256 * k) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
    });
  });

  load2k('/assets/textures/grass_2k.jpg', (img) => {
    applyPhoto(grass, img, photoRes, 'rgba(42,102,42,0.18)');
  });

  load2k('/assets/textures/sand_2k.jpg', (img) => {
    applyPhoto(sand, img, photoRes, 'rgba(245,215,155,0.12)');
  });

  load2k('/assets/textures/brick_2k.jpg', (img) => {
    applyPhoto(brickBuilding, img, photoRes, undefined, (ctx, s) => {
      // Blend crisp multi-story windows over real 2K brickwork
      const k = s / 512;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const wx = (24 + col * 124) * k;
          const wy = (26 + row * 122) * k;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(wx, wy, 72 * k, 80 * k);
          ctx.fillStyle = 'rgba(125,211,252,0.22)';
          ctx.fillRect(wx + 4 * k, wy + 4 * k, 64 * k, 32 * k);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 3 * k;
          ctx.strokeRect(wx, wy, 72 * k, 80 * k);
        }
      }
    });
    const bc = brickBump.image as HTMLCanvasElement;
    bc.width = 1024;
    bc.height = 1024;
    const bctx = bc.getContext('2d')!;
    bctx.filter = 'grayscale(100%) contrast(155%)';
    bctx.drawImage(img, 0, 0, 1024, 1024);
    brickBump.needsUpdate = true;
  });

  load2k('/assets/textures/plaster_2k.jpg', (img) => {
    applyPhoto(stuccoHouse, img, photoRes, 'rgba(248,240,224,0.14)', (ctx, s) => {
      const k = s / 512;
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const wx = (44 + col * 160) * k;
          const wy = (68 + row * 210) * k;
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(wx, wy, 90 * k, 110 * k);
          ctx.fillStyle = 'rgba(186,230,253,0.24)';
          ctx.fillRect(wx + 6 * k, wy + 6 * k, 78 * k, 46 * k);
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 6 * k;
          ctx.strokeRect(wx, wy, 90 * k, 110 * k);
        }
      }
    });
  });

  return {
    road,
    highway,
    sidewalk,
    grass,
    sand,
    skyscraper,
    stuccoHouse,
    brickBuilding,
    interiorFloor,
    protagonistFace,
    hulkBossFace,
    protagonistTorso,
    protagonistSleevePatch,
    roadBump,
    brickBump,
    stuccoBump,
    sidewalkBump,
    waterNormal,
    dispose: () => {
      road.dispose();
      highway.dispose();
      sidewalk.dispose();
      grass.dispose();
      sand.dispose();
      skyscraper.dispose();
      stuccoHouse.dispose();
      brickBuilding.dispose();
      interiorFloor.dispose();
      protagonistFace.dispose();
      hulkBossFace.dispose();
      protagonistTorso.dispose();
      protagonistSleevePatch.dispose();
      roadBump.dispose();
      brickBump.dispose();
      stuccoBump.dispose();
      sidewalkBump.dispose();
      waterNormal.dispose();
    },
  };
}
