import * as THREE from 'three';
import { ProceduralTextures } from './textures';
import { HAIR_COLOR_CATALOG, HairColorId, HairstyleId, OutfitId, WeaponId } from './types';

export interface CharacterStyleHandles {
  textures: ProceduralTextures;
  sweaterMat: THREE.MeshStandardMaterial;
  torsoFrontMat: THREE.MeshStandardMaterial;
  sleevePatchMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  shoeMat: THREE.MeshStandardMaterial;
  hairMat: THREE.MeshStandardMaterial;
  hairTop: THREE.Mesh;
  hairBack: THREE.Mesh;
  sideburnL: THREE.Mesh;
  sideburnR: THREE.Mesh;
  mohawkMesh: THREE.Mesh;
  pompMesh: THREE.Mesh;
  afroMesh: THREE.Mesh;
  outfitTextureCache: Partial<Record<OutfitId, THREE.CanvasTexture>>;
}

export interface CharacterRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  batMesh: THREE.Group;
  pistolMesh: THREE.Group;
  smgMesh: THREE.Group;
  shotgunMesh: THREE.Group;
  rifleMesh: THREE.Group;
  style?: CharacterStyleHandles;
  pedMats?: {
    skinMat: THREE.MeshStandardMaterial;
    shirtMat: THREE.MeshStandardMaterial;
    pantsMat: THREE.MeshStandardMaterial;
    hairMat: THREE.MeshStandardMaterial;
  };
}

let _sharedCharShadowMat: THREE.MeshBasicMaterial | null = null;
const _charShadowGeo = new THREE.PlaneGeometry(1, 1);

function createContactShadow(radius: number): THREE.Mesh {
  if (!_sharedCharShadowMat) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(0,0,0,0.52)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    _sharedCharShadowMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
  }
  const mesh = new THREE.Mesh(_charShadowGeo, _sharedCharShadowMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  mesh.scale.set(radius * 2, radius * 2, 1);
  return mesh;
}

export function buildProtagonist(textures: ProceduralTextures): CharacterRig {
  const root = new THREE.Group();
  root.add(createContactShadow(0.55));

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xcfa087, roughness: 0.72, metalness: 0.02 });
  const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.04 });
  const torsoFrontMat = new THREE.MeshStandardMaterial({
    map: textures.protagonistTorso,
    roughness: 0.82,
    metalness: 0.05,
  });
  const sleevePatchMat = new THREE.MeshStandardMaterial({
    map: textures.protagonistSleevePatch,
    roughness: 0.8,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.1 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xb4b8bf, roughness: 0.68, metalness: 0.05 });

  // Legs (hip pivot at y = 0.88) — smooth tapered cylinders + sculpted sneakers
  const makeLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.88, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.72, 12), pantsMat);
    thigh.position.y = -0.36;
    thigh.castShadow = true;
    const shoeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.13, 12), shoeMat);
    shoeBase.position.set(0, -0.80, 0.02);
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), shoeMat);
    toeCap.scale.set(1.0, 0.62, 1.35);
    toeCap.position.set(0, -0.82, 0.09);
    shoeBase.castShadow = true;
    legGroup.add(thigh, shoeBase, toeCap);
    return legGroup;
  };
  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);
  root.add(leftLeg, rightLeg);

  // Torso (waist at y = 0.88)
  const torso = new THREE.Group();
  torso.position.set(0, 0.88, 0);

  const torsoMaterials = [
    sweaterMat,
    sweaterMat,
    sweaterMat,
    sweaterMat,
    torsoFrontMat,
    sweaterMat,
  ];
  const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.60, 0.28), torsoMaterials);
  chestMesh.position.y = 0.30;
  chestMesh.castShadow = true;
  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 12), sweaterMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.54;
  shoulders.castShadow = true;
  torso.add(chestMesh, shoulders);

  // Raised Half-Zip Collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.15, 0.10, 14, 1, true, 0.4, Math.PI * 1.75),
    sweaterMat
  );
  collar.position.y = 0.64;
  collar.rotation.y = Math.PI * 0.62;
  torso.add(collar);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.10, 0.12, 12), skinMat);
  neck.position.y = 0.66;
  torso.add(neck);

  // Arms: smooth contoured cylinders + rounded shoulders + sculpted hands
  const makeArm = (xOffset: number, withFlagPatch: boolean) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 0.56, 0);
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.082, 0.32, 12),
      withFlagPatch ? [sleevePatchMat, sweaterMat, sweaterMat] : sweaterMat
    );
    upper.position.y = -0.14;
    upper.castShadow = true;

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.25, 12), sweaterMat);
    forearm.position.y = -0.40;
    forearm.castShadow = true;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), skinMat);
    hand.scale.set(0.88, 1.15, 0.95);
    hand.position.y = -0.56;
    hand.castShadow = true;

    armGroup.add(upper, forearm, hand);
    return armGroup;
  };
  const leftArm = makeArm(0.35, true);
  const rightArm = makeArm(-0.35, false);
  torso.add(leftArm, rightArm);

  const gunMetal = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.3, metalness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.72 });

  // 1. Bat (rotated +PI/2 so shaft points forward when arm swings up to swing/hold)
  const batMesh = new THREE.Group();
  batMesh.position.set(0, -0.56, 0.04);
  batMesh.rotation.x = Math.PI / 2;
  const batShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.02, 0.78, 8), woodMat);
  batShaft.rotation.x = Math.PI / 2;
  batShaft.position.z = 0.34;
  batMesh.add(batShaft);
  batMesh.visible = false;
  rightArm.add(batMesh);

  // 2. Pistol (barrel points straight forward along +Z, slide UP, grip IN palm when arm raised)
  const pistolMesh = new THREE.Group();
  pistolMesh.position.set(0, -0.56, 0.05);
  pistolMesh.rotation.x = Math.PI / 2;
  const gunSlide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.28), gunMetal);
  gunSlide.position.set(0, 0.05, 0.11);
  const gunGrip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.12, 0.068), gunMetal);
  gunGrip.position.set(0, -0.02, 0.01);
  pistolMesh.add(gunSlide, gunGrip);
  pistolMesh.visible = false;
  rightArm.add(pistolMesh);

  // 3. SMG (MP5/Uzi)
  const smgMesh = new THREE.Group();
  smgMesh.position.set(0, -0.56, 0.05);
  smgMesh.rotation.x = Math.PI / 2;
  const smgBody = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.4), gunMetal);
  smgBody.position.set(0, 0.05, 0.16);
  const smgMag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.06), gunMetal);
  smgMag.position.set(0, -0.08, 0.2);
  const smgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), gunMetal);
  smgBarrel.rotation.x = Math.PI / 2;
  smgBarrel.position.set(0, 0.06, 0.42);
  smgMesh.add(smgBody, smgMag, smgBarrel);
  smgMesh.visible = false;
  rightArm.add(smgMesh);

  // 4. Shotgun
  const shotgunMesh = new THREE.Group();
  shotgunMesh.position.set(0, -0.55, 0.05);
  shotgunMesh.rotation.x = Math.PI / 2;
  const sgStock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.28), woodMat);
  sgStock.position.set(0, 0.03, -0.14);
  const sgBody = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.46), gunMetal);
  sgBody.position.set(0, 0.05, 0.22);
  const sgPump = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.06, 0.2), woodMat);
  sgPump.position.set(0, -0.01, 0.34);
  shotgunMesh.add(sgStock, sgBody, sgPump);
  shotgunMesh.visible = false;
  rightArm.add(shotgunMesh);

  // 5. Assault Rifle (AK-47)
  const rifleMesh = new THREE.Group();
  rifleMesh.position.set(0, -0.55, 0.05);
  rifleMesh.rotation.x = Math.PI / 2;
  const rStock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.28), woodMat);
  rStock.position.set(0, 0.03, -0.15);
  const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.44), gunMetal);
  rBody.position.set(0, 0.05, 0.2);
  const rMag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.07), gunMetal);
  rMag.position.set(0, -0.08, 0.24);
  rMag.rotation.x = 0.25;
  const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), gunMetal);
  rBarrel.rotation.x = Math.PI / 2;
  rBarrel.position.set(0, 0.06, 0.54);
  rifleMesh.add(rStock, rBody, rMag, rBarrel);
  rifleMesh.visible = false;
  rightArm.add(rifleMesh);

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0);

  const faceMat = new THREE.MeshStandardMaterial({
    map: textures.protagonistFace,
    roughness: 0.68,
    metalness: 0.02,
  });

  const headMaterials = [skinMat, skinMat, hairMat, skinMat, faceMat, hairMat];
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 0.30), headMaterials);
  skull.position.y = 0.17;
  skull.castShadow = true;
  head.add(skull);

  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.315, 0.09, 0.32), hairMat);
  hairTop.position.set(0, 0.34, -0.01);
  hairTop.rotation.x = -0.1;
  hairTop.castShadow = true;

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.2, 0.06), hairMat);
  hairBack.position.set(0, 0.22, -0.14);
  hairBack.castShadow = true;

  const sideburnL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.1), hairMat);
  sideburnL.position.set(-0.15, 0.22, -0.03);
  const sideburnR = sideburnL.clone();
  sideburnR.position.x = 0.15;

  const mohawkMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.36), hairMat);
  mohawkMesh.position.set(0, 0.39, -0.02);
  mohawkMesh.castShadow = true;
  mohawkMesh.visible = false;

  const pompMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.24), hairMat);
  pompMesh.position.set(0, 0.37, 0.09);
  pompMesh.rotation.x = 0.22;
  pompMesh.castShadow = true;
  pompMesh.visible = false;

  const afroMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), hairMat);
  afroMesh.position.set(0, 0.30, -0.03);
  afroMesh.castShadow = true;
  afroMesh.visible = false;

  head.add(hairTop, hairBack, sideburnL, sideburnR, mohawkMesh, pompMesh, afroMesh);

  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.06), skinMat);
  earL.position.set(-0.16, 0.17, 0);
  const earR = earL.clone();
  earR.position.x = 0.16;
  head.add(earL, earR);

  torso.add(head);
  root.add(torso);

  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    batMesh,
    pistolMesh,
    smgMesh,
    shotgunMesh,
    rifleMesh,
    style: {
      textures,
      sweaterMat,
      torsoFrontMat,
      sleevePatchMat,
      pantsMat,
      shoeMat,
      hairMat,
      hairTop,
      hairBack,
      sideburnL,
      sideburnR,
      mohawkMesh,
      pompMesh,
      afroMesh,
      outfitTextureCache: {},
    },
  };
}

function getOutfitFrontTexture(outfit: OutfitId, style: CharacterStyleHandles): THREE.CanvasTexture {
  if (outfit === 'default') return style.textures.protagonistTorso;
  const cached = style.outfitTextureCache[outfit];
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  if (outfit === 'grove') {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px Oswald, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GROVE', 128, 108);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('LOS PALMA', 128, 138);
    ctx.fillStyle = '#166534';
    ctx.fillRect(48, 175, 160, 56);
  } else if (outfit === 'suit') {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 256, 256);
    // White dress shirt V & black silk tie
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(88, 0);
    ctx.lineTo(168, 0);
    ctx.lineTo(128, 132);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(120, 6);
    ctx.lineTo(136, 6);
    ctx.lineTo(140, 110);
    ctx.lineTo(128, 130);
    ctx.lineTo(116, 110);
    ctx.closePath();
    ctx.fill();
    // Suit pocket square
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(166, 74, 24, 10);
  } else if (outfit === 'tracksuit') {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(124, 0, 8, 256);
    ctx.fillRect(28, 0, 10, 256);
    ctx.fillRect(46, 0, 8, 256);
    ctx.fillRect(202, 0, 8, 256);
    ctx.fillRect(218, 0, 10, 256);
  } else if (outfit === 'hawaii') {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 256, 256);
    const colors = ['#facc15', '#fb7185', '#4ade80', '#fef08a'];
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const fx = ((i * 59) % 216) + 20;
      const fy = ((i * 83) % 216) + 20;
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    // Open collar V
    ctx.fillStyle = '#cfa087';
    ctx.beginPath();
    ctx.moveTo(106, 0);
    ctx.lineTo(150, 0);
    ctx.lineTo(128, 66);
    ctx.closePath();
    ctx.fill();
  } else {
    // jacket
    ctx.fillStyle = '#27272a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#e4e4e7';
    ctx.beginPath();
    ctx.moveTo(104, 0);
    ctx.lineTo(152, 0);
    ctx.lineTo(128, 92);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d4d4d8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(96, 0);
    ctx.lineTo(128, 95);
    ctx.lineTo(128, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  style.outfitTextureCache[outfit] = tex;
  return tex;
}

export function applyOutfitToProtagonist(rig: CharacterRig, outfit: OutfitId): void {
  const s = rig.style;
  if (!s) return;

  const palette: Record<
    OutfitId,
    { torso: number; pants: number; shoes: number }
  > = {
    default: { torso: 0x0f172a, pants: 0x1e293b, shoes: 0x111827 },
    grove: { torso: 0x15803d, pants: 0x854d0e, shoes: 0xf8fafc },
    suit: { torso: 0x18181b, pants: 0x09090b, shoes: 0x09090b },
    tracksuit: { torso: 0xb91c1c, pants: 0xdc2626, shoes: 0xf8fafc },
    hawaii: { torso: 0x0284c7, pants: 0xd6b67c, shoes: 0x78350f },
    jacket: { torso: 0x27272a, pants: 0x1e3a8a, shoes: 0x09090b },
  };
  const pal = palette[outfit];
  s.sweaterMat.color.setHex(pal.torso);
  s.pantsMat.color.setHex(pal.pants);
  s.shoeMat.color.setHex(pal.shoes);
  s.torsoFrontMat.map = getOutfitFrontTexture(outfit, s);
  s.torsoFrontMat.needsUpdate = true;

  if (outfit === 'default') {
    s.sleevePatchMat.map = s.textures.protagonistSleevePatch;
    s.sleevePatchMat.color.setHex(0xffffff);
  } else {
    s.sleevePatchMat.map = null;
    s.sleevePatchMat.color.setHex(pal.torso);
  }
  s.sleevePatchMat.needsUpdate = true;
}

export function applyHairToProtagonist(
  rig: CharacterRig,
  hairstyle: HairstyleId,
  colorId: HairColorId
): void {
  const s = rig.style;
  if (!s) return;

  const colDef = HAIR_COLOR_CATALOG.find((c) => c.id === colorId) ?? HAIR_COLOR_CATALOG[0];
  s.hairMat.color.setHex(colDef.hex);

  // Reset hair part visibility & default scale
  s.hairTop.visible = false;
  s.hairBack.visible = false;
  s.sideburnL.visible = false;
  s.sideburnR.visible = false;
  s.mohawkMesh.visible = false;
  s.pompMesh.visible = false;
  s.afroMesh.visible = false;

  if (hairstyle === 'classic') {
    s.hairTop.visible = true;
    s.hairTop.scale.set(1, 1, 1);
    s.hairTop.position.set(0, 0.34, -0.01);
    s.hairBack.visible = true;
    s.sideburnL.visible = true;
    s.sideburnR.visible = true;
  } else if (hairstyle === 'buzz') {
    s.hairTop.visible = true;
    s.hairTop.scale.set(0.98, 0.45, 0.96);
    s.hairTop.position.set(0, 0.325, 0);
  } else if (hairstyle === 'fade') {
    s.hairTop.visible = true;
    s.hairTop.scale.set(0.92, 1.45, 0.95);
    s.hairTop.position.set(0, 0.365, 0);
  } else if (hairstyle === 'pompadour') {
    s.hairTop.visible = true;
    s.hairTop.scale.set(0.96, 1.1, 0.98);
    s.hairTop.position.set(0, 0.35, -0.01);
    s.pompMesh.visible = true;
    s.hairBack.visible = true;
    s.sideburnL.visible = true;
    s.sideburnR.visible = true;
  } else if (hairstyle === 'mohawk') {
    s.mohawkMesh.visible = true;
  } else if (hairstyle === 'afro') {
    s.afroMesh.visible = true;
  }
}

// Shared Pedestrian Geometry & Static Material Pool (shared across 30+ NPCs)
const _pedLegGeo = new THREE.CylinderGeometry(0.095, 0.08, 0.72, 10);
const _pedShoeGeo = new THREE.BoxGeometry(0.16, 0.11, 0.26);
const _pedChestGeo = new THREE.CylinderGeometry(0.22, 0.19, 0.56, 10);
const _pedShoulderGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.48, 8);
const _pedSleeveGeo = new THREE.CylinderGeometry(0.075, 0.062, 0.44, 8);
const _pedHandGeo = new THREE.SphereGeometry(0.06, 7, 6);
const _pedNeckGeo = new THREE.CylinderGeometry(0.075, 0.085, 0.1, 8);
const _pedSkullGeo = new THREE.SphereGeometry(0.155, 12, 10);
const _pedHairGeo = new THREE.SphereGeometry(0.162, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58);
const _pedShoeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });

export function buildPedestrianMesh(shirtColor: number, pantsColor: number): CharacterRig {
  const root = new THREE.Group();
  root.add(createContactShadow(0.45));

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc99679, roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.88 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8 });

  const makeLeg = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.85, 0);
    const m = new THREE.Mesh(_pedLegGeo, pantsMat);
    m.position.y = -0.36;
    const shoe = new THREE.Mesh(_pedShoeGeo, _pedShoeMat);
    shoe.position.set(0, -0.78, 0.04);
    g.add(m, shoe);
    return g;
  };
  const leftLeg = makeLeg(-0.12);
  const rightLeg = makeLeg(0.12);
  root.add(leftLeg, rightLeg);

  const torso = new THREE.Group();
  torso.position.set(0, 0.85, 0);
  const chest = new THREE.Mesh(_pedChestGeo, shirtMat);
  chest.scale.set(1.05, 1, 0.65);
  chest.position.y = 0.28;
  chest.castShadow = true;
  const shoulders = new THREE.Mesh(_pedShoulderGeo, shirtMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.5;
  torso.add(chest, shoulders);

  const makeArm = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.52, 0);
    const sleeve = new THREE.Mesh(_pedSleeveGeo, shirtMat);
    sleeve.position.y = -0.22;
    const hand = new THREE.Mesh(_pedHandGeo, skinMat);
    hand.position.y = -0.47;
    g.add(sleeve, hand);
    return g;
  };
  const leftArm = makeArm(0.30);
  const rightArm = makeArm(-0.30);
  torso.add(leftArm, rightArm);

  const neck = new THREE.Mesh(_pedNeckGeo, skinMat);
  neck.position.y = 0.59;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  const skull = new THREE.Mesh(_pedSkullGeo, skinMat);
  skull.scale.set(0.92, 1.06, 0.96);
  skull.position.y = 0.16;
  skull.castShadow = true;
  const hair = new THREE.Mesh(_pedHairGeo, hairMat);
  hair.position.y = 0.175;
  head.add(skull, hair);
  torso.add(head);
  root.add(torso);

  const dummy = new THREE.Group();
  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    batMesh: dummy,
    pistolMesh: dummy,
    smgMesh: dummy,
    shotgunMesh: dummy,
    rifleMesh: dummy,
    pedMats: {
      skinMat,
      shirtMat,
      pantsMat,
      hairMat,
    },
  };
}

let _mintVestTex: THREE.CanvasTexture | null = null;
function getMintQuiltedVestTexture(): THREE.CanvasTexture {
  if (_mintVestTex) return _mintVestTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5eead4';
  ctx.fillRect(0, 0, 256, 256);
  // Quilted mint puffer grid on upper 65%
  for (let y = 0; y < 168; y += 22) {
    for (let x = 0; x < 256; x += 22) {
      const g = ctx.createRadialGradient(x + 11, y + 11, 2, x + 11, y + 11, 14);
      g.addColorStop(0, '#99f6e4');
      g.addColorStop(0.75, '#4fd1c5');
      g.addColorStop(1, '#2c7a7b');
      ctx.fillStyle = g;
      ctx.fillRect(x + 1, y + 1, 20, 20);
    }
  }
  // Smooth lower mint panel + zipper seam + crisp white swoosh badge
  ctx.fillStyle = '#3fb8af';
  ctx.fillRect(0, 168, 256, 88);
  ctx.fillStyle = '#1f6f6a';
  ctx.fillRect(126, 0, 4, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(156, 198);
  ctx.quadraticCurveTo(168, 214, 204, 196);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _mintVestTex = tex;
  return tex;
}

export function buildGiantBossMesh(textures: ProceduralTextures): CharacterRig {
  const root = new THREE.Group();
  root.add(createContactShadow(0.95));

  const greenSkin = new THREE.MeshStandardMaterial({ color: 0x6b8e3a, roughness: 0.68, metalness: 0.04 });
  const mintSleeveMat = new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.78 });
  const mintVestFrontMat = new THREE.MeshStandardMaterial({ map: getMintQuiltedVestTexture(), roughness: 0.62 });
  const mintVestSideMat = new THREE.MeshStandardMaterial({ color: 0x4fd1c5, roughness: 0.68 });
  const joggerMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.85 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.55 });
  const sneakerStripeMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.85 });
  const faceMat = new THREE.MeshStandardMaterial({ map: textures.hulkBossFace, roughness: 0.65 });

  // Massive athletic legs in black joggers + patterned grey/white sneakers
  const makeLeg = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.92, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.135, 0.44, 12), joggerMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.095, 0.36, 12), joggerMat);
    calf.position.y = -0.58;
    const shoeBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.36), sneakerMat);
    shoeBase.position.set(0, -0.82, 0.05);
    const shoeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.24), sneakerStripeMat);
    shoeTrim.position.set(0, -0.78, 0.04);
    g.add(thigh, calf, shoeBase, shoeTrim);
    return g;
  };
  const leftLeg = makeLeg(-0.22);
  const rightLeg = makeLeg(0.22);
  root.add(leftLeg, rightLeg);

  // Broad muscular chest wearing mint Nike quilted puffer vest
  const torso = new THREE.Group();
  torso.position.set(0, 0.92, 0);
  const vestMats = [
    mintVestSideMat,
    mintVestSideMat,
    mintVestSideMat,
    mintVestSideMat,
    mintVestFrontMat,
    mintVestSideMat,
  ];
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.42), vestMats);
  chest.position.y = 0.36;
  chest.castShadow = true;
  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.88, 12), mintSleeveMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.62;
  shoulders.castShadow = true;
  torso.add(chest, shoulders);

  // Huge muscular arms in mint long-sleeve shirt + olive-green fists
  const makeArm = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.60, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.132, 0.36, 12), mintSleeveMat);
    upper.position.y = -0.15;
    upper.castShadow = true;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.102, 0.32, 12), mintSleeveMat);
    forearm.position.y = -0.44;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), greenSkin);
    fist.position.y = -0.64;
    fist.castShadow = true;
    g.add(upper, forearm, fist);
    return g;
  };
  const leftArm = makeArm(0.50);
  const rightArm = makeArm(-0.50);
  torso.add(leftArm, rightArm);

  // Thick olive-green muscular neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.16, 0.15, 12), greenSkin);
  neck.position.y = 0.74;
  torso.add(neck);

  // Head with real cropped user photo mapped cleanly to front face!
  const head = new THREE.Group();
  head.position.set(0, 0.80, 0);
  const headMats = [greenSkin, greenSkin, hairMat, greenSkin, faceMat, hairMat];
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.40, 0.34), headMats);
  skull.position.y = 0.18;
  skull.castShadow = true;
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.08, 0.35), hairMat);
  hairTop.position.set(0, 0.38, -0.01);
  head.add(skull, hairTop);
  torso.add(head);

  root.add(torso);
  // Towering intimidating giant proportions!
  root.scale.setScalar(1.42);

  const dummy = new THREE.Group();
  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    batMesh: dummy,
    pistolMesh: dummy,
    smgMesh: dummy,
    shotgunMesh: dummy,
    rifleMesh: dummy,
  };
}

export function buildParamedicMesh(): CharacterRig {
  const rig = buildPedestrianMesh(0xf8fafc, 0x1e3a8a);
  const redCrossMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.04), redCrossMat);
  crossV.position.set(0, 0.34, 0.16);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.04), redCrossMat);
  crossH.position.set(0, 0.34, 0.16);
  // Red cross armband / back stripe & small medkit in right hand
  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.20, 0.10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
  );
  bag.position.set(0, -0.46, 0.08);
  const bagCross = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.11), redCrossMat);
  bagCross.position.set(0, -0.46, 0.08);
  rig.torso.add(crossV, crossH);
  rig.rightArm.add(bag, bagCross);
  return rig;
}

export function buildPoliceOfficerMesh(): CharacterRig {
  const rig = buildPedestrianMesh(0x1e3a8a, 0x0f172a);
  // Add police peaked cap on head
  const capMat = new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.6 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 });
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.28), capMat);
  cap.position.set(0, 0.33, 0);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.12), visorMat);
  visor.position.set(0, 0.29, 0.16);
  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.06, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 })
  );
  badge.position.set(0, 0.35, 0.145);
  rig.head.add(cap, visor, badge);
  return rig;
}

export function buildOmonSoldierMesh(): CharacterRig {
  const rig = buildPedestrianMesh(0x18181b, 0x09090b);
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 });
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.31), vestMat);
  vest.position.set(0, 0.34, 0);
  vest.castShadow = true;

  // Blue tactical stripe on chest
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.3,
    roughness: 0.4,
  });
  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.32), stripeMat);
  chestBand.position.set(0, 0.43, 0);
  rig.torso.add(vest, chestBand);

  // Riot Helmet + Dark Visor
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 });
  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.17, 0.31), helmetMat);
  helmet.position.set(0, 0.28, 0);
  const riotVisor = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.11, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.1, metalness: 0.85 })
  );
  riotVisor.position.set(0, 0.19, 0.15);
  rig.head.add(helmet, riotVisor);

  // Tactical SMG (rotated +PI/2 so barrel points straight forward when aiming!)
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.8 });
  const smgMesh = new THREE.Group();
  smgMesh.position.set(0, -0.52, 0.05);
  smgMesh.rotation.x = Math.PI / 2;
  const smgBody = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.4), gunMat);
  smgBody.position.set(0, 0.05, 0.16);
  const smgMag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.06), gunMat);
  smgMag.position.set(0, -0.08, 0.2);
  smgMesh.add(smgBody, smgMag);
  rig.rightArm.add(smgMesh);
  rig.smgMesh = smgMesh;

  return rig;
}

export function buildArmySoldierMesh(): CharacterRig {
  const rig = buildPedestrianMesh(0x4b5d34, 0x364424);
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x2c381f, roughness: 0.8, metalness: 0.12 });
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.31), vestMat);
  vest.position.set(0, 0.34, 0);
  vest.castShadow = true;
  rig.torso.add(vest);

  // Military Steel Helmet
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0x3f4f2c, roughness: 0.72, metalness: 0.25 });
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), helmetMat);
  helmet.position.set(0, 0.22, 0);
  rig.head.add(helmet);

  // Assault Rifle (rotated +PI/2 so barrel points straight forward when aiming!)
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
  const rifleMesh = new THREE.Group();
  rifleMesh.position.set(0, -0.52, 0.05);
  rifleMesh.rotation.x = Math.PI / 2;
  const rStock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.28), woodMat);
  rStock.position.set(0, 0.03, -0.14);
  const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.44), gunMat);
  rBody.position.set(0, 0.05, 0.2);
  const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), gunMat);
  rBarrel.rotation.x = Math.PI / 2;
  rBarrel.position.set(0, 0.06, 0.52);
  rifleMesh.add(rStock, rBody, rBarrel);
  rig.rightArm.add(rifleMesh);
  rig.rifleMesh = rifleMesh;

  return rig;
}

export function animateCharacter(
  rig: CharacterRig,
  speedNorm: number,
  isGrounded: boolean,
  attackTimer: number,
  weapon: WeaponId,
  elapsed: number,
  isDancing = false,
  isAiming = false,
  aimPitch = 0,
  isSwimming = false
): void {
  rig.batMesh.visible = !isDancing && weapon === 'bat';
  rig.pistolMesh.visible = !isDancing && weapon === 'pistol';
  rig.smgMesh.visible = !isDancing && weapon === 'smg';
  rig.shotgunMesh.visible = !isDancing && weapon === 'shotgun';
  rig.rifleMesh.visible = !isDancing && weapon === 'rifle';

  if (isSwimming) {
    rig.batMesh.visible = false;
    rig.pistolMesh.visible = false;
    rig.smgMesh.visible = false;
    rig.shotgunMesh.visible = false;
    rig.rifleMesh.visible = false;
    const stroke = elapsed * (speedNorm > 0.2 ? 6.2 : 2.6);
    if (speedNorm > 0.15) {
      rig.torso.rotation.x = 1.18;
      rig.torso.rotation.y = Math.sin(stroke) * 0.26;
      rig.torso.rotation.z = 0;
      rig.torso.position.y = 0.56 + Math.sin(stroke * 2) * 0.04;
      rig.head.rotation.x = -0.95;
      rig.leftArm.rotation.order = 'XYZ';
      rig.rightArm.rotation.order = 'XYZ';
      rig.leftArm.rotation.x = -Math.PI * 0.5 + Math.sin(stroke) * 1.45;
      rig.rightArm.rotation.x = -Math.PI * 0.5 - Math.sin(stroke) * 1.45;
      rig.leftArm.rotation.z = 0.35;
      rig.rightArm.rotation.z = -0.35;
      rig.leftLeg.rotation.x = Math.sin(stroke * 2.1) * 0.55;
      rig.rightLeg.rotation.x = -Math.sin(stroke * 2.1) * 0.55;
    } else {
      // Gentle treading water
      rig.torso.rotation.x = 0.12;
      rig.torso.rotation.y = Math.sin(stroke * 0.5) * 0.1;
      rig.torso.position.y = 0.62 + Math.sin(stroke) * 0.06;
      rig.head.rotation.x = -0.08;
      rig.leftArm.rotation.x = -0.5 + Math.sin(stroke) * 0.3;
      rig.rightArm.rotation.x = -0.5 - Math.sin(stroke) * 0.3;
      rig.leftArm.rotation.z = 0.65 + Math.cos(stroke) * 0.28;
      rig.rightArm.rotation.z = -0.65 - Math.cos(stroke) * 0.28;
      rig.leftLeg.rotation.x = Math.sin(stroke * 1.4) * 0.4;
      rig.rightLeg.rotation.x = -Math.sin(stroke * 1.4) * 0.4;
    }
    return;
  }

  if (isDancing) {
    // Iconic 132 BPM horse-riding & lasso dance!
    const beat = elapsed * 13.8; // ~2.2 beats/sec * 2pi
    const hop = Math.abs(Math.sin(beat));
    const phase = Math.floor(beat / (Math.PI * 2)) % 4;
    rig.torso.position.y = 0.82 + hop * 0.16;
    rig.torso.rotation.x = 0.08 + Math.sin(beat) * 0.06;
    rig.torso.rotation.y = Math.sin(beat * 0.5) * 0.18;
    rig.head.rotation.z = Math.sin(beat * 0.5) * 0.12;

    // Alternating horse-ride leg stomp
    rig.leftLeg.rotation.x = Math.max(0, Math.sin(beat)) * 0.48;
    rig.rightLeg.rotation.x = Math.max(0, -Math.sin(beat)) * 0.48;
    rig.leftLeg.rotation.z = 0.18;
    rig.rightLeg.rotation.z = -0.18;

    if (phase === 3) {
      // Lasso spin overhead!
      rig.rightArm.rotation.x = -Math.PI * 0.85 + Math.sin(beat * 2) * 0.3;
      rig.rightArm.rotation.z = -0.25 + Math.cos(beat * 2) * 0.28;
      rig.leftArm.rotation.x = -0.7;
      rig.leftArm.rotation.z = 0.35;
    } else {
      // Crossed wrists holding invisible reins bounce
      rig.leftArm.rotation.x = -1.05 + Math.sin(beat) * 0.22;
      rig.rightArm.rotation.x = -1.05 + Math.sin(beat) * 0.22;
      rig.leftArm.rotation.z = -0.35;
      rig.rightArm.rotation.z = 0.35;
    }
    return;
  }

  rig.leftLeg.rotation.z = 0;
  rig.rightLeg.rotation.z = 0;
  rig.head.rotation.z = 0;
  rig.head.rotation.x = 0;
  rig.torso.rotation.z = 0;

  const isRunning = speedNorm > 0.56;
  if (speedNorm > 0.05) {
    const runBlend = isRunning ? Math.min(1, (speedNorm - 0.56) / 0.44) : 0;
    const freq = isRunning ? 11.2 + runBlend * 4.6 : 7.6 + speedNorm * 2.4;
    const phase = elapsed * freq;
    const rawSin = Math.sin(phase);
    const legAmp = isRunning ? 0.72 + runBlend * 0.46 : Math.min(0.62, speedNorm * 0.9);
    const armAmp = isRunning ? 0.88 + runBlend * 0.52 : Math.min(0.55, speedNorm * 0.8);

    // Asymmetric stride lift feels far more athletic while sprinting
    const leftDrive = rawSin >= 0 ? rawSin * (1 + runBlend * 0.18) : rawSin * (1 - runBlend * 0.06);
    const rightDrive = -rawSin >= 0 ? -rawSin * (1 + runBlend * 0.18) : -rawSin * (1 - runBlend * 0.06);

    rig.leftLeg.rotation.x = leftDrive * legAmp;
    rig.rightLeg.rotation.x = rightDrive * legAmp;
    // Slight hip flare while running
    rig.leftLeg.rotation.z = runBlend * 0.04;
    rig.rightLeg.rotation.z = -runBlend * 0.04;

    // Energetic arm pumping slightly angled across body during sprint
    rig.leftArm.rotation.x = -rawSin * armAmp - runBlend * 0.28;
    rig.rightArm.rotation.x = rawSin * armAmp - runBlend * 0.28;

    // Forward lean on torso + head counter-pitch so character looks forward
    const lean = isRunning ? 0.12 + runBlend * 0.18 : speedNorm * 0.07;
    rig.torso.rotation.x = lean;
    rig.head.rotation.x = -lean * 0.65;

    // Natural hip/shoulder counter-twist & lateral sway
    rig.torso.rotation.y = -rawSin * (isRunning ? 0.16 + runBlend * 0.1 : 0.06);
    rig.torso.rotation.z = rawSin * (isRunning ? 0.045 * (0.5 + runBlend * 0.5) : 0.015);

    // Double-frequency vertical stride bounce (stronger push-off when sprinting)
    const bounceAmp = isRunning ? 0.065 + runBlend * 0.055 : 0.032;
    rig.torso.position.y = (isRunning ? 0.84 : 0.88) + Math.abs(Math.sin(phase)) * bounceAmp;
  } else {
    rig.leftLeg.rotation.x *= 0.8;
    rig.rightLeg.rotation.x *= 0.8;
    rig.leftArm.rotation.x = Math.sin(elapsed * 2) * 0.03;
    rig.rightArm.rotation.x = -Math.sin(elapsed * 2) * 0.03;
    rig.torso.position.y = 0.88 + Math.sin(elapsed * 2.2) * 0.012;
    rig.torso.rotation.x *= 0.85;
    rig.torso.rotation.y *= 0.82;
    rig.head.rotation.x *= 0.82;
  }

  if (!isGrounded) {
    rig.leftLeg.rotation.x = -0.38;
    rig.rightLeg.rotation.x = 0.38;
    rig.leftArm.rotation.z = 0.34;
    rig.rightArm.rotation.z = -0.34;
  } else if (isRunning) {
    const swingZ = Math.sin(elapsed * 13.5) * 0.08;
    rig.leftArm.rotation.z = 0.16 - swingZ;
    rig.rightArm.rotation.z = -0.16 - swingZ;
  } else {
    rig.leftArm.rotation.z = 0.06;
    rig.rightArm.rotation.z = -0.06;
  }

  rig.leftArm.rotation.order = 'YXZ';
  rig.rightArm.rotation.order = 'YXZ';
  rig.leftArm.rotation.y = 0;
  rig.rightArm.rotation.y = 0;

  const isGun = weapon === 'pistol' || weapon === 'smg' || weapon === 'shotgun' || weapon === 'rifle';
  if (isGun) {
    const isTwoHand = weapon === 'shotgun' || weapon === 'rifle' || weapon === 'smg';
    const clampedPitch = Math.max(-0.55, Math.min(0.55, aimPitch));
    const recoil = attackTimer > 0 ? Math.sin((attackTimer / 0.25) * Math.PI) * (weapon === 'shotgun' ? 0.26 : 0.14) : 0;

    if (isRunning && !isAiming && attackTimer <= 0 && speedNorm > 0.72) {
      // Tactical low-ready carry while sprinting (across chest, barrel angled forward-down)
      const pump = Math.sin(elapsed * 14.5) * 0.11;
      rig.rightArm.rotation.x = -Math.PI * 0.32 + pump;
      rig.rightArm.rotation.y = 0.26;
      rig.rightArm.rotation.z = 0;
      if (isTwoHand) {
        rig.leftArm.rotation.x = -Math.PI * 0.30 - pump * 0.5;
        rig.leftArm.rotation.y = -0.58;
        rig.leftArm.rotation.z = 0;
      }
    } else {
      // Authentic steady two-handed aiming stance aimed directly downrange along aimPitch!
      rig.rightArm.rotation.x = -Math.PI * 0.5 + clampedPitch - recoil;
      rig.rightArm.rotation.y = isAiming ? 0.16 : 0.12;
      rig.rightArm.rotation.z = 0;
      if (isTwoHand || isAiming) {
        rig.leftArm.rotation.x = -Math.PI * 0.48 + clampedPitch - recoil * 0.7;
        rig.leftArm.rotation.y = isTwoHand ? -0.62 : -0.54;
        rig.leftArm.rotation.z = 0;
      }
      if (isAiming) {
        // Subtle focused head tilt toward sights & steady torso
        rig.head.rotation.x = clampedPitch * 0.45;
        rig.torso.rotation.y = -0.14;
      }
    }
  } else if (attackTimer > 0) {
    const punchPhase = Math.sin((attackTimer / 0.25) * Math.PI);
    rig.rightArm.rotation.x = -punchPhase * 1.45;
    rig.torso.rotation.y = -punchPhase * 0.35;
  }
}
