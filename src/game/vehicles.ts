import * as THREE from 'three';
import { VehicleKind } from './types';

export interface VehicleSpec {
  name: string;
  width: number;
  length: number;
  height: number;
  mass: number; // kg
  maxHp: number;
  maxSpeed: number; // m/s
  accel: number;
  turnSpeed: number;
  wheelBase: number;
  suspStiffness: number;
  suspDamping: number;
  maxFuel: number; // liters (0 = electric/human-powered like skateboard)
  fuelBurnPerSec: number; // L/s at full throttle
}

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  sedan: {
    name: 'Гринвуд Седан',
    width: 2.05,
    length: 4.55,
    height: 1.48,
    mass: 1480,
    maxHp: 320,
    maxSpeed: 42, // ~151 km/h realistic highway sedan
    accel: 5.4, // verified 7.4s 0-100 km/h, 151 km/h top
    turnSpeed: 2.45,
    wheelBase: 2.78,
    suspStiffness: 46,
    suspDamping: 7.4,
    maxFuel: 60,
    fuelBurnPerSec: 0.28,
  },
  muscle: {
    name: 'Сейбр Классик',
    width: 2.15,
    length: 4.75,
    height: 1.4,
    mass: 1750,
    maxHp: 360,
    maxSpeed: 52, // ~187 km/h V8 muscle
    accel: 8.2, // verified 4.8s 0-100 km/h, 187 km/h top
    turnSpeed: 2.55,
    wheelBase: 2.86,
    suspStiffness: 52,
    suspDamping: 7.8,
    maxFuel: 68,
    fuelBurnPerSec: 0.42,
  },
  sports: {
    name: 'Банши GT',
    width: 2.12,
    length: 4.45,
    height: 1.24,
    mass: 1360,
    maxHp: 280,
    maxSpeed: 64, // ~230 km/h sports/supercar
    accel: 11.4, // verified 3.3s 0-100, 7.6s 0-200, 230 km/h top
    turnSpeed: 2.85,
    wheelBase: 2.68,
    suspStiffness: 68,
    suspDamping: 9.2,
    maxFuel: 65,
    fuelBurnPerSec: 0.46,
  },
  suv: {
    name: 'Ранчер 4x4',
    width: 2.25,
    length: 4.85,
    height: 1.86,
    mass: 2450,
    maxHp: 460,
    maxSpeed: 38, // ~137 km/h heavy SUV
    accel: 4.9, // verified 8.8s 0-100 km/h, 137 km/h top
    turnSpeed: 2.1,
    wheelBase: 2.98,
    suspStiffness: 34,
    suspDamping: 6.2,
    maxFuel: 88,
    fuelBurnPerSec: 0.36,
  },
  taxi: {
    name: 'Пальма Go Такси',
    width: 2.06,
    length: 4.58,
    height: 1.5,
    mass: 1500,
    maxHp: 350,
    maxSpeed: 43, // ~155 km/h
    accel: 5.7,
    turnSpeed: 2.52,
    wheelBase: 2.78,
    suspStiffness: 46,
    suspDamping: 7.4,
    maxFuel: 62,
    fuelBurnPerSec: 0.25,
  },
  bus: {
    name: 'Сити-Бас ЛП',
    width: 2.52,
    length: 9.8,
    height: 2.95,
    mass: 12500,
    maxHp: 1100,
    maxSpeed: 24, // ~86 km/h city transit bus
    accel: 3.1,
    turnSpeed: 1.52,
    wheelBase: 5.4,
    suspStiffness: 36,
    suspDamping: 7.2,
    maxFuel: 190,
    fuelBurnPerSec: 0.48,
  },
  police: {
    name: 'Полиция Лос-Пальма',
    width: 2.1,
    length: 4.65,
    height: 1.54,
    mass: 1850,
    maxHp: 420,
    maxSpeed: 52, // ~187 km/h interceptor
    accel: 6.8, // verified 5.7s 0-100 km/h, 187 km/h top
    turnSpeed: 2.68,
    wheelBase: 2.82,
    suspStiffness: 56,
    suspDamping: 8.2,
    maxFuel: 72,
    fuelBurnPerSec: 0.32,
  },
  omon_van: {
    name: 'Спецтранспорт ОМОН',
    width: 2.38,
    length: 5.3,
    height: 2.25,
    mass: 5400,
    maxHp: 680,
    maxSpeed: 34, // ~122 km/h armored van
    accel: 4.0, // verified 11.2s 0-100 km/h, 122 km/h top
    turnSpeed: 1.98,
    wheelBase: 3.35,
    suspStiffness: 30,
    suspDamping: 6.4,
    maxFuel: 110,
    fuelBurnPerSec: 0.4,
  },
  army_truck: {
    name: 'Армейский БТР',
    width: 2.48,
    length: 5.6,
    height: 2.35,
    mass: 12800,
    maxHp: 950,
    maxSpeed: 32, // ~115 km/h heavy APC
    accel: 3.4,
    turnSpeed: 1.82,
    wheelBase: 3.55,
    suspStiffness: 28,
    suspDamping: 6.8,
    maxFuel: 180,
    fuelBurnPerSec: 0.46,
  },
  army_tank: {
    name: 'Танк «Тигр-М»',
    width: 3.1,
    length: 5.8,
    height: 2.35,
    mass: 46000,
    maxHp: 1800,
    maxSpeed: 21, // ~76 km/h tracked armor
    accel: 2.7,
    turnSpeed: 1.5,
    wheelBase: 3.8,
    suspStiffness: 42,
    suspDamping: 9.0,
    maxFuel: 340,
    fuelBurnPerSec: 0.72,
  },
  speedboat: {
    name: 'Катер «Вайс»',
    width: 2.35,
    length: 6.4,
    height: 1.6,
    mass: 1650,
    maxHp: 360,
    maxSpeed: 34,
    accel: 5.2,
    turnSpeed: 2.35,
    wheelBase: 4.0,
    suspStiffness: 24,
    suspDamping: 5.0,
    maxFuel: 140,
    fuelBurnPerSec: 0.38,
  },
  motorboat: {
    name: 'Лодка «Рыбак»',
    width: 2.25,
    length: 5.4,
    height: 1.9,
    mass: 1200,
    maxHp: 320,
    maxSpeed: 21,
    accel: 3.1,
    turnSpeed: 2.0,
    wheelBase: 3.4,
    suspStiffness: 20,
    suspDamping: 4.5,
    maxFuel: 95,
    fuelBurnPerSec: 0.24,
  },
  jetski: {
    name: 'Гидроцикл «Волна»',
    width: 1.25,
    length: 3.1,
    height: 1.15,
    mass: 420,
    maxHp: 240,
    maxSpeed: 38,
    accel: 7.8,
    turnSpeed: 3.2,
    wheelBase: 2.0,
    suspStiffness: 30,
    suspDamping: 5.5,
    maxFuel: 38,
    fuelBurnPerSec: 0.26,
  },
  ambulance: {
    name: 'Скорая помощь',
    width: 2.34,
    length: 5.25,
    height: 2.28,
    mass: 3650,
    maxHp: 520,
    maxSpeed: 35, // ~126 km/h EMS van
    accel: 4.3, // verified 10.3s 0-100 km/h, 126 km/h top
    turnSpeed: 2.15,
    wheelBase: 3.3,
    suspStiffness: 32,
    suspDamping: 6.4,
    maxFuel: 98,
    fuelBurnPerSec: 0.34,
  },
  skateboard: {
    name: 'Скейтборд',
    width: 0.44,
    length: 1.18,
    height: 0.16,
    mass: 85,
    maxHp: 999,
    maxSpeed: 19,
    accel: 9.2,
    turnSpeed: 3.4,
    wheelBase: 0.66,
    suspStiffness: 60,
    suspDamping: 9.0,
    maxFuel: 0,
    fuelBurnPerSec: 0,
  },
};

export function isBoatKind(kind: VehicleKind): boolean {
  return kind === 'speedboat' || kind === 'motorboat' || kind === 'jetski';
}

export function isSkateboardKind(kind: VehicleKind): boolean {
  return kind === 'skateboard';
}

export interface VehicleRig {
  root: THREE.Group;
  bodyGroup?: THREE.Group; // Suspended independently over the 4 wheels for realistic squat/dive/roll!
  bodyMat: THREE.MeshStandardMaterial;
  glassMat?: THREE.MeshStandardMaterial;
  frontGlassMat?: THREE.MeshStandardMaterial;
  rearGlassMat?: THREE.MeshStandardMaterial;
  leftGlassMat?: THREE.MeshStandardMaterial;
  rightGlassMat?: THREE.MeshStandardMaterial;
  frontGlassMesh?: THREE.Mesh;
  rearGlassMesh?: THREE.Mesh;
  leftGlassMesh?: THREE.Mesh;
  rightGlassMesh?: THREE.Mesh;
  chassisMesh?: THREE.Mesh;
  hoodMesh?: THREE.Mesh;
  trunkMesh?: THREE.Mesh;
  leftSidePanel?: THREE.Mesh;
  rightSidePanel?: THREE.Mesh;
  fuelTankMesh?: THREE.Mesh;
  frontBumper?: THREE.Mesh;
  rearBumper?: THREE.Mesh;
  fireGlowMesh?: THREE.Mesh;
  wheels: THREE.Group[]; // [FL, FR, RL, RR] spin pivots
  frontWheelSteers: THREE.Group[]; // [FL, FR] steer/camber pivots
  wheelSteerPivots?: THREE.Group[]; // all 4 [FL, FR, RL, RR] outer pivots for puncture drop
  tireMeshes?: THREE.Mesh[]; // [FL, FR, RL, RR] tire rubber meshes for flat-tire squash
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  headlightLeftMat?: THREE.MeshStandardMaterial;
  headlightRightMat?: THREE.MeshStandardMaterial;
  taillightLeftMat?: THREE.MeshStandardMaterial;
  taillightRightMat?: THREE.MeshStandardMaterial;
  sirenRedMat?: THREE.MeshStandardMaterial;
  sirenBlueMat?: THREE.MeshStandardMaterial;
  turretGroup?: THREE.Group;
  driverMesh?: THREE.Group;
  wheelBaseY?: number;
  baseFrontBumperY?: number;
  baseFrontBumperZ?: number;
  baseRearBumperY?: number;
  baseRearBumperZ?: number;
  baseHoodY?: number;
  baseTrunkY?: number;
  baseTrunkZ?: number;
  baseLeftPanelX?: number;
  baseRightPanelX?: number;
}

// === Shared Cached Vehicle Geometries & Materials (Low Draw Overhead & Fast Mobile Shader Reuse) ===
let _vehShadowMat: THREE.MeshBasicMaterial | null = null;
const _vehShadowPlaneGeo = new THREE.PlaneGeometry(1, 1);
const _vehTrimMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.72, metalness: 0.3 });
const _vehDarkMat = new THREE.MeshStandardMaterial({ color: 0x0b0e12, roughness: 0.85, metalness: 0.15 });
const _vehChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.94 });
const _vehTireMat = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.88, metalness: 0.06 });
const _vehCaliperMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.4 });
const _vehPlateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
const _vehFireGeo = new THREE.SphereGeometry(0.55, 7, 5);
const _vehFireMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.8 });
const _vehExhaustGeo = new THREE.CylinderGeometry(0.055, 0.062, 0.24, 10).rotateX(Math.PI / 2);
const _vehMirrorStemGeo = new THREE.BoxGeometry(0.12, 0.04, 0.05);
const _vehMirrorCapGeo = new THREE.BoxGeometry(0.18, 0.11, 0.14);
const _vehHandleGeo = new THREE.BoxGeometry(0.05, 0.04, 0.22);
const _vehPlateGeo = new THREE.BoxGeometry(0.52, 0.16, 0.04);
const _vehDriverSkinMat = new THREE.MeshStandardMaterial({ color: 0xd6a48a, roughness: 0.7 });
const _vehDriverHairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
const _vehDriverTorsoMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
const _vehPoliceTorsoMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.75 });
const _vehSeatMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.85, metalness: 0.08 });
const _vehDashMat = new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.78, metalness: 0.14 });
const _vehSteerGeo = new THREE.TorusGeometry(0.16, 0.024, 7, 16);
const _vehSteerColGeo = new THREE.CylinderGeometry(0.026, 0.032, 0.24, 7);
const _vehSeatBaseGeo = new THREE.BoxGeometry(0.46, 0.13, 0.46);
const _vehSeatBackGeo = new THREE.BoxGeometry(0.44, 0.44, 0.12);
const _vehHeadrestGeo = new THREE.BoxGeometry(0.22, 0.14, 0.09);
const _vehDriverTorsoGeo = new THREE.CylinderGeometry(0.18, 0.16, 0.34, 8);
const _vehDriverHeadGeo = new THREE.SphereGeometry(0.14, 10, 8);
const _vehDriverHairGeo = new THREE.SphereGeometry(0.146, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.55);

const _hullGeoCache = new Map<string, THREE.BufferGeometry>();
const _wheelGeoCache = new Map<
  string,
  {
    tire: THREE.BufferGeometry;
    sidewall: THREE.BufferGeometry;
    rim: THREE.BufferGeometry;
    disc: THREE.BufferGeometry;
    spoke: THREE.BufferGeometry;
    hub: THREE.BufferGeometry;
    caliper: THREE.BufferGeometry;
  }
>();

function getVehicleShadowMat(): THREE.MeshBasicMaterial {
  if (_vehShadowMat) return _vehShadowMat;
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 64;
  shadowCanvas.height = 64;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(32, 32, 8, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0,0,0,0.58)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 64, 64);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  _vehShadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  return _vehShadowMat;
}

/**
 * Builds a smooth beveled ExtrudeGeometry side-profile hull oriented along +Z (forward),
 * giving every car class real automotive curvature, hood rake, roofline & trunk contour!
 */
function getSculptedHullGeo(kind: VehicleKind, w: number, len: number): THREE.BufferGeometry {
  const key = `${kind}_${w.toFixed(2)}_${len.toFixed(2)}`;
  const cached = _hullGeoCache.get(key);
  if (cached) return cached;

  const halfL = len * 0.5;
  const s = new THREE.Shape();
  // Note: ExtrudeGeometry extends along local Z (width), shape X becomes car length (+Z after rotateY)
  if (kind === 'sports') {
    s.moveTo(-halfL, 0.24);
    s.lineTo(halfL - 0.14, 0.22);
    s.quadraticCurveTo(halfL + 0.08, 0.34, halfL - 0.02, 0.58);
    s.quadraticCurveTo(halfL - 0.28, 0.78, halfL * 0.32, 0.84);
    s.lineTo(-halfL * 0.24, 0.84);
    s.quadraticCurveTo(-halfL + 0.25, 0.86, -halfL + 0.02, 0.76);
    s.lineTo(-halfL - 0.04, 0.42);
    s.closePath();
  } else if (kind === 'muscle') {
    s.moveTo(-halfL, 0.26);
    s.lineTo(halfL, 0.26);
    s.lineTo(halfL + 0.04, 0.64);
    s.quadraticCurveTo(halfL - 0.1, 0.88, halfL * 0.38, 0.92);
    s.lineTo(-halfL * 0.4, 0.94);
    s.quadraticCurveTo(-halfL + 0.2, 0.92, -halfL - 0.03, 0.74);
    s.lineTo(-halfL, 0.34);
    s.closePath();
  } else if (kind === 'suv') {
    s.moveTo(-halfL, 0.36);
    s.lineTo(halfL, 0.36);
    s.lineTo(halfL + 0.03, 0.92);
    s.quadraticCurveTo(halfL - 0.12, 1.12, halfL * 0.36, 1.14);
    s.lineTo(-halfL + 0.1, 1.14);
    s.quadraticCurveTo(-halfL - 0.02, 1.08, -halfL - 0.02, 0.64);
    s.closePath();
  } else if (kind === 'omon_van' || kind === 'army_truck' || kind === 'ambulance') {
    s.moveTo(-halfL, 0.44);
    s.lineTo(halfL, 0.44);
    s.lineTo(halfL + 0.04, 1.12);
    s.lineTo(halfL * 0.64, 1.66);
    s.lineTo(-halfL + 0.06, 1.72);
    s.quadraticCurveTo(-halfL - 0.04, 1.62, -halfL - 0.03, 0.82);
    s.closePath();
  } else {
    // sedan & police interceptor
    s.moveTo(-halfL, 0.26);
    s.lineTo(halfL, 0.26);
    s.quadraticCurveTo(halfL + 0.08, 0.46, halfL - 0.06, 0.76);
    s.quadraticCurveTo(halfL - 0.32, 0.92, halfL * 0.36, 0.94);
    s.lineTo(-halfL * 0.42, 0.94);
    s.quadraticCurveTo(-halfL + 0.18, 0.92, -halfL - 0.03, 0.74);
    s.lineTo(-halfL, 0.32);
    s.closePath();
  }

  const bevel = kind === 'omon_van' || kind === 'army_truck' || kind === 'ambulance' ? 0.05 : 0.085;
  const extrudeDepth = Math.max(0.4, w - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  // Center along Z then rotate so profile length runs along +Z (forward) and width along X!
  geo.translate(0, 0, -extrudeDepth * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  _hullGeoCache.set(key, geo);
  return geo;
}

function getSculptedCabinGeo(kind: VehicleKind, w: number, len: number): THREE.BufferGeometry {
  // Kept for lightweight roof-cap profile reference if needed
  const key = `cab_${kind}_${w.toFixed(2)}_${len.toFixed(2)}`;
  const cached = _hullGeoCache.get(key);
  if (cached) return cached;

  const s = new THREE.Shape();
  s.moveTo(-len * 0.22, 0);
  s.lineTo(len * 0.12, 0);
  s.lineTo(len * 0.09, 0.06);
  s.lineTo(-len * 0.2, 0.06);
  s.closePath();

  const extrudeDepth = Math.max(0.4, w * 0.78);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.translate(0, 0, -extrudeDepth * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  _hullGeoCache.set(key, geo);
  return geo;
}

function getWheelGeoSet(radius: number, width: number) {
  const key = `${radius.toFixed(2)}_${width.toFixed(2)}`;
  const cached = _wheelGeoCache.get(key);
  if (cached) return cached;

  const tire = new THREE.CylinderGeometry(radius, radius, width, 24).rotateZ(Math.PI / 2);
  const sidewall = new THREE.TorusGeometry(radius * 0.84, width * 0.22, 6, 20).rotateY(Math.PI / 2);
  const rim = new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width * 0.72, 16).rotateZ(Math.PI / 2);
  const disc = new THREE.CylinderGeometry(radius * 0.46, radius * 0.46, width * 0.5, 14).rotateZ(Math.PI / 2);
  const spoke = new THREE.BoxGeometry(width * 0.96, radius * 1.16, 0.055);
  const hub = new THREE.CylinderGeometry(radius * 0.19, radius * 0.19, width * 1.06, 12).rotateZ(Math.PI / 2);
  const caliper = new THREE.BoxGeometry(width * 0.38, radius * 0.32, radius * 0.22);

  const set = { tire, sidewall, rim, disc, spoke, hub, caliper };
  _wheelGeoCache.set(key, set);
  return set;
}

export function buildVehicle(
  kind: VehicleKind,
  paintHex: number,
  enableClearcoat: boolean
): VehicleRig {
  const spec = VEHICLE_SPECS[kind];
  const root = new THREE.Group();

  // === Rideable Skateboard Builder (curved maple deck, grip tape, trucks & 4 urethane wheels) ===
  if (isSkateboardKind(kind)) {
    const bodyMat = new THREE.MeshStandardMaterial({ color: paintHex, roughness: 0.32, metalness: 0.12 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.94, metalness: 0.02 });
    const mapleMat = new THREE.MeshStandardMaterial({ color: 0xd6a974, roughness: 0.68 });
    const truckMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.38 });
    const headlightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x000000, emissiveIntensity: 0 });
    const taillightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x000000, emissiveIntensity: 0 });

    const shadowDisc = new THREE.Mesh(_vehShadowPlaneGeo, getVehicleShadowMat());
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    shadowDisc.scale.set(0.62, 1.38, 1);
    root.add(shadowDisc);

    const bodyGroup = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.78), bodyMat);
    deck.position.y = 0.115;
    deck.castShadow = true;
    const deckEdge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.022, 0.79), mapleMat);
    deckEdge.position.y = 0.118;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.014, 0.76), gripMat);
    grip.position.y = 0.135;

    // Kick-tail & upturned nose
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.03, 0.24), bodyMat);
    nose.position.set(0, 0.15, 0.48);
    nose.rotation.x = -0.34;
    const noseGrip = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.014, 0.23), gripMat);
    noseGrip.position.set(0, 0.167, 0.48);
    noseGrip.rotation.x = -0.34;

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.03, 0.24), bodyMat);
    tail.position.set(0, 0.15, -0.48);
    tail.rotation.x = 0.34;
    const tailGrip = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.014, 0.23), gripMat);
    tailGrip.position.set(0, 0.167, -0.48);
    tailGrip.rotation.x = 0.34;

    // Subtle graphic stripe under deck
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.01, 0.56),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    stripe.position.y = 0.095;

    // Front & rear metal trucks
    const fTruck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.06), truckMat);
    fTruck.position.set(0, 0.068, 0.31);
    const rTruck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.06), truckMat);
    rTruck.position.set(0, 0.068, -0.31);

    bodyGroup.add(deckEdge, deck, grip, nose, noseGrip, tail, tailGrip, stripe, fTruck, rTruck);
    root.add(bodyGroup);

    const wGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.044, 10);
    wGeo.rotateZ(Math.PI / 2);
    const wheels: THREE.Group[] = [];
    const wCoords: [number, number, number][] = [
      [-0.185, 0.052, 0.31],
      [0.185, 0.052, 0.31],
      [-0.185, 0.052, -0.31],
      [0.185, 0.052, -0.31],
    ];
    for (const [wx, wy, wz] of wCoords) {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const wm = new THREE.Mesh(wGeo, wheelMat);
      wg.add(wm);
      root.add(wg);
      wheels.push(wg);
    }

    return {
      root,
      bodyGroup,
      bodyMat,
      wheels,
      frontWheelSteers: [],
      headlightMat,
      taillightMat,
    };
  }

  // === Watercraft Builder (V-hull speedboat, utility motorboat, sporty jetski) ===
  if (isBoatKind(kind)) {
    const bodyMat = enableClearcoat
      ? new THREE.MeshPhysicalMaterial({ color: paintHex, roughness: 0.2, metalness: 0.18, clearcoat: 0.9, clearcoatRoughness: 0.12 })
      : new THREE.MeshStandardMaterial({ color: paintHex, roughness: 0.28, metalness: 0.15 });
    const deckMat = new THREE.MeshStandardMaterial({ color: kind === 'motorboat' ? 0xd6c7a9 : 0xf8fafc, roughness: 0.48 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.78 });
    const seatMat = new THREE.MeshStandardMaterial({ color: kind === 'jetski' ? 0x18181b : 0xb91c1c, roughness: 0.75 });
    const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.5 });
    const taillightMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.5 });

    if (kind === 'jetski') {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 2.75), bodyMat);
      hull.position.set(0, 0.2, -0.05);
      hull.castShadow = true;
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.0, 4), bodyMat);
      bow.rotation.set(Math.PI / 2, Math.PI / 4, 0);
      bow.position.set(0, 0.28, 1.6);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 1.25), seatMat);
      seat.position.set(0, 0.55, -0.2);
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 0.5), deckMat);
      dash.position.set(0, 0.58, 0.7);
      dash.rotation.x = -0.35;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.88, 8), _vehChromeMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 0.84, 0.62);
      root.add(hull, bow, seat, dash, bar);
    } else if (kind === 'speedboat') {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 4.9), bodyMat);
      hull.position.set(0, 0.28, -0.45);
      hull.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.16, 4.92), deckMat);
      stripe.position.set(0, 0.58, -0.45);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(1.52, 2.25, 4), bodyMat);
      bow.rotation.set(Math.PI / 2, Math.PI / 4, 0);
      bow.scale.set(1.0, 1.0, 0.48);
      bow.position.set(0, 0.32, 2.95);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 2.1), deckMat);
      deck.position.set(0, 0.66, 1.0);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.44, 0.8), glassMat);
      wind.position.set(0, 0.88, 0.32);
      wind.rotation.x = -0.58;
      const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.52, 0.62), seatMat);
      seatL.position.set(-0.5, 0.65, -0.55);
      const seatR = seatL.clone();
      seatR.position.x = 0.5;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.46, 0.68), seatMat);
      bench.position.set(0, 0.62, -1.95);
      for (const mx of [-0.48, 0.48]) {
        const motor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.46), _vehTrimMat);
        motor.position.set(mx, 0.42, -3.05);
        root.add(motor);
      }
      const port = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), taillightMat);
      port.position.set(-1.05, 0.7, 1.25);
      const stbd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      stbd.position.set(1.05, 0.7, 1.25);
      root.add(hull, stripe, bow, deck, wind, seatL, seatR, bench, port, stbd);
    } else {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.76, 4.3), bodyMat);
      hull.position.set(0, 0.3, -0.25);
      hull.castShadow = true;
      const bow = new THREE.Mesh(new THREE.ConeGeometry(1.48, 1.5, 4), bodyMat);
      bow.rotation.set(Math.PI / 2, Math.PI / 4, 0);
      bow.scale.set(1.0, 1.0, 0.55);
      bow.position.set(0, 0.34, 2.55);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 3.85), deckMat);
      deck.position.set(0, 0.64, -0.22);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.05, 1.55), deckMat);
      cabin.position.set(0, 1.18, 0.2);
      cabin.castShadow = true;
      const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.48, 1.1), glassMat);
      cabGlass.position.set(0, 1.38, 0.36);
      const motor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.48), _vehTrimMat);
      motor.position.set(0, 0.36, -2.55);
      const lifeRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 16), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
      lifeRing.position.set(0.84, 1.15, 0.1);
      lifeRing.rotation.y = Math.PI / 2;
      root.add(hull, bow, deck, cabin, cabGlass, motor, lifeRing);
    }

    const fireGlowMesh = new THREE.Mesh(_vehFireGeo, _vehFireMat);
    fireGlowMesh.position.set(0, 0.9, -0.5);
    fireGlowMesh.visible = false;
    root.add(fireGlowMesh);

    return {
      root,
      bodyMat,
      glassMat,
      fireGlowMesh,
      wheels: [],
      frontWheelSteers: [],
      headlightMat,
      taillightMat,
    };
  }

  // Contact shadow disc grounded under wheels
  const shadowMesh = new THREE.Mesh(_vehShadowPlaneGeo, getVehicleShadowMat());
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.035;
  shadowMesh.scale.set(spec.width * 1.48, spec.length * 1.24, 1);
  root.add(shadowMesh);

  const isOmon = kind === 'omon_van';
  const isArmy = kind === 'army_truck' || kind === 'army_tank';
  const isTaxi = kind === 'taxi';
  const isBus = kind === 'bus';
  const bodyColor =
    kind === 'police'
      ? 0x111827
      : isOmon
      ? 0x0f172a
      : isArmy
      ? 0x3f4f2f
      : isTaxi
      ? 0xfacc15
      : isBus
      ? 0x0284c7
      : paintHex;
  const useClearcoat = !isArmy && !isBus && enableClearcoat;

  const bodyMat: THREE.MeshStandardMaterial = useClearcoat
    ? new THREE.MeshPhysicalMaterial({
        color: bodyColor,
        roughness: isOmon ? 0.62 : 0.22,
        metalness: isOmon ? 0.28 : 0.5,
        clearcoat: 0.94,
        clearcoatRoughness: 0.1,
      })
    : new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: isArmy || isOmon ? 0.62 : 0.28,
        metalness: isArmy || isOmon ? 0.28 : 0.4,
      });

  const whiteDoorMat: THREE.MeshStandardMaterial = enableClearcoat
    ? new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        roughness: 0.26,
        metalness: 0.35,
        clearcoat: 0.85,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.3,
        metalness: 0.35,
      });

  // Crystal-clear front windshield glass (transparent so driver + steering wheel + dashboard show clearly!)
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.06,
    metalness: 0.35,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  // Per-vehicle-class factory tint on side & rear windows — independent materials per pane for localized shattering!
  const isHeavyTint = kind === 'suv' || kind === 'sports' || kind === 'muscle' || isOmon;
  const sideTintColor = isHeavyTint ? 0x090d14 : 0x1e293b;
  const sideTintOpacity = isOmon ? 0.68 : isHeavyTint ? 0.52 : 0.26;
  const rearGlassMat = new THREE.MeshStandardMaterial({
    color: sideTintColor,
    roughness: 0.08,
    metalness: 0.55,
    transparent: true,
    opacity: sideTintOpacity,
    depthWrite: false,
  });
  const leftGlassMat = new THREE.MeshStandardMaterial({
    color: sideTintColor,
    roughness: 0.08,
    metalness: 0.55,
    transparent: true,
    opacity: sideTintOpacity,
    depthWrite: false,
  });
  const rightGlassMat = new THREE.MeshStandardMaterial({
    color: sideTintColor,
    roughness: 0.08,
    metalness: 0.55,
    transparent: true,
    opacity: sideTintOpacity,
    depthWrite: false,
  });

  const headlightLeftMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.72,
    roughness: 0.18,
  });
  const headlightRightMat = headlightLeftMat.clone();
  const taillightLeftMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });
  const taillightRightMat = taillightLeftMat.clone();
  const headlightMat = headlightLeftMat;
  const taillightMat = taillightLeftMat;

  const wheels: THREE.Group[] = [];
  const frontWheelSteers: THREE.Group[] = [];
  const wheelSteerPivots: THREE.Group[] = [];
  const tireMeshes: THREE.Mesh[] = [];
  let sirenRedMat: THREE.MeshStandardMaterial | undefined;
  let sirenBlueMat: THREE.MeshStandardMaterial | undefined;
  let turretGroup: THREE.Group | undefined;

  // Separate suspended body group so chassis bounces/rolls/pitches independently from wheels!
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // === Dedicated Full City Transit Bus Builder (Hollow Interior, Seats, Handrails, Panoramic Windows, LED Route Sign!) ===
  if (isBus) {
    const busW = spec.width;
    const busL = spec.length;
    const floorY = 0.68;
    const sillY = 1.32;
    const roofY = 2.74;

    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(busW, 0.76, busL), bodyMat);
    lowerBody.position.set(0, 0.94, 0);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;

    const whiteStripe = new THREE.Mesh(new THREE.BoxGeometry(busW + 0.03, 0.22, busL + 0.02), whiteDoorMat);
    whiteStripe.position.set(0, 1.24, 0);

    const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(busW - 0.16, 0.08, busL - 0.28), _vehDarkMat);
    interiorFloor.position.set(0, floorY + 0.28, 0);

    // Roof cap & Twin HVAC Air-Conditioning Pods
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(busW - 0.04, 0.14, busL - 0.06), whiteDoorMat);
    roofCap.position.set(0, roofY, 0);
    roofCap.castShadow = true;
    for (const acZ of [-1.8, 1.7]) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 1.55), _vehTrimMat);
      ac.position.set(0, roofY + 0.16, acZ);
      bodyGroup.add(ac);
    }

    // Illuminated Front & Side LED Route Sign ("№1 / Пальма Транс")
    const ledMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
    const frontLed = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 0.08), ledMat);
    frontLed.position.set(0, roofY - 0.16, busL * 0.5 + 0.01);
    const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 1.35), ledMat);
    sideLed.position.set(-busW * 0.5 - 0.01, roofY - 0.18, 2.2);

    // Corner & Window Pillars framing transparent panoramic glazing
    const pillarZ = [busL * 0.48, 2.9, 1.1, -0.7, -2.5, -busL * 0.48];
    for (const pz of pillarZ) {
      for (const sx of [-1, 1]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.11, roofY - sillY, 0.14), _vehTrimMat);
        pil.position.set(sx * (busW * 0.5 - 0.05), (roofY + sillY) * 0.5, pz);
        bodyGroup.add(pil);
      }
    }

    // Curb-side folding bus doors (front & mid-rear on right/left side)
    for (const dz of [2.95, -1.05]) {
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 1.18), _vehTrimMat);
      doorFrame.position.set(busW * 0.5 - 0.01, 1.68, dz);
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 1.02), glassMat);
      doorGlass.position.set(busW * 0.5 - 0.01, 1.78, dz);
      bodyGroup.add(doorFrame, doorGlass);
    }

    // Interior Driver Cockpit + 5 Rows of Passenger Seats + Overhead Handrails
    const busDash = new THREE.Mesh(new THREE.BoxGeometry(busW * 0.45, 0.52, 0.65), _vehDashMat);
    busDash.position.set(-0.55, 1.18, busL * 0.5 - 0.55);
    const busWheel = new THREE.Mesh(_vehSteerGeo, _vehTrimMat);
    busWheel.position.set(-0.62, 1.48, busL * 0.5 - 0.86);
    busWheel.rotation.x = Math.PI * 0.25;
    busWheel.scale.setScalar(1.3);

    const busSeatMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72 });
    for (let r = 0; r < 5; r++) {
      const sz = 2.1 - r * 1.4;
      for (const sx of [-0.72, 0.72]) {
        const sb = new THREE.Mesh(_vehSeatBaseGeo, busSeatMat);
        sb.position.set(sx, 1.12, sz);
        const sk = new THREE.Mesh(_vehSeatBackGeo, busSeatMat);
        sk.position.set(sx, 1.4, sz - 0.18);
        bodyGroup.add(sb, sk);
      }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.65, 6), _vehChromeMat);
      pole.position.set(0.32, 1.82, sz);
      bodyGroup.add(pole);
    }

    // Large Transparent Panoramic Front Windshield + Independent Left/Right/Rear Glass
    const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(busW - 0.22, roofY - sillY - 0.18, 0.07), glassMat);
    frontWindshield.position.set(0, (roofY + sillY) * 0.5 - 0.06, busL * 0.5 - 0.02);
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(busW - 0.28, roofY - sillY - 0.3, 0.07), rearGlassMat);
    rearGlass.position.set(0, (roofY + sillY) * 0.5 + 0.04, -busL * 0.5 + 0.02);
    const leftGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, roofY - sillY - 0.12, busL - 0.35), leftGlassMat);
    leftGlassMesh.position.set(-(busW * 0.5 - 0.03), (roofY + sillY) * 0.5, 0);
    const rightGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, roofY - sillY - 0.12, busL - 0.35), rightGlassMat);
    rightGlassMesh.position.set(busW * 0.5 - 0.03, (roofY + sillY) * 0.5, 0);
    bodyGroup.add(leftGlassMesh, rightGlassMesh);

    // Seated Bus Driver (visible behind giant clear panoramic windshield!)
    const driverMesh = new THREE.Group();
    const dTorso = new THREE.Mesh(_vehDriverTorsoGeo, _vehPoliceTorsoMat);
    dTorso.position.set(-0.62, 1.48, busL * 0.5 - 1.15);
    const dHead = new THREE.Mesh(_vehDriverHeadGeo, _vehDriverSkinMat);
    dHead.position.set(-0.62, 1.74, busL * 0.5 - 1.15);
    const dHair = new THREE.Mesh(_vehDriverHairGeo, _vehDriverHairMat);
    dHair.position.copy(dHead.position);
    driverMesh.add(dTorso, dHead, dHair);
    driverMesh.visible = true;

    // Bumpers, Left/Right Headlights & Taillights + Side Rub Rails
    const bY = 0.54;
    const fBZ = busL * 0.5 + 0.05;
    const rBZ = -busL * 0.5 - 0.05;
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(busW * 0.98, 0.26, 0.24), _vehTrimMat);
    frontBumper.position.set(0, bY, fBZ);
    const rearBumper = frontBumper.clone();
    rearBumper.position.set(0, bY, rBZ);

    const busLeftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, busL * 0.84), _vehTrimMat);
    busLeftPanel.position.set(-(busW * 0.5 + 0.01), 0.72, 0);
    const busRightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, busL * 0.84), _vehTrimMat);
    busRightPanel.position.set(busW * 0.5 + 0.01, 0.72, 0);
    const busFuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, 1.1), _vehDarkMat);
    busFuelTank.position.set(-(busW * 0.36), 0.52, -busL * 0.22);

    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.09), headlightLeftMat);
    hlL.position.set(-(busW * 0.35), 0.78, busL * 0.5 + 0.02);
    const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.09), headlightRightMat);
    hlR.position.set(busW * 0.35, 0.78, busL * 0.5 + 0.02);
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.09), taillightLeftMat);
    tlL.position.set(-(busW * 0.36), 0.88, -busL * 0.5 - 0.02);
    const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.09), taillightRightMat);
    tlR.position.set(busW * 0.36, 0.88, -busL * 0.5 - 0.02);
    bodyGroup.add(hlL, hlR, tlL, tlR, busLeftPanel, busRightPanel, busFuelTank);

    bodyGroup.add(
      lowerBody,
      whiteStripe,
      interiorFloor,
      roofCap,
      frontLed,
      sideLed,
      busDash,
      busWheel,
      frontWindshield,
      rearGlass,
      driverMesh,
      frontBumper,
      rearBumper
    );

    const wRad = 0.52;
    const wWide = 0.36;
    const wGeo = getWheelGeoSet(wRad, wWide);
    const halfTrack = busW * 0.48;
    const halfWb = spec.wheelBase * 0.5;
    const busWheels: [number, number, number][] = [
      [-halfTrack, wRad, halfWb],
      [halfTrack, wRad, halfWb],
      [-halfTrack, wRad, -halfWb],
      [halfTrack, wRad, -halfWb],
    ];
    busWheels.forEach(([wx, wy, wz], idx) => {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(wx, wy, wz);
      const spinPivot = new THREE.Group();
      const tire = new THREE.Mesh(wGeo.tire, _vehTireMat);
      const sidewall = new THREE.Mesh(wGeo.sidewall, _vehTireMat);
      sidewall.position.x = idx % 2 === 0 ? -wWide * 0.32 : wWide * 0.32;
      tire.add(sidewall);
      const rim = new THREE.Mesh(wGeo.rim, _vehTrimMat);
      const spokeA = new THREE.Mesh(wGeo.spoke, _vehTrimMat);
      const spokeB = new THREE.Mesh(wGeo.spoke, _vehTrimMat);
      spokeB.rotation.x = Math.PI / 2;
      const hub = new THREE.Mesh(wGeo.hub, _vehChromeMat);
      spinPivot.add(tire, rim, spokeA, spokeB, hub);
      steerPivot.add(spinPivot);
      root.add(steerPivot);
      wheels.push(spinPivot);
      wheelSteerPivots.push(steerPivot);
      tireMeshes.push(tire);
      if (idx < 2) frontWheelSteers.push(steerPivot);
    });

    const fireGlowMesh = new THREE.Mesh(_vehFireGeo, _vehFireMat);
    fireGlowMesh.position.set(0, 1.0, -busL * 0.4);
    fireGlowMesh.visible = false;
    bodyGroup.add(fireGlowMesh);

    return {
      root,
      bodyGroup,
      bodyMat,
      glassMat,
      frontGlassMat: glassMat,
      rearGlassMat,
      leftGlassMat,
      rightGlassMat,
      frontGlassMesh: frontWindshield,
      rearGlassMesh: rearGlass,
      leftGlassMesh,
      rightGlassMesh,
      chassisMesh: lowerBody,
      leftSidePanel: busLeftPanel,
      rightSidePanel: busRightPanel,
      fuelTankMesh: busFuelTank,
      frontBumper,
      rearBumper,
      fireGlowMesh,
      wheels,
      frontWheelSteers,
      wheelSteerPivots,
      tireMeshes,
      headlightMat,
      taillightMat,
      headlightLeftMat,
      headlightRightMat,
      taillightLeftMat,
      taillightRightMat,
      driverMesh,
      wheelBaseY: wRad,
      baseFrontBumperY: bY,
      baseFrontBumperZ: fBZ,
      baseRearBumperY: bY,
      baseRearBumperZ: rBZ,
      baseLeftPanelX: -(busW * 0.5 + 0.01),
      baseRightPanelX: busW * 0.5 + 0.01,
    };
  }

  if (kind === 'army_tank') {
    const trackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.3 });
    const leftTrack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, spec.length * 0.98), trackMat);
    leftTrack.position.set(-spec.width * 0.38, 0.4, 0);
    leftTrack.castShadow = true;
    const rightTrack = leftTrack.clone();
    rightTrack.position.x = spec.width * 0.38;
    root.add(leftTrack, rightTrack);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.76, 0.72, spec.length * 0.92), bodyMat);
    hull.position.set(0, 0.72, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;

    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.74, 0.42, 0.95), bodyMat);
    frontSlope.position.set(0, 0.68, spec.length * 0.42);
    frontSlope.rotation.x = 0.45;
    bodyGroup.add(hull, frontSlope);

    turretGroup = new THREE.Group();
    turretGroup.position.set(0, 1.38, -0.15);
    const turret = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.66, 2.25), bodyMat);
    turret.castShadow = true;
    const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.14, 10), _vehTrimMat);
    hatch.position.set(-0.32, 0.38, -0.2);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.6, 12), bodyMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.04, 2.45);
    barrel.castShadow = true;
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 12), _vehTrimMat);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.04, 4.22);
    turretGroup.add(turret, hatch, barrel, muzzle);
    bodyGroup.add(turretGroup);

    const hlGeo = new THREE.BoxGeometry(0.32, 0.16, 0.08);
    const hlL = new THREE.Mesh(hlGeo, headlightMat);
    hlL.position.set(-0.92, 0.86, spec.length * 0.47);
    const hlR = hlL.clone();
    hlR.position.x = 0.92;
    bodyGroup.add(hlL, hlR);

    const fireGlowMesh = new THREE.Mesh(_vehFireGeo, _vehFireMat);
    fireGlowMesh.scale.setScalar(1.18);
    fireGlowMesh.position.set(0, 1.15, -spec.length * 0.25);
    fireGlowMesh.visible = false;
    bodyGroup.add(fireGlowMesh);

    return {
      root,
      bodyGroup,
      bodyMat,
      chassisMesh: hull,
      fireGlowMesh,
      wheels,
      frontWheelSteers,
      headlightMat,
      taillightMat,
      turretGroup,
    };
  }

  // 1. Sculpted Beveled Lower Body Hull (cached per vehicle class!)
  const isAmbulance = kind === 'ambulance';
  const isVanOrApc = isOmon || isAmbulance || kind === 'army_truck';
  const hullGeo = getSculptedHullGeo(kind === 'taxi' ? 'sedan' : kind, spec.width, spec.length);
  const chassis = new THREE.Mesh(hullGeo, isAmbulance ? whiteDoorMat : bodyMat);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyGroup.add(chassis);

  // Dark rocker side skirts & lower rear diffuser
  const skirtGeo = new THREE.BoxGeometry(spec.width * 1.01, 0.1, spec.length * 0.54);
  const skirt = new THREE.Mesh(skirtGeo, _vehDarkMat);
  skirt.position.set(0, isVanOrApc ? 0.44 : 0.28, 0);
  bodyGroup.add(skirt);

  const beltY = isVanOrApc ? 1.66 : kind === 'suv' ? 1.12 : kind === 'sports' ? 0.82 : 0.91;

  // Police white doors / Taxi checkerboard side stripe / OMON tactical stripe / Ambulance cross
  if (kind === 'police') {
    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.04, 0.54, spec.length * 0.44),
      whiteDoorMat
    );
    doorPanel.position.set(0, 0.62, 0.06);
    bodyGroup.add(doorPanel);
  } else if (isTaxi) {
    const checkerDark = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.04, 0.12, spec.length * 0.52),
      _vehTrimMat
    );
    checkerDark.position.set(0, 0.72, 0.02);
    const doorDecal = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.05, 0.22, 0.88),
      whiteDoorMat
    );
    doorDecal.position.set(0, 0.58, 0.05);
    bodyGroup.add(checkerDark, doorDecal);
  } else if (isAmbulance) {
    const ambRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
    const ambStripe = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.04, 0.22, spec.length * 0.96),
      ambRedMat
    );
    ambStripe.position.set(0, 0.94, 0);
    // Bold Red Cross emblems on both flanks, roof, and rear doors
    for (const sx of [-1, 1]) {
      const cv = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 0.18), ambRedMat);
      cv.position.set(sx * (spec.width * 0.5 + 0.025), 1.32, -0.55);
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.54), ambRedMat);
      ch.position.set(sx * (spec.width * 0.5 + 0.025), 1.32, -0.55);
      bodyGroup.add(cv, ch);
    }
    const roofCrossA = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.86), ambRedMat);
    roofCrossA.position.set(0, beltY + 0.09, -0.55);
    const roofCrossB = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.28), ambRedMat);
    roofCrossB.position.set(0, beltY + 0.09, -0.55);
    const rearCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.06), ambRedMat);
    rearCrossV.position.set(0, 1.32, -spec.length * 0.5 - 0.02);
    const rearCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.06), ambRedMat);
    rearCrossH.position.set(0, 1.32, -spec.length * 0.5 - 0.02);
    bodyGroup.add(ambStripe, roofCrossA, roofCrossB, rearCrossV, rearCrossH);
  } else if (isOmon) {
    const omonStripe = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.04, 0.24, spec.length * 0.92),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 })
    );
    omonStripe.position.set(0, 1.05, 0);
    const bullbar = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.9, 0.52, 0.18), _vehTrimMat);
    bullbar.position.set(0, 0.72, spec.length * 0.5 + 0.14);
    bodyGroup.add(omonStripe, bullbar);
  } else if (kind === 'army_truck') {
    const starMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const starBox = new THREE.Mesh(new THREE.BoxGeometry(spec.width + 0.04, 0.34, 0.34), starMat);
    starBox.position.set(0, 1.15, 0.4);
    const roofHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.22, 10), _vehTrimMat);
    roofHatch.position.set(0, beltY + 0.14, -0.35);
    bodyGroup.add(starBox, roofHatch);
  }

  // 2. Hollow Pillared Greenhouse Cabin + Visible Interior (Seats, Dashboard, Steering Wheel) + Independent Localized Glass!
  let hoodMesh: THREE.Mesh | undefined;
  let trunkMesh: THREE.Mesh | undefined;
  let frontGlassMesh: THREE.Mesh | undefined;
  let rearGlassMesh: THREE.Mesh | undefined;
  let leftGlassMesh: THREE.Mesh | undefined;
  let rightGlassMesh: THREE.Mesh | undefined;
  let cabinTopY = beltY + 0.08;
  const cabinCenterZ = -0.15;

  if (!isVanOrApc) {
    const cabH = kind === 'suv' ? 0.62 : kind === 'sports' ? 0.41 : 0.49;
    cabinTopY = beltY + cabH;
    const roofW = spec.width * 0.78;
    const roofL = kind === 'suv' ? spec.length * 0.5 : kind === 'sports' ? spec.length * 0.28 : spec.length * 0.34;
    const roofZ = kind === 'suv' ? -0.42 : -0.24;
    const roofMat = kind === 'police' ? whiteDoorMat : bodyMat;

    // Slim Roof Cap (no solid cabin block hiding interior!)
    const cabGeo = getSculptedCabinGeo(kind === 'taxi' ? 'sedan' : kind, spec.width, spec.length);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.075, roofL), roofMat);
    roofCap.position.set(0, cabinTopY - 0.02, roofZ);
    roofCap.castShadow = true;
    const roofTrim = new THREE.Mesh(cabGeo, roofMat);
    roofTrim.position.set(0, cabinTopY - 0.06, roofZ + 0.06);
    roofTrim.scale.set(0.96, 0.75, 0.94);
    bodyGroup.add(roofCap, roofTrim);

    // Interior Deck + Dashboard + Instrument Cluster + Steering Wheel + Front Seats + Rear Bench
    const cabDeck = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.82, 0.08, spec.length * 0.52), _vehDarkMat);
    cabDeck.position.set(0, beltY - 0.16, -0.16);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.76, 0.22, 0.34), _vehDashMat);
    dash.position.set(0, beltY - 0.02, 0.56);
    const steerCol = new THREE.Mesh(_vehSteerColGeo, _vehTrimMat);
    steerCol.position.set(-0.34, beltY + 0.04, 0.42);
    steerCol.rotation.x = Math.PI * 0.32;
    const steerWheel = new THREE.Mesh(_vehSteerGeo, _vehTrimMat);
    steerWheel.position.set(-0.34, beltY + 0.12, 0.32);
    steerWheel.rotation.x = Math.PI * 0.22;
    bodyGroup.add(cabDeck, dash, steerCol, steerWheel);

    for (const sx of [-0.35, 0.35]) {
      const seatB = new THREE.Mesh(_vehSeatBaseGeo, _vehSeatMat);
      seatB.position.set(sx, beltY - 0.08, 0.08);
      const seatBack = new THREE.Mesh(_vehSeatBackGeo, _vehSeatMat);
      seatBack.position.set(sx, beltY + 0.11, -0.12);
      seatBack.rotation.x = -0.18;
      const headRest = new THREE.Mesh(_vehHeadrestGeo, _vehSeatMat);
      headRest.position.set(sx, beltY + 0.34, -0.16);
      bodyGroup.add(seatB, seatBack, headRest);
    }
    if (kind !== 'sports') {
      const rearBench = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.72, 0.36, 0.44), _vehSeatMat);
      rearBench.position.set(0, beltY - 0.02, -0.78);
      bodyGroup.add(rearBench);
    }

    // 6 Slim Window Pillars (A-pillars sloped, B-pillars vertical, C-pillars sloped)
    const winFrontBotZ = spec.length * 0.2;
    const winFrontTopZ = roofZ + roofL * 0.5;
    const winRearBotZ = kind === 'suv' ? -spec.length * 0.44 : -spec.length * 0.34;
    const winRearTopZ = roofZ - roofL * 0.5;
    const aLen = Math.hypot(winFrontBotZ - winFrontTopZ, cabH);
    const aPitch = Math.atan2(winFrontBotZ - winFrontTopZ, cabH);
    const cLen = Math.hypot(winRearTopZ - winRearBotZ, cabH);
    const cPitch = Math.atan2(winRearTopZ - winRearBotZ, cabH);
    const pilX = roofW * 0.48;
    const sideWinL = Math.max(0.9, winFrontBotZ - winRearBotZ - 0.18);

    for (const sx of [-1, 1]) {
      const aPil = new THREE.Mesh(new THREE.BoxGeometry(0.07, aLen, 0.08), _vehTrimMat);
      aPil.position.set(sx * pilX, beltY + cabH * 0.48, (winFrontBotZ + winFrontTopZ) * 0.5);
      aPil.rotation.x = -aPitch;

      const bPil = new THREE.Mesh(new THREE.BoxGeometry(0.065, cabH, 0.09), _vehTrimMat);
      bPil.position.set(sx * (pilX + 0.02), beltY + cabH * 0.48, -0.2);

      const cPil = new THREE.Mesh(new THREE.BoxGeometry(0.08, cLen, 0.11), roofMat);
      cPil.position.set(sx * pilX, beltY + cabH * 0.48, (winRearBotZ + winRearTopZ) * 0.5);
      cPil.rotation.x = cPitch;

      bodyGroup.add(aPil, bPil, cPil);
    }

    // Independent Left & Right Side Window Panes
    leftGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, cabH * 0.86, sideWinL), leftGlassMat);
    leftGlassMesh.position.set(-(pilX + 0.015), beltY + cabH * 0.44, (winFrontBotZ + winRearBotZ) * 0.5);
    rightGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, cabH * 0.86, sideWinL), rightGlassMat);
    rightGlassMesh.position.set(pilX + 0.015, beltY + cabH * 0.44, (winFrontBotZ + winRearBotZ) * 0.5);

    // Clear Transparent Front Windshield & Tinted Rear Window
    frontGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(roofW - 0.08, aLen * 0.96, 0.04), glassMat);
    frontGlassMesh.position.set(0, beltY + cabH * 0.48, (winFrontBotZ + winFrontTopZ) * 0.5);
    frontGlassMesh.rotation.x = -aPitch;

    rearGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(roofW - 0.1, cLen * 0.92, 0.04), rearGlassMat);
    rearGlassMesh.position.set(0, beltY + cabH * 0.48, (winRearBotZ + winRearTopZ) * 0.5);
    rearGlassMesh.rotation.x = cPitch;
    bodyGroup.add(leftGlassMesh, rightGlassMesh, frontGlassMesh, rearGlassMesh);

    // Taxi Roof Illuminated Checker Dome
    if (isTaxi) {
      const taxiSignMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 1.35,
        roughness: 0.2,
      });
      const taxiBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.28), _vehTrimMat);
      taxiBase.position.set(0, cabinTopY + 0.04, roofZ + 0.14);
      const taxiDome = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.22), taxiSignMat);
      taxiDome.position.set(0, cabinTopY + 0.13, roofZ + 0.14);
      bodyGroup.add(taxiBase, taxiDome);
    }

    // Separate articulated Hood Mesh (crumples & bends UP on front crashes!)
    const hoodW = spec.width * 0.88;
    const hoodL = spec.length * 0.28;
    hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(hoodW, 0.08, hoodL), bodyMat);
    hoodMesh.position.set(0, beltY - 0.02, spec.length * 0.29);
    hoodMesh.rotation.x = kind === 'sports' ? 0.12 : 0.06;
    bodyGroup.add(hoodMesh);

    // Separate articulated Trunk / Rear Decklid Mesh (pops UP/crumples on rear crashes!)
    if (kind !== 'suv') {
      const trunkW = spec.width * 0.84;
      const trunkL = spec.length * 0.18;
      trunkMesh = new THREE.Mesh(new THREE.BoxGeometry(trunkW, 0.075, trunkL), bodyMat);
      trunkMesh.position.set(0, beltY - 0.06, -spec.length * 0.36);
      trunkMesh.rotation.x = -0.05;
      bodyGroup.add(trunkMesh);
    }

    // Side mirrors with stems, chrome door handles & wheel-arch fender flares
    for (const sx of [-1, 1]) {
      const stem = new THREE.Mesh(_vehMirrorStemGeo, _vehTrimMat);
      stem.position.set(sx * (spec.width * 0.48), beltY + 0.08, spec.length * 0.16);
      const cap = new THREE.Mesh(_vehMirrorCapGeo, kind === 'police' ? whiteDoorMat : bodyMat);
      cap.position.set(sx * (spec.width * 0.56), beltY + 0.12, spec.length * 0.16);
      const hFront = new THREE.Mesh(_vehHandleGeo, _vehChromeMat);
      hFront.position.set(sx * (spec.width * 0.51), beltY - 0.16, 0.22);
      bodyGroup.add(stem, cap, hFront);
      if (kind !== 'sports') {
        const hRear = new THREE.Mesh(_vehHandleGeo, _vehChromeMat);
        hRear.position.set(sx * (spec.width * 0.51), beltY - 0.16, -0.68);
        bodyGroup.add(hRear);
      }
    }
  } else {
    // Van / APC transparent front windshield & independent left/right/rear windows + dashboard
    const vanDash = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.78, 0.24, 0.36), _vehDashMat);
    vanDash.position.set(0, 1.18, spec.length * 0.36);
    frontGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.86, 0.46, 0.06), glassMat);
    frontGlassMesh.position.set(0, 1.4, spec.length * 0.43);
    frontGlassMesh.rotation.x = -0.35;
    leftGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, spec.length * 0.52), leftGlassMat);
    leftGlassMesh.position.set(-(spec.width * 0.5 + 0.01), 1.38, -0.15);
    rightGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, spec.length * 0.52), rightGlassMat);
    rightGlassMesh.position.set(spec.width * 0.5 + 0.01, 1.38, -0.15);
    rearGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.58, 0.34, 0.06), rearGlassMat);
    rearGlassMesh.position.set(0, 1.42, -spec.length * 0.5 - 0.01);
    bodyGroup.add(vanDash, frontGlassMesh, leftGlassMesh, rightGlassMesh, rearGlassMesh);
  }

  // Seated Driver Silhouette inside cabin (visible through transparent windshield!)
  const driverMesh = new THREE.Group();
  const dTorso = new THREE.Mesh(
    _vehDriverTorsoGeo,
    kind === 'police' ? _vehPoliceTorsoMat : _vehDriverTorsoMat
  );
  const driverSeatY = isVanOrApc ? 1.24 : beltY - 0.02;
  dTorso.position.set(-0.34, driverSeatY + 0.06, 0.04);
  const dHead = new THREE.Mesh(_vehDriverHeadGeo, _vehDriverSkinMat);
  dHead.position.set(-0.34, driverSeatY + 0.31, 0.04);
  const dHair = new THREE.Mesh(_vehDriverHairGeo, _vehDriverHairMat);
  dHair.position.copy(dHead.position);
  driverMesh.add(dTorso, dHead, dHair);
  driverMesh.visible = false;
  bodyGroup.add(driverMesh);

  // 3. Sculpted Bumpers, Front Grille Mesh, License Plates, Rear Diffuser & Twin Chrome Exhausts
  const bY = isVanOrApc ? 0.48 : kind === 'suv' ? 0.44 : 0.34;
  const fBZ = spec.length * 0.5 + 0.04;
  const rBZ = -spec.length * 0.5 - 0.04;
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.98, 0.24, 0.26),
    kind === 'muscle' ? _vehChromeMat : _vehTrimMat
  );
  frontBumper.position.set(0, bY, fBZ);
  const rearBumper = frontBumper.clone();
  rearBumper.position.set(0, bY, rBZ);

  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.52, 0.26, 0.09),
    kind === 'muscle' ? _vehChromeMat : _vehDarkMat
  );
  grille.position.set(0, bY + 0.26, spec.length * 0.5 + 0.03);

  const plateF = new THREE.Mesh(_vehPlateGeo, _vehPlateMat);
  plateF.position.set(0, bY + 0.02, fBZ + 0.14);
  const plateR = new THREE.Mesh(_vehPlateGeo, _vehPlateMat);
  plateR.position.set(0, bY + 0.02, rBZ - 0.14);

  const exL = new THREE.Mesh(_vehExhaustGeo, _vehChromeMat);
  exL.position.set(-spec.width * 0.28, bY - 0.07, rBZ - 0.08);
  const exR = exL.clone();
  exR.position.x = spec.width * 0.28;
  bodyGroup.add(frontBumper, rearBumper, grille, plateF, plateR, exL, exR);

  // Class-specific aerodynamic/utility styling
  if (kind === 'sports') {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.94, 0.07, 0.36), _vehTrimMat);
    wing.position.set(0, beltY + 0.28, -spec.length * 0.44);
    wing.rotation.x = 0.08;
    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.16), _vehTrimMat);
    strutL.position.set(-0.62, beltY + 0.13, -spec.length * 0.44);
    const strutR = strutL.clone();
    strutR.position.x = 0.62;
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.98, 0.06, 0.28), _vehDarkMat);
    splitter.position.set(0, 0.2, spec.length * 0.5 + 0.08);
    bodyGroup.add(wing, strutL, strutR, splitter);
  } else if (kind === 'muscle') {
    const blower = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.58), _vehChromeMat);
    blower.position.set(0, beltY + 0.1, spec.length * 0.24);
    const ducktail = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.88, 0.12, 0.18), bodyMat);
    ducktail.position.set(0, beltY + 0.04, -spec.length * 0.46);
    ducktail.rotation.x = -0.45;
    bodyGroup.add(blower, ducktail);
  } else if (kind === 'suv') {
    const railGeo = new THREE.CylinderGeometry(0.032, 0.032, spec.length * 0.48, 6).rotateX(Math.PI / 2);
    const railL = new THREE.Mesh(railGeo, _vehChromeMat);
    railL.position.set(-spec.width * 0.32, cabinTopY + 0.05, -0.35);
    const railR = railL.clone();
    railR.position.x = spec.width * 0.32;
    bodyGroup.add(railL, railR);
  }

  // Independent Left & Right Side Impact Cladding Panels + Underbody Rear Fuel Tank + Fuel Filler Cap
  const panelX = spec.width * 0.5 + 0.008;
  const panelY = isVanOrApc ? 0.78 : beltY - 0.34;
  const leftSidePanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, isVanOrApc ? 0.42 : 0.28, spec.length * 0.48),
    isAmbulance ? whiteDoorMat : kind === 'police' ? whiteDoorMat : bodyMat
  );
  leftSidePanel.position.set(-panelX, panelY, -0.05);
  const rightSidePanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, isVanOrApc ? 0.42 : 0.28, spec.length * 0.48),
    isAmbulance ? whiteDoorMat : kind === 'police' ? whiteDoorMat : bodyMat
  );
  rightSidePanel.position.set(panelX, panelY, -0.05);

  const fuelTankMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.22, 0.72),
    _vehDarkMat
  );
  fuelTankMesh.position.set(-(spec.width * 0.26), bY + 0.05, -spec.length * 0.32);
  const fillerCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.03, 10).rotateZ(Math.PI / 2),
    _vehTrimMat
  );
  fillerCap.position.set(-(spec.width * 0.505), beltY - 0.12, -spec.length * 0.28);
  bodyGroup.add(leftSidePanel, rightSidePanel, fuelTankMesh, fillerCap);

  // 4. Sculpted Independent Left/Right Headlights + Rear Taillights
  const hlGeo = new THREE.BoxGeometry(kind === 'sports' ? 0.42 : 0.36, 0.14, 0.09);
  const hlL = new THREE.Mesh(hlGeo, headlightLeftMat);
  hlL.position.set(-spec.width * 0.34, bY + 0.26, spec.length * 0.5 + 0.02);
  const hlR = new THREE.Mesh(hlGeo, headlightRightMat);
  hlR.position.set(spec.width * 0.34, bY + 0.26, spec.length * 0.5 + 0.02);
  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.09), taillightLeftMat);
  tlL.position.set(-spec.width * 0.34, bY + 0.28, -spec.length * 0.5 - 0.02);
  const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.09), taillightRightMat);
  tlR.position.set(spec.width * 0.34, bY + 0.28, -spec.length * 0.5 - 0.02);
  bodyGroup.add(hlL, hlR, tlL, tlR);

  // Police / OMON / Ambulance Roof Lightbar
  if (kind === 'police' || isOmon || isAmbulance) {
    sirenRedMat = new THREE.MeshStandardMaterial({
      color: isOmon ? 0x3b82f6 : 0xef4444,
      emissive: isOmon ? 0x3b82f6 : 0xef4444,
      emissiveIntensity: isAmbulance ? 1.8 : 0.2,
    });
    sirenBlueMat = new THREE.MeshStandardMaterial({
      color: isAmbulance ? 0xf8fafc : 0x3b82f6,
      emissive: isAmbulance ? 0xef4444 : 0x3b82f6,
      emissiveIntensity: isAmbulance ? 1.8 : 0.2,
    });
    const lbY = cabinTopY + 0.09;
    const lbZ = isOmon || isAmbulance ? 1.12 : cabinCenterZ;
    const barCenter = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.24), _vehTrimMat);
    barCenter.position.set(0, lbY, lbZ);
    const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.24), sirenRedMat);
    barRed.position.set(-0.42, lbY, lbZ);
    const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.24), sirenBlueMat);
    barBlue.position.set(0.42, lbY, lbZ);
    bodyGroup.add(barCenter, barRed, barBlue);
  }

  // 5. High-Detail 24-Segment Cached Wheels (Tire + Treaded Sidewall + Alloy Rim + Disc + Caliper + 6 Spokes + Lug Ring)
  const wheelRadius = isVanOrApc ? 0.48 : kind === 'suv' ? 0.44 : 0.36;
  const wheelWidth = isVanOrApc ? 0.34 : kind === 'sports' ? 0.31 : 0.27;
  const wGeo = getWheelGeoSet(wheelRadius, wheelWidth);

  const halfTrack = spec.width * 0.48;
  const halfWb = spec.wheelBase * 0.5;
  const wheelPositions: [number, number, number][] = [
    [-halfTrack, wheelRadius, halfWb],  // FL
    [halfTrack, wheelRadius, halfWb],   // FR
    [-halfTrack, wheelRadius, -halfWb], // RL
    [halfTrack, wheelRadius, -halfWb],  // RR
  ];

  wheelPositions.forEach(([wx, wy, wz], idx) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, wy, wz);
    const spinPivot = new THREE.Group();

    const tire = new THREE.Mesh(wGeo.tire, _vehTireMat);
    const sidewall = new THREE.Mesh(wGeo.sidewall, _vehTireMat);
    sidewall.position.x = idx % 2 === 0 ? -wheelWidth * 0.31 : wheelWidth * 0.31;
    tire.add(sidewall);

    const rim = new THREE.Mesh(wGeo.rim, isVanOrApc ? _vehTrimMat : _vehChromeMat);
    const disc = new THREE.Mesh(wGeo.disc, _vehDarkMat);
    const spoke1 = new THREE.Mesh(wGeo.spoke, _vehTrimMat);
    const spoke2 = new THREE.Mesh(wGeo.spoke, _vehTrimMat);
    spoke2.rotation.x = Math.PI / 3;
    const spoke3 = new THREE.Mesh(wGeo.spoke, _vehTrimMat);
    spoke3.rotation.x = -Math.PI / 3;
    const hub = new THREE.Mesh(wGeo.hub, isVanOrApc ? _vehTrimMat : _vehChromeMat);
    spinPivot.add(tire, rim, disc, spoke1, spoke2, spoke3, hub);

    // Non-spinning red brake caliper tucked neatly inside wheel rim!
    if (!isVanOrApc) {
      const caliper = new THREE.Mesh(wGeo.caliper, _vehCaliperMat);
      caliper.position.set(idx % 2 === 0 ? -0.02 : 0.02, wheelRadius * 0.22, wheelRadius * 0.32);
      steerPivot.add(caliper);
    }

    steerPivot.add(spinPivot);
    root.add(steerPivot);
    wheels.push(spinPivot);
    wheelSteerPivots.push(steerPivot);
    tireMeshes.push(tire);
    if (idx < 2) frontWheelSteers.push(steerPivot);
  });

  // Engine Bay Fire Glow (hidden until heavy damage < 28% HP!)
  const fireGlowMesh = new THREE.Mesh(_vehFireGeo, _vehFireMat);
  fireGlowMesh.position.set(0, beltY - 0.05, spec.length * 0.3);
  fireGlowMesh.visible = false;
  bodyGroup.add(fireGlowMesh);

  return {
    root,
    bodyGroup,
    bodyMat,
    glassMat,
    frontGlassMat: glassMat,
    rearGlassMat,
    leftGlassMat,
    rightGlassMat,
    frontGlassMesh,
    rearGlassMesh,
    leftGlassMesh,
    rightGlassMesh,
    chassisMesh: chassis,
    hoodMesh,
    trunkMesh,
    leftSidePanel,
    rightSidePanel,
    fuelTankMesh,
    frontBumper,
    rearBumper,
    fireGlowMesh,
    wheels,
    frontWheelSteers,
    wheelSteerPivots,
    tireMeshes,
    headlightMat,
    taillightMat,
    headlightLeftMat,
    headlightRightMat,
    taillightLeftMat,
    taillightRightMat,
    sirenRedMat,
    sirenBlueMat,
    driverMesh,
    wheelBaseY: wheelRadius,
    baseFrontBumperY: bY,
    baseFrontBumperZ: fBZ,
    baseRearBumperY: bY,
    baseRearBumperZ: rBZ,
    baseHoodY: beltY - 0.02,
    baseTrunkY: trunkMesh ? beltY - 0.06 : undefined,
    baseTrunkZ: trunkMesh ? -spec.length * 0.36 : undefined,
    baseLeftPanelX: -panelX,
    baseRightPanelX: panelX,
  };
}
