import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  computePoliceCarTarget,
  normalizeAngle,
  NpcAiState,
  NpcPersonality,
  OfficerAiState,
  pickNpcPersonality,
  PoliceCarRole,
  segmentIntersectsRect,
} from './ai';
import { GameAudio } from './audio';
import {
  animateCharacter,
  applyHairToProtagonist,
  applyOutfitToProtagonist,
  buildArmySoldierMesh,
  buildGiantBossMesh,
  buildOmonSoldierMesh,
  buildParamedicMesh,
  buildPedestrianMesh,
  buildPoliceOfficerMesh,
  buildProtagonist,
  CharacterRig,
} from './character';
import { loadCompletedMissions, MISSIONS, saveCompletedMissions } from './missions';
import { createProceduralTextures, ProceduralTextures } from './textures';
import {
  DEALER_SHOP_CATALOG,
  DealerShopItemId,
  FOOD_SHOP_CATALOG,
  FoodShopItemId,
  GraphicsSettings,
  GROCERY_SHOP_CATALOG,
  GroceryShopItemId,
  GYM_CATALOG,
  GymItemId,
  HAIR_COLOR_CATALOG,
  HAIRSTYLE_CATALOG,
  HairColorId,
  HairstyleId,
  HudSnapshot,
  InputState,
  loadPlayerStats,
  loadPlayerStyle,
  MinimapBlip,
  MissionSnapshot,
  OUTFIT_CATALOG,
  OutfitId,
  PHARMACY_SHOP_CATALOG,
  PharmacyShopItemId,
  PlayerStatsState,
  PlayerStyleState,
  savePlayerStats,
  savePlayerStyle,
  ShopType,
  SurfaceKind,
  VehicleKind,
  WEAPON_SHOP_CATALOG,
  WeaponId,
  WeaponShopItemId,
} from './types';
import { buildVehicle, isBoatKind, isSkateboardKind, VEHICLE_SPECS, VehicleRig, VehicleSpec } from './vehicles';
import {
  ALL_ROADS_X,
  ALL_ROADS_Z,
  BoxCollider,
  buildOpenWorld,
  BUS_ROUTES,
  BUS_STOPS,
  findRoadRoute,
  GasStationSite,
  HospitalSite,
  LampPost,
  projectPointOntoNearestRoad,
  ROAD_COORDS,
  ROAD_SEGMENTS,
  RoadSegment,
  TAXI_DEPOT_POS,
  WorldData,
  ZoneProfile,
} from './world';
import {
  ActiveCutsceneSnapshot,
  buildChoice1ReactionScene,
  buildEndingCutscene,
  buildFederalRaidScene,
  buildIntroCutscene,
  buildMeetingCutscene,
  buildNightRevealScene,
  buildViktorConfrontationScene,
  CutsceneScene,
  DEFAULT_STORY_STATE,
  getCurrentChapterObjective,
  getEndingDetails,
  InitialChoice,
  loadStoryState,
  PASSIVE_TASKS,
  PostRaidChoice,
  resolveEnding,
  saveStoryState,
  StoryChoiceOption,
  StoryHudSnapshot,
  StoryState,
} from './story';
import {
  GameSaveSnapshot,
  SAVE_SLOT_LABELS,
  SaveSlotId,
  writeSaveSlot,
} from './saves';

interface VehicleEntity {
  id: number;
  kind: VehicleKind;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  vy: number;
  yaw: number;
  angularVel: number;
  steerAngle: number;
  pitchAngle: number;
  rollAngle: number;
  rollVel: number;
  pitchVel: number;
  isInverted: boolean;
  airborne: boolean;
  mudSink: number;
  surfaceType: SurfaceKind;
  suspOffset: number;
  suspVel: number;
  isTraffic: boolean;
  isPolice: boolean;
  hasDriver: boolean;
  lawTier?: 'police' | 'omon' | 'army';
  tankFireCooldown?: number;
  obeysTrafficLaws: boolean;
  trafficSpeed: number;
  trafficDir: { dx: number; dz: number };
  trafficLaneIdx: number;
  trafficCruiseScale: number;
  trafficStuckTimer: number;
  trafficTurnCooldown: number;
  active: boolean;
  hp: number;
  maxHp: number;
  paintHex: number;
  wrecked: boolean;
  frontDamage: number;
  rearDamage: number;
  leftDamage: number;
  rightDamage: number;
  glassIntact: { front: boolean; rear: boolean; left: boolean; right: boolean };
  glassCracked: { front: boolean; rear: boolean; left: boolean; right: boolean };
  tires: [boolean, boolean, boolean, boolean]; // [FL, FR, RL, RR]
  fuel: number;
  maxFuel: number;
  fuelLeaking: boolean;
  fuelLeakTimer: number;
  engineStalled: boolean;
  damagedByPlayer?: boolean;
  damageSmokeTimer: number;
  aiHornCooldown?: number;
  busRouteIdx?: number;
  busWpIdx?: number;
  busStopTimer?: number;
  busCurrentStopName?: string;
  sinking?: boolean;
  sinkDepth?: number;
  trafficBypassOffset?: number;
  trafficBypassTimer?: number;
  trafficReverseTimer?: number;
  abandonedOnRoadTimer?: number;
}

interface PoliceOfficer {
  cruiser: VehicleEntity;
  tier: 'police' | 'omon' | 'army';
  rig: CharacterRig;
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  hp: number;
  fireCooldown: number;
  respawnTimer: number;
  aiState: OfficerAiState;
  flankAngle: number;
  strafeDir: number;
  burstLeft: number;
  stateTimer: number;
  knockbackTimer: number;
  tumbleSign: number;
}

interface PedEntity {
  rig: CharacterRig;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  dirX: number;
  dirZ: number;
  speed: number;
  hp: number;
  fleeTimer: number;
  knockbackTimer: number;
  hostileTimer: number;
  attackCooldown: number;
  yankProgress: number;
  tumbleSign: number;
  respawnTimer: number;
  active: boolean;
  isCallingPolice: boolean;
  callTimer: number;
  callDuration: number;
  witnessMarker: THREE.Mesh;
  personality: NpcPersonality;
  aiState: NpcAiState;
  stateTimer: number;
  chatPartnerId?: number;
  maxHp?: number;
  downedTimer?: number;
  traumaState?: 'ok' | 'injured' | 'downed' | 'dead';
  emsClaimed?: boolean;
}

interface GiantBossEntity {
  rig: CharacterRig;
  hpBarBg: THREE.Mesh;
  hpBarFill: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  aggro: boolean;
  attackCooldown: number;
  attackAnimTimer: number;
  respawnTimer: number;
  patrolAngle: number;
  homeX: number;
  homeZ: number;
}

interface ParamedicUnit {
  rig: CharacterRig;
  active: boolean;
  x: number;
  z: number;
  yaw: number;
  treatTimer: number;
}

interface AmbulanceSystem {
  vehicle: VehicleEntity | null;
  medics: ParamedicUnit[];
  state: 'idle' | 'enroute' | 'treating' | 'leaving';
  targetPed: PedEntity | null;
  departTimer: number;
  sirenPhase: number;
}

interface MissionEnemy {
  rig: CharacterRig;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  fireCooldown: number;
  alive: boolean;
}

type WorldCrimeKind = 'carjack' | 'robbery' | 'cop_attack';

interface WorldCrimeEvent {
  kind: WorldCrimeKind;
  rig: CharacterRig;
  marker: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  hp: number;
  timer: number;
  phase: 'approach' | 'commit' | 'flee';
  phaseTimer: number;
  fireCooldown: number;
  targetVehicle: VehicleEntity | null;
  targetOfficer: PoliceOfficer | null;
  shopX: number;
  shopZ: number;
  shopName: string;
}


interface PickupEntity {
  mesh: THREE.Group;
  type: 'cash' | 'health' | 'armor' | 'bribe' | 'ammo';
  x: number;
  z: number;
  cooldown: number;
}

interface BulletTracer {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  dmg: number;
  fromEnemy: boolean;
}

interface SmokePuff {
  mesh: THREE.Mesh;
  vy: number;
  life: number;
  maxLife: number;
}

const _camTarget = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookVec = new THREE.Vector3();
const _poleAxis = new THREE.Vector3();
const _poleQuat = new THREE.Quaternion();

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uGroundColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSunGlow;
  uniform float uTime;
  uniform float uCloudOpacity;
  uniform vec3 uCloudColor;
  varying vec3 vWorldDir;

  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash2(i + vec2(0.0, 0.0)), hash2(i + vec2(1.0, 0.0)), u.x),
      mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = dir.y;
    vec3 col;
    if (h >= 0.0) {
      float t = pow(clamp(h, 0.0, 1.0), 0.52);
      col = mix(uHorizonColor, uTopColor, t);
      // Warm Rayleigh horizon band for richer atmospheric depth
      float band = exp(-h * 6.5) * 0.24 * uSunGlow;
      col = mix(col, uSunColor, band);
    } else {
      float b = pow(clamp(-h * 2.5, 0.0, 1.0), 0.6);
      col = mix(uHorizonColor, uGroundColor, b);
    }

    vec3 sDir = normalize(uSunDir);
    float sunAmt = max(dot(dir, sDir), 0.0);
    col += uSunColor * pow(sunAmt, 10.0) * (0.34 * uSunGlow);
    col += uSunColor * smoothstep(0.9962, 0.9992, sunAmt) * (1.35 * uSunGlow);

    // Layered drifting volumetric-style clouds across upper hemisphere
    if (h > 0.025 && uCloudOpacity > 0.01) {
      vec2 uv = dir.xz / (h + 0.16);
      vec2 drift = vec2(uTime * 0.014, uTime * 0.006);
      float cBase = fbm(uv * 0.55 + drift);
      float cDetail = fbm(uv * 1.35 - drift * 0.7);
      float density = smoothstep(0.46, 0.78, cBase * 0.76 + cDetail * 0.28);
      // Fade clouds gently toward horizon for clean atmospheric perspective
      float horizonFade = smoothstep(0.025, 0.24, h);
      float alpha = density * horizonFade * uCloudOpacity;
      // Bright sunward silver lining / golden rim scatter
      float rim = pow(sunAmt, 4.0) * (1.0 - density * 0.55) * 0.48 * uSunGlow;
      vec3 shadeCol = mix(uCloudColor * 0.68, uCloudColor * 1.12, smoothstep(0.35, 0.85, cDetail));
      shadeCol += uSunColor * rim;
      col = mix(col, shadeCol, clamp(alpha, 0.0, 0.92));
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const CAR_COLORS = [
  0xdc2626,
  0x2563eb,
  0x16a34a,
  0xf59e0b,
  0xe2e8f0,
  0x7c3aed,
  0x0ea5e9,
  0x27272a,
];

const WEAPON_ORDER: WeaponId[] = ['fist', 'bat', 'pistol', 'smg', 'shotgun', 'rifle'];

const BIRD_COUNT = 32;
const _birdDummy = new THREE.Object3D();

function createBirdGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  // Stylized swept-wing bird/gull silhouette facing +Z (fuselage + left/right wings)
  const verts = new Float32Array([
    // Fuselage triangle (beak to tail)
    0, 0.04, 0.55,
    -0.11, -0.02, -0.45,
    0.11, -0.02, -0.45,
    // Left wing (double-sided visual via Material DoubleSide)
    0, 0.04, 0.18,
    -0.82, 0.12, -0.18,
    0, 0.0, -0.24,
    // Right wing
    0, 0.04, 0.18,
    0, 0.0, -0.24,
    0.82, 0.12, -0.18,
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

export class GameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: ProceduralTextures;
  private world: WorldData;
  private audio = new GameAudio();

  private sunLight: THREE.DirectionalLight;
  private sunOffset = new THREE.Vector3(78, 56, 48);
  private hemiLight: THREE.HemisphereLight;
  private interiorLight: THREE.PointLight;
  private skyDome: THREE.Mesh;
  private skyUniforms: {
    uTopColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uGroundColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uSunGlow: { value: number };
    uTime: { value: number };
    uCloudOpacity: { value: number };
    uCloudColor: { value: THREE.Color };
  };
  private fog: THREE.FogExp2;
  private headlightSpot: THREE.SpotLight;
  private streetLights: THREE.PointLight[] = [];
  private rainStreaks: THREE.LineSegments;
  private rainStreakOffsets: Float32Array;
  private rainSplashes: THREE.InstancedMesh;
  private rainSplashData: { x: number; y: number; z: number; phase: number; speed: number }[] = [];
  private readonly _splashDummy = new THREE.Object3D();
  private roadWetness = 0;
  private flipHoldTimer = 0;
  private isMobileViewport: boolean;
  private colliderGrid = new Map<number, BoxCollider[]>();
  private colliderChecked = new Set<BoxCollider>();
  private lampGrid = new Map<number, LampPost[]>();
  private closestLampBuf: { lamp: LampPost; d2: number }[] = [];

  private sharedSmokeGeo = new THREE.SphereGeometry(1, 6, 5);
  private smokePool: THREE.Mesh[] = [];
  private sharedGlassGeo = new THREE.BoxGeometry(0.16, 0.04, 0.2);
  private sharedGlassMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9 });
  private glassShards: { mesh: THREE.Mesh; vx: number; vy: number; vz: number; rx: number; ry: number; life: number; maxLife: number }[] = [];
  private sharedBulletGeo = new THREE.BoxGeometry(0.08, 0.08, 0.7);
  private sharedShellGeo = new THREE.BoxGeometry(0.22, 0.22, 0.95);
  private bulletMats = new Map<number, THREE.MeshBasicMaterial>();
  private farCullDistSq = 400 * 400;

  private protagonist: CharacterRig;
  private vehicles: VehicleEntity[] = [];
  private policeOfficers: PoliceOfficer[] = [];
  private peds: PedEntity[] = [];
  private missionEnemies: MissionEnemy[] = [];
  private pickups: PickupEntity[] = [];
  private bullets: BulletTracer[] = [];
  private smokePuffs: (SmokePuff & { radius: number })[] = [];
  private missionBeacon: THREE.Group;
  private storyBeacon: THREE.Group;
  private passiveMarkers: Map<string, THREE.Group> = new Map();
  private storyActors: {
    mark: CharacterRig;
    agent: CharacterRig;
    viktor: CharacterRig;
  };
  private storyState: StoryState = loadStoryState();
  private activeCutscene: CutsceneScene | null = null;
  private cutsceneLineIdx = 0;
  private cutsceneLineTime = 0;
  private cutsceneSavedEnv: { timeOfDay: GraphicsSettings['timeOfDay']; weather: GraphicsSettings['weather'] } | null = null;
  private afterCutsceneCallback: (() => void) | null = null;

  // Player state
  private px = 40;
  private py = 0;
  private pz = 46;
  private pvy = 0;
  private pyaw = 0.28;
  private pGrounded = true;
  private isSwimming = false;
  private isUnderwater = false;
  private isSprintingFoot = false;
  private playerStats: PlayerStatsState = loadPlayerStats();
  private stamina = 100;
  private staminaExhausted = false;
  private oxygen = 100;
  private drownTickTimer = 0;
  private taxiStreak = 0;
  private waypoint: { x: number; z: number; label: string } | null = null;
  private gpsRoute: { x: number; z: number }[] = [];
  private gpsRouteKey = '';
  private gpsRouteTimer = 0;
  private gpsTrailGroup: THREE.Group;
  private gpsChevrons: THREE.Mesh[] = [];
  private health = 100;
  private armor = 50;
  private cash = 1500;
  private wantedLevel = 0;
  private wantedDecayTimer = 0;
  private crimeHeat = 0;
  private wantedGainCooldown = 0;
  private arrestProgress = 0;
  private lastKnownPlayerX = 40;
  private lastKnownPlayerZ = 46;
  private hasPoliceVisual = true;
  private policeLostVisualTimer = 0;
  private policeRadioCooldown = 0;
  private pendingDispatchTimer = 0;
  private pendingDispatchStars = 0;
  private omonDispatchTimer = 0;
  private armyDispatchTimer = 0;
  private worldCrimeTimer = 18;
  private worldCrime: WorldCrimeEvent | null = null;
  private playerKnockbackTimer = 0;
  private playerKbVx = 0;
  private playerKbVz = 0;
  private playerTumbleSign = 1;
  private playerSpeedFoot = 0;
  private playerMoveDirX = 0;
  private playerMoveDirZ = 1;
  private footstepTimer = 0;
  private wasGrounded = true;
  private birdsMesh: THREE.InstancedMesh | null = null;
  private birdsState: {
    cx: number;
    cz: number;
    radius: number;
    speed: number;
    angle: number;
    alt: number;
    phase: number;
  }[] = [];
  private sprintTackleCooldown = 0;
  private recoilPitchKick = 0;
  private aimToggle = false;
  private _aimFwd = new THREE.Vector3();
  private _aimTargetPt = new THREE.Vector3();
  private weapon: WeaponId = 'fist';
  private ammo: Record<WeaponId, number> = {
    fist: 999,
    bat: 999,
    pistol: 60,
    smg: 150,
    shotgun: 36,
    rifle: 120,
  };
  private attackTimer = 0;
  private attackCooldown = 0;
  private wastedTimer = 0;
  private bustedTimer = 0;
  private isDancing = false;
  private danceMisses = 0;
  private danceCooldown = 0;
  private playerThrottleSmooth = 0;
  private playerGear = 1;
  private playerShiftTimer = 0;
  private insideBuildingName: string | null = null;
  private activeShopType: ShopType | null = null;
  private activeShopName: string | null = null;
  private playerStyle: PlayerStyleState = loadPlayerStyle();
  private lastPlayerVehicle: VehicleEntity | null = null;
  private robberyCooldowns = new Map<string, number>();
  private activeRobbery: {
    id: string;
    name: string;
    x: number;
    z: number;
    progress: number;
    duration: number;
    alarmTriggered: boolean;
  } | null = null;
  private currentVehicle: VehicleEntity | null = null;
  private playerVehicleHitGraceTimer = 0;
  private passengerMode: 'none' | 'taxi' | 'bus' = 'none';
  private clientTaxi: {
    stage: 'idle' | 'approaching' | 'riding';
    vehicle: VehicleEntity | null;
    pickupX: number;
    pickupZ: number;
    destX: number;
    destZ: number;
    destName: string;
    fare: number;
    tier: 'economy' | 'comfort' | 'vip';
    approachWaypoints: { x: number; z: number }[];
    approachWpIdx: number;
    arrivedAtCurb: boolean;
    waypoints: { x: number; z: number }[];
    wpIdx: number;
    waitTimer: number;
  } = {
    stage: 'idle',
    vehicle: null,
    pickupX: 0,
    pickupZ: 0,
    destX: 0,
    destZ: 0,
    destName: '',
    fare: 0,
    tier: 'economy',
    approachWaypoints: [],
    approachWpIdx: 0,
    arrivedAtCurb: false,
    waypoints: [],
    wpIdx: 0,
    waitTimer: 0,
  };
  private driverOnShift = false;
  private driverEarnedToday = 0;
  private driverCompletedTrips = 0;
  private driverRating = 4.95;
  private orderCrashCount = 0;
  private workTaxiSpawnTarget: VehicleEntity | null = null;
  private availableTaxiOrders: {
    id: string;
    passengerName: string;
    tierLabel: string;
    fromName: string;
    toName: string;
    pickupX: number;
    pickupZ: number;
    pickupPedX: number;
    pickupPedZ: number;
    dropoffX: number;
    dropoffZ: number;
    fare: number;
    isExpress: boolean;
    timeLimit: number;
  }[] = [];
  private activeTaxiOrder: {
    id: string;
    passengerName: string;
    tierLabel: string;
    fromName: string;
    toName: string;
    pickupX: number;
    pickupZ: number;
    pickupPedX: number;
    pickupPedZ: number;
    dropoffX: number;
    dropoffZ: number;
    fare: number;
    isExpress: boolean;
    timeLimit: number;
    timeLeft: number;
    stage: 'to_pickup' | 'to_dropoff';
    pedBoardingTimer: number;
  } | null = null;
  private taxiBeacon: THREE.Group;
  private taxiBeaconMat: THREE.MeshBasicMaterial;
  private taxiClientPed: CharacterRig;

  // Camera orbit
  private camYaw = 0;
  private camPitch = 0.28;
  private camDist = 6.0;
  private currentFov = 62;
  private cameraDragging = false;

  // Time & Mission
  private gameMinutes = 16 * 60 + 45;
  private activeMissionId: number | null = null;
  private missionStepIdx = 0;
  private missionTimeLeft: number | null = null;
  private completedMissions: number[] = loadCompletedMissions();
  private voiceSubtitle: string | null = null;
  private voiceTimer = 0;
  private toastText: string | null = null;
  private toastTimer = 0;

  // Loop & settings
  private settings: GraphicsSettings;
  private input: InputState = {
    moveX: 0,
    moveY: 0,
    sprint: false,
    jump: false,
    attack: false,
    aim: false,
    throttle: 0,
    brake: 0,
    steer: 0,
    handbrake: false,
    nitro: false,
    horn: false,
    dive: false,
  };
  private keys: Record<string, boolean> = {};
  private clock = new THREE.Clock();
  private elapsed = 0;
  private frameId = 0;
  private hudTimer = 0;
  private cullTimer = 0;
  private camShakeTimer = 0;
  private camShakeMag = 0;
  private boss: GiantBossEntity | null = null;
  private ems: AmbulanceSystem = {
    vehicle: null,
    medics: [],
    state: 'idle',
    targetPed: null,
    departTimer: 0,
    sirenPhase: 0,
  };
  private fpsAccum = 0;
  private fpsFrames = 0;
  private currentFps = 60;
  private disposed = false;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  constructor(
    container: HTMLElement,
    initialSettings: GraphicsSettings,
    onHudUpdate: (snapshot: HudSnapshot) => void
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.onHudUpdate = onHudUpdate;

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    this.isMobileViewport =
      w < 768 || (typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches));

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && initialSettings.antialias,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setSize(w, h);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0x9bd0f5, 0.0014);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0x9bd0f5);

    this.camera = new THREE.PerspectiveCamera(64, w / h, 0.75, 560);

    // Procedural Sky Dome (smooth atmospheric gradient + sun disc)
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color(0x1d6fd6) },
      uHorizonColor: { value: new THREE.Color(0x9bd0f5) },
      uGroundColor: { value: new THREE.Color(0x52525b) },
      uSunDir: { value: new THREE.Vector3(78, 56, 48).normalize() },
      uSunColor: { value: new THREE.Color(0xfff4d4) },
      uSunGlow: { value: 1.0 },
      uTime: { value: 0 },
      uCloudOpacity: { value: 0.72 },
      uCloudColor: { value: new THREE.Color(0xffffff) },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      fog: false,
    });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), skyMat);
    this.skyDome.renderOrder = -1000;
    this.skyDome.frustumCulled = false;
    this.skyDome.scale.setScalar(340);
    this.scene.add(this.skyDome);

    // Post-processing Composer (GPU only; skip MSAA on mobile render targets to avoid fill bottlenecks)
    if (!this.isSoftwareGl) {
      const hdrRt = new THREE.WebGLRenderTarget(w, h, {
        type: THREE.HalfFloatType,
        samples: initialSettings.antialias && !this.isMobileViewport ? 2 : 0,
      });
      this.composer = new EffectComposer(this.renderer, hdrRt);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.32, 0.4, 1.08);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.22;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x6b5e4c, 0.52);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6e5, 2.55);
    this.sunLight.position.set(78, 56, 48);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 240;
    const d = 60;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00085;
    this.sunLight.shadow.normalBias = 0.08;
    this.sunLight.shadow.radius = 2.6;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.interiorLight = new THREE.PointLight(0xffe7ba, 0, 28, 1.35);
    this.scene.add(this.interiorLight);

    this.headlightSpot = new THREE.SpotLight(0xfef9c3, 0, 68, Math.PI / 4.5, 0.55, 1.25);
    this.scene.add(this.headlightSpot);
    this.scene.add(this.headlightSpot.target);

    // Dynamic pool of real 3D PointLights attached each frame to the closest intact street lamps
    const streetLightCount = this.isSoftwareGl ? 3 : 7;
    for (let i = 0; i < streetLightCount; i++) {
      const sl = new THREE.PointLight(0xffcf70, 0, 34, 1.35);
      this.scene.add(sl);
      this.streetLights.push(sl);
    }

    // Slanted 3D Rain Streaks + Expanding Ground Splash Rings
    const rainCount = 1100;
    const rainPos = new Float32Array(rainCount * 6);
    this.rainStreakOffsets = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 58;
      const ry = Math.random() * 25 - 1.5;
      const rz = (Math.random() - 0.5) * 58;
      this.rainStreakOffsets[i * 3] = rx;
      this.rainStreakOffsets[i * 3 + 1] = ry;
      this.rainStreakOffsets[i * 3 + 2] = rz;
      rainPos[i * 6] = rx;
      rainPos[i * 6 + 1] = ry;
      rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.14;
      rainPos[i * 6 + 4] = ry + 0.96;
      rainPos[i * 6 + 5] = rz - 0.08;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainStreaks = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({ color: 0xcbe7ff, transparent: true, opacity: 0.46, depthWrite: false })
    );
    this.rainStreaks.frustumCulled = false;
    this.rainStreaks.visible = false;
    this.scene.add(this.rainStreaks);

    const splashCount = 72;
    const splashGeo = new THREE.RingGeometry(0.08, 0.14, 12);
    splashGeo.rotateX(-Math.PI * 0.5);
    const splashMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.rainSplashes = new THREE.InstancedMesh(splashGeo, splashMat, splashCount);
    this.rainSplashes.frustumCulled = false;
    this.rainSplashes.visible = false;
    for (let i = 0; i < splashCount; i++) {
      this.rainSplashData.push({
        x: (Math.random() - 0.5) * 34,
        y: 0.04,
        z: (Math.random() - 0.5) * 34,
        phase: Math.random(),
        speed: 1.9 + Math.random() * 1.4,
      });
    }
    this.scene.add(this.rainSplashes);

    this.textures = createProceduralTextures(this.renderer);
    this.world = buildOpenWorld(this.textures);
    this.buildStaticGrids();
    this.scene.add(this.world.group);

    this.protagonist = buildProtagonist(this.textures);
    applyOutfitToProtagonist(this.protagonist, this.playerStyle.equippedOutfit);
    applyHairToProtagonist(
      this.protagonist,
      this.playerStyle.equippedHairstyle,
      this.playerStyle.equippedHairColor
    );
    this.protagonist.root.position.set(this.px, this.py, this.pz);
    this.protagonist.root.rotation.y = this.pyaw;
    this.scene.add(this.protagonist.root);

    this.spawnVehicles();
    this.spawnPedestrians();
    this.spawnPickups();
    this.initBirds();

    this.missionBeacon = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 26, 16, 1, true), beamMat);
    beam.position.y = 13;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 3.0, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    this.missionBeacon.add(beam, ring);
    this.missionBeacon.visible = false;
    this.scene.add(this.missionBeacon);

    // Glowing Cyan Story Objective Beacon
    this.storyBeacon = new THREE.Group();
    const sBeamMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 30, 16, 1, true), sBeamMat);
    sBeam.position.y = 15;
    const sRing = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.9, 24),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide })
    );
    sRing.rotation.x = -Math.PI / 2;
    sRing.position.y = 0.16;
    this.storyBeacon.add(sBeam, sRing);
    this.storyBeacon.visible = false;
    this.scene.add(this.storyBeacon);

    // Floating Amber Markers for Optional Passive Story Tasks
    const pGeo = new THREE.OctahedronGeometry(0.95, 0);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const pRingGeo = new THREE.RingGeometry(1.5, 2.0, 20);
    const pRingMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
    for (const task of PASSIVE_TASKS) {
      const mGroup = new THREE.Group();
      const gem = new THREE.Mesh(pGeo, pMat);
      gem.position.y = 2.1;
      const pr = new THREE.Mesh(pRingGeo, pRingMat);
      pr.rotation.x = -Math.PI / 2;
      pr.position.y = 0.18;
      mGroup.add(gem, pr);
      mGroup.position.set(task.x, 0, task.z);
      mGroup.visible = !this.storyState.passiveCompleted.includes(task.id);
      this.scene.add(mGroup);
      this.passiveMarkers.set(task.id, mGroup);
    }

    // 3D Story NPC Actors shown face-to-face during cinematic cutscenes
    const markRig = buildPedestrianMesh(0x334155, 0x0f172a);
    markRig.root.visible = false;
    const agentRig = buildPedestrianMesh(0x1e3a8a, 0x09090b);
    agentRig.root.visible = false;
    const viktorRig = buildPedestrianMesh(0x7f1d1d, 0x18181b);
    viktorRig.root.visible = false;
    this.scene.add(markRig.root, agentRig.root, viktorRig.root);
    this.storyActors = { mark: markRig, agent: agentRig, viktor: viktorRig };

    this.initGiantBoss();
    this.initAmbulanceEms();

    // Taxi Dispatch Beacon & Client Passenger Ped
    this.taxiBeacon = new THREE.Group();
    this.taxiBeaconMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const tBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 24, 14, 1, true), this.taxiBeaconMat);
    tBeam.position.y = 12;
    const tRing = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.75, 22),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
    );
    tRing.rotation.x = -Math.PI / 2;
    tRing.position.y = 0.16;
    this.taxiBeacon.add(tBeam, tRing);
    this.taxiBeacon.visible = false;
    this.scene.add(this.taxiBeacon);

    this.taxiClientPed = buildPedestrianMesh(0xfacc15, 0x1e293b);
    this.taxiClientPed.root.visible = false;
    this.scene.add(this.taxiClientPed.root);

    // 3D GPS Road Route Chevrons (visible for waypoint, taxi order, mission & story)
    this.gpsTrailGroup = new THREE.Group();
    const chevShape = new THREE.Shape();
    chevShape.moveTo(0, 0.95);
    chevShape.lineTo(0.8, -0.35);
    chevShape.lineTo(0.42, -0.35);
    chevShape.lineTo(0, 0.32);
    chevShape.lineTo(-0.42, -0.35);
    chevShape.lineTo(-0.8, -0.35);
    chevShape.closePath();
    const chevGeo = new THREE.ShapeGeometry(chevShape);
    // Shape's tip is at +Y; rotating +90° around X maps +Y to +Z so atan2(dx, dz) points FORWARD!
    chevGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        chevGeo,
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      m.visible = false;
      this.gpsTrailGroup.add(m);
      this.gpsChevrons.push(m);
    }
    this.scene.add(this.gpsTrailGroup);

    this.refreshTaxiOrders();

    this.applyGraphicsSettings(this.settings);
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.showToast('Добро пожаловать в Лос-Пальма! Заходите в любое здание!');
    this.tick();
  }

  private spawnVehicles(): void {
    const parkedSpecs: { kind: VehicleKind; x: number; z: number; yaw: number; color: number; depot?: boolean }[] = [
      { kind: 'sports', x: 29.5, z: 62, yaw: Math.PI, color: 0xdc2626 },
      { kind: 'muscle', x: 50.5, z: 22, yaw: 0, color: 0x16a34a },
      { kind: 'suv', x: -29.5, z: 60, yaw: 0, color: 0x1e293b },
      { kind: 'sports', x: 10, z: 136, yaw: -Math.PI / 2, color: 0xf59e0b },
      { kind: 'sedan', x: -109.5, z: 10, yaw: 0, color: 0x2563eb },
      { kind: 'muscle', x: -202, z: -135, yaw: Math.PI / 2, color: 0xdc2626 }, // San Verde
      { kind: 'sports', x: 196.5, z: -136, yaw: 0, color: 0x0ea5e9 }, // Bayside
      { kind: 'suv', x: 196.5, z: 86, yaw: 0, color: 0xf59e0b }, // Port San Marco
      // Beverly Woods (White Rich Villas)
      { kind: 'sports', x: -492, z: -498, yaw: Math.PI / 2, color: 0xf8fafc },
      { kind: 'suv', x: -628, z: -422, yaw: 0, color: 0xfacc15 },
      { kind: 'sports', x: -622, z: -618, yaw: -Math.PI / 2, color: 0x18181b },
      // Neo-City East (Second Rich Megapolis)
      { kind: 'sports', x: 486, z: -475, yaw: 0, color: 0xf8fafc },
      { kind: 'sedan', x: 632, z: -380, yaw: Math.PI, color: 0x1e3a8a },
      // South Quarter (Poor District)
      { kind: 'muscle', x: 85, z: 505, yaw: Math.PI / 2, color: 0x78350f },
      { kind: 'sedan', x: 252, z: 525, yaw: 0, color: 0x57534e },
      // Villages & Port Docks East
      { kind: 'suv', x: -425, z: 455, yaw: Math.PI, color: 0x15803d },
      { kind: 'muscle', x: -25, z: -470, yaw: Math.PI / 2, color: 0xb45309 },
      { kind: 'suv', x: 495, z: 215, yaw: -Math.PI / 2, color: 0x475569 },
      // Parked Yellow Taxis at Таксопарк «Пальма Go»
      { kind: 'taxi', x: TAXI_DEPOT_POS.x + 10, z: TAXI_DEPOT_POS.z - 9, yaw: Math.PI / 2, color: 0xfacc15, depot: true },
      { kind: 'taxi', x: TAXI_DEPOT_POS.x + 10, z: TAXI_DEPOT_POS.z + 9, yaw: Math.PI / 2, color: 0xfacc15, depot: true },
      { kind: 'taxi', x: TAXI_DEPOT_POS.x - 10, z: TAXI_DEPOT_POS.z - 9, yaw: Math.PI / 2, color: 0xfacc15, depot: true },
      { kind: 'taxi', x: TAXI_DEPOT_POS.x - 10, z: TAXI_DEPOT_POS.z + 9, yaw: Math.PI / 2, color: 0xfacc15, depot: true },
    ];

    parkedSpecs.forEach((p, idx) => {
      const safePos = p.depot ? { x: p.x, z: p.z } : this.ensureOffRoadSpot(p.x, p.z, p.yaw, VEHICLE_SPECS[p.kind]);
      const rig = buildVehicle(p.kind, p.color, this.settings.reflections);
      const ent = this.makeVehicleEntity(idx, p.kind, rig, safePos.x, safePos.z, p.yaw, false, false, { dx: 0, dz: 1 }, 0);
      rig.root.position.set(safePos.x, ent.y, safePos.z);
      rig.root.rotation.y = p.yaw;
      this.scene.add(rig.root);
      this.vehicles.push(ent);
    });

    // Watercraft docked at Wooden Beach Pier, Port San Marco, Factory Strait & Village Lake
    const boatSpecs: { kind: VehicleKind; x: number; z: number; yaw: number; color: number }[] = [
      { kind: 'speedboat', x: -16, z: 242, yaw: Math.PI, color: 0xf8fafc },
      { kind: 'jetski', x: -12, z: 264, yaw: Math.PI * 0.85, color: 0x06b6d4 },
      { kind: 'motorboat', x: 16, z: 252, yaw: -Math.PI * 0.9, color: 0x0284c7 },
      { kind: 'speedboat', x: 150, z: 242, yaw: Math.PI, color: 0xef4444 },
      { kind: 'motorboat', x: 252, z: 248, yaw: Math.PI * 0.75, color: 0x16a34a },
      { kind: 'jetski', x: 206, z: 288, yaw: Math.PI, color: 0xfacc15 },
      { kind: 'jetski', x: -68, z: 248, yaw: Math.PI * 0.5, color: 0xf97316 },
      { kind: 'speedboat', x: 1218, z: -28, yaw: 0, color: 0x38bdf8 },
      { kind: 'motorboat', x: -452, z: 540, yaw: Math.PI * 0.35, color: 0xd97706 },
    ];
    boatSpecs.forEach((b, idx) => {
      const rig = buildVehicle(b.kind, b.color, this.settings.reflections);
      rig.root.position.set(b.x, -0.5, b.z);
      rig.root.rotation.y = b.yaw;
      this.scene.add(rig.root);
      const ent = this.makeVehicleEntity(80 + idx, b.kind, rig, b.x, b.z, b.yaw, false, false, { dx: 0, dz: 1 }, 0);
      ent.y = -0.5;
      this.vehicles.push(ent);
    });

    // Rideable Skateboards placed at the Beachfront Skate Park (-80, 162) + Central Park
    const skateSpecs: { x: number; z: number; yaw: number; color: number }[] = [
      { x: -85, z: 147.5, yaw: 0, color: 0xef4444 },
      { x: -75, z: 147.5, yaw: Math.PI * 0.15, color: 0x06b6d4 },
      { x: -89, z: 166, yaw: Math.PI * 0.5, color: 0xfacc15 },
      { x: -70, z: 168, yaw: -Math.PI * 0.35, color: 0x22c55e },
      { x: -79.5, z: 158, yaw: Math.PI * 0.5, color: 0xa855f7 },
      { x: -12, z: 54, yaw: Math.PI * 0.25, color: 0xf97316 },
    ];
    skateSpecs.forEach((sb, idx) => {
      const rig = buildVehicle('skateboard', sb.color, false);
      const sy = this.world.groundHeightAt(sb.x, sb.z, 0);
      rig.root.position.set(sb.x, sy, sb.z);
      rig.root.rotation.y = sb.yaw;
      this.scene.add(rig.root);
      const ent = this.makeVehicleEntity(130 + idx, 'skateboard', rig, sb.x, sb.z, sb.yaw, false, false, { dx: 0, dz: 1 }, 0);
      ent.y = sy;
      this.vehicles.push(ent);
    });

    const trafficKinds: VehicleKind[] = ['sedan', 'muscle', 'suv', 'sports', 'sedan', 'taxi'];
    for (let i = 0; i < 46; i++) {
      const isPolice = i >= 42;
      const kind: VehicleKind = isPolice ? 'police' : trafficKinds[i % trafficKinds.length];
      const roadIdx = i % ROAD_COORDS.length;
      const horizontal = i % 2 === 0;
      const dir = i % 4 < 2 ? 1 : -1;
      const laneIdx = i % 2;
      // Pixel-exact center of lanes on 14m streets (matching textures.ts: 0.1309 * width, 0.3633 * width)
      const laneDist = laneIdx === 0 ? 14 * 0.1309 : 14 * 0.3633;
      // Right-hand rule in Three.js Y-up: East (+X) -> +Z, West (-X) -> -Z; South (+Z) -> -X, North (-Z) -> +X
      const laneOffset = horizontal ? dir * laneDist : -dir * laneDist;
      const posAlong = -175 + ((i * 41) % 340);
      let x = horizontal ? posAlong : ROAD_COORDS[roadIdx] + laneOffset;
      let z = horizontal ? ROAD_COORDS[roadIdx] + laneOffset : posAlong;
      if (Math.hypot(x - 40, z - 48) < 18) {
        if (horizontal) x += 28;
        else z += 28;
      }
      const zone = this.world.zoneProfileAt(x, z);
      const color = isPolice ? 0x111827 : kind === 'taxi' ? 0xfacc15 : this.pickZoneVehicleColor(zone, i);
      const rig = buildVehicle(kind, color, this.settings.reflections);
      const dx = horizontal ? dir : 0;
      const dz = horizontal ? 0 : dir;
      const yaw = Math.atan2(dx, dz);

      const ent = this.makeVehicleEntity(20 + i, kind, rig, x, z, yaw, !isPolice, isPolice, { dx, dz }, 11);
      rig.root.position.set(x, ent.y, z);
      rig.root.rotation.y = yaw;
      if (rig.driverMesh) rig.driverMesh.visible = true;
      this.scene.add(rig.root);
      ent.trafficLaneIdx = laneIdx;
      if (isPolice) ent.lawTier = 'police';
      this.vehicles.push(ent);

      if (isPolice) {
        const officerRig = buildPoliceOfficerMesh();
        officerRig.root.visible = false;
        this.scene.add(officerRig.root);
        this.policeOfficers.push({
          cruiser: ent,
          tier: 'police',
          rig: officerRig,
          active: false,
          x,
          y: 0,
          z,
          vx: 0,
          vy: 0,
          vz: 0,
          yaw,
          hp: 65,
          fireCooldown: 1.0,
          respawnTimer: 0,
          aiState: 'advance',
          flankAngle: (i % 4) * (Math.PI * 0.5),
          strafeDir: i % 2 === 0 ? 1 : -1,
          burstLeft: 2,
          stateTimer: 0,
          knockbackTimer: 0,
          tumbleSign: 1,
        });
      }
    }

    // Special Response Units: OMON SWAT Vans (3-4 stars) & Military APC / Tank (5 stars)
    for (let o = 0; o < 2; o++) {
      const rig = buildVehicle('omon_van', 0x0f172a, this.settings.reflections);
      rig.root.visible = false;
      this.scene.add(rig.root);
      const ent = this.makeVehicleEntity(60 + o, 'omon_van', rig, 0, -180, 0, false, true, { dx: 0, dz: 1 }, 0);
      ent.active = false;
      ent.lawTier = 'omon';
      this.vehicles.push(ent);

      const omonRig = buildOmonSoldierMesh();
      omonRig.root.visible = false;
      this.scene.add(omonRig.root);
      this.policeOfficers.push({
        cruiser: ent,
        tier: 'omon',
        rig: omonRig,
        active: false,
        x: 0,
        y: 0,
        z: -180,
        vx: 0,
        vy: 0,
        vz: 0,
        yaw: 0,
        hp: 95,
        fireCooldown: 0.7,
        respawnTimer: 0,
        aiState: 'advance',
        flankAngle: o * Math.PI * 0.65 - 0.35,
        strafeDir: o % 2 === 0 ? 1 : -1,
        burstLeft: 3,
        stateTimer: 0,
        knockbackTimer: 0,
        tumbleSign: 1,
      });
    }

    const armySpecs: VehicleKind[] = ['army_truck', 'army_tank'];
    armySpecs.forEach((kind, idx) => {
      const rig = buildVehicle(kind, 0x3f4f2f, this.settings.reflections);
      rig.root.visible = false;
      this.scene.add(rig.root);
      const ent = this.makeVehicleEntity(70 + idx, kind, rig, -180, 0, 0, false, true, { dx: 1, dz: 0 }, 0);
      ent.active = false;
      ent.lawTier = 'army';
      ent.tankFireCooldown = 2.0;
      this.vehicles.push(ent);

      const soldierCount = kind === 'army_truck' ? 2 : 1;
      for (let s = 0; s < soldierCount; s++) {
        const armyRig = buildArmySoldierMesh();
        armyRig.root.visible = false;
        this.scene.add(armyRig.root);
        this.policeOfficers.push({
          cruiser: ent,
          tier: 'army',
          rig: armyRig,
          active: false,
          x: -180,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          yaw: 0,
          hp: 130,
          fireCooldown: 0.65 + s * 0.3,
          respawnTimer: 0,
          aiState: 'advance',
          flankAngle: s * 1.15 - 0.55,
          strafeDir: s % 2 === 0 ? 1 : -1,
          burstLeft: 3,
          stateTimer: 0,
          knockbackTimer: 0,
          tumbleSign: 1,
        });
      }
    });

    // Spawn 5 Active Municipal Route Buses driving real schedules & stopping at bus stops!
    const busSpawns: { routeIdx: number; wpIdx: number; color: number; offsetAlong?: number }[] = [
      { routeIdx: 1, wpIdx: 1, color: 0x16a34a, offsetAlong: 175 }, // Right along x=40 passing near player spawn (40,46)!
      { routeIdx: 0, wpIdx: 3, color: 0x0284c7, offsetAlong: 20 },  // Central Square -> Downtown
      { routeIdx: 0, wpIdx: 0, color: 0x0ea5e9 },
      { routeIdx: 1, wpIdx: 3, color: 0x22c55e },
      { routeIdx: 2, wpIdx: 0, color: 0xea580c },
    ];
    busSpawns.forEach((bs, idx) => {
      const route = BUS_ROUTES[bs.routeIdx];
      const wp = route.waypoints[bs.wpIdx];
      const nextWp = route.waypoints[(bs.wpIdx + 1) % route.waypoints.length];
      const sdx = nextWp.x - wp.x;
      const sdz = nextWp.z - wp.z;
      const slen = Math.max(0.01, Math.hypot(sdx, sdz));
      const ux = sdx / slen;
      const uz = sdz / slen;
      // Right-hand lane offset perpendicular to forward (ux, uz) in Y-up: (-uz, ux)
      const adv = bs.offsetAlong ? Math.min(bs.offsetAlong, slen - 12) : 0;
      const bx = wp.x + ux * adv - uz * 3.1;
      const bz = wp.z + uz * adv + ux * 3.1;
      const by = Math.max(0, this.world.groundHeightAt(bx, bz, 0));
      const yaw = Math.atan2(ux, uz);
      const rig = buildVehicle('bus', bs.color, this.settings.reflections);
      rig.root.position.set(bx, by, bz);
      rig.root.rotation.y = yaw;
      if (rig.driverMesh) rig.driverMesh.visible = true;
      this.scene.add(rig.root);
      const ent = this.makeVehicleEntity(110 + idx, 'bus', rig, bx, bz, yaw, true, false, { dx: ux, dz: uz }, 9.5);
      ent.y = by;
      ent.busRouteIdx = bs.routeIdx;
      ent.busWpIdx = (bs.wpIdx + 1) % route.waypoints.length;
      ent.busStopTimer = 0;
      ent.busCurrentStopName = nextWp.stopName ?? wp.stopName ?? route.name;
      ent.obeysTrafficLaws = true;
      this.vehicles.push(ent);
    });
  }

  private makeVehicleEntity(
    id: number,
    kind: VehicleKind,
    rig: VehicleRig,
    x: number,
    z: number,
    yaw: number,
    isTraffic: boolean,
    isPolice: boolean,
    trafficDir: { dx: number; dz: number },
    initialSpeed: number
  ): VehicleEntity {
    const maxHp = VEHICLE_SPECS[kind].maxHp;
    const initialY = isBoatKind(kind) ? -0.5 : Math.max(0, this.world.groundHeightAt(x, z, 0));
    return {
      id,
      kind,
      rig,
      x,
      y: initialY,
      z,
      vx: Math.sin(yaw) * initialSpeed,
      vz: Math.cos(yaw) * initialSpeed,
      vy: 0,
      yaw,
      angularVel: 0,
      steerAngle: 0,
      pitchAngle: 0,
      rollAngle: 0,
      rollVel: 0,
      pitchVel: 0,
      isInverted: false,
      airborne: false,
      mudSink: 0,
      surfaceType: 'dry',
      suspOffset: 0,
      suspVel: 0,
      isTraffic,
      isPolice,
      hasDriver: isTraffic || isPolice,
      obeysTrafficLaws: id % 10 < 7, // ~70% follow traffic lights, ~30% ignore red lights!
      trafficSpeed: initialSpeed,
      trafficDir,
      trafficLaneIdx: id % 2,
      trafficCruiseScale: 0.86 + ((id * 17) % 10) * 0.032,
      trafficStuckTimer: 0,
      trafficTurnCooldown: 0,
      active: true,
      hp: maxHp,
      maxHp,
      paintHex: rig.bodyMat.color.getHex(),
      wrecked: false,
      frontDamage: 0,
      rearDamage: 0,
      leftDamage: 0,
      rightDamage: 0,
      glassIntact: { front: true, rear: true, left: true, right: true },
      glassCracked: { front: false, rear: false, left: false, right: false },
      tires: [true, true, true, true],
      fuel:
        VEHICLE_SPECS[kind].maxFuel <= 0
          ? 0
          : isTraffic || isPolice
          ? VEHICLE_SPECS[kind].maxFuel * (0.45 + Math.random() * 0.5)
          : VEHICLE_SPECS[kind].maxFuel,
      maxFuel: VEHICLE_SPECS[kind].maxFuel,
      fuelLeaking: false,
      fuelLeakTimer: 0,
      engineStalled: false,
      damageSmokeTimer: 0,
      sinking: false,
      sinkDepth: 0,
      trafficBypassOffset: 0,
      trafficBypassTimer: 0,
      trafficReverseTimer: 0,
      abandonedOnRoadTimer: 0,
    };
  }

  private pickZoneVehicleColor(zone: ZoneProfile, seed = 0): number {
    const palettes: Record<ZoneProfile, number[]> = {
      rich: [0xf8fafc, 0xfef08a, 0xe2e8f0, 0x18181b, 0x1e3a8a, 0xf1f5f9],
      megacity: [0xf8fafc, 0x18181b, 0x0284c7, 0xdc2626, 0xe2e8f0, 0x4338ca],
      city: CAR_COLORS,
      poor: [0x57534e, 0x78350f, 0x3f4f2f, 0x7f1d1d, 0x3f3f46, 0x92400e],
      village: [0x15803d, 0x92400e, 0xb45309, 0x7c2d12, 0xe7e5e4, 0x365314],
      port: [0x475569, 0xd97706, 0x1d4ed8, 0x334155, 0xf59e0b],
    };
    const arr = palettes[zone] ?? CAR_COLORS;
    const idx = seed > 0 ? seed % arr.length : Math.floor(Math.random() * arr.length);
    return arr[idx];
  }

  private pickZonePedColors(zone: ZoneProfile): { shirt: number; pants: number } {
    const pick = (arr: number[]) => arr[Math.floor(Math.random() * arr.length)];
    if (zone === 'rich') {
      return {
        shirt: pick([0xf8fafc, 0xe0f2fe, 0xfef3c7, 0xfce7f3, 0x1e293b]),
        pants: pick([0xf8fafc, 0xd6d3d1, 0x1e3a8a, 0x0f172a]),
      };
    }
    if (zone === 'megacity') {
      return {
        shirt: pick([0x0f172a, 0x1e293b, 0xf8fafc, 0x334155, 0x1d4ed8]),
        pants: pick([0x09090b, 0x1e293b, 0x374151]),
      };
    }
    if (zone === 'poor') {
      return {
        shirt: pick([0x3f3f46, 0x7f1d1d, 0x365314, 0x78350f, 0x18181b]),
        pants: pick([0x18181b, 0x27272a, 0x44403c]),
      };
    }
    if (zone === 'village') {
      return {
        shirt: pick([0xb91c1c, 0x15803d, 0xd97706, 0xfef3c7, 0x92400e]),
        pants: pick([0x1e3a8a, 0x78350f, 0x3f3f46]),
      };
    }
    if (zone === 'port') {
      return {
        shirt: pick([0xf97316, 0xfacc15, 0x1d4ed8, 0x475569]),
        pants: pick([0x1e293b, 0x334155, 0x111827]),
      };
    }
    return {
      shirt: pick([0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xe2e8f0, 0x8b5cf6]),
      pants: pick([0x1e293b, 0x374151, 0x78350f, 0x111827]),
    };
  }

  private applyZonePedOutfit(ped: PedEntity, x: number, z: number): void {
    if (!ped.rig.pedMats) return;
    const zone = this.world.zoneProfileAt(x, z);
    const { shirt, pants } = this.pickZonePedColors(zone);
    ped.rig.pedMats.shirtMat.color.setHex(shirt);
    ped.rig.pedMats.pantsMat.color.setHex(pants);
  }

  private spawnPedestrians(): void {
    const shirtColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xe2e8f0, 0x8b5cf6];
    const pantsColors = [0x1e293b, 0x374151, 0x78350f, 0x111827];
    for (let i = 0; i < 54; i++) {
      const rig = buildPedestrianMesh(
        shirtColors[i % shirtColors.length],
        pantsColors[i % pantsColors.length]
      );
      const roadCoord = ROAD_COORDS[i % ROAD_COORDS.length];
      const side = i % 2 === 0 ? 9.2 : -9.2;
      const along = -165 + ((i * 31) % 330);
      const horizontal = i % 3 === 0;
      let x = horizontal ? along : roadCoord + side;
      let z = horizontal ? roadCoord + side : along;
      if (Math.hypot(x - 40, z - 48) < 16) {
        if (horizontal) x -= 24;
        else z -= 24;
      }
      const dir = i % 2 === 0 ? 1 : -1;
      const dirX = horizontal ? dir : 0;
      const dirZ = horizontal ? 0 : dir;

      rig.root.position.set(x, 0, z);
      rig.root.rotation.y = Math.atan2(dirX, dirZ);

      const witnessMarker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      witnessMarker.position.set(0, 2.25, 0);
      witnessMarker.visible = false;
      rig.root.add(witnessMarker);

      this.scene.add(rig.root);
      this.peds.push({
        rig,
        x,
        y: 0,
        z,
        vx: 0,
        vy: 0,
        vz: 0,
        yaw: Math.atan2(dirX, dirZ),
        dirX,
        dirZ,
        speed: 1.8 + (i % 3) * 0.35,
        hp: 100,
        maxHp: 100,
        downedTimer: 0,
        traumaState: 'ok',
        emsClaimed: false,
        fleeTimer: 0,
        knockbackTimer: 0,
        hostileTimer: 0,
        attackCooldown: 0,
        yankProgress: 0,
        tumbleSign: i % 2 === 0 ? 1 : -1,
        respawnTimer: 0,
        active: true,
        isCallingPolice: false,
        callTimer: 0,
        callDuration: 5.5,
        witnessMarker,
        personality: pickNpcPersonality(i),
        aiState: 'walk',
        stateTimer: 2 + Math.random() * 4,
      });
    }
  }

  private spawnPickups(): void {
    const specs: { type: PickupEntity['type']; x: number; z: number }[] = [
      { type: 'cash', x: 32, z: 42 },
      { type: 'cash', x: 0, z: 68 },
      { type: 'cash', x: -16, z: -16 }, // Inside Central Bank!
      { type: 'cash', x: 64, z: 16 }, // Inside Grove Base!
      { type: 'cash', x: 0, z: 210 },
      { type: 'cash', x: 205, z: 140 }, // Port San Marco
      { type: 'health', x: 10, z: 80 },
      { type: 'health', x: -64, z: 96 }, // Inside Diner!
      { type: 'armor', x: 40, z: -40 },
      { type: 'armor', x: -64, z: 16 }, // Inside Ammu-Nation!
      { type: 'ammo', x: 46, z: 52 },
      { type: 'ammo', x: -64, z: 14 }, // Inside Ammu-Nation!
      { type: 'ammo', x: -232, z: -115 }, // San Verde Arsenal
      { type: 'bribe', x: -120, z: 40 },
      { type: 'bribe', x: 120, z: -40 },
      { type: 'bribe', x: 200, z: -120 }, // Bayside
    ];

    const colors: Record<PickupEntity['type'], number> = {
      cash: 0x22c55e,
      health: 0xef4444,
      armor: 0x3b82f6,
      bribe: 0xfacc15,
      ammo: 0xf97316,
    };

    for (const s of specs) {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: colors[s.type],
        emissive: colors[s.type],
        emissiveIntensity: 0.55,
        roughness: 0.3,
        metalness: 0.4,
      });
      const core = new THREE.Mesh(
        s.type === 'bribe' ? new THREE.OctahedronGeometry(0.45, 0) : new THREE.BoxGeometry(0.65, 0.45, 0.65),
        mat
      );
      core.position.y = 1.05;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 16),
        new THREE.MeshBasicMaterial({ color: colors[s.type], side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.08;
      g.add(core, halo);
      g.position.set(s.x, 0, s.z);
      this.scene.add(g);
      this.pickups.push({ mesh: g, type: s.type, x: s.x, z: s.z, cooldown: 0 });
    }
  }

  private initBirds(): void {
    const geo = createBirdGeometry();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.75,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, BIRD_COUNT);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;

    const tint = new THREE.Color();
    for (let i = 0; i < BIRD_COUNT; i++) {
      const isSeagull = i % 3 !== 0;
      tint.setHex(isSeagull ? (i % 2 === 0 ? 0xf8fafc : 0xe2e8f0) : 0x475569);
      mesh.setColorAt(i, tint);
      const angle = (i / BIRD_COUNT) * Math.PI * 2;
      this.birdsState.push({
        cx: 40 + Math.cos(angle) * (35 + (i % 5) * 18),
        cz: 46 + Math.sin(angle) * (35 + (i % 5) * 18),
        radius: 16 + (i % 6) * 7,
        speed: 0.32 + (i % 4) * 0.08,
        angle: angle * 1.7,
        alt: 22 + (i % 7) * 3.2,
        phase: i * 1.15,
      });
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    this.scene.add(mesh);
    this.birdsMesh = mesh;
  }

  private updateBirds(dt: number): void {
    if (!this.birdsMesh) return;
    const isNight = this.settings.timeOfDay === 'night';
    this.birdsMesh.visible = !isNight;
    if (isNight) return;

    for (let i = 0; i < this.birdsState.length; i++) {
      const b = this.birdsState[i];
      b.angle += b.speed * dt;
      // Gently keep bird flock centers drifting around the active district near the player
      const dx = b.cx - this.px;
      const dz = b.cz - this.pz;
      if (dx * dx + dz * dz > 175 * 175) {
        const reAngle = Math.random() * Math.PI * 2;
        const r = 30 + Math.random() * 85;
        b.cx = this.px + Math.cos(reAngle) * r;
        b.cz = this.pz + Math.sin(reAngle) * r;
      }

      const x = b.cx + Math.cos(b.angle) * b.radius;
      const z = b.cz + Math.sin(b.angle) * b.radius;
      const y = b.alt + Math.sin(this.elapsed * 1.4 + b.phase) * 1.8;
      // Tangent heading along circular orbit
      const tx = -Math.sin(b.angle);
      const tz = Math.cos(b.angle);
      const yaw = Math.atan2(tx, tz);
      const flap = Math.sin(this.elapsed * 9.5 + b.phase);

      _birdDummy.position.set(x, y, z);
      _birdDummy.rotation.set(flap * 0.08, yaw, -0.24);
      _birdDummy.scale.set(1 + flap * 0.14, 0.75 + flap * 0.48, 1);
      _birdDummy.updateMatrix();
      this.birdsMesh.setMatrixAt(i, _birdDummy.matrix);
    }
    this.birdsMesh.instanceMatrix.needsUpdate = true;
  }

  public applyGraphicsSettings(next: GraphicsSettings): void {
    this.settings = { ...next };
    this.audio.setEnabled(next.soundEnabled);
    this.audio.setVoiceEnabled(next.voiceEnabled);
    this.audio.setVolumes(
      next.vehicleVolume ?? 0.78,
      next.ambientVolume ?? 0.75,
      next.sfxVolume ?? 0.85,
      next.radioVolume ?? 0.72
    );

    // Real, noticeable render scaling across BOTH mobile and desktop!
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const baseDpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, this.isMobileViewport ? 1.85 : 2.0);
    const targetDpr = this.isSoftwareGl
      ? 1
      : THREE.MathUtils.clamp(baseDpr * next.resolutionScale, 0.45, this.isMobileViewport ? 2.2 : 2.5);
    this.renderer.setPixelRatio(targetDpr);
    this.renderer.setSize(w, h, false);
    if (this.composer) {
      this.composer.setPixelRatio(targetDpr);
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(Math.max(1, Math.round(w * targetDpr * 0.5)), Math.max(1, Math.round(h * targetDpr * 0.5)));
    }

    if (this.isSoftwareGl || next.shadows === 'off') {
      this.renderer.shadowMap.enabled = false;
      this.sunLight.castShadow = false;
    } else {
      this.renderer.shadowMap.enabled = true;
      this.sunLight.castShadow = true;
      const mapSize = next.shadows === 'high' ? 2048 : next.shadows === 'medium' ? 1024 : 512;
      const shadowHalf = next.shadows === 'high' ? 78 : next.shadows === 'medium' ? 56 : 38;
      this.sunLight.shadow.camera.left = -shadowHalf;
      this.sunLight.shadow.camera.right = shadowHalf;
      this.sunLight.shadow.camera.top = shadowHalf;
      this.sunLight.shadow.camera.bottom = -shadowHalf;
      this.sunLight.shadow.camera.updateProjectionMatrix();
      this.sunLight.shadow.radius = next.shadows === 'high' ? 3.0 : next.shadows === 'medium' ? 2.0 : 1.0;
      if (this.sunLight.shadow.mapSize.width !== mapSize) {
        this.sunLight.shadow.mapSize.set(mapSize, mapSize);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
    }
    this.renderer.shadowMap.needsUpdate = true;

    const detailDistBonus = next.detailQuality === 'high' ? 95 : next.detailQuality === 'medium' ? 0 : -55;
    const baseFarDist = next.drawDistance === 'near' ? 165 : next.drawDistance === 'medium' ? 300 : 620;
    const farDist = Math.max(120, baseFarDist + detailDistBonus);
    this.camera.far = farDist;
    this.camera.updateProjectionMatrix();
    this.skyDome.scale.setScalar(Math.max(110, farDist * 0.55));
    const cullR = farDist + (next.detailQuality === 'high' ? 110 : next.detailQuality === 'medium' ? 60 : 20);
    this.farCullDistSq = cullR * cullR;

    // 3-tier detailQuality: low hides secondary clutter, medium shows clutter, high boosts birds/full props/crisp shadows
    this.world.detailGroup.visible = next.detailQuality !== 'low';
    if (this.birdsMesh) {
      this.birdsMesh.visible = next.detailQuality === 'high';
    }
    this.rainStreaks.visible = next.weather === 'rain';
    this.rainSplashes.visible = next.weather === 'rain';
    if (next.weather === 'rain' && this.roadWetness < 0.35) {
      this.roadWetness = 0.35;
      this.world.updateWeatherVisuals(this.roadWetness);
    }

    const weatherFogBoost = next.weather === 'foggy' ? 0.0042 : next.weather === 'rain' ? 0.0022 : 0;

    if (next.timeOfDay === 'day') {
      const overcast = next.weather !== 'clear';
      const topSky = overcast ? 0x475569 : 0x1d6fd6;
      const horizonSky = overcast ? 0x94a3b8 : 0x9bd0f5;
      (this.scene.background as THREE.Color).setHex(horizonSky);
      this.fog.color.setHex(horizonSky);
      this.fog.density =
        (next.drawDistance === 'near' ? 0.0046 : next.drawDistance === 'medium' ? 0.0024 : 0.0011) +
        weatherFogBoost;

      this.sunOffset.set(78, 56, 48);
      this.sunLight.color.setHex(overcast ? 0xe2e8f0 : 0xfff5e0);
      this.sunLight.intensity = next.weather === 'rain' ? 1.25 : 2.8;
      this.hemiLight.color.setHex(overcast ? 0x94a3b8 : 0x7dd3fc);
      this.hemiLight.groundColor.setHex(0x6b5e4c);
      this.hemiLight.intensity = overcast ? 0.65 : 0.56;
      this.scene.environmentIntensity = next.reflections ? 0.42 : 0.22;
      this.renderer.toneMappingExposure = 1.02;

      this.skyUniforms.uTopColor.value.setHex(topSky);
      this.skyUniforms.uHorizonColor.value.setHex(horizonSky);
      this.skyUniforms.uGroundColor.value.setHex(0x52525b);
      this.skyUniforms.uSunColor.value.setHex(0xfff4d4);
      this.skyUniforms.uSunGlow.value = overcast ? 0.25 : 1.05;
      this.skyUniforms.uCloudColor.value.setHex(overcast ? 0x94a3b8 : 0xffffff);
      this.skyUniforms.uCloudOpacity.value = next.weather === 'rain' ? 0.92 : next.weather === 'foggy' ? 0.85 : 0.72;

      this.world.streetLampGlowMat.emissiveIntensity = 0.12;
      this.world.streetLampPoolMat.opacity = 0;
      this.world.oceanUniforms.uSkyHorizon.value.setHex(horizonSky);
      this.world.oceanUniforms.uSkyTop.value.setHex(topSky);
      this.world.oceanUniforms.uSunColor.value.setHex(0xfff4d4);
      this.world.oceanUniforms.uDeepColor.value.setHex(0x04354d);
      this.world.oceanUniforms.uShallowColor.value.setHex(0x0e8da6);
      this.gameMinutes = 14 * 60 + 20;
    } else if (next.timeOfDay === 'sunset') {
      const topSky = 0x3b2f63;
      const horizonSky = 0xe89368;
      (this.scene.background as THREE.Color).setHex(horizonSky);
      this.fog.color.setHex(horizonSky);
      this.fog.density =
        (next.drawDistance === 'near' ? 0.0052 : next.drawDistance === 'medium' ? 0.0028 : 0.0015) +
        weatherFogBoost;

      this.sunOffset.set(-96, 26, 68);
      this.sunLight.color.setHex(0xff9b54);
      this.sunLight.intensity = 2.75;
      this.hemiLight.color.setHex(0xfda4af);
      this.hemiLight.groundColor.setHex(0x362a28);
      this.hemiLight.intensity = 0.52;
      this.scene.environmentIntensity = next.reflections ? 0.48 : 0.25;
      this.renderer.toneMappingExposure = 1.06;

      this.skyUniforms.uTopColor.value.setHex(topSky);
      this.skyUniforms.uHorizonColor.value.setHex(horizonSky);
      this.skyUniforms.uGroundColor.value.setHex(0x27272a);
      this.skyUniforms.uSunColor.value.setHex(0xffb366);
      this.skyUniforms.uSunGlow.value = next.weather === 'rain' ? 0.3 : 1.22;
      this.skyUniforms.uCloudColor.value.setHex(0xfed7aa);
      this.skyUniforms.uCloudOpacity.value = 0.78;

      this.world.streetLampGlowMat.emissiveIntensity = 1.4;
      this.world.streetLampPoolMat.opacity = 0.32;
      this.world.oceanUniforms.uSkyHorizon.value.setHex(horizonSky);
      this.world.oceanUniforms.uSkyTop.value.setHex(topSky);
      this.world.oceanUniforms.uSunColor.value.setHex(0xffb366);
      this.world.oceanUniforms.uDeepColor.value.setHex(0x0b2540);
      this.world.oceanUniforms.uShallowColor.value.setHex(0x266a7a);
      this.gameMinutes = 18 * 60 + 30;
    } else {
      const topSky = 0x030712;
      const horizonSky = 0x0b1528;
      (this.scene.background as THREE.Color).setHex(horizonSky);
      this.fog.color.setHex(horizonSky);
      this.fog.density =
        (next.drawDistance === 'near' ? 0.0058 : next.drawDistance === 'medium' ? 0.0034 : 0.002) +
        weatherFogBoost;

      this.sunOffset.set(-65, 78, -50);
      this.sunLight.color.setHex(0x8ab4f8);
      this.sunLight.intensity = 1.08;
      this.hemiLight.color.setHex(0x1e3a5f);
      this.hemiLight.groundColor.setHex(0x09090b);
      this.hemiLight.intensity = 0.42;
      this.scene.environmentIntensity = next.reflections ? 0.3 : 0.14;
      this.renderer.toneMappingExposure = 1.12;

      this.skyUniforms.uTopColor.value.setHex(topSky);
      this.skyUniforms.uHorizonColor.value.setHex(horizonSky);
      this.skyUniforms.uGroundColor.value.setHex(0x09090b);
      this.skyUniforms.uSunColor.value.setHex(0xcbd5e1);
      this.skyUniforms.uSunGlow.value = 0.55;
      this.skyUniforms.uCloudColor.value.setHex(0x334155);
      this.skyUniforms.uCloudOpacity.value = 0.42;

      this.world.streetLampGlowMat.emissiveIntensity = 3.2;
      this.world.streetLampPoolMat.opacity = 0.62;
      this.world.oceanUniforms.uSkyHorizon.value.setHex(horizonSky);
      this.world.oceanUniforms.uSkyTop.value.setHex(topSky);
      this.world.oceanUniforms.uSunColor.value.setHex(0xcbd5e1);
      this.world.oceanUniforms.uDeepColor.value.setHex(0x020c1a);
      this.world.oceanUniforms.uShallowColor.value.setHex(0x07263d);
      this.gameMinutes = 23 * 60 + 15;
    }
    this.skyUniforms.uSunDir.value.copy(this.sunOffset).normalize();
    this.world.oceanUniforms.uSunDir.value.copy(this.sunOffset).normalize();

    // Dynamic wet asphalt & mud washout visuals are updated continuously by world.updateWeatherVisuals(this.roadWetness)
    this.world.updateWeatherVisuals(this.roadWetness);

    if (this.bloomPass) {
      this.bloomPass.enabled = next.bloom;
      this.bloomPass.strength = next.timeOfDay === 'night' ? 0.58 : 0.36;
      this.bloomPass.radius = 0.48;
      this.bloomPass.threshold = 0.98;
    }

    for (const v of this.vehicles) {
      if (v.rig.bodyMat instanceof THREE.MeshPhysicalMaterial) {
        v.rig.bodyMat.clearcoat = next.reflections ? 0.92 : 0;
      }
      v.rig.bodyMat.envMapIntensity = next.reflections ? 1.8 : 0.35;
      v.rig.bodyMat.needsUpdate = true;
      v.rig.headlightMat.emissiveIntensity = next.timeOfDay === 'night' ? 2.6 : 0.65;
    }

    const maxTraffic = next.trafficDensity === 'low' ? 16 : next.trafficDensity === 'medium' ? 28 : 42;
    const maxPeds = next.trafficDensity === 'low' ? 18 : next.trafficDensity === 'medium' ? 36 : 56;

    let trafficIdx = 0;
    for (const v of this.vehicles) {
      // ALWAYS keep active route buses running regardless of traffic density slider!
      if (v.kind === 'bus' && v.busRouteIdx !== undefined) {
        v.active = true;
        v.rig.root.visible = true;
        continue;
      }
      if (v.isTraffic && v !== this.currentVehicle) {
        v.active = trafficIdx < maxTraffic;
        v.rig.root.visible = v.active;
        trafficIdx++;
      }
    }
    this.peds.forEach((p, idx) => {
      p.active = idx < maxPeds && p.hp > 0;
      p.rig.root.visible = p.active;
    });
  }

  public setInput(partial: Partial<InputState>): void {
    Object.assign(this.input, partial);
  }

  private isFirearm(w: WeaponId): boolean {
    return w !== 'fist' && w !== 'bat';
  }

  public isAimingActive(): boolean {
    return (
      !this.currentVehicle &&
      this.wastedTimer <= 0 &&
      this.bustedTimer <= 0 &&
      this.isFirearm(this.weapon) &&
      (this.input.aim || this.aimToggle)
    );
  }

  public setAiming(aiming: boolean): void {
    if (aiming && (this.currentVehicle || !this.isFirearm(this.weapon))) {
      this.input.aim = false;
      this.aimToggle = false;
      return;
    }
    this.input.aim = aiming;
    if (!aiming) this.aimToggle = false;
    if (aiming && this.isDancing) this.stopDance();
  }

  public toggleAim(): void {
    if (this.currentVehicle || !this.isFirearm(this.weapon)) {
      this.aimToggle = false;
      this.input.aim = false;
      return;
    }
    this.aimToggle = !(this.aimToggle || this.input.aim);
    this.input.aim = false;
    if (this.aimToggle && this.isDancing) this.stopDance();
  }

  public orbitCamera(deltaX: number, deltaY: number): void {
    const sens = this.isAimingActive() ? 0.62 : 1.0;
    this.camYaw -= deltaX * 0.006 * sens;
    const minPitch = this.isAimingActive() ? -0.26 : 0.06;
    const maxPitch = this.isAimingActive() ? 0.72 : 1.05;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + deltaY * 0.0045 * sens, minPitch, maxPitch);
  }

  public setCameraDragging(dragging: boolean): void {
    this.cameraDragging = dragging;
  }

  public setWeapon(w: WeaponId): void {
    this.weapon = w;
    if (!this.isFirearm(w)) {
      this.aimToggle = false;
      this.input.aim = false;
    }
    if (this.isDancing) this.stopDance();
  }

  public cycleWeapon(): void {
    const next = WEAPON_ORDER[(WEAPON_ORDER.indexOf(this.weapon) + 1) % WEAPON_ORDER.length];
    this.weapon = next;
    if (!this.isFirearm(next)) {
      this.aimToggle = false;
      this.input.aim = false;
    }
    if (this.isDancing) this.stopDance();
    const names: Record<WeaponId, string> = {
      fist: 'Кулак',
      bat: 'Бита',
      pistol: 'Пистолет 9мм',
      smg: 'Пистолет-пулемёт',
      shotgun: 'Дробовик',
      rifle: 'Автомат АК',
    };
    this.showToast(`Оружие: ${names[next]}`);
  }

  public toggleDance(): void {
    if (this.currentVehicle || this.wastedTimer > 0 || this.bustedTimer > 0) {
      this.showToast('Выйдите из машины, чтобы танцевать!');
      return;
    }
    if (this.isDancing) {
      this.stopDance();
    } else {
      if (this.danceCooldown > 0 && this.wantedLevel > 0) {
        this.showToast(`Полиция настороже — подождите ${Math.ceil(this.danceCooldown)}с!`);
        return;
      }
      this.isDancing = true;
      this.danceMisses = 0;
      this.pyaw = this.camYaw; // Face the camera so the dance is clearly visible!
      this.audio.startGangnamTrack();
      this.showToast('Оппа Гангам Стайл!');
    }
  }

  private stopDance(): void {
    if (!this.isDancing) return;
    this.isDancing = false;
    this.audio.stopGangnamTrack();
  }

  public handleDanceBeatResult(
    quality: 'perfect' | 'good' | 'miss',
    combo: number,
    _totalHits: number
  ): void {
    this.audio.playRhythmHit(quality);
    if (quality === 'perfect') {
      this.cash += 25 + Math.min(25, combo * 2);
    } else if (quality === 'good') {
      this.cash += 10;
    } else if (this.wantedLevel > 0) {
      this.danceMisses += 1;
      if (this.danceMisses >= 5) {
        this.stopDance();
        this.danceMisses = 0;
        this.danceCooldown = 8.5;
        this.arrestProgress = Math.max(this.arrestProgress, 0.35);
        this.wantedDecayTimer = Math.max(this.wantedDecayTimer, 22);
        this.showToast('Слишком много ошибок! Полиция снова пытается вас поймать!');
        this.speakLine('Он сбился! Хватайте его, пока не убежал!');
        this.emitHudSnapshot();
        return;
      } else if (this.danceMisses === 3) {
        this.showToast(`Осторожно! Ошибок ${this.danceMisses}/5 — полиция начинает подозревать!`);
      }
    }

    // Require 12 consecutive clean hits (combo) to drop a single wanted star
    if (
      (quality === 'perfect' || quality === 'good') &&
      combo > 0 &&
      combo % 12 === 0 &&
      this.wantedLevel > 0
    ) {
      this.wantedLevel = Math.max(0, this.wantedLevel - 1);
      this.danceMisses = Math.max(0, this.danceMisses - 2);
      this.crimeHeat = 0;
      this.wantedDecayTimer = 0;
      this.showToast('Серия ×12! Одна звезда розыска сброшена!');
      this.speakLine('Полиция засмотрелась на идеальный танец — одна звезда розыска сброшена!');
      this.emitHudSnapshot();
    }
  }

  private hasLineOfSightToPlayer(x: number, z: number): boolean {
    if (Math.hypot(this.px - x, this.pz - z) > 95) return false;
    for (const c of this.world.colliders) {
      if (c.kind !== 'building' || c.height < 4) continue;
      if (segmentIntersectsRect(x, z, this.px, this.pz, c.minX, c.maxX, c.minZ, c.maxZ)) {
        return false;
      }
    }
    return true;
  }

  public triggerAttack(): void {
    if (this.currentVehicle || this.wastedTimer > 0 || this.bustedTimer > 0) return;
    if (this.attackCooldown > 0) return;

    if (this.isDancing) this.stopDance();
    this.audio.unlock();
    this.attackTimer = 0.25;

    if (this.weapon === 'fist' || this.weapon === 'bat') {
      this.attackCooldown = this.weapon === 'bat' ? 0.36 : 0.28;
      this.audio.playPunch();
      const range = this.weapon === 'bat' ? 2.6 : 2.0;
      // Strength trained at the Gym directly boosts melee punch/bat damage (+18% per level)
      const strMult = 1 + (this.playerStats.strengthLevel - 1) * 0.18;
      const dmg = Math.round((this.weapon === 'bat' ? 22 : 9) * strMult);
      const dirX = Math.sin(this.pyaw);
      const dirZ = Math.cos(this.pyaw);
      const hitX = this.px + dirX * 1.1;
      const hitZ = this.pz + dirZ * 1.1;

      for (const ped of this.peds) {
        if (!ped.active || ped.traumaState === 'downed' || ped.traumaState === 'dead') continue;
        if (Math.hypot(ped.x - hitX, ped.z - hitZ) < range) {
          this.hitPedestrian(ped, dmg, dirX * (this.weapon === 'bat' ? 4.8 : 2.6), dirZ * (this.weapon === 'bat' ? 4.8 : 2.6));
        }
      }
      for (const off of this.policeOfficers) {
        if (!off.active || off.hp <= 0) continue;
        if (Math.hypot(off.x - hitX, off.z - hitZ) < range) {
          this.hitLawUnit(off, dmg, dirX * 4.5, dirZ * 4.5);
        }
      }
      for (const en of this.missionEnemies) {
        if (!en.alive) continue;
        if (Math.hypot(en.x - hitX, en.z - hitZ) < range) {
          this.hitMissionEnemy(en, dmg);
        }
      }
      if (this.worldCrime && Math.hypot(this.worldCrime.x - hitX, this.worldCrime.z - hitZ) < range + 0.4) {
        this.damageWorldCriminal(dmg);
      }
      if (this.boss && this.boss.alive && Math.hypot(this.boss.x - hitX, this.boss.z - hitZ) < range + 0.9) {
        this.hitGiantBoss(dmg, dirX * 2.5, dirZ * 2.5);
      }
      return;
    }

    // Firearms: pistol, smg, shotgun, rifle
    if (this.ammo[this.weapon] <= 0) {
      this.weapon = 'fist';
      this.showToast('Патроны закончились!');
      return;
    }
    this.ammo[this.weapon]--;

    const aiming = this.isAimingActive();
    // Clinical ballistics damage (handgun 9mm survivable torso vs high-velocity rifle cavitation & close buckshot)
    const specs: Record<'pistol' | 'smg' | 'shotgun' | 'rifle', { cd: number; pellets: number; spread: number; dmg: number; speed: number; heat: number }> = {
      pistol: { cd: 0.28, pellets: 1, spread: 0.028, dmg: 24, speed: 82, heat: 7 },
      smg: { cd: 0.11, pellets: 1, spread: 0.075, dmg: 18, speed: 78, heat: 3.5 },
      shotgun: { cd: 0.65, pellets: 5, spread: 0.16, dmg: 22, speed: 68, heat: 11 },
      rifle: { cd: 0.13, pellets: 1, spread: 0.038, dmg: 42, speed: 94, heat: 5 },
    };
    const gunSpec = specs[this.weapon];
    this.attackCooldown = gunSpec.cd;
    this.audio.playGunshot(this.weapon);
    // Immediate police reaction if any officer or patrol car sees or HEARS gunfire nearby!
    if (this.isPoliceSeeingPlayer(44) || this.isPoliceNearby(52)) {
      this.reportCrime(1, true);
    } else {
      this.addCrimeHeat(gunSpec.heat * 2.2, false);
    }

    this.pyaw = this.camYaw + Math.PI;
    // Align muzzle right at the protagonist's raised right-hand barrel tip
    const gunRight = -Math.cos(this.pyaw) * 0.26;
    const gunRightZ = Math.sin(this.pyaw) * 0.26;
    const muzzleX = this.px + Math.sin(this.pyaw) * 0.85 + gunRight;
    const muzzleY = this.py + 1.44 + Math.max(-0.22, Math.min(0.22, -this.camPitch * 0.35));
    const muzzleZ = this.pz + Math.cos(this.pyaw) * 0.85 + gunRightZ;

    // Crisp camera recoil kick on every shot
    this.recoilPitchKick = Math.min(
      0.085,
      this.recoilPitchKick + (this.weapon === 'shotgun' ? 0.048 : this.weapon === 'rifle' ? 0.022 : this.weapon === 'smg' ? 0.015 : 0.026)
    );

    // Shoot along actual center crosshair ray (including vertical aim angle!)
    this.camera.getWorldDirection(this._aimFwd).normalize();
    this._aimTargetPt
      .copy(this.camera.position)
      .addScaledVector(this._aimFwd, 65);
    const baseDx = this._aimTargetPt.x - muzzleX;
    const baseDy = this._aimTargetPt.y - muzzleY;
    const baseDz = this._aimTargetPt.z - muzzleZ;
    const baseLen = Math.max(0.001, Math.hypot(baseDx, baseDy, baseDz));
    const dirX0 = baseDx / baseLen;
    const dirY0 = baseDy / baseLen;
    const dirZ0 = baseDz / baseLen;

    const spreadMult = aiming ? 0.25 : 1.0;
    const baseSpread = gunSpec.spread * spreadMult;

    for (let i = 0; i < gunSpec.pellets; i++) {
      const yawOff = (Math.random() - 0.5) * baseSpread * 2;
      const pitchOff = (Math.random() - 0.5) * baseSpread * 1.4;
      const cosY = Math.cos(yawOff);
      const sinY = Math.sin(yawOff);
      const rdx = dirX0 * cosY + dirZ0 * sinY;
      const rdz = -dirX0 * sinY + dirZ0 * cosY;
      const rdy = dirY0 + pitchOff;
      const rLen = Math.max(0.001, Math.hypot(rdx, rdy, rdz));
      const sx = rdx / rLen;
      const sy = rdy / rLen;
      const sz = rdz / rLen;

      const tracer = new THREE.Mesh(this.sharedBulletGeo, this.getBulletMat(0xfef08a));
      tracer.position.set(muzzleX, muzzleY, muzzleZ);
      tracer.rotation.y = Math.atan2(sx, sz);
      tracer.rotation.x = -Math.asin(THREE.MathUtils.clamp(sy, -0.95, 0.95));
      this.scene.add(tracer);
      this.bullets.push({
        mesh: tracer,
        vx: sx * gunSpec.speed,
        vy: sy * gunSpec.speed,
        vz: sz * gunSpec.speed,
        life: aiming ? 0.85 : 0.65,
        dmg: aiming ? Math.round(gunSpec.dmg * 1.15) : gunSpec.dmg,
        fromEnemy: false,
      });
    }
  }

  public flipCurrentVehicle(): void {
    const v = this.currentVehicle;
    if (!v || isBoatKind(v.kind) || isSkateboardKind(v.kind)) return;
    if (!v.isInverted && Math.abs(normalizeAngle(v.rollAngle)) < 0.72) return;
    const groundAt = this.world.groundHeightAt(v.x, v.z, v.y);
    v.y = Math.max(v.y, groundAt + 0.35);
    v.vy = Math.max(v.vy, 5.2);
    v.rollAngle = 0;
    v.rollVel = 0;
    v.pitchVel = 0;
    v.isInverted = false;
    v.airborne = true;
    v.vx *= 0.25;
    v.vz *= 0.25;
    this.flipHoldTimer = 0;
    this.syncVehicleVisualTransform(v);
    this.audio.playCrash();
    this.showToast('Машина поставлена на колёса!');
  }

  public enterOrExitVehicle(): void {
    this.audio.unlock();
    if (this.wastedTimer > 0 || this.bustedTimer > 0) return;
    if (this.isDancing) this.stopDance();

    this.input.steer = 0;
    this.input.throttle = 0;
    this.input.brake = 0;
    this.input.handbrake = false;
    this.input.nitro = false;

    if (this.currentVehicle) {
      const v = this.currentVehicle;
      const boat = isBoatKind(v.kind);
      const wasPassenger = this.passengerMode !== 'none';
      const wasTaxiRide = this.passengerMode === 'taxi';
      const exitAngle = v.yaw - Math.PI / 2;
      this.px = v.x + Math.sin(exitAngle) * (boat ? 2.8 : 2.5);
      this.pz = v.z + Math.cos(exitAngle) * (boat ? 2.8 : 2.5);
      if (this.world.isDeepWater(this.px, this.pz)) {
        this.py = this.world.getWaterSurfaceY(this.px, this.pz, this.elapsed) - 0.85;
        this.isSwimming = true;
        this.pGrounded = false;
      } else {
        this.py = Math.max(0, this.world.groundHeightAt(this.px, this.pz, v.y));
        this.isSwimming = false;
      }
      this.pvy = 0;
      this.pyaw = v.yaw;
      this.protagonist.root.visible = true;
      this.currentVehicle = null;
      this.passengerMode = 'none';
      this.headlightSpot.intensity = 0;
      this.audio.setHornActive(false);
      this.audio.playDoor();

      if (!wasPassenger) {
        if (v.rig.driverMesh) v.rig.driverMesh.visible = false;
      } else if (wasTaxiRide) {
        this.cancelTaxiRide(true);
      } else {
        this.showToast('Вы вышли из автобуса');
      }
      return;
    }

    // If standing near an active route bus with its driver, board smoothly as a passenger!
    const nearestBus = this.findNearestBus(6.2);
    if (nearestBus) {
      this.boardNearestBusAsPassenger();
      return;
    }

    const nearest = this.findNearestVehicle(4.8);
    if (nearest) {
      if (nearest.wrecked) {
        this.showToast('Машина сгорела — найдите другую!');
        return;
      }
      if (this.clientTaxi.stage === 'approaching' && nearest === this.clientTaxi.vehicle) {
        this.boardClientTaxi(nearest);
        return;
      }
      this.currentVehicle = nearest;
      this.passengerMode = 'none';
      this.playerThrottleSmooth = 0;
      this.playerGear = 1;
      this.playerShiftTimer = 0;
      this.isSwimming = false;
      this.aimToggle = false;
      this.input.aim = false;
      nearest.isTraffic = false;
      nearest.active = true;
      nearest.rig.root.visible = true;
      const isBoard = isSkateboardKind(nearest.kind);
      this.protagonist.root.visible = isBoard;
      this.camYaw = nearest.yaw + Math.PI;
      if (isBoard) {
        this.audio.playPickup();
        this.showToast('Скейтборд — Пробел/Прыжок: олли!');
      } else {
        this.audio.playDoor();
      }

      if (!isBoard) {
        this.lastPlayerVehicle = nearest;
      }
      if (!isBoard && nearest.hasDriver) {
        nearest.hasDriver = false;
        nearest.vx *= 0.18;
        nearest.vz *= 0.18;
        nearest.trafficSpeed = 0;

        if (nearest.isPolice) {
          this.reportCrime(1, true);
          this.showToast(`Угон: ${VEHICLE_SPECS[nearest.kind].name}!`);
        } else {
          this.ejectAndHandleDriver(nearest);
          if (this.isPoliceSeeingPlayer(34)) {
            this.reportCrime(1, true);
          } else if (this.peds.some((p) => p.active && p.hp > 0 && Math.hypot(p.x - this.px, p.z - this.pz) < 18)) {
            this.addCrimeHeat(32, false);
          }
        }
      } else if (!isBoard) {
        this.showToast(
          nearest.engineStalled
            ? `${VEHICLE_SPECS[nearest.kind].name} · Бак пуст!`
            : VEHICLE_SPECS[nearest.kind].name
        );
        if (nearest.isPolice) {
          this.reportCrime(1, true);
        }
      }
      // Show player seated behind the wheel through transparent car windows!
      if (nearest.rig.driverMesh) nearest.rig.driverMesh.visible = true;
    }
  }

  private ejectAndHandleDriver(v: VehicleEntity): void {
    this.audio.playPunch();
    const outAngle = v.yaw - Math.PI / 2; // Driver-side (left) door
    const outX = Math.sin(outAngle);
    const outZ = Math.cos(outAngle);
    const spawnX = v.x + outX * 1.9;
    const spawnZ = v.z + outZ * 1.9;

    // Pick a far inactive/ambient pedestrian to represent the ejected driver
    let driver = this.peds.find((p) => !p.active && p.knockbackTimer <= 0) ?? null;
    if (!driver) {
      let maxD = -1;
      for (const p of this.peds) {
        if (p.isCallingPolice || p.hostileTimer > 0) continue;
        const d = Math.hypot(p.x - this.px, p.z - this.pz);
        if (d > maxD) {
          maxD = d;
          driver = p;
        }
      }
    }

    if (driver) {
      driver.active = true;
      driver.hp = 55;
      driver.x = spawnX;
      driver.y = 0.25;
      driver.z = spawnZ;
      driver.vx = outX * 5.8;
      driver.vz = outZ * 5.8;
      driver.vy = 2.8;
      driver.knockbackTimer = 0.72;
      driver.tumbleSign = 1;
      driver.isCallingPolice = false;
      driver.callTimer = 0;
      driver.witnessMarker.visible = false;
      driver.yankProgress = 0;
      driver.attackCooldown = 0.4;
      driver.rig.root.visible = true;
      driver.rig.root.position.set(spawnX, 0.25, spawnZ);

      const willFight = Math.random() < 0.65;
      if (willFight) {
        driver.hostileTimer = 22;
        driver.fleeTimer = 0;
        this.showToast('Вы выкинули водителя! Он бросился в драку!');
        this.speakLine('Эй! Куда погнал?! А ну вылезай из моей тачки!');
      } else {
        driver.hostileTimer = 0;
        driver.fleeTimer = 10;
        driver.dirX = outX;
        driver.dirZ = outZ;
        driver.speed = 5.4;
        this.showToast('Вы выкинули водителя из машины!');
      }
    }
  }

  public startMission(missionId?: number): void {
    this.audio.unlock();
    let targetId = missionId;
    if (!targetId) {
      const nextUnfinished = MISSIONS.find((m) => !this.completedMissions.includes(m.id));
      targetId = nextUnfinished ? nextUnfinished.id : 1;
    }
    const def = MISSIONS.find((m) => m.id === targetId);
    if (!def) return;
    if (
      def.id > 1 &&
      !this.completedMissions.includes(def.id - 1) &&
      !this.completedMissions.includes(def.id)
    ) {
      this.showToast(`Сначала пройдите миссию #${def.id - 1}!`);
      return;
    }

    this.clearMissionEnemies();
    this.activeMissionId = def.id;
    this.missionStepIdx = 0;
    this.missionTimeLeft = def.timeLimit ?? null;
    if (def.wantedStart) {
      this.addWanted(def.wantedStart, true);
    }

    this.setupCurrentMissionStep();
    this.speakLine(def.introVoice);
    this.showToast(`Миссия ${def.id}: ${def.title}`);
  }

  public cancelMission(): void {
    this.activeMissionId = null;
    this.missionBeacon.visible = false;
    this.clearMissionEnemies();
    this.showToast('Миссия отменена');
  }

  // ==================== STORY MODE & CINEMATIC CUTSCENES ====================

  public startStory(): void {
    this.audio.unlock();
    if (!this.storyState.started) {
      this.storyState = {
        ...DEFAULT_STORY_STATE,
        started: true,
        chapter: 1,
        step: 0,
      };
      saveStoryState(this.storyState);
    }
    this.playCutscene(buildIntroCutscene(), () => {
      this.showToast('Глава 1: Доберитесь до «Автомойки Марка»');
    });
  }

  public restartStory(): void {
    this.audio.unlock();
    this.storyState = {
      ...DEFAULT_STORY_STATE,
      started: true,
      chapter: 1,
      step: 0,
    };
    saveStoryState(this.storyState);
    for (const [id, marker] of this.passiveMarkers) {
      marker.visible = !this.storyState.passiveCompleted.includes(id);
    }
    this.playCutscene(buildIntroCutscene(), () => {
      this.showToast('Сюжет начат заново: найдите «Автомойку Марка»');
    });
  }

  public replayCurrentCutscene(): void {
    this.audio.unlock();
    if (this.storyState.ending) {
      this.playCutscene(buildEndingCutscene(this.storyState.ending, this.storyState));
      return;
    }
    if (this.storyState.chapter <= 1) {
      this.playCutscene(buildIntroCutscene());
    } else if (this.storyState.chapter === 2) {
      this.playCutscene(buildMeetingCutscene());
    } else if (this.storyState.chapter === 3) {
      this.playCutscene(buildNightRevealScene());
    } else if (this.storyState.chapter === 4) {
      this.playCutscene(buildFederalRaidScene(this.storyState.initialChoice));
    } else {
      this.playCutscene(buildViktorConfrontationScene());
    }
  }

  public trackPassiveTask(taskId: string | null): void {
    this.storyState.trackedPassiveId = taskId;
    saveStoryState(this.storyState);
    if (taskId) {
      const def = PASSIVE_TASKS.find((t) => t.id === taskId);
      if (def) this.showToast(`Метка на радаре: ${def.title}`);
    }
    this.emitHudSnapshot();
  }

  public toggleStoryVoice(): void {
    this.settings.voiceEnabled = !this.settings.voiceEnabled;
    this.audio.setVoiceEnabled(this.settings.voiceEnabled);
    if (this.settings.voiceEnabled && this.activeCutscene) {
      this.speakCurrentCutsceneLine();
    }
    this.emitHudSnapshot();
  }

  public saveGameToSlot(slotId: SaveSlotId): GameSaveSnapshot {
    const obj = getCurrentChapterObjective(this.storyState);
    const endingInfo = getEndingDetails(this.storyState.ending);
    const storyLabel =
      endingInfo?.title ??
      obj?.chapterTitle ??
      (this.storyState.started ? 'Свободная игра' : 'Пролог');
    const snap: GameSaveSnapshot = {
      slotId,
      label: SAVE_SLOT_LABELS[slotId],
      isAutosave: slotId === 'autosave',
      savedAt: Date.now(),
      cash: this.cash,
      health: Math.round(this.health),
      armor: Math.round(this.armor),
      weapon: this.weapon,
      ammo: { ...this.ammo },
      playerX: this.px,
      playerZ: this.pz,
      playerYaw: this.pyaw,
      district: this.world.districtAt(this.px, this.pz),
      completedMissions: [...this.completedMissions],
      playerStyle: {
        ...this.playerStyle,
        ownedOutfits: [...this.playerStyle.ownedOutfits],
        ownedHairstyles: [...this.playerStyle.ownedHairstyles],
        ownedHairColors: [...this.playerStyle.ownedHairColors],
      },
      storyState: {
        ...this.storyState,
        passiveCompleted: [...this.storyState.passiveCompleted],
        choicesSummary: [...this.storyState.choicesSummary],
      },
      storyLabel,
      timeOfDay: this.cutsceneSavedEnv?.timeOfDay ?? this.settings.timeOfDay,
      weather: this.cutsceneSavedEnv?.weather ?? this.settings.weather,
    };
    writeSaveSlot(snap);
    return snap;
  }

  private autosave(): void {
    this.saveGameToSlot('autosave');
  }

  public resetForNewGame(): void {
    this.activeCutscene = null;
    this.afterCutsceneCallback = null;
    this.cutsceneSavedEnv = null;
    this.audio.stopSpeech();
    if (this.currentVehicle) {
      this.currentVehicle = null;
      this.protagonist.root.visible = true;
    }
    this.px = 40;
    this.py = 0;
    this.pz = 46;
    this.pvy = 0;
    this.pyaw = 0.28;
    this.health = 100;
    this.armor = 50;
    this.stamina = this.getMaxStamina();
    this.staminaExhausted = false;
    this.oxygen = this.getMaxOxygen();
    this.isUnderwater = false;
    this.isSwimming = false;
    this.taxiStreak = 0;
    this.waypoint = null;
    this.gpsRoute = [];
    this.gpsRouteKey = '';
    this.cash = 1500;
    this.wantedLevel = 0;
    this.crimeHeat = 0;
    this.pendingDispatchTimer = 0;
    this.pendingDispatchStars = 0;
    this.omonDispatchTimer = 0;
    this.armyDispatchTimer = 0;
    this.playerKnockbackTimer = 0;
    this.playerKbVx = 0;
    this.playerKbVz = 0;
    this.weapon = 'fist';
    this.ammo = { fist: 999, bat: 999, pistol: 60, smg: 150, shotgun: 36, rifle: 120 };
    this.activeMissionId = null;
    this.missionBeacon.visible = false;
    this.clearMissionEnemies();
    this.completedMissions = [];
    saveCompletedMissions([]);
    this.storyState = {
      ...DEFAULT_STORY_STATE,
      started: true,
      chapter: 1,
      step: 0,
    };
    saveStoryState(this.storyState);
    for (const marker of this.passiveMarkers.values()) {
      marker.visible = true;
    }
    this.storyActors.mark.root.visible = false;
    this.storyActors.agent.root.visible = false;
    this.storyActors.viktor.root.visible = false;
    this.autosave();
    this.emitHudSnapshot();
  }

  public applySaveSnapshot(save: GameSaveSnapshot): void {
    this.activeCutscene = null;
    this.afterCutsceneCallback = null;
    this.cutsceneSavedEnv = null;
    this.audio.stopSpeech();
    if (this.currentVehicle) {
      this.currentVehicle = null;
      this.protagonist.root.visible = true;
    }
    this.px = save.playerX;
    this.pz = save.playerZ;
    this.py = Math.max(0, this.world.groundHeightAt(this.px, this.pz, 0));
    this.pvy = 0;
    this.pyaw = save.playerYaw;
    this.cash = save.cash;
    this.health = Math.max(25, save.health);
    this.armor = save.armor;
    this.weapon = save.weapon;
    this.ammo = { ...save.ammo };
    this.wantedLevel = 0;
    this.crimeHeat = 0;
    this.completedMissions = [...save.completedMissions];
    saveCompletedMissions(this.completedMissions);
    this.playerStyle = { ...save.playerStyle };
    savePlayerStyle(this.playerStyle);
    applyOutfitToProtagonist(this.protagonist, this.playerStyle.equippedOutfit);
    applyHairToProtagonist(
      this.protagonist,
      this.playerStyle.equippedHairstyle,
      this.playerStyle.equippedHairColor
    );
    this.storyState = {
      ...DEFAULT_STORY_STATE,
      ...save.storyState,
      passiveCompleted: [...(save.storyState?.passiveCompleted ?? [])],
      choicesSummary: [...(save.storyState?.choicesSummary ?? [])],
    };
    saveStoryState(this.storyState);
    for (const [id, marker] of this.passiveMarkers) {
      marker.visible = !this.storyState.passiveCompleted.includes(id);
    }
    this.storyActors.mark.root.visible = false;
    this.storyActors.agent.root.visible = false;
    this.storyActors.viktor.root.visible = false;
    this.applyGraphicsSettings({
      ...this.settings,
      timeOfDay: save.timeOfDay ?? this.settings.timeOfDay,
      weather: save.weather ?? this.settings.weather,
    });
    this.showToast(`Загружено: ${save.label}`);
    this.emitHudSnapshot();
  }

  public replayCutsceneLine(): void {
    this.speakCurrentCutsceneLine();
  }

  private playCutscene(scene: CutsceneScene, onFinish?: () => void): void {
    if (this.isDancing) this.stopDance();
    this.setAiming(false);
    this.input.moveX = 0;
    this.input.moveY = 0;
    this.input.attack = false;
    this.input.throttle = 0;
    this.input.brake = 0;
    this.input.steer = 0;
    this.wantedLevel = 0;

    if (!this.cutsceneSavedEnv) {
      this.cutsceneSavedEnv = {
        timeOfDay: this.settings.timeOfDay,
        weather: this.settings.weather,
      };
    }

    this.activeCutscene = scene;
    this.cutsceneLineIdx = 0;
    this.cutsceneLineTime = 0;
    this.afterCutsceneCallback = onFinish ?? null;

    if (scene.timeOfDay || scene.weather) {
      this.applyGraphicsSettings({
        ...this.settings,
        timeOfDay: scene.timeOfDay ?? this.settings.timeOfDay,
        weather: scene.weather ?? this.settings.weather,
      });
    }

    // Position Jimmy & scene actors face-to-face cleanly at anchor
    this.protagonist.root.visible = true;
    this.protagonist.root.position.set(scene.anchorX - 1.15, 0, scene.anchorZ);
    this.protagonist.root.rotation.set(0, Math.PI / 2, 0);

    const placeActor = (key: 'mark' | 'agent' | 'viktor', show: boolean, ox: number, oz: number, yaw: number) => {
      const rig = this.storyActors[key];
      rig.root.visible = show;
      if (show) {
        rig.root.position.set(scene.anchorX + ox, 0, scene.anchorZ + oz);
        rig.root.rotation.set(0, yaw, 0);
      }
    };
    placeActor('mark', scene.actors.includes('mark'), 1.15, 0, -Math.PI / 2);
    placeActor('agent', scene.actors.includes('agent'), 0.3, -1.7, 0.2);
    placeActor('viktor', scene.actors.includes('viktor'), 2.1, -1.2, -1.1);

    this.speakCurrentCutsceneLine();
    this.emitHudSnapshot();
  }

  private speakCurrentCutsceneLine(): void {
    if (!this.activeCutscene) return;
    const line = this.activeCutscene.lines[this.cutsceneLineIdx];
    if (!line) return;
    if (line.mood) {
      this.audio.playCinematicSting(line.mood);
    }
    this.audio.speakCharacterLine(line.speaker, line.text);
  }

  public advanceCutscene(): void {
    if (!this.activeCutscene) return;
    const currentLine = this.activeCutscene.lines[this.cutsceneLineIdx];
    if (currentLine?.choices && currentLine.choices.length > 0) {
      return; // wait for player choice
    }
    this.cutsceneLineIdx++;
    this.cutsceneLineTime = 0;
    if (this.cutsceneLineIdx >= this.activeCutscene.lines.length) {
      this.finishActiveCutscene();
      return;
    }
    const nextLine = this.activeCutscene.lines[this.cutsceneLineIdx];
    if (nextLine.timeOfDay || nextLine.weather) {
      this.applyGraphicsSettings({
        ...this.settings,
        timeOfDay: nextLine.timeOfDay ?? this.settings.timeOfDay,
        weather: nextLine.weather ?? this.settings.weather,
      });
    }
    this.speakCurrentCutsceneLine();
    this.emitHudSnapshot();
  }

  public skipCutscene(): void {
    if (!this.activeCutscene) return;
    const lastLine = this.activeCutscene.lines[this.activeCutscene.lines.length - 1];
    if (lastLine?.choices && lastLine.choices.length > 0) {
      // Jump to choice line instead of skipping mandatory story decision
      this.cutsceneLineIdx = this.activeCutscene.lines.length - 1;
      this.cutsceneLineTime = 0;
      this.speakCurrentCutsceneLine();
      this.emitHudSnapshot();
      return;
    }
    this.finishActiveCutscene();
  }

  public selectStoryChoice(choice: StoryChoiceOption): void {
    if (!this.activeCutscene) return;
    const sceneId = this.activeCutscene.id;
    if (choice.cost && this.cash < choice.cost) {
      this.showToast(`Нужно $${choice.cost}`);
      return;
    }
    if (choice.cost) {
      this.cash -= choice.cost;
    }
    this.storyState.trustMark = THREE.MathUtils.clamp(
      this.storyState.trustMark + (choice.trustDelta ?? 0),
      -4,
      4
    );
    this.storyState.legalRisk = THREE.MathUtils.clamp(
      this.storyState.legalRisk + (choice.riskDelta ?? 0),
      0,
      5
    );
    this.storyState.evidenceFound += choice.evidenceDelta ?? 0;
    this.storyState.choicesSummary.push(choice.label);

    if (sceneId === 'carwash_meeting') {
      const ch1 = choice.id as InitialChoice;
      this.storyState.initialChoice = ch1;
      this.storyState.chapter = 2;
      this.storyState.step = 0;
      saveStoryState(this.storyState);
      this.playCutscene(buildChoice1ReactionScene(ch1), () => {
        this.showToast('Глава 2 началась — следуйте голубому маяку');
      });
      return;
    }

    if (sceneId === 'night_revelation') {
      this.storyState.confessionTone = choice.id;
      this.storyState.chapter = 4;
      this.storyState.step = 0;
      saveStoryState(this.storyState);
      this.finishActiveCutscene();
      this.showToast('Нужно время — выполните миссии (до #9), прежде чем ехать на облаву!');
      return;
    }

    if (sceneId === 'federal_raid') {
      const ch3 = choice.id as PostRaidChoice;
      this.storyState.postRaidChoice = ch3;
      this.storyState.chapter = 5;
      this.storyState.step = 0;
      saveStoryState(this.storyState);
      this.autosave();
      this.finishActiveCutscene();
      const msg =
        ch3 === 'cooperate'
          ? 'Отвезите документы агенту Морозову у Офис-Центра'
          : ch3 === 'flee'
          ? 'Заберите вещи бренда у Мотеля Солнце'
          : 'Найдите Виктора у авторазборки в Южном квартале';
      this.showToast(msg);
      return;
    }

    this.finishActiveCutscene();
  }

  private finishActiveCutscene(): void {
    const cb = this.afterCutsceneCallback;
    this.afterCutsceneCallback = null;
    this.activeCutscene = null;
    this.audio.stopSpeech();

    this.storyActors.mark.root.visible = false;
    this.storyActors.agent.root.visible = false;
    this.storyActors.viktor.root.visible = false;

    if (this.currentVehicle) {
      this.protagonist.root.visible = false;
    } else {
      this.protagonist.root.position.set(this.px, this.py, this.pz);
      this.protagonist.root.rotation.set(0, this.pyaw, 0);
    }

    if (this.cutsceneSavedEnv) {
      this.applyGraphicsSettings({
        ...this.settings,
        timeOfDay: this.cutsceneSavedEnv.timeOfDay,
        weather: this.cutsceneSavedEnv.weather,
      });
      this.cutsceneSavedEnv = null;
    }

    if (cb) cb();
    this.emitHudSnapshot();
  }

  private updateStoryAndPassiveTasks(dt: number): void {
    // Animate passive amber gems bobbing gently
    for (const [id, grp] of this.passiveMarkers) {
      if (!grp.visible) continue;
      grp.rotation.y += dt * 1.3;
      const gem = grp.children[0];
      if (gem) {
        gem.position.y = 2.0 + Math.sin(this.elapsed * 2.6 + id.length) * 0.35;
      }
    }

    if (this.activeCutscene) {
      this.cutsceneLineTime += dt;
      // Subtle idle breathing/talking motion for cutscene actors
      animateCharacter(this.protagonist, 0, true, 0, 'fist', this.elapsed, false);
      if (this.storyActors.mark.root.visible) {
        animateCharacter(this.storyActors.mark, 0, true, 0, 'fist', this.elapsed + 1.1, false);
      }
      if (this.storyActors.agent.root.visible) {
        animateCharacter(this.storyActors.agent, 0, true, 0, 'fist', this.elapsed + 2.2, false);
      }
      if (this.storyActors.viktor.root.visible) {
        animateCharacter(this.storyActors.viktor, 0, true, 0, 'fist', this.elapsed + 3.1, false);
      }
      this.storyBeacon.visible = false;
      return;
    }

    // Check optional passive story tasks
    for (const task of PASSIVE_TASKS) {
      if (this.storyState.passiveCompleted.includes(task.id)) continue;
      if (Math.hypot(this.px - task.x, this.pz - task.z) < 7.8) {
        this.storyState.passiveCompleted.push(task.id);
        if (this.storyState.trackedPassiveId === task.id) {
          this.storyState.trackedPassiveId = null;
        }
        this.cash += task.reward;
        this.storyState.trustMark = THREE.MathUtils.clamp(
          this.storyState.trustMark + (task.trustDelta ?? 0),
          -4,
          4
        );
        this.storyState.legalRisk = THREE.MathUtils.clamp(
          this.storyState.legalRisk + (task.riskDelta ?? 0),
          0,
          5
        );
        this.storyState.evidenceFound += task.evidenceDelta ?? 0;
        saveStoryState(this.storyState);
        this.autosave();
        const marker = this.passiveMarkers.get(task.id);
        if (marker) marker.visible = false;
        this.audio.speakCharacterLine(task.voiceSpeaker, task.voiceLine);
        this.showToast(`Находка: «${task.title}» (+$${task.reward})`);
        this.emitHudSnapshot();
      }
    }

    // Update Story Chapter Objective Beacon & Trigger Cutscenes/Transitions
    const obj = getCurrentChapterObjective(this.storyState);
    if (!obj) {
      this.storyBeacon.visible = false;
      return;
    }

    this.storyBeacon.position.set(obj.x, 0, obj.z);
    this.storyBeacon.visible = true;
    this.storyBeacon.rotation.y += dt * 0.9;

    if (Math.hypot(this.px - obj.x, this.pz - obj.z) < 10.5) {
      const doneCount = this.completedMissions.length;
      if (this.storyState.chapter === 1) {
        this.playCutscene(buildMeetingCutscene());
      } else if (this.storyState.chapter === 2) {
        if (this.storyState.step === 0) {
          if (doneCount < 2) {
            this.showToast(`Сюжет идёт постепенно: выполните ещё миссий (${doneCount}/2)`);
            return;
          }
          this.storyState.step = 1;
          saveStoryState(this.storyState);
          const msg =
            this.storyState.initialChoice === 'invest'
              ? 'Перевод проведён. Выполните пару дел и возвращайтесь ночью.'
              : this.storyState.initialChoice === 'legal_only'
              ? 'В бумагах есть несостыковки! Освойтесь в городе и вернитесь ночью.'
              : 'Накладные подтверждают чужие поставки. Позже проверьте Мотель Солнце.';
          this.audio.speakCharacterLine('jimmy', msg);
          this.showToast(msg);
          this.emitHudSnapshot();
        } else {
          if (doneCount < 5) {
            this.showToast(`До следующей главы выполните миссии Акта I (${doneCount}/5)`);
            return;
          }
          this.storyState.chapter = 3;
          this.storyState.step = 0;
          saveStoryState(this.storyState);
          this.playCutscene(buildNightRevealScene());
        }
      } else if (this.storyState.chapter === 3) {
        this.playCutscene(buildNightRevealScene());
      } else if (this.storyState.chapter === 4) {
        if (doneCount < 9) {
          this.showToast(`Сначала укрепите позиции в городе (${doneCount}/9 миссий)`);
          return;
        }
        this.playCutscene(buildFederalRaidScene(this.storyState.initialChoice));
      } else if (this.storyState.chapter === 5) {
        if (doneCount < 13) {
          this.showToast(`До финала выполните ещё миссий (${doneCount}/13)`);
          return;
        }
        if (this.storyState.step === 0) {
          this.storyState.step = 1;
          saveStoryState(this.storyState);
          if (this.storyState.postRaidChoice === 'help_mark') {
            this.playCutscene(buildViktorConfrontationScene(), () => {
              this.showToast('Встретьтесь с Марком на пляжном пирсе');
            });
          } else if (this.storyState.postRaidChoice === 'cooperate') {
            this.audio.speakCharacterLine(
              'agent',
              'Документы приняты, Джимми. Осталось выслушать, что скажет ваш брат на пирсе.'
            );
            this.showToast('Финал: Встретьтесь с Марком на пляжном пирсе');
            this.emitHudSnapshot();
          } else {
            this.audio.speakCharacterLine(
              'jimmy',
              'Вещи со мной. Еду через мост в Порт Сан-Марко.'
            );
            this.showToast('Финал: Доедьте до Порта Сан-Марко');
            this.emitHudSnapshot();
          }
        } else {
          const ending = resolveEnding(this.storyState);
          this.storyState.ending = ending;
          this.storyState.chapter = 6;
          saveStoryState(this.storyState);
          this.autosave();
          this.playCutscene(buildEndingCutscene(ending, this.storyState), () => {
            const det = getEndingDetails(ending);
            if (det) this.showToast(`${det.title} — откройте «Сюжет» для итогов`);
          });
        }
      }
    }
  }

  private clearMissionEnemies(): void {
    for (const en of this.missionEnemies) {
      this.scene.remove(en.rig.root);
    }
    this.missionEnemies = [];
  }

  private setupCurrentMissionStep(): void {
    const def = MISSIONS.find((m) => m.id === this.activeMissionId);
    if (!def) return;
    const step = def.steps[this.missionStepIdx];
    this.missionBeacon.position.set(step.x, 0, step.z);
    this.missionBeacon.visible = true;

    this.clearMissionEnemies();
    if (step.type === 'eliminate') {
      const count = step.enemyCount ?? 4;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const ex = step.x + Math.cos(angle) * 4.5;
        const ez = step.z + Math.sin(angle) * 4.5;
        const rig = buildPedestrianMesh(0x991b1b, 0x18181b);
        rig.pistolMesh.visible = true;
        rig.root.position.set(ex, 0, ez);
        this.scene.add(rig.root);
        this.missionEnemies.push({
          rig,
          x: ex,
          z: ez,
          yaw: 0,
          hp: 65,
          fireCooldown: 1.2 + Math.random(),
          alive: true,
        });
      }
      if (step.voiceLine) this.speakLine(step.voiceLine);
    }
  }

  private speakLine(text: string): void {
    this.voiceSubtitle = text;
    this.voiceTimer = 6.5;
    this.audio.speakRussian(text);
  }

  public buyOrEquipOutfit(id: OutfitId): void {
    const item = OUTFIT_CATALOG.find((o) => o.id === id);
    if (!item) return;
    const owned = this.playerStyle.ownedOutfits.includes(id);
    if (!owned) {
      if (this.cash < item.price) {
        this.showToast(`Нужно $${item.price} для покупки!`);
        return;
      }
      this.cash -= item.price;
      this.playerStyle = {
        ...this.playerStyle,
        ownedOutfits: [...this.playerStyle.ownedOutfits, id],
        equippedOutfit: id,
      };
      this.audio.playPickup();
      this.speakLine('Отличный прикид, брат! Сидит как влитой.');
      this.showToast(`Куплено: ${item.name} (-$${item.price})`);
    } else {
      this.playerStyle = { ...this.playerStyle, equippedOutfit: id };
      this.audio.playPickup();
      this.showToast(`Надето: ${item.name}`);
    }
    savePlayerStyle(this.playerStyle);
    applyOutfitToProtagonist(this.protagonist, id);
  }

  public buyOrEquipHairstyle(id: HairstyleId): void {
    const item = HAIRSTYLE_CATALOG.find((h) => h.id === id);
    if (!item) return;
    const owned = this.playerStyle.ownedHairstyles.includes(id);
    if (!owned) {
      if (this.cash < item.price) {
        this.showToast(`Нужно $${item.price} для стрижки!`);
        return;
      }
      this.cash -= item.price;
      this.playerStyle = {
        ...this.playerStyle,
        ownedHairstyles: [...this.playerStyle.ownedHairstyles, id],
        equippedHairstyle: id,
      };
      this.audio.playPickup();
      this.speakLine('Свежая стрижка — выглядишь на миллион!');
      this.showToast(`Причёска: ${item.name} (-$${item.price})`);
    } else {
      this.playerStyle = { ...this.playerStyle, equippedHairstyle: id };
      this.audio.playPickup();
      this.showToast(`Укладка: ${item.name}`);
    }
    savePlayerStyle(this.playerStyle);
    applyHairToProtagonist(
      this.protagonist,
      this.playerStyle.equippedHairstyle,
      this.playerStyle.equippedHairColor
    );
  }

  public buyOrEquipHairColor(id: HairColorId): void {
    const item = HAIR_COLOR_CATALOG.find((c) => c.id === id);
    if (!item) return;
    const owned = this.playerStyle.ownedHairColors.includes(id);
    if (!owned) {
      if (this.cash < item.price) {
        this.showToast(`Нужно $${item.price} для покраски!`);
        return;
      }
      this.cash -= item.price;
      this.playerStyle = {
        ...this.playerStyle,
        ownedHairColors: [...this.playerStyle.ownedHairColors, id],
        equippedHairColor: id,
      };
      this.audio.playPickup();
      this.showToast(`Цвет волос: ${item.name} (-$${item.price})`);
    } else {
      this.playerStyle = { ...this.playerStyle, equippedHairColor: id };
      this.audio.playPickup();
      this.showToast(`Цвет волос: ${item.name}`);
    }
    savePlayerStyle(this.playerStyle);
    applyHairToProtagonist(
      this.protagonist,
      this.playerStyle.equippedHairstyle,
      this.playerStyle.equippedHairColor
    );
  }

  public buyWeaponShopItem(id: WeaponShopItemId): void {
    const item = WEAPON_SHOP_CATALOG.find((w) => w.id === id);
    if (!item) return;
    if (this.cash < item.price) {
      this.showToast(`Нужно $${item.price} для покупки!`);
      return;
    }
    this.cash -= item.price;
    this.audio.playPickup();

    if (id === 'armor') {
      this.armor = 100;
      this.showToast('Бронежилет надет (100%)');
    } else if (id === 'ammo_pack') {
      this.ammo.pistol += 30;
      this.ammo.smg += 90;
      this.ammo.shotgun += 24;
      this.ammo.rifle += 90;
      this.showToast('Боеприпасы пополнены!');
    } else {
      this.weapon = id;
      if (item.ammoGrant && id !== 'bat') {
        this.ammo[id] += item.ammoGrant;
      }
      this.showToast(`Куплено: ${item.name} (-$${item.price})`);
    }
    this.speakLine('Отличный выбор! Оружие заряжено и готово к бою.');
  }

  public buyFoodItem(id: FoodShopItemId): void {
    const item = FOOD_SHOP_CATALOG.find((f) => f.id === id);
    if (!item) return;
    if (this.cash < item.price) {
      this.showToast(`Нужно $${item.price} для покупки!`);
      return;
    }
    this.cash -= item.price;
    this.health = Math.min(100, this.health + item.heal);
    if (item.armorGain) {
      this.armor = Math.min(100, this.armor + item.armorGain);
    }
    this.audio.playPickup();
    this.showToast(`${item.name}: здоровье ${Math.round(this.health)}%`);
    this.speakLine('Вкусно! Силы восстановлены.');
  }

  public buyPharmacyItem(id: PharmacyShopItemId): void {
    const item = PHARMACY_SHOP_CATALOG.find((p) => p.id === id);
    if (!item) return;
    if (this.cash < item.price) {
      this.showToast(`Нужно $${item.price} для покупки!`);
      return;
    }
    this.cash -= item.price;
    this.health = Math.min(100, this.health + item.heal);
    if (item.armorGain > 0) {
      this.armor = Math.min(100, this.armor + item.armorGain);
    }
    this.audio.playPickup();
    this.showToast(`${item.name}: HP ${Math.round(this.health)}%, броня ${Math.round(this.armor)}%`);
    this.speakLine('Готово, чувствую себя как новый!');
  }

  public buyDealerItem(id: DealerShopItemId): void {
    const item = DEALER_SHOP_CATALOG.find((d) => d.id === id);
    if (!item) return;
    if (this.cash < item.price) {
      this.showToast(`Нужно $${item.price} для покупки!`);
      return;
    }

    if (id === 'repair_all') {
      let best: VehicleEntity | null = null;
      let bestDist = 42;
      for (const v of this.vehicles) {
        if (v.isPolice) continue;
        const d = Math.hypot(v.x - this.px, v.z - this.pz);
        if (d < bestDist) {
          bestDist = d;
          best = v;
        }
      }
      if (!best) {
        this.showToast('Рядом нет машины для ремонта!');
        return;
      }
      this.cash -= item.price;
      best.vx = 0;
      best.vz = 0;
      this.resetVehicleDamage(best);
      best.rig.root.scale.set(1, 1, 1);
      best.rig.root.rotation.z = 0;
      best.rig.root.rotation.x = 0;
      this.audio.playPickup();
      this.showToast(`Отремонтировано и заправлено: ${VEHICLE_SPECS[best.kind].name} (-$${item.price})`);
      return;
    }

    if (!item.kind) return;
    this.cash -= item.price;
    const palette =
      item.kind === 'sports'
        ? 0xef4444
        : item.kind === 'muscle'
        ? 0xf59e0b
        : item.kind === 'suv'
        ? 0x1e293b
        : 0x0ea5e9;
    const activeShop = this.world.buildings.find((b) => b.name === this.activeShopName && b.serviceType === 'dealer');
    const spawnX = activeShop ? activeShop.centerX + 5.5 : this.px + 6;
    const spawnZ = activeShop ? activeShop.maxZ + 6.5 : this.pz + 6;
    const rig = buildVehicle(item.kind, palette, this.settings.reflections);
    rig.root.position.set(spawnX, 0, spawnZ);
    rig.root.rotation.y = Math.PI / 2;
    this.scene.add(rig.root);
    const ent = this.makeVehicleEntity(
      Date.now() % 100000,
      item.kind,
      rig,
      spawnX,
      spawnZ,
      Math.PI / 2,
      false,
      false,
      { dx: 1, dz: 0 },
      0
    );
    this.vehicles.push(ent);
    this.audio.playPickup();
    this.showToast(`Куплено: ${item.name}! Ждёт у входа.`);
    this.speakLine('Отличная тачка! Припаркована прямо у входа.');
  }

  private getHornProfile(v: VehicleEntity | null): 'car' | 'suv' | 'truck' {
    if (!v) return 'car';
    if (v.kind === 'army_truck' || v.kind === 'omon_van') return 'truck';
    if (v.kind === 'suv' || v.kind === 'police' || v.kind === 'ambulance' || v.kind === 'muscle') return 'suv';
    return 'car';
  }

  public horn(): void {
    if (this.currentVehicle) {
      this.audio.playHorn(this.getHornProfile(this.currentVehicle));
    }
  }

  public setHornHeld(active: boolean): void {
    if (active && this.currentVehicle) {
      this.audio.setHornActive(true, this.getHornProfile(this.currentVehicle));
    } else {
      this.audio.setHornActive(false);
    }
  }

  public showToast(msg: string): void {
    this.toastText = msg;
    this.toastTimer = 3.2;
  }

  public getAudio(): GameAudio {
    return this.audio;
  }

  public buyGroceryItem(id: GroceryShopItemId): void {
    const item = GROCERY_SHOP_CATALOG.find((g) => g.id === id);
    if (!item) return;
    if (this.cash < item.price) {
      this.showToast(`Нужно $${item.price} для покупки!`);
      return;
    }
    if (item.id === 'fuel_can') {
      const target = this.findNearestPlayerUsableVehicle(36);
      if (!target || target.maxFuel <= 0) {
        this.showToast('Пригоните машину поближе, чтобы залить канистру!');
        return;
      }
      const addLiters = item.fuelAdd ?? 25;
      this.cash -= item.price;
      target.fuel = Math.min(target.maxFuel, target.fuel + addLiters);
      if (target.fuel > 0) target.engineStalled = false;
      this.audio.playPickup();
      this.showToast(`Залито +${addLiters} л в ${VEHICLE_SPECS[target.kind].name}!`);
      return;
    }
    if (item.id === 'tire_kit' || item.repairTire) {
      const target = this.findNearestPlayerUsableVehicle(36);
      if (!target || isSkateboardKind(target.kind)) {
        this.showToast('Рядом нет машины для ремонта шин и бака!');
        return;
      }
      this.cash -= item.price;
      target.tires = [true, true, true, true];
      target.fuelLeaking = false;
      this.applyVehicleDamageVisuals(target);
      this.audio.playPickup();
      this.showToast(`Шины накачаны, бак заклеен (${VEHICLE_SPECS[target.kind].name})!`);
      return;
    }
    this.cash -= item.price;
    this.health = Math.min(100, this.health + item.heal);
    this.audio.playPickup();
    this.showToast(`${item.name}: здоровье ${Math.round(this.health)}%`);
  }

  private findNearestPlayerUsableVehicle(maxRange: number): VehicleEntity | null {
    if (this.currentVehicle && !isSkateboardKind(this.currentVehicle.kind)) return this.currentVehicle;
    if (
      this.lastPlayerVehicle &&
      this.lastPlayerVehicle.active &&
      !this.lastPlayerVehicle.wrecked &&
      Math.hypot(this.lastPlayerVehicle.x - this.px, this.lastPlayerVehicle.z - this.pz) < maxRange
    ) {
      return this.lastPlayerVehicle;
    }
    let best: VehicleEntity | null = null;
    let bestDist = maxRange;
    for (const v of this.vehicles) {
      if (!v.active || v.wrecked || isSkateboardKind(v.kind)) continue;
      const d = Math.hypot(v.x - this.px, v.z - this.pz);
      if (d < bestDist) {
        bestDist = d;
        best = v;
      }
    }
    return best;
  }

  private getNearestGasPumpInfo(
    x: number,
    z: number
  ): { station: GasStationSite; fillCost: number; needsPatch: boolean } | null {
    const v = this.currentVehicle ?? this.findNearestPlayerUsableVehicle(10);
    if (!v || v.maxFuel <= 0 || v.wrecked) return null;
    for (const gs of this.world.gasStations) {
      for (const p of gs.pumps) {
        if (Math.hypot(p.x - x, p.z - z) < 6.4) {
          const litersNeeded = Math.max(0, v.maxFuel - v.fuel);
          const hasFlat = v.tires.some((ok) => !ok);
          const needsPatch = v.fuelLeaking || hasFlat;
          if (litersNeeded < 0.8 && !needsPatch) return null;
          const fillCost = Math.max(needsPatch ? 40 : 6, Math.round(litersNeeded * 1.9) + (needsPatch ? 40 : 0));
          return { station: gs, fillCost, needsPatch };
        }
      }
    }
    return null;
  }

  public refuelCurrentVehicle(): void {
    const v = this.currentVehicle ?? this.findNearestPlayerUsableVehicle(10);
    if (!v || v.maxFuel <= 0) return;
    const info = this.getNearestGasPumpInfo(v.x, v.z);
    if (!info) {
      this.showToast('Подъедьте ближе к колонке АЗС!');
      return;
    }
    if (this.cash < info.fillCost) {
      this.showToast(`Нужно $${info.fillCost} для заправки!`);
      return;
    }
    this.cash -= info.fillCost;
    v.fuel = v.maxFuel;
    v.fuelLeaking = false;
    v.engineStalled = false;
    v.tires = [true, true, true, true];
    this.applyVehicleDamageVisuals(v);
    this.audio.playPickup();
    this.showToast(
      info.needsPatch
        ? `Полный бак + ремонт шин/бака на ${info.station.name} (-$${info.fillCost})`
        : `Полный бак на ${info.station.name} (-$${info.fillCost})`
    );
    this.emitHudSnapshot();
  }

  private getNearestHospitalInfo(x: number, z: number): { hospital: HospitalSite; healCost: number } | null {
    for (const h of this.world.hospitals) {
      if (Math.hypot(h.entranceX - x, h.entranceZ - z) < 5.5) {
        return { hospital: h, healCost: 50 };
      }
    }
    return null;
  }

  public healAtNearestHospital(): void {
    if (this.currentVehicle || this.wastedTimer > 0) return;
    const info = this.getNearestHospitalInfo(this.px, this.pz);
    if (!info) return;
    if (this.health >= 100) {
      this.showToast('Ваше здоровье уже 100%!');
      return;
    }
    if (this.cash < info.healCost) {
      this.showToast(`Нужно $${info.healCost} на приём!`);
      return;
    }
    this.cash -= info.healCost;
    this.health = 100;
    this.audio.playPickup();
    this.showToast(`${info.hospital.name}: здоровье 100% (-$${info.healCost})`);
    this.emitHudSnapshot();
  }

  private getNearbyRobbableTarget(): {
    id: string;
    name: string;
    x: number;
    z: number;
    rewardEstimate: number;
    cooldownLeft: number;
  } | null {
    if (this.currentVehicle || this.wastedTimer > 0 || this.bustedTimer > 0) return null;
    for (const b of this.world.buildings) {
      if (!b.serviceType) continue;
      if (
        b.serviceType !== 'grocery' &&
        b.serviceType !== 'food' &&
        b.serviceType !== 'clothing' &&
        b.serviceType !== 'barber' &&
        b.serviceType !== 'pharmacy' &&
        b.serviceType !== 'weapons'
      ) {
        continue;
      }
      const inside =
        this.px >= b.minX - 0.5 && this.px <= b.maxX + 0.5 && this.pz >= b.minZ - 0.5 && this.pz <= b.maxZ + 0.5;
      if (inside || Math.hypot(this.px - b.centerX, this.pz - b.centerZ) < 6.0) {
        const id = `shop_${b.name}`;
        return {
          id,
          name: b.name,
          x: b.centerX,
          z: b.centerZ,
          rewardEstimate: b.serviceType === 'weapons' ? 780 : b.serviceType === 'grocery' ? 520 : 420,
          cooldownLeft: Math.ceil(this.robberyCooldowns.get(id) ?? 0),
        };
      }
    }
    for (const gs of this.world.gasStations) {
      if (Math.hypot(this.px - gs.kioskX, this.pz - gs.kioskZ) < 4.5) {
        const id = `gas_${gs.name}`;
        return {
          id,
          name: `${gs.name} · Касса`,
          x: gs.kioskX,
          z: gs.kioskZ,
          rewardEstimate: 640,
          cooldownLeft: Math.ceil(this.robberyCooldowns.get(id) ?? 0),
        };
      }
    }
    return null;
  }

  public startRobbery(): void {
    if (this.activeRobbery) return;
    const tgt = this.getNearbyRobbableTarget();
    if (!tgt) {
      this.showToast('Подойдите к кассе магазина или АЗС!');
      return;
    }
    if (tgt.cooldownLeft > 0) {
      this.showToast(`Касса пуста ещё ${tgt.cooldownLeft}с!`);
      return;
    }
    this.activeRobbery = {
      id: tgt.id,
      name: tgt.name,
      x: tgt.x,
      z: tgt.z,
      progress: 0,
      duration: 4.0,
      alarmTriggered: false,
    };
    this.audio.playRadioBeep();
    this.showToast(`Ограбление: ${tgt.name}! Не отходите от кассы!`);
    this.emitHudSnapshot();
  }

  public getShopBuildings(): { name: string; x: number; z: number; serviceType: ShopType }[] {
    return this.world.buildings
      .filter((b): b is typeof b & { serviceType: ShopType } => Boolean(b.serviceType))
      .map((b) => ({
        name: b.name,
        x: b.centerX,
        z: b.centerZ,
        serviceType: b.serviceType,
      }));
  }

  public captureCameraPhoto(): string | null {
    if (this.disposed) return null;
    try {
      this.audio.playShutter();
      if (this.composer && !this.isSoftwareGl && this.settings.bloom) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
      const src = this.renderer.domElement;
      const outW = 360;
      const outH = 480;
      const off = document.createElement('canvas');
      off.width = outW;
      off.height = outH;
      const ctx = off.getContext('2d');
      if (!ctx) return null;

      // Center-crop source WebGL frame into 3:4 smartphone photo
      const srcAspect = src.width / Math.max(1, src.height);
      const dstAspect = outW / outH;
      let sx = 0;
      let sy = 0;
      let sw = src.width;
      let sh = src.height;
      if (srcAspect > dstAspect) {
        sw = src.height * dstAspect;
        sx = (src.width - sw) * 0.5;
      } else {
        sh = src.width / dstAspect;
        sy = (src.height - sh) * 0.5;
      }
      ctx.drawImage(src, sx, sy, sw, sh, 0, 0, outW, outH);
      return off.toDataURL('image/jpeg', 0.82);
    } catch {
      return null;
    }
  }

  private snapToSafeIslandGround(rawX: number, rawZ: number): { x: number; z: number } {
    let x = THREE.MathUtils.clamp(rawX, -1040, 1880);
    let z = THREE.MathUtils.clamp(rawZ, -940, 940);

    // Keep taxi drops off the Factory Strait water (x: 1178..1260) unless on the causeway (z=-120)
    if (x > 1176 && x < 1262 && Math.abs(z + 120) > 10) {
      x = x < 1219 ? 1165 : 1278;
    }

    // Avoid Southern Cove Bay water (x: -162..282, z: 198..362) except Grand Bay Bridge (x=40) & piers
    const onBridge = Math.abs(x - 40) < 10.5;
    const onWoodenPier = Math.abs(x) < 6.5 && z < 272;
    const onPortPier = x > 166 && x < 237 && z < 266;
    if (x > -162 && x < 282 && z > 198 && z < 362 && !onBridge && !onWoodenPier && !onPortPier) {
      const distNorth = Math.abs(z - 196);
      const distSouth = Math.abs(364 - z);
      const distWest = Math.abs(x - -164);
      const distEast = Math.abs(284 - x);
      const minEdge = Math.min(distNorth, distSouth, distWest, distEast);
      if (minEdge === distNorth) z = 194;
      else if (minEdge === distSouth) z = 366;
      else if (minEdge === distWest) x = -166;
      else x = 286;
    }

    // Avoid Village Lake in SW (-460, 540, r=42)
    const lx = x + 460;
    const lz = z - 540;
    const lDist = Math.hypot(lx, lz);
    if (lDist < 48) {
      const ang = lDist > 0.1 ? Math.atan2(lz, lx) : 0;
      x = -460 + Math.cos(ang) * 50;
      z = 540 + Math.sin(ang) * 50;
    }

    for (let pass = 0; pass < 3; pass++) {
      const resolved = this.resolveCircleColliders(x, z, 2.2, false, this.world.groundHeightAt(x, z, 0));
      x = resolved.x;
      z = resolved.z;
    }
    return { x, z };
  }

  private nearestGridCoord(val: number, grid: number[]): number {
    let best = grid[0];
    let bestD = Infinity;
    for (const c of grid) {
      const d = Math.abs(c - val);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  private buildRoadPath(fromX: number, fromZ: number, toX: number, toZ: number): { x: number; z: number }[] {
    const safeStart = this.snapToSafeIslandGround(fromX, fromZ);
    const safeEnd = this.snapToSafeIslandGround(toX, toZ);
    return findRoadRoute(safeStart.x, safeStart.z, safeEnd.x, safeEnd.z).map((p) => ({
      x: p.x,
      z: p.z,
    }));
  }

  private pickRoadSpawnForTaxiApproach(targetX: number, targetZ: number): { x: number; z: number } {
    const candidates: { x: number; z: number; dist: number }[] = [];
    for (const seg of ROAD_SEGMENTS) {
      if (seg.kind === 'dirt') continue;
      for (let t = 0.15; t <= 0.85; t += 0.175) {
        const along = seg.start + (seg.end - seg.start) * t;
        const rx = seg.axis === 'x' ? along : seg.coord;
        const rz = seg.axis === 'x' ? seg.coord : along;
        if (this.isInCoveWater(rx, rz)) continue;
        const d = Math.hypot(rx - targetX, rz - targetZ);
        if (d >= 55 && d <= 125) {
          candidates.push({ x: rx, z: rz, dist: d });
        }
      }
    }
    if (candidates.length > 0) {
      candidates.sort((a, b) => Math.abs(a.dist - 82) - Math.abs(b.dist - 82));
      const pool = Math.min(4, candidates.length);
      const chosen = candidates[Math.floor(Math.random() * pool)];
      return { x: chosen.x, z: chosen.z };
    }
    const snap = projectPointOntoNearestRoad(targetX, targetZ, true);
    const seg = snap.seg;
    const along = seg.axis === 'x' ? snap.x : snap.z;
    const shifted =
      along + 75 <= seg.end - 12
        ? along + 75
        : Math.max(seg.start + 12, along - 75);
    return {
      x: seg.axis === 'x' ? shifted : seg.coord,
      z: seg.axis === 'x' ? seg.coord : shifted,
    };
  }

  public callTaxiTo(
    destX: number,
    destZ: number,
    tier: 'economy' | 'comfort' | 'vip',
    fare: number
  ): { ok: boolean; message: string; district: string; snappedX: number; snappedZ: number } {
    this.audio.unlock();
    if (this.wastedTimer > 0 || this.bustedTimer > 0) {
      return { ok: false, message: 'Сейчас нельзя вызвать такси!', district: '', snappedX: this.px, snappedZ: this.pz };
    }
    if (this.clientTaxi.stage !== 'idle') {
      return { ok: false, message: 'Такси уже выполняет ваш заказ!', district: '', snappedX: this.px, snappedZ: this.pz };
    }
    if (this.cash < fare) {
      this.showToast(`Не хватает денег на такси (нужно $${fare})`);
      return { ok: false, message: `Недостаточно средств (нужно $${fare})`, district: '', snappedX: this.px, snappedZ: this.pz };
    }

    const safe = this.snapToSafeIslandGround(destX, destZ);
    const destRoad = projectPointOntoNearestRoad(safe.x, safe.z, true);
    const district = this.world.districtAt(safe.x, safe.z);

    if (this.currentVehicle && this.passengerMode === 'none') {
      this.currentVehicle = null;
      this.protagonist.root.visible = true;
      this.headlightSpot.intensity = 0;
    }
    if (this.isDancing) this.stopDance();

    let taxi =
      this.vehicles.find(
        (v) =>
          v.kind === 'taxi' &&
          v !== this.currentVehicle &&
          !v.wrecked &&
          Math.hypot(v.x - this.px, v.z - this.pz) > 22
      ) ??
      this.vehicles.find((v) => v.kind === 'taxi' && v !== this.currentVehicle && !v.wrecked);

    if (!taxi) {
      const rig = buildVehicle('taxi', 0xfacc15, this.settings.reflections);
      this.scene.add(rig.root);
      taxi = this.makeVehicleEntity(96, 'taxi', rig, this.px + 65, this.pz, 0, true, false, { dx: -1, dz: 0 }, 11);
      this.vehicles.push(taxi);
    }

    // Snap player pickup to nearest road curb & spawn taxi on connected road 60-110m away
    const pickupRoad = projectPointOntoNearestRoad(this.px, this.pz, true);
    const approachSpawn = this.pickRoadSpawnForTaxiApproach(pickupRoad.x, pickupRoad.z);
    const approachPts = this.buildRoadPath(approachSpawn.x, approachSpawn.z, pickupRoad.x, pickupRoad.z);
    const ridePts = this.buildRoadPath(pickupRoad.x, pickupRoad.z, destRoad.x, destRoad.z);

    const p0 = approachPts[0];
    const p1 = approachPts[1] ?? pickupRoad;
    const sdx = p1.x - p0.x;
    const sdz = p1.z - p0.z;
    const slen = Math.max(0.01, Math.hypot(sdx, sdz));
    const ux = sdx / slen;
    const uz = sdz / slen;
    // Right-hand driving lane at spawn
    const spawnX = p0.x - uz * 2.8;
    const spawnZ = p0.z + ux * 2.8;

    taxi.active = true;
    taxi.isTraffic = false;
    taxi.hasDriver = true;
    taxi.wrecked = false;
    taxi.hp = taxi.maxHp;
    taxi.vx = ux * 9;
    taxi.vz = uz * 9;
    taxi.vy = 0;
    taxi.x = spawnX;
    taxi.z = spawnZ;
    taxi.y = Math.max(0, this.world.groundHeightAt(taxi.x, taxi.z, 0));
    taxi.yaw = Math.atan2(ux, uz);
    taxi.rig.bodyMat.color.setHex(tier === 'vip' ? 0x18181b : tier === 'comfort' ? 0xf59e0b : 0xfacc15);
    taxi.rig.root.visible = true;
    taxi.rig.root.position.set(taxi.x, taxi.y, taxi.z);
    taxi.rig.root.rotation.y = taxi.yaw;
    if (taxi.rig.driverMesh) taxi.rig.driverMesh.visible = true;

    this.clientTaxi = {
      stage: 'approaching',
      vehicle: taxi,
      pickupX: pickupRoad.x,
      pickupZ: pickupRoad.z,
      destX: destRoad.x,
      destZ: destRoad.z,
      destName: district,
      fare,
      tier,
      approachWaypoints: approachPts,
      approachWpIdx: approachPts.length > 1 ? 1 : 0,
      arrivedAtCurb: false,
      waypoints: ridePts,
      wpIdx: ridePts.length > 1 ? 1 : 0,
      waitTimer: 0,
    };

    this.audio.playRadioBeep();
    this.speakLine(`Пальма Go: водитель выехал по дороге! Ожидайте ${tier === 'vip' ? 'чёрный бизнес-седан' : 'жёлтое такси'}.`);
    this.showToast(`Такси едет к вам по дороге! Назначение: ${district}`);
    this.emitHudSnapshot();

    return {
      ok: true,
      message: `Водитель едет к вам по улицам (тариф $${fare})`,
      district,
      snappedX: destRoad.x,
      snappedZ: destRoad.z,
    };
  }

  private boardClientTaxi(taxi: VehicleEntity): void {
    if (this.cash < this.clientTaxi.fare) {
      this.showToast('Недостаточно денег для оплаты поездки!');
      this.cancelTaxiRide(true);
      return;
    }
    this.cash -= this.clientTaxi.fare;
    this.clientTaxi.stage = 'riding';
    this.clientTaxi.wpIdx = this.clientTaxi.waypoints.length > 1 ? 1 : 0;
    this.taxiBeacon.visible = false;
    this.passengerMode = 'taxi';
    this.currentVehicle = taxi;
    this.protagonist.root.visible = false;
    this.isSwimming = false;
    this.insideBuildingName = null;
    this.activeShopType = null;
    this.activeShopName = null;
    if (taxi.rig.driverMesh) taxi.rig.driverMesh.visible = true;
    this.audio.playDoor();
    this.speakLine(`Поехали в район ${this.clientTaxi.destName}! Приятной поездки.`);
    this.showToast(`Вы в такси -> ${this.clientTaxi.destName} (-$${this.clientTaxi.fare})`);
    this.emitHudSnapshot();
  }

  public skipTaxiRide(): void {
    if (this.clientTaxi.stage === 'idle') return;
    const taxi = this.clientTaxi.vehicle;
    const safe = this.snapToSafeIslandGround(this.clientTaxi.destX, this.clientTaxi.destZ);
    if (this.clientTaxi.stage === 'approaching') {
      if (this.cash < this.clientTaxi.fare) {
        this.showToast(`Не хватает денег ($${this.clientTaxi.fare})`);
        this.cancelTaxiRide(true);
        return;
      }
      this.cash -= this.clientTaxi.fare;
    }
    if (taxi) {
      taxi.vx = 0;
      taxi.vz = 0;
      taxi.x = safe.x + 2.6;
      taxi.z = safe.z + 1.2;
      taxi.y = Math.max(0, this.world.groundHeightAt(taxi.x, taxi.z, 0));
      taxi.rig.root.position.set(taxi.x, taxi.y, taxi.z);
      taxi.isTraffic = true;
    }
    this.px = safe.x;
    this.pz = safe.z;
    this.py = Math.max(0, this.world.groundHeightAt(safe.x, safe.z, 0));
    this.pvy = 0;
    this.currentVehicle = null;
    this.passengerMode = 'none';
    this.protagonist.root.visible = true;
    this.protagonist.root.position.set(this.px, this.py, this.pz);
    this.headlightSpot.intensity = 0;
    const destName = this.clientTaxi.destName;
    this.clientTaxi.stage = 'idle';
    this.clientTaxi.vehicle = null;
    this.audio.playHorn();
    this.showToast(`Вы прибыли: ${destName}`);
    this.emitHudSnapshot();
  }

  public cancelTaxiRide(silent = false): void {
    const taxi = this.clientTaxi.vehicle;
    if (taxi) {
      taxi.isTraffic = true;
      taxi.trafficSpeed = 9;
    }
    if (this.passengerMode === 'taxi') {
      this.currentVehicle = null;
      this.passengerMode = 'none';
      this.protagonist.root.visible = true;
    }
    this.clientTaxi.stage = 'idle';
    this.clientTaxi.vehicle = null;
    if (!silent) {
      this.showToast('Поездка на такси завершена');
    }
    this.emitHudSnapshot();
  }

  public findNearestBus(maxDist = 6.2): VehicleEntity | null {
    let best: VehicleEntity | null = null;
    let bestD = Infinity;
    for (const v of this.vehicles) {
      if (!v.active || v.wrecked || v.kind !== 'bus' || v.busRouteIdx === undefined || !v.hasDriver) continue;
      const d = Math.hypot(v.x - this.px, v.z - this.pz);
      if (d < maxDist && d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  public boardNearestBusAsPassenger(): boolean {
    if (this.wastedTimer > 0 || this.bustedTimer > 0 || this.currentVehicle) return false;
    const bus = this.findNearestBus(6.6);
    if (!bus) return false;
    const BUS_FARE = 6;
    if (this.cash < BUS_FARE) {
      this.showToast(`Недостаточно денег на проезд (нужно $${BUS_FARE})`);
      return false;
    }
    if (this.isDancing) this.stopDance();
    this.cash -= BUS_FARE;
    this.currentVehicle = bus;
    this.passengerMode = 'bus';
    this.isSwimming = false;
    this.aimToggle = false;
    this.input.aim = false;
    this.protagonist.root.visible = false;
    if (bus.rig.driverMesh) bus.rig.driverMesh.visible = true;
    this.camYaw = bus.yaw + Math.PI;
    this.audio.playPickup();
    this.audio.playDoor();
    const route = BUS_ROUTES[bus.busRouteIdx ?? 0];
    this.showToast(`Проезд -$${BUS_FARE} · Автобус №${route.routeNum} (${route.name})`);
    this.emitHudSnapshot();
    return true;
  }

  public hijackNearestBus(): void {
    if (this.wastedTimer > 0 || this.bustedTimer > 0 || this.currentVehicle) return;
    const bus = this.findNearestBus(5.6);
    if (!bus) return;
    this.currentVehicle = bus;
    this.passengerMode = 'none';
    this.protagonist.root.visible = false;
    bus.isTraffic = false;
    bus.busRouteIdx = undefined;
    if (bus.hasDriver) {
      bus.hasDriver = false;
      this.ejectAndHandleDriver(bus);
    }
    if (bus.rig.driverMesh) bus.rig.driverMesh.visible = true;
    this.audio.playDoor();
    this.showToast('Вы за рулём городского автобуса!');
  }

  private makeCurbOrderSpot(rawX: number, rawZ: number, name: string): {
    name: string;
    x: number;
    z: number;
    pedX: number;
    pedZ: number;
  } {
    const road = projectPointOntoNearestRoad(rawX, rawZ, false);
    const seg = road.seg;
    // Place vehicle target in right-hand lane & passenger safely on adjacent sidewalk
    const sideSign = seg.axis === 'x' ? (rawZ >= seg.coord ? 1 : -1) : (rawX >= seg.coord ? 1 : -1);
    const curbLaneDist = Math.min(4.2, seg.width * 0.25);
    const sidewalkDist = seg.width * 0.5 + 1.9;
    const x = seg.axis === 'x' ? road.x : seg.coord + sideSign * curbLaneDist;
    const z = seg.axis === 'x' ? seg.coord + sideSign * curbLaneDist : road.z;
    const rawPedX = seg.axis === 'x' ? road.x : seg.coord + sideSign * sidewalkDist;
    const rawPedZ = seg.axis === 'x' ? seg.coord + sideSign * sidewalkDist : road.z;
    const resolvedPed = this.resolveCircleColliders(rawPedX, rawPedZ, 0.5, false, this.world.groundHeightAt(rawPedX, rawPedZ, 0));
    return {
      name,
      x,
      z,
      pedX: resolvedPed.x,
      pedZ: resolvedPed.z,
    };
  }

  public refreshTaxiOrders(): void {
    const rawSpots: { name: string; x: number; z: number }[] = [
      { name: 'Таксопарк «Пальма Go»', x: -215, z: 0 },
      { name: 'Центральная площадь', x: 40, z: -85 },
      { name: 'Набережная Пальма-Бич', x: 85, z: 120 },
      { name: 'Западная ул. · Автомойка', x: -120, z: -15 },
      { name: 'Магазин Binco · Центр', x: -40, z: 15 },
      { name: 'Медицинский центр', x: -40, z: 105 },
      { name: 'Казино Роял · Север', x: 95, z: -120 },
      { name: 'Порт Сан-Марко', x: 320, z: 440 },
      { name: 'Южный квартал', x: 240, z: 560 },
      { name: 'Сан-Верде', x: -215, z: 100 },
      { name: 'Беверли-Вудс · Холмы', x: -320, z: -320 },
      { name: 'Нео-Сити Ист', x: 560, z: -480 },
      { name: 'Деревня Ольховка', x: 40, z: -560 },
    ];
    const spots = rawSpots.map((s) => this.makeCurbOrderSpot(s.x, s.z, s.name));
    const nearbySorted = [...spots].sort(
      (s1, s2) => Math.hypot(s1.x - this.px, s1.z - this.pz) - Math.hypot(s2.x - this.px, s2.z - this.pz)
    );
    const names = ['Алина К.', 'Дмитрий В.', 'София Л.', 'Максим Р.', 'Карина Д.', 'Артём Н.'];
    const orders: typeof this.availableTaxiOrders = [];
    for (let i = 0; i < 4; i++) {
      // First 2 pickups are guaranteed close to player so work starts quickly!
      const pickupPool = i < 2 ? nearbySorted.slice(0, Math.min(5, nearbySorted.length)) : spots;
      const a = pickupPool[Math.floor(Math.random() * pickupPool.length)];
      let b = spots[Math.floor(Math.random() * spots.length)];
      let tries = 0;
      while ((b.name === a.name || Math.hypot(b.x - a.x, b.z - a.z) < 120) && tries < 8) {
        b = spots[Math.floor(Math.random() * spots.length)];
        tries++;
      }
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      const isExpress = i === 1 || Math.random() < 0.34;
      const isVip = dist > 550;
      const tierLabel = isExpress ? 'СРОЧНЫЙ VIP' : isVip ? 'Комфорт+' : dist > 300 ? 'Комфорт' : 'Эконом';
      const baseFare = Math.max(95, Math.round((80 + dist * 0.25) * (isVip ? 1.35 : 1.0)));
      const fare = isExpress ? Math.round(baseFare * 1.65) : baseFare;
      const baseTime = Math.max(42, Math.round(dist * 0.145 + 24));
      const timeLimit = isExpress ? Math.max(30, Math.round(baseTime * 0.72)) : baseTime;
      orders.push({
        id: `ord_${Date.now()}_${i}_${Math.floor(Math.random() * 999)}`,
        passengerName: names[(i + Math.floor(Math.random() * names.length)) % names.length],
        tierLabel,
        fromName: a.name,
        toName: b.name,
        pickupX: a.x,
        pickupZ: a.z,
        pickupPedX: a.pedX,
        pickupPedZ: a.pedZ,
        dropoffX: b.x,
        dropoffZ: b.z,
        fare,
        isExpress,
        timeLimit,
      });
    }
    this.availableTaxiOrders = orders;
    this.emitHudSnapshot();
  }

  public spawnOrEnterShiftTaxi(): { ok: boolean; message: string } {
    this.audio.unlock();
    if (this.wastedTimer > 0 || this.bustedTimer > 0) {
      return { ok: false, message: 'Сейчас нельзя выйти на смену!' };
    }
    if (this.currentVehicle && this.currentVehicle.kind === 'taxi' && this.passengerMode === 'none') {
      this.driverOnShift = true;
      this.refreshTaxiOrders();
      this.showToast('Вы на линии Пальма Go! Выберите заказ.');
      this.emitHudSnapshot();
      return { ok: true, message: 'Вы уже за рулём такси на линии! Выберите любой заказ ниже.' };
    }

    const road = projectPointOntoNearestRoad(this.px, this.pz, false);
    const seg = road.seg;
    const ux = seg.axis === 'x' ? 1 : 0;
    const uz = seg.axis === 'x' ? 0 : 1;
    const tx = road.x - uz * 2.8;
    const tz = road.z + ux * 2.8;

    let taxi = this.vehicles.find(
      (v) =>
        v.kind === 'taxi' &&
        v !== this.currentVehicle &&
        v !== this.clientTaxi.vehicle &&
        !v.wrecked &&
        Math.hypot(v.x - this.px, v.z - this.pz) > 20
    );
    if (!taxi) {
      const rig = buildVehicle('taxi', 0xfacc15, this.settings.reflections);
      this.scene.add(rig.root);
      taxi = this.makeVehicleEntity(98, 'taxi', rig, tx, tz, Math.atan2(ux, uz), false, false, { dx: ux, dz: uz }, 0);
      this.vehicles.push(taxi);
    }

    taxi.active = true;
    taxi.isTraffic = false;
    taxi.hasDriver = false;
    taxi.wrecked = false;
    taxi.hp = taxi.maxHp;
    taxi.vx = 0;
    taxi.vz = 0;
    taxi.vy = 0;
    taxi.x = tx;
    taxi.z = tz;
    taxi.y = Math.max(0, this.world.groundHeightAt(tx, tz, 0));
    taxi.yaw = Math.atan2(ux, uz);
    taxi.rig.bodyMat.color.setHex(0xfacc15);
    taxi.rig.root.visible = true;
    taxi.rig.root.position.set(taxi.x, taxi.y, taxi.z);
    taxi.rig.root.rotation.set(0, taxi.yaw, 0);
    if (taxi.rig.driverMesh) taxi.rig.driverMesh.visible = false;

    this.workTaxiSpawnTarget = taxi;
    this.driverOnShift = true;
    this.refreshTaxiOrders();
    this.taxiBeacon.position.set(taxi.x, taxi.y, taxi.z);
    this.taxiBeaconMat.color.setHex(0xfacc15);
    this.taxiBeacon.visible = true;

    this.audio.playRadioBeep();
    const d = Math.round(Math.hypot(taxi.x - this.px, taxi.z - this.pz));
    this.showToast(`Жёлтое такси подано на дорогу (${d} м) — садитесь [F]!`);
    this.emitHudSnapshot();
    return {
      ok: true,
      message: `Служебное жёлтое такси подано на дорогу (${d} м)! Закройте телефон, сядьте [F] и примите заказ.`,
    };
  }

  public toggleTaxiShift(): { ok: boolean; onShift: boolean; message: string } {
    this.audio.unlock();
    if (!this.driverOnShift) {
      if (!this.currentVehicle || this.currentVehicle.kind !== 'taxi' || this.passengerMode !== 'none') {
        const res = this.spawnOrEnterShiftTaxi();
        return { ok: res.ok, onShift: true, message: res.message };
      }
      this.driverOnShift = true;
      this.refreshTaxiOrders();
      this.showToast('Вы на линии Пальма Go! Выберите заказ в телефоне.');
      this.emitHudSnapshot();
      return { ok: true, onShift: true, message: 'Вы вышли на линию! Выберите любой заказ ниже.' };
    } else {
      this.driverOnShift = false;
      this.activeTaxiOrder = null;
      this.workTaxiSpawnTarget = null;
      this.taxiBeacon.visible = false;
      this.taxiClientPed.root.visible = false;
      this.showToast('Смена таксиста завершена');
      this.emitHudSnapshot();
      return { ok: true, onShift: false, message: 'Смена завершена' };
    }
  }

  public acceptTaxiOrder(orderId: string): { ok: boolean; message: string } {
    this.audio.unlock();
    if (!this.currentVehicle || this.currentVehicle.kind !== 'taxi' || this.passengerMode !== 'none') {
      return {
        ok: false,
        message: 'Сначала сядьте за руль жёлтого такси — нажмите «Подать рабочее такси» выше!',
      };
    }
    const found = this.availableTaxiOrders.find((o) => o.id === orderId);
    if (!found) {
      return { ok: false, message: 'Заказ уже забрали — нажмите «Обновить»' };
    }
    this.workTaxiSpawnTarget = null;
    this.driverOnShift = true;
    this.orderCrashCount = 0;
    const pickupDist = Math.hypot(found.pickupX - this.px, found.pickupZ - this.pz);
    const pickupTimeLimit = Math.max(38, Math.round(pickupDist * 0.16 + 26));
    this.activeTaxiOrder = {
      ...found,
      stage: 'to_pickup',
      pedBoardingTimer: 0,
      timeLeft: pickupTimeLimit,
    };
    this.availableTaxiOrders = this.availableTaxiOrders.filter((o) => o.id !== orderId);
    this.gpsRouteKey = '';
    this.audio.playRadioBeep();
    this.speakLine(
      found.isExpress
        ? `Срочный заказ! Заберите клиента ${found.passengerName} как можно быстрее!`
        : `Заказ принят! Заберите клиента: ${found.passengerName} — ${found.fromName}.`
    );
    this.showToast(
      found.isExpress
        ? `СРОЧНЫЙ ЗАКАЗ (${pickupTimeLimit}с): ${found.fromName}`
        : `Едьте к клиенту (${pickupTimeLimit}с): ${found.fromName}`
    );
    this.emitHudSnapshot();
    return { ok: true, message: `Заказ взят! Едьте за клиентом: ${found.fromName}` };
  }

  public cancelTaxiOrder(): void {
    if (this.activeTaxiOrder) {
      this.taxiStreak = 0;
    }
    this.activeTaxiOrder = null;
    this.workTaxiSpawnTarget = null;
    this.taxiBeacon.visible = false;
    this.taxiClientPed.root.visible = false;
    this.gpsRouteKey = '';
    this.showToast('Заказ отменён (серия сброшена)');
    this.emitHudSnapshot();
  }

  private getMaxStamina(): number {
    return 100 + (this.playerStats.staminaLevel - 1) * 20;
  }

  private getMaxOxygen(): number {
    return 100 + (this.playerStats.oxygenLevel - 1) * 22;
  }

  private getTaxiMultiplier(): number {
    return Math.min(3.0, Number((1 + this.taxiStreak * 0.25).toFixed(2)));
  }

  private gainPlayerStatXp(stat: 'stamina' | 'strength' | 'oxygen', xpAmount: number): boolean {
    let leveledUp = false;
    if (stat === 'stamina' && this.playerStats.staminaLevel < 10) {
      this.playerStats.staminaXp += xpAmount;
      while (this.playerStats.staminaXp >= 100 && this.playerStats.staminaLevel < 10) {
        this.playerStats.staminaXp -= 100;
        this.playerStats.staminaLevel++;
        leveledUp = true;
      }
      if (leveledUp) {
        this.stamina = this.getMaxStamina();
        this.showToast(`Выносливость повышена до Ур. ${this.playerStats.staminaLevel}!`);
      }
    } else if (stat === 'strength' && this.playerStats.strengthLevel < 10) {
      this.playerStats.strengthXp += xpAmount;
      while (this.playerStats.strengthXp >= 100 && this.playerStats.strengthLevel < 10) {
        this.playerStats.strengthXp -= 100;
        this.playerStats.strengthLevel++;
        leveledUp = true;
      }
      if (leveledUp) {
        this.showToast(`Сила и урон повышены до Ур. ${this.playerStats.strengthLevel}!`);
      }
    } else if (stat === 'oxygen' && this.playerStats.oxygenLevel < 10) {
      this.playerStats.oxygenXp += xpAmount;
      while (this.playerStats.oxygenXp >= 100 && this.playerStats.oxygenLevel < 10) {
        this.playerStats.oxygenXp -= 100;
        this.playerStats.oxygenLevel++;
        leveledUp = true;
      }
      if (leveledUp) {
        this.oxygen = this.getMaxOxygen();
        this.audio.playPickup();
        this.showToast(`Объём лёгких вырос: Ур. ${this.playerStats.oxygenLevel}!`);
      }
    }
    savePlayerStats(this.playerStats);
    return leveledUp;
  }

  public buyGymItem(id: GymItemId): void {
    const item = GYM_CATALOG.find((g) => g.id === id);
    if (!item) return;
    if (this.cash < item.price) {
      this.showToast(`Нужно $${item.price}`);
      return;
    }
    this.cash -= item.price;
    this.audio.playPickup();
    let msg = `Тренировка: ${item.name}`;
    if (item.staminaXp > 0) this.gainPlayerStatXp('stamina', item.staminaXp);
    if (item.strengthXp > 0) this.gainPlayerStatXp('strength', item.strengthXp);
    this.stamina = this.getMaxStamina();
    this.staminaExhausted = false;
    this.showToast(msg);
    this.emitHudSnapshot();
  }

  public setGpsTarget(x: number, z: number, label: string): void {
    this.waypoint = { x: Math.round(x), z: Math.round(z), label };
    this.gpsRouteKey = '';
    this.taxiBeacon.position.set(x, Math.max(0, this.world.groundHeightAt(x, z)), z);
    this.taxiBeaconMat.color.setHex(0xd946ef);
    this.taxiBeacon.visible = true;
    this.updateGpsNavigator(0, true);
    this.showToast(`Метка поставлена: ${label}`);
    this.emitHudSnapshot();
  }

  public clearGpsWaypoint(): void {
    this.waypoint = null;
    this.gpsRouteKey = '';
    if (!this.activeTaxiOrder && !this.workTaxiSpawnTarget) {
      this.taxiBeacon.visible = false;
    }
    this.updateGpsNavigator(0, true);
    this.showToast('Метка убрана');
    this.emitHudSnapshot();
  }

  private resolveActiveGpsTarget(): { x: number; z: number; color: string; hex: number; label: string } | null {
    if (this.activeTaxiOrder) {
      const toPickup = this.activeTaxiOrder.stage === 'to_pickup';
      return {
        x: toPickup ? this.activeTaxiOrder.pickupX : this.activeTaxiOrder.dropoffX,
        z: toPickup ? this.activeTaxiOrder.pickupZ : this.activeTaxiOrder.dropoffZ,
        color: this.activeTaxiOrder.isExpress ? '#fbbf24' : toPickup ? '#facc15' : '#22c55e',
        hex: this.activeTaxiOrder.isExpress ? 0xfbbf24 : toPickup ? 0xfacc15 : 0x22c55e,
        label: toPickup ? `Клиент: ${this.activeTaxiOrder.fromName}` : this.activeTaxiOrder.toName,
      };
    }
    if (this.waypoint) {
      return {
        x: this.waypoint.x,
        z: this.waypoint.z,
        color: '#e879f9',
        hex: 0xd946ef,
        label: this.waypoint.label,
      };
    }
    const missionDef = this.activeMissionId ? MISSIONS.find((m) => m.id === this.activeMissionId) : null;
    if (missionDef) {
      const step = missionDef.steps[this.missionStepIdx];
      if (step) {
        return { x: step.x, z: step.z, color: '#ef4444', hex: 0xef4444, label: missionDef.title };
      }
    }
    const storyObj = getCurrentChapterObjective(this.storyState);
    if (this.storyState.started && this.storyState.chapter > 0 && this.storyState.chapter < 6 && storyObj) {
      return { x: storyObj.x, z: storyObj.z, color: '#22d3ee', hex: 0x22d3ee, label: storyObj.chapterTitle };
    }
    return null;
  }

  private updateGpsNavigator(dt: number, force = false): void {
    const target = this.resolveActiveGpsTarget();
    if (!target) {
      this.gpsRoute = [];
      for (const c of this.gpsChevrons) c.visible = false;
      return;
    }

    // Auto-clear custom waypoint when player reaches it!
    if (this.waypoint && !this.activeTaxiOrder && Math.hypot(this.px - this.waypoint.x, this.pz - this.waypoint.z) < 12) {
      this.waypoint = null;
      this.gpsRoute = [];
      this.taxiBeacon.visible = false;
      for (const c of this.gpsChevrons) c.visible = false;
      this.audio.playPickup();
      this.showToast('Вы прибыли к метке!');
      return;
    }

    this.gpsRouteTimer -= dt;
    const key = `${Math.round(this.px / 14)}_${Math.round(this.pz / 14)}_${Math.round(target.x)}_${Math.round(target.z)}`;
    if (force || key !== this.gpsRouteKey || this.gpsRouteTimer <= 0) {
      this.gpsRouteKey = key;
      this.gpsRouteTimer = 1.2;
      const raw = findRoadRoute(this.px, this.pz, target.x, target.z);
      const pts: { x: number; z: number }[] = [{ x: this.px, z: this.pz }];
      for (const p of raw) pts.push({ x: p.x, z: p.z });
      pts.push({ x: target.x, z: target.z });
      this.gpsRoute = pts;
    }

    // Place animated 3D chevron arrows along the road route ahead of the player
    let chevIdx = 0;
    const spacing = 11.5;
    let accumDist = 0;
    let nextDrop = 6 + ((this.elapsed * 7) % spacing);
    const showTrail = !this.activeCutscene && !this.isUnderwater && this.gpsRoute.length >= 2;
    for (let i = 0; showTrail && i < this.gpsRoute.length - 1 && chevIdx < this.gpsChevrons.length; i++) {
      const a = this.gpsRoute[i];
      const b = this.gpsRoute[i + 1];
      const segDx = b.x - a.x;
      const segDz = b.z - a.z;
      const segLen = Math.hypot(segDx, segDz);
      if (segLen < 0.5) continue;
      while (nextDrop <= accumDist + segLen && chevIdx < this.gpsChevrons.length) {
        if (nextDrop > 195) break;
        const t = (nextDrop - accumDist) / segLen;
        const cx = a.x + segDx * t;
        const cz = a.z + segDz * t;
        const cy = Math.max(0.28, this.world.groundHeightAt(cx, cz) + 0.32);
        const mesh = this.gpsChevrons[chevIdx++];
        mesh.position.set(cx, cy, cz);
        mesh.rotation.y = Math.atan2(segDx, segDz);
        (mesh.material as THREE.MeshBasicMaterial).color.setHex(target.hex);
        mesh.visible = true;
        nextDrop += spacing;
      }
      accumDist += segLen;
    }
    for (let i = chevIdx; i < this.gpsChevrons.length; i++) {
      this.gpsChevrons[i].visible = false;
    }
  }

  private updateSinkingVehicles(dt: number): void {
    for (const v of this.vehicles) {
      if (!v.active || v === this.currentVehicle || isBoatKind(v.kind) || isSkateboardKind(v.kind)) continue;
      if (this.world.isDeepWater(v.x, v.z)) {
        const wy = this.world.getWaterSurfaceY(v.x, v.z, this.elapsed);
        v.sinking = true;
        v.isTraffic = false;
        v.sinkDepth = Math.min(6.6, (v.sinkDepth ?? 0) + 0.72 * dt);
        v.vx *= Math.exp(-3.0 * dt);
        v.vz *= Math.exp(-3.0 * dt);
        v.x += v.vx * dt;
        v.z += v.vz * dt;
        v.y = wy - 0.35 - v.sinkDepth;
        if (v.sinkDepth > 1.6 && !v.wrecked) {
          v.wrecked = true;
          v.hp = 0;
        }
        v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, 0.24, 3.0, dt);
        v.rig.root.position.set(v.x, v.y, v.z);
        v.rig.root.rotation.order = 'YXZ';
        v.rig.root.rotation.set(v.pitchAngle, v.yaw, Math.sin(this.elapsed * 2 + v.id) * 0.08);
        if (v.sinkDepth < 4.5 && Math.random() < 0.14) {
          this.spawnSmokePuff(v.x, wy + 0.12, v.z, 0xe0f2fe, 0.38, 0.55);
        }
      }
    }
  }

  public phoneServiceCall(service: 'ambulance' | 'lawyer' | 'mechanic' | 'mission'): { ok: boolean; message: string } {
    this.audio.unlock();
    if (service === 'ambulance') {
      if (this.cash < 120) return { ok: false, message: 'Недостаточно денег ($120)' };
      this.cash -= 120;
      this.health = 100;
      this.audio.playPickup();
      this.showToast('Скорая помощь восстановила здоровье (-$120)');
      this.emitHudSnapshot();
      return { ok: true, message: 'Бригада 103 оказала помощь. Здоровье 100%!' };
    }
    if (service === 'lawyer') {
      if (this.wantedLevel === 0) return { ok: true, message: 'Вы не в розыске — помощь юриста не требуется.' };
      if (this.cash < 350) return { ok: false, message: 'Услуги адвоката стоят $350' };
      this.cash -= 350;
      this.wantedLevel = 0;
      this.crimeHeat = 0;
      this.wantedGainCooldown = 0;
      this.arrestProgress = 0;
      this.audio.playMissionComplete();
      this.showToast('Связи сработали! Розыск полностью снят (-$350)');
      this.emitHudSnapshot();
      return { ok: true, message: 'Вопрос решён: полиция закрыла ориентировку!' };
    }
    if (service === 'mechanic') {
      const target = this.currentVehicle ?? this.findNearestVehicle(18);
      if (!target) return { ok: false, message: 'Рядом нет машины для ремонта (подойдите ближе).' };
      if (this.cash < 150) return { ok: false, message: 'Выезд механика стоит $150' };
      this.cash -= 150;
      target.hp = target.maxHp;
      target.wrecked = false;
      target.frontDamage = 0;
      target.rearDamage = 0;
      target.damageSmokeTimer = 0;
      target.rig.bodyMat.color.setHex(target.paintHex);
      if (target.rig.frontBumper) {
        target.rig.frontBumper.position.y = 0.38;
        target.rig.frontBumper.rotation.set(0, 0, 0);
      }
      if (target.rig.rearBumper) {
        target.rig.rearBumper.position.y = 0.38;
        target.rig.rearBumper.rotation.set(0, 0, 0);
      }
      if (target.rig.hoodMesh) {
        target.rig.hoodMesh.rotation.x = 0.09;
      }
      target.rig.root.scale.set(1, 1, 1);
      target.rig.root.rotation.z = 0;
      if (target.rig.fireGlowMesh) target.rig.fireGlowMesh.visible = false;
      this.audio.playPickup();
      this.showToast('Механик Сэм починил машину (-$150)');
      this.emitHudSnapshot();
      return { ok: true, message: 'Кузов и двигатель как новые!' };
    }
    this.startMission();
    return { ok: true, message: 'Задание активировано на карте!' };
  }

  public addPhoneMoney(amount: number): void {
    this.cash = Math.max(0, this.cash + amount);
    this.emitHudSnapshot();
  }

  private queuePoliceDispatch(stars: number, etaSeconds: number, message?: string): void {
    if (this.wantedLevel >= 5) return;
    this.pendingDispatchStars = Math.min(5, Math.max(this.pendingDispatchStars, stars));
    if (this.pendingDispatchTimer <= 0) {
      this.pendingDispatchTimer = etaSeconds;
      this.audio.playRadioBeep();
      this.showToast(`Вызов в 911! Полиция выезжает (~${Math.round(etaSeconds)}с)`);
      if (message) this.speakLine(message);
    } else {
      // Additional crimes slightly bump severity without resetting ETA to 0 (no instant spawns!)
      this.pendingDispatchTimer = Math.max(2.5, Math.min(this.pendingDispatchTimer, etaSeconds));
    }
  }

  private addWanted(stars: number, bypassCooldown = false): void {
    if (this.wantedLevel >= 5) return;
    if (!bypassCooldown && this.wantedGainCooldown > 0) return;
    const prev = this.wantedLevel;
    this.wantedLevel = Math.min(5, this.wantedLevel + stars);
    this.crimeHeat = 0;
    this.wantedGainCooldown =
      this.wantedLevel >= 4 ? 48 : this.wantedLevel >= 3 ? 38 : this.wantedLevel >= 2 ? 30 : 24;
    this.wantedDecayTimer = 24;
    this.lastKnownPlayerX = this.px;
    this.lastKnownPlayerZ = this.pz;

    if (prev < 3 && this.wantedLevel >= 3 && this.wantedLevel < 5) {
      this.omonDispatchTimer = 20;
      this.showToast('ТРЕВОГА 3★: Вызван ОМОН (прибудет через ~20с)');
      this.speakLine('Внимание всем постам! К району выдвигаются группы ОМОН.');
    } else if (prev < 5 && this.wantedLevel >= 5) {
      this.armyDispatchTimer = 24;
      this.showToast('ТРЕВОГА 5★: Вызвана Армия (прибудет через ~24с)');
      this.speakLine('Чрезвычайное положение! Военная техника выдвигается на перехват.');
    }
  }

  private addCrimeHeat(amount: number, forcePoliceSpot: boolean): void {
    if (this.wantedLevel >= 5) return;
    const copSees = forcePoliceSpot || this.isPoliceSeeingPlayer(42);
    const mult = copSees ? 1.45 : 0.45;
    this.crimeHeat += amount * mult;
    const threshold = this.wantedLevel === 0 ? (copSees ? 65 : 140) : 165 + this.wantedLevel * 75;
    if (this.crimeHeat >= threshold) {
      this.crimeHeat = 0;
      if (this.wantedGainCooldown <= 0) {
        this.reportCrime(1, copSees);
      }
    }
  }

  private isPoliceNearby(range: number): boolean {
    for (const v of this.vehicles) {
      if (!v.active || !v.isPolice || v === this.currentVehicle) continue;
      if (Math.hypot(v.x - this.px, v.z - this.pz) < range) return true;
    }
    for (const off of this.policeOfficers) {
      if (!off.active) continue;
      if (Math.hypot(off.x - this.px, off.z - this.pz) < range) return true;
    }
    return false;
  }

  private isPoliceSeeingPlayer(range: number): boolean {
    for (const v of this.vehicles) {
      if (!v.active || !v.isPolice || v === this.currentVehicle) continue;
      if (Math.hypot(v.x - this.px, v.z - this.pz) < range && this.hasLineOfSightToPlayer(v.x, v.z)) {
        return true;
      }
    }
    for (const off of this.policeOfficers) {
      if (!off.active) continue;
      if (Math.hypot(off.x - this.px, off.z - this.pz) < range && this.hasLineOfSightToPlayer(off.x, off.z)) {
        return true;
      }
    }
    return false;
  }

  private reportCrime(stars: number, forcePoliceSpot: boolean): void {
    if (this.wantedLevel >= 5) return;
    if (this.wantedGainCooldown > 0) return;

    // 1. Add a star immediately if a police officer/cruiser sees or hears the crime!
    if (forcePoliceSpot || this.isPoliceSeeingPlayer(42)) {
      this.addWanted(stars, false);
      if (this.wantedLevel < 3) {
        this.showToast('Полиция заметила преступление!');
      }
      return;
    }

    // 2. If someone is already calling 911, don't stack instant stars — let the witness call proceed
    if (this.peds.some((p) => p.active && p.isCallingPolice)) {
      return;
    }

    // 3. Find closest civilian witness to place a preventable 911 call
    let closest: PedEntity | null = null;
    let bestDist = 24;
    for (const p of this.peds) {
      if (!p.active || p.hp <= 0 || p.knockbackTimer > 0) continue;
      const d = Math.hypot(p.x - this.px, p.z - this.pz);
      if (d < bestDist && this.hasLineOfSightToPlayer(p.x, p.z)) {
        bestDist = d;
        closest = p;
      }
    }
    if (closest) {
      closest.isCallingPolice = true;
      closest.callTimer = 0;
      closest.callDuration = 11.5;
      closest.witnessMarker.visible = true;
      this.showToast('Свидетель звонит в полицию! Остановите его!');
    } else if (this.wantedLevel >= 1 || this.crimeHeat >= 135) {
      // No witness right next to you, but repeated serious crimes trigger a delayed dispatch report
      this.queuePoliceDispatch(
        stars,
        this.wantedLevel === 0 ? 14.5 : 12.5,
        'Диспетчер: местные сообщают о выстрелах и пострадавших, патрули в пути.'
      );
    }
  }

  private hitPedestrian(
    ped: PedEntity,
    dmg: number,
    impactVx = 0,
    impactVz = 0,
    impactLift = 0,
    byPlayer = true
  ): void {
    if (ped.traumaState === 'dead') return;
    const wasDowned = ped.traumaState === 'downed';
    ped.hp -= dmg;
    ped.fleeTimer = 10;
    const dx = ped.x - this.px;
    const dz = ped.z - this.pz;
    const len = Math.max(0.1, Math.hypot(dx, dz));
    ped.dirX = dx / len;
    ped.dirZ = dz / len;
    // Realistic injured limping speed reduction based on remaining HP
    const hpRatio = Math.max(0.25, ped.hp / Math.max(1, ped.maxHp ?? 100));
    ped.speed = hpRatio < 0.55 ? 2.4 + hpRatio * 2.2 : 5.2;

    if (Math.hypot(impactVx, impactVz) > 0.5 || impactLift > 0) {
      ped.vx = impactVx;
      ped.vz = impactVz;
      ped.vy = Math.max(ped.vy, impactLift);
      ped.knockbackTimer = ped.hp <= 0 ? 1.35 : 0.72;
      ped.tumbleSign = Math.random() < 0.5 ? 1 : -1;
    }

    if (byPlayer && ped.isCallingPolice && ped.hp > 0) {
      ped.isCallingPolice = false;
      ped.callTimer = 0;
      ped.witnessMarker.visible = false;
      this.showToast('Вызов полиции предотвращён!');
    }

    // Police only blame the player when the PLAYER actually hits/shoots the civilian!
    if (byPlayer && (this.isPoliceSeeingPlayer(40) || this.isPoliceNearby(26))) {
      this.reportCrime(1, true);
    }

    if (ped.hp > 0 && ped.hp < 70) {
      ped.traumaState = 'injured';
      if (ped.hp < 35 && this.ems.state === 'idle') {
        this.dispatchAmbulanceFor(ped);
      }
      return;
    }

    if (ped.hp <= 0 && !wasDowned) {
      const wasWitness = ped.isCallingPolice;
      ped.isCallingPolice = false;
      ped.callTimer = 0;
      ped.witnessMarker.visible = false;
      if (byPlayer) this.audio.playPickup();

      if (ped.hp <= -55) {
        ped.traumaState = 'dead';
        ped.respawnTimer = 18;
        if (byPlayer) {
          this.cash += 85;
          if (wasWitness) {
            this.showToast('Вызов полиции предотвращён!');
          } else {
            this.reportCrime(1, false);
          }
        }
      } else {
        ped.traumaState = 'downed';
        ped.hp = 0;
        ped.downedTimer = 55;
        ped.emsClaimed = false;
        this.dispatchAmbulanceFor(ped);
        if (byPlayer) {
          this.showToast('Пострадавший без сознания — вызвана Скорая помощь!');
          if (wasWitness) {
            this.showToast('Вызов полиции предотвращён!');
          } else {
            this.addCrimeHeat(55, false);
          }
        }
      }
    } else if (wasDowned && ped.hp <= -35) {
      ped.traumaState = 'dead';
      ped.respawnTimer = 18;
    }
  }

  private hitLawUnit(
    off: PoliceOfficer,
    dmg: number,
    impactVx = 0,
    impactVz = 0,
    impactLift = 0,
    byPlayer = true
  ): void {
    if (!off.active || off.hp <= 0) return;
    off.hp -= dmg;
    off.vx = impactVx;
    off.vz = impactVz;
    off.vy = Math.max(off.vy, impactLift);
    if (Math.hypot(impactVx, impactVz) > 1.2 || impactLift > 0.5) {
      off.knockbackTimer = off.hp <= 0 ? 0.9 : 0.72;
      off.tumbleSign = Math.random() < 0.5 ? 1 : -1;
    }

    // Only blame player when player actually attacks/hits an officer (NOT AI traffic collisions!)
    if (byPlayer) {
      this.lastKnownPlayerX = this.px;
      this.lastKnownPlayerZ = this.pz;
      this.hasPoliceVisual = true;
      this.policeLostVisualTimer = 0;
      if (this.wantedLevel === 0) {
        this.addWanted(1, false);
        this.showToast('Нападение на полицию! Вы в розыске!');
      } else if (off.hp <= 0) {
        this.addCrimeHeat(off.tier === 'army' ? 120 : off.tier === 'omon' ? 100 : 85, true);
      } else {
        this.addCrimeHeat(28, true);
      }
    }

    if (off.hp <= 0) {
      off.active = false;
      off.rig.root.visible = false;
      off.rig.root.rotation.x = 0;
      off.respawnTimer = 10;
      if (byPlayer) {
        const bounty = off.tier === 'army' ? 220 : off.tier === 'omon' ? 160 : 100;
        this.cash += bounty;
        this.audio.playPickup();
      }
    }
  }

  private hitMissionEnemy(en: MissionEnemy, dmg: number): void {
    en.hp -= dmg;
    if (en.hp <= 0 && en.alive) {
      en.alive = false;
      en.rig.root.visible = false;
      this.cash += 120;
      this.audio.playPickup();
    }
  }

  private findNearestVehicle(maxDist: number): VehicleEntity | null {
    let best: VehicleEntity | null = null;
    let bestD = Infinity;
    for (const v of this.vehicles) {
      if (!v.active) continue;
      const reach = isBoatKind(v.kind) ? Math.max(maxDist, 7.2) : maxDist;
      const d = Math.hypot(v.x - this.px, v.z - this.pz);
      if (d < reach && d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  private cellKey(cx: number, cz: number): number {
    return ((cx + 512) << 12) | ((cz + 512) & 0xfff);
  }

  private buildStaticGrids(): void {
    const CELL = 32;
    this.colliderGrid.clear();
    for (const c of this.world.colliders) {
      const x0 = Math.floor(c.minX / CELL);
      const x1 = Math.floor(c.maxX / CELL);
      const z0 = Math.floor(c.minZ / CELL);
      const z1 = Math.floor(c.maxZ / CELL);
      for (let gx = x0; gx <= x1; gx++) {
        for (let gz = z0; gz <= z1; gz++) {
          const k = this.cellKey(gx, gz);
          let list = this.colliderGrid.get(k);
          if (!list) {
            list = [];
            this.colliderGrid.set(k, list);
          }
          list.push(c);
        }
      }
    }

    this.lampGrid.clear();
    for (const lamp of this.world.lampPosts) {
      const k = this.cellKey(Math.floor(lamp.x / CELL), Math.floor(lamp.z / CELL));
      let list = this.lampGrid.get(k);
      if (!list) {
        list = [];
        this.lampGrid.set(k, list);
      }
      list.push(lamp);
    }
  }

  private getBulletMat(colorHex: number): THREE.MeshBasicMaterial {
    let mat = this.bulletMats.get(colorHex);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color: colorHex });
      this.bulletMats.set(colorHex, mat);
    }
    return mat;
  }

  private resolveCircleColliders(
    x: number,
    z: number,
    radius: number,
    isVehicle: boolean,
    entityY = 0
  ): { x: number; z: number; hit: boolean } {
    let nx = THREE.MathUtils.clamp(x, this.world.cityBounds.minX, this.world.cityBounds.maxX);
    let nz = THREE.MathUtils.clamp(z, this.world.cityBounds.minZ, this.world.cityBounds.maxZ);
    let hit = nx !== x || nz !== z;

    const CELL = 32;
    const pad = radius + 0.5;
    const x0 = Math.floor((nx - pad) / CELL);
    const x1 = Math.floor((nx + pad) / CELL);
    const z0 = Math.floor((nz - pad) / CELL);
    const z1 = Math.floor((nz + pad) / CELL);
    const rSq = radius * radius;
    const checked = this.colliderChecked;
    checked.clear();

    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const list = this.colliderGrid.get(this.cellKey(gx, gz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          if (checked.has(c)) continue;
          checked.add(c);
          if (!isVehicle && c.kind === 'vehicleOnly') continue;
          const minY = c.minY ?? 0;
          const maxY = c.maxY ?? c.height;
          if (entityY + 1.5 <= minY || entityY >= maxY - 0.1) continue;

          const closestX = THREE.MathUtils.clamp(nx, c.minX, c.maxX);
          const closestZ = THREE.MathUtils.clamp(nz, c.minZ, c.maxZ);
          const dx = nx - closestX;
          const dz = nz - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < rSq) {
            hit = true;
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const push = radius - dist;
              nx += (dx / dist) * push;
              nz += (dz / dist) * push;
            } else {
              nx += radius;
            }
          }
        }
      }
    }
    return { x: nx, z: nz, hit };
  }

  private getVehicleCgHeight(kind: VehicleKind): number {
    if (kind === 'bus') return 1.25;
    if (kind === 'suv' || kind === 'omon_van' || kind === 'army_truck' || kind === 'ambulance') return 0.92;
    if (kind === 'army_tank') return 0.85;
    if (kind === 'sports') return 0.48;
    if (kind === 'muscle') return 0.56;
    return 0.62;
  }

  private computeRotatedHullMetrics(
    kind: VehicleKind,
    spec: { width: number; length: number; height: number; wheelBase: number },
    pitch: number,
    roll: number
  ): { minRelY: number; localCmX: number; rotCmY: number; localCmZ: number; cgHeight: number } {
    const cgH = this.getVehicleCgHeight(kind);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const cosR = Math.cos(roll);
    const sinR = Math.sin(roll);

    const localCmX = -cgH * sinR;
    const rotCmY = cgH * cosR * cosP;
    const localCmZ = cgH * cosR * sinP;

    const halfW = spec.width * 0.5;
    const halfL = spec.length * 0.5;
    const halfWb = spec.wheelBase * 0.5;
    const h = spec.height;
    const boxy =
      kind === 'bus' || kind === 'omon_van' || kind === 'army_truck' || kind === 'ambulance' || kind === 'suv';
    const roofW = halfW * (boxy ? 0.94 : 0.8);
    const roofL = halfL * (boxy ? 0.92 : 0.56);
    const shoulderY = h * (boxy ? 0.55 : 0.48);

    let minWorldY = Infinity;
    const checkVert = (lx: number, ly: number, lz: number) => {
      const y = (lx * sinR + ly * cosR) * cosP - lz * sinP;
      if (y < minWorldY) minWorldY = y;
    };

    const wTire = halfW * 0.92;
    const wBumper = halfW * 0.94;
    const lBumper = halfL * 0.96;
    const lSide = halfL * 0.9;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        checkVert(sx * wTire, 0, sz * halfWb);
        checkVert(sx * wBumper, 0.28, sz * lBumper);
        checkVert(sx * halfW, shoulderY, sz * lSide);
        checkVert(sx * roofW, h, sz * roofL);
      }
    }

    return {
      minRelY: minWorldY - rotCmY,
      localCmX,
      rotCmY,
      localCmZ,
      cgHeight: cgH,
    };
  }

  private applyVehicleRootTransform(
    v: VehicleEntity,
    cmY: number,
    metrics: { minRelY: number; localCmX: number; rotCmY: number; localCmZ: number }
  ): void {
    const cy = Math.cos(v.yaw);
    const sy = Math.sin(v.yaw);
    const wCmX = metrics.localCmX * cy + metrics.localCmZ * sy;
    const wCmZ = -metrics.localCmX * sy + metrics.localCmZ * cy;
    const fullBodyRoll = v.airborne || v.isInverted || Math.abs(normalizeAngle(v.rollAngle)) > 0.22;
    v.rig.root.rotation.order = 'YXZ';
    v.rig.root.rotation.set(
      v.pitchAngle,
      v.yaw,
      fullBodyRoll ? v.rollAngle : v.rig.bodyGroup ? 0 : v.rollAngle
    );
    v.rig.root.position.set(v.x - wCmX, cmY - v.mudSink - metrics.rotCmY, v.z - wCmZ);
  }

  private syncVehicleVisualTransform(v: VehicleEntity): void {
    if (isBoatKind(v.kind) || isSkateboardKind(v.kind)) {
      v.rig.root.position.set(v.x, v.y, v.z);
      return;
    }
    const spec = VEHICLE_SPECS[v.kind];
    const fullBodyRoll = v.airborne || v.isInverted || Math.abs(normalizeAngle(v.rollAngle)) > 0.22;
    const rootRoll = fullBodyRoll ? v.rollAngle : v.rig.bodyGroup ? 0 : v.rollAngle;
    const metrics = this.computeRotatedHullMetrics(v.kind, spec, v.pitchAngle, rootRoll);
    const cmY = v.y - metrics.minRelY;
    this.applyVehicleRootTransform(v, cmY, metrics);
  }

  private stepVehicleVerticalAndRollover(
    v: VehicleEntity,
    spec: VehicleSpec,
    surf: { surface: SurfaceKind; puddleDepth: number },
    prevY: number,
    vForward: number,
    vLateral: number,
    accelInput: number,
    steerVal: number,
    isPlayer: boolean,
    dt: number
  ): {
    axleMidY: number;
    roadSlopePitch: number;
    terrainRoll: number;
    dynamicDivePitch: number;
    fullBodyRoll: boolean;
    cmY: number;
  } {
    const absFwd = Math.abs(vForward);
    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);
    const rightX = -Math.cos(v.yaw);
    const rightZ = Math.sin(v.yaw);

    const groundY = this.world.groundHeightAt(v.x, v.z, v.y);
    const halfWb = spec.wheelBase * 0.5;
    const halfTrack = spec.width * 0.46;
    const frontY = this.world.groundHeightAt(v.x + fwdX * halfWb, v.z + fwdZ * halfWb, v.y);
    const rearY = this.world.groundHeightAt(v.x - fwdX * halfWb, v.z - fwdZ * halfWb, v.y);
    const leftY = this.world.groundHeightAt(v.x - rightX * halfTrack, v.z - rightZ * halfTrack, v.y);
    const rightY = this.world.groundHeightAt(v.x + rightX * halfTrack, v.z + rightZ * halfTrack, v.y);
    const roadSlopePitch = Math.atan2(rearY - frontY, spec.wheelBase);
    const terrainRoll = Math.atan2(leftY - rightY, spec.width);
    const axleMidY = Math.max(groundY, (frontY + rearY) * 0.5);

    const prevFullRoll = v.airborne || v.isInverted || Math.abs(normalizeAngle(v.rollAngle)) > 0.22;
    const prevRootRoll = prevFullRoll ? v.rollAngle : v.rig.bodyGroup ? 0 : v.rollAngle;
    const prevMetrics = this.computeRotatedHullMetrics(v.kind, spec, v.pitchAngle, prevRootRoll);
    let cmY = v.y - prevMetrics.minRelY;

    const rampProgress = isPlayer ? this.world.getStuntRampProgress(v.x, v.z) : null;
    if (rampProgress !== null && rampProgress >= 0.72 && v.y <= axleMidY + 0.14 && absFwd > 9) {
      v.vy = Math.max(v.vy, absFwd * 0.3);
      v.pitchVel = -Math.min(1.4, absFwd * 0.032);
      v.airborne = true;
    } else if (!v.airborne && prevY > axleMidY + 0.18 && absFwd > 13 && !v.isInverted) {
      const crestSlopeVy = Math.max(0, vForward * ((frontY - rearY) / Math.max(0.5, spec.wheelBase)));
      if (crestSlopeVy > 1.2) {
        v.vy = Math.max(v.vy, crestSlopeVy);
        v.pitchVel = THREE.MathUtils.clamp(-crestSlopeVy * 0.12, -1.2, 1.2);
        v.airborne = true;
      }
    }

    const prevVy = v.vy;
    v.vy -= 21 * dt;
    cmY += v.vy * dt;

    const massKg = spec.mass;
    const rollWeight = THREE.MathUtils.clamp(massKg / 1500, 0.8, 2.05);
    v.suspVel += (-v.suspOffset * spec.suspStiffness - v.suspVel * spec.suspDamping) * dt;
    v.suspOffset = THREE.MathUtils.clamp(v.suspOffset + v.suspVel * dt, -0.24, 0.2);

    const dynamicDivePitch = -accelInput * 0.056 * Math.min(1.45, rollWeight);
    const targetPitch =
      (rampProgress !== null ? -0.2 : roadSlopePitch) + (v.rig.bodyGroup ? 0 : dynamicDivePitch);
    const speedFactor = absFwd > 0.08 ? THREE.MathUtils.clamp(absFwd / 3.4, 0.38, 1.0) : 0;
    const targetRoll = THREE.MathUtils.clamp(
      (-vLateral * 0.02 + steerVal * speedFactor * 0.04) * Math.min(1.55, rollWeight),
      -0.14,
      0.14
    );

    const cgHeight = prevMetrics.cgHeight;
    const ssf = (spec.width * 0.48) / cgHeight;
    const tipAngle = Math.atan2(spec.width * 0.48, cgHeight);
    const latAccelG = (vForward * v.angularVel) / 9.81;
    const effectiveLatG =
      Math.abs(latAccelG) * 0.46 + Math.abs(vLateral) * 0.048 + Math.abs(Math.sin(terrainRoll)) * 1.1;
    const rollThreshold = ssf * (surf.surface === 'dry' ? 0.94 : 1.14);

    const airborneBeforeClamp = v.airborne || cmY + prevMetrics.minRelY > axleMidY + 0.16;
    const carSpeed = Math.hypot(v.vx, v.vz);

    if (airborneBeforeClamp) {
      v.rollAngle = normalizeAngle(v.rollAngle + v.rollVel * dt);
      v.pitchAngle = normalizeAngle(v.pitchAngle + v.pitchVel * dt);
      v.rollVel *= Math.exp(-0.28 * dt);
      v.pitchVel *= Math.exp(-0.28 * dt);
    } else {
      const normRoll = normalizeAngle(v.rollAngle);
      const relRoll = normalizeAngle(normRoll - terrainRoll);
      if (
        v.isInverted ||
        Math.abs(relRoll) > 0.28 ||
        Math.abs(v.rollVel) > 0.72 ||
        effectiveLatG > rollThreshold
      ) {
        const tipDir = Math.sign(v.angularVel || vLateral || terrainRoll || relRoll || 1);
        const excessG = Math.max(0, effectiveLatG - rollThreshold * 0.7);
        const latTorque =
          Math.abs(relRoll) < tipAngle + 0.18
            ? tipDir * excessG * 6.4 + Math.sin(terrainRoll) * 3.4
            : 0;

        let gravTorque = 0;
        const absRel = Math.abs(relRoll);
        const rSign = Math.sign(relRoll || tipDir || 1);
        if (absRel < tipAngle) {
          gravTorque = -Math.sin(relRoll) * 14.2;
        } else if (absRel < 2.02) {
          // Past tipping point up to roof A-pillar: settles realistically onto side (~90 deg) unless momentum flips onto roof!
          gravTorque = Math.sin(Math.PI * 0.5 - absRel) * rSign * 10.6;
        } else {
          // Past A-pillar: gravity rolls smoothly onto roof (~180 deg)!
          gravTorque = Math.sin(Math.PI - absRel) * rSign * 11.8;
        }

        const scrapeDamp = absRel > tipAngle ? 4.2 : 1.75;
        v.rollVel += (gravTorque + latTorque) * dt;
        v.rollVel *= Math.exp(-scrapeDamp * dt);
        v.rollAngle = normalizeAngle(normRoll + v.rollVel * dt);
        v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, roadSlopePitch, 7.5, dt);

        const newAbsRel = Math.abs(normalizeAngle(v.rollAngle - terrainRoll));
        if (newAbsRel > tipAngle + 0.14) {
          if (!v.isInverted) {
            v.isInverted = true;
            if (isPlayer) {
              this.showToast('Машина перевернулась! Нажмите X или «Перевернуть»');
            }
          }
          if (carSpeed > 2.2) {
            this.damageVehicle(v, carSpeed * 0.45 * dt, 'all');
            if ((isPlayer || Math.hypot(v.x - this.px, v.z - this.pz) < 60) && Math.random() < 0.45) {
              this.spawnSmokePuff(v.x, axleMidY + 0.16, v.z, 0xf97316, 0.24, 0.22);
            }
          }
        } else if (newAbsRel < tipAngle * 0.45 && Math.abs(v.rollVel) < 0.85) {
          v.isInverted = false;
        }
      } else {
        v.rollVel = 0;
        v.pitchVel = 0;
        v.isInverted = false;
        v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, targetPitch, 11, dt);
        v.rollAngle = THREE.MathUtils.damp(normRoll, targetRoll + terrainRoll * 0.55, 9.5, dt);
      }
    }

    const fullBodyRoll = v.airborne || v.isInverted || Math.abs(normalizeAngle(v.rollAngle)) > 0.22;
    const newRootRoll = fullBodyRoll ? v.rollAngle : v.rig.bodyGroup ? 0 : v.rollAngle;
    const newMetrics = this.computeRotatedHullMetrics(v.kind, spec, v.pitchAngle, newRootRoll);
    const lowestY = cmY + newMetrics.minRelY;

    if (lowestY <= axleMidY) {
      if (v.airborne && prevVy < -4.2) {
        const absLandRoll = Math.abs(normalizeAngle(v.rollAngle));
        if (absLandRoll > 1.82 && prevVy < -7.0) {
          // Roof slam on landing: heavy crush, shatter glass, sparks, slight bounce
          const roofDmg = Math.min(32, (-prevVy - 6.0) * 2.2);
          this.damageVehicle(v, roofDmg, 'all');
          if (prevVy < -10.0) {
            v.glassIntact.front = false;
            v.glassIntact.rear = false;
            this.applyVehicleDamageVisuals(v);
          }
          v.vy = prevVy < -10 ? -prevVy * 0.18 : 0;
          v.rollVel *= 0.45;
          v.pitchVel *= 0.4;
          if (isPlayer || Math.hypot(v.x - this.px, v.z - this.pz) < 60) {
            this.audio.playCrash();
            this.spawnSmokePuff(v.x, axleMidY + 0.25, v.z, 0xf97316, 0.32, 0.28);
            if (isPlayer) {
              this.camShakeTimer = 0.24;
              this.camShakeMag = Math.min(0.4, -prevVy * 0.022);
            }
          }
        } else if (absLandRoll > 0.36 && prevVy < -5.2) {
          // Side/corner landing imparts realistic rollover torque
          v.rollVel += Math.sign(Math.sin(v.rollAngle) || 1) * Math.min(4.4, (-prevVy - 4.2) * 0.27);
          v.vy = prevVy < -11.0 ? -prevVy * 0.22 : 0;
          if (isPlayer || Math.hypot(v.x - this.px, v.z - this.pz) < 60) {
            this.audio.playCrash();
          }
        } else if (prevVy < -11.5) {
          v.vy = -prevVy * 0.24;
          v.suspVel += prevVy * 0.32;
          const impactDmg = Math.min(34, (-prevVy - 10.5) * 2.2);
          this.damageVehicle(v, impactDmg, 'all');
          if (isPlayer || Math.hypot(v.x - this.px, v.z - this.pz) < 60) {
            this.audio.playCrash();
            this.spawnSmokePuff(v.x, axleMidY + 0.25, v.z, 0xf97316, 0.32, 0.28);
            if (isPlayer) {
              this.camShakeTimer = 0.22;
              this.camShakeMag = Math.min(0.38, -prevVy * 0.02);
            }
          }
        } else {
          v.suspVel += prevVy * 0.25;
          v.vy = 0;
        }
      } else {
        v.vy = 0;
      }
      cmY = axleMidY - newMetrics.minRelY;
      v.y = axleMidY;
      v.airborne = false;
    } else {
      v.y = lowestY;
      v.airborne = lowestY > axleMidY + 0.18;
    }

    this.applyVehicleRootTransform(v, cmY, newMetrics);
    return { axleMidY, roadSlopePitch, terrainRoll, dynamicDivePitch, fullBodyRoll, cmY };
  }

  /**
   * True multi-wheel & bumper OBB footprint collision resolver for vehicles.
   * Checks front/rear bumpers, chassis center, and all 4 wheel corners against solid world colliders
   * so neither bumpers nor wheels ever clip into buildings, walls, poles, or props.
   * Also returns the averaged outward collision normal for realistic frontal-angle crash physics.
   */
  private resolveVehicleColliders(
    x: number,
    z: number,
    yaw: number,
    spec: { width: number; length: number; wheelBase: number },
    entityY = 0
  ): { x: number; z: number; hit: boolean; normalX: number; normalZ: number } {
    let nx = THREE.MathUtils.clamp(x, this.world.cityBounds.minX, this.world.cityBounds.maxX);
    let nz = THREE.MathUtils.clamp(z, this.world.cityBounds.minZ, this.world.cityBounds.maxZ);
    let hit = nx !== x || nz !== z;
    let sumNx = nx !== x ? Math.sign(nx - x) : 0;
    let sumNz = nz !== z ? Math.sign(nz - z) : 0;

    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    const halfL = spec.length * 0.5;
    const halfW = spec.width * 0.5;
    const axleHalf = Math.min(halfL * 0.72, spec.wheelBase * 0.52);
    const wheelOffW = Math.max(0.42, halfW - 0.12);
    const wheelR = Math.max(0.46, Math.min(0.68, spec.width * 0.28));

    // Sample 7 overlapping circles covering the full vehicle footprint including all 4 wheels & both bumpers!
    const samples: [number, number, number][] = [
      [0, 0, Math.min(halfW, 1.05)],                     // chassis center
      [fx * (halfL - 0.48), fz * (halfL - 0.48), Math.min(halfW * 0.88, 0.92)],   // front bumper
      [-fx * (halfL - 0.48), -fz * (halfL - 0.48), Math.min(halfW * 0.88, 0.92)], // rear bumper
      [fx * axleHalf + rx * wheelOffW, fz * axleHalf + rz * wheelOffW, wheelR],   // front-left wheel
      [fx * axleHalf - rx * wheelOffW, fz * axleHalf - rz * wheelOffW, wheelR],   // front-right wheel
      [-fx * axleHalf + rx * wheelOffW, -fz * axleHalf + rz * wheelOffW, wheelR], // rear-left wheel
      [-fx * axleHalf - rx * wheelOffW, -fz * axleHalf - rz * wheelOffW, wheelR], // rear-right wheel
    ];

    const CELL = 32;
    const maxReach = Math.hypot(halfL, halfW) + 1.0;
    const x0 = Math.floor((nx - maxReach) / CELL);
    const x1 = Math.floor((nx + maxReach) / CELL);
    const z0 = Math.floor((nz - maxReach) / CELL);
    const z1 = Math.floor((nz + maxReach) / CELL);
    const checked = this.colliderChecked;
    checked.clear();

    const nearby: BoxCollider[] = [];
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const list = this.colliderGrid.get(this.cellKey(gx, gz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          if (checked.has(c)) continue;
          checked.add(c);
          const minY = c.minY ?? 0;
          const maxY = c.maxY ?? c.height;
          if (entityY + 1.9 <= minY || entityY >= maxY - 0.1) continue;
          nearby.push(c);
        }
      }
    }

    if (nearby.length > 0) {
      // Two light relaxation passes prevent corner tunneling at high speed
      for (let pass = 0; pass < 2; pass++) {
        for (let si = 0; si < samples.length; si++) {
          const [ox, oz, rad] = samples[si];
          const rSq = rad * rad;
          const px = nx + ox;
          const pz = nz + oz;
          for (let ci = 0; ci < nearby.length; ci++) {
            const c = nearby[ci];
            const closestX = THREE.MathUtils.clamp(px, c.minX, c.maxX);
            const closestZ = THREE.MathUtils.clamp(pz, c.minZ, c.maxZ);
            const dx = px - closestX;
            const dz = pz - closestZ;
            const distSq = dx * dx + dz * dz;
            if (distSq < rSq) {
              hit = true;
              const dist = Math.sqrt(distSq);
              let ux: number;
              let uz: number;
              let push: number;
              if (dist > 0.0001) {
                ux = dx / dist;
                uz = dz / dist;
                push = rad - dist;
              } else {
                // Sample penetrated inside AABB — push out along shallowest axis!
                const dL = px - c.minX;
                const dR = c.maxX - px;
                const dT = pz - c.minZ;
                const dB = c.maxZ - pz;
                const m = Math.min(dL, dR, dT, dB);
                if (m === dL) { ux = -1; uz = 0; push = dL + rad; }
                else if (m === dR) { ux = 1; uz = 0; push = dR + rad; }
                else if (m === dT) { ux = 0; uz = -1; push = dT + rad; }
                else { ux = 0; uz = 1; push = dB + rad; }
              }
              nx += ux * push;
              nz += uz * push;
              sumNx += ux;
              sumNz += uz;
            }
          }
        }
      }
    }

    const nLen = Math.hypot(sumNx, sumNz);
    return {
      x: nx,
      z: nz,
      hit,
      normalX: nLen > 0.001 ? sumNx / nLen : 0,
      normalZ: nLen > 0.001 ? sumNz / nLen : 0,
    };
  }

  /**
   * Analytical 3D ray-vs-AABB camera occlusion so the camera NEVER clips through buildings or walls.
   */
  private resolveCameraOcclusion(
    targetX: number,
    targetY: number,
    targetZ: number,
    goalX: number,
    goalY: number,
    goalZ: number
  ): { x: number; y: number; z: number } {
    const dx = goalX - targetX;
    const dy = goalY - targetY;
    const dz = goalZ - targetZ;
    const fullLen = Math.hypot(dx, dy, dz);
    if (fullLen < 0.35) return { x: goalX, y: goalY, z: goalZ };

    const CELL = 32;
    const x0 = Math.floor((Math.min(targetX, goalX) - 1) / CELL);
    const x1 = Math.floor((Math.max(targetX, goalX) + 1) / CELL);
    const z0 = Math.floor((Math.min(targetZ, goalZ) - 1) / CELL);
    const z1 = Math.floor((Math.max(targetZ, goalZ) + 1) / CELL);
    const checked = this.colliderChecked;
    checked.clear();

    let bestT = 1.0;
    const invDx = Math.abs(dx) > 1e-5 ? 1 / dx : 0;
    const invDy = Math.abs(dy) > 1e-5 ? 1 / dy : 0;
    const invDz = Math.abs(dz) > 1e-5 ? 1 / dz : 0;
    const pad = 0.24;

    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const list = this.colliderGrid.get(this.cellKey(gx, gz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          if (checked.has(c)) continue;
          checked.add(c);
          if (c.kind === 'vehicleOnly') continue;
          const minY = (c.minY ?? 0);
          const maxY = (c.maxY ?? c.height);
          if (maxY - minY < 1.5) continue;

          // Slab intersection with slight outward pad so lens stays cleanly clear of wall faces
          let tmin = 0;
          let tmax = bestT;

          if (invDx !== 0) {
            let tx1 = (c.minX - pad - targetX) * invDx;
            let tx2 = (c.maxX + pad - targetX) * invDx;
            if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; }
            tmin = Math.max(tmin, tx1);
            tmax = Math.min(tmax, tx2);
            if (tmin > tmax) continue;
          } else if (targetX < c.minX - pad || targetX > c.maxX + pad) {
            continue;
          }

          if (invDz !== 0) {
            let tz1 = (c.minZ - pad - targetZ) * invDz;
            let tz2 = (c.maxZ + pad - targetZ) * invDz;
            if (tz1 > tz2) { const tmp = tz1; tz1 = tz2; tz2 = tmp; }
            tmin = Math.max(tmin, tz1);
            tmax = Math.min(tmax, tz2);
            if (tmin > tmax) continue;
          } else if (targetZ < c.minZ - pad || targetZ > c.maxZ + pad) {
            continue;
          }

          if (invDy !== 0) {
            let ty1 = (minY - targetY) * invDy;
            let ty2 = (maxY + 0.15 - targetY) * invDy;
            if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; }
            tmin = Math.max(tmin, ty1);
            tmax = Math.min(tmax, ty2);
            if (tmin > tmax) continue;
          } else if (targetY < minY || targetY > maxY + 0.15) {
            continue;
          }

          if (tmin > 0.04 && tmin < bestT) {
            bestT = tmin;
          }
        }
      }
    }

    if (bestT < 1.0) {
      const safeT = Math.max(0.18, bestT - 0.35 / fullLen);
      return {
        x: targetX + dx * safeT,
        y: Math.max(this.py + 0.75, targetY + dy * safeT),
        z: targetZ + dz * safeT,
      };
    }
    return { x: goalX, y: goalY, z: goalZ };
  }

  private spawnSmokePuff(
    x: number,
    y: number,
    z: number,
    colorHex = 0xe4e4e7,
    radius = 0.32,
    maxLife = 0.48
  ): void {
    if (this.smokePuffs.length > (this.isMobileViewport ? 24 : 36)) return;
    let m = this.smokePool.pop();
    if (m) {
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.color.setHex(colorHex);
      mat.opacity = 0.56;
      m.visible = true;
    } else {
      m = new THREE.Mesh(
        this.sharedSmokeGeo,
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.56 })
      );
      this.scene.add(m);
    }
    m.scale.setScalar(radius);
    m.position.set(x, y + 0.2, z);
    this.smokePuffs.push({ mesh: m, vy: 1.4, life: maxLife, maxLife, radius });
  }

  private spawnGlassBurst(x: number, y: number, z: number, fwdX: number, fwdZ: number, speed: number): void {
    const count = this.isMobileViewport ? 12 : 18;
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.sharedGlassGeo, this.sharedGlassMat);
      m.position.set(
        x + (Math.random() - 0.5) * 1.35,
        y + (Math.random() - 0.5) * 0.45,
        z + (Math.random() - 0.5) * 1.35
      );
      const scale = 0.65 + Math.random() * 0.9;
      m.scale.setScalar(scale);
      const fwdSpd = speed * (0.35 + Math.random() * 0.45);
      const spread = (Math.random() - 0.5) * 5.2;
      const rightX = -fwdZ;
      const rightZ = fwdX;
      this.scene.add(m);
      this.glassShards.push({
        mesh: m,
        vx: fwdX * fwdSpd + rightX * spread,
        vy: 1.8 + Math.random() * 4.2,
        vz: fwdZ * fwdSpd + rightZ * spread,
        rx: (Math.random() - 0.5) * 18,
        ry: (Math.random() - 0.5) * 18,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.2,
      });
    }
  }

  private ejectPlayerThroughWindshield(v: VehicleEntity, impactSpeed: number): boolean {
    if (this.currentVehicle !== v || isBoatKind(v.kind) || isSkateboardKind(v.kind) || this.wastedTimer > 0 || this.bustedTimer > 0) {
      return false;
    }
    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);
    // Shatter the car's windshield right away
    v.frontDamage = Math.max(v.frontDamage, 0.9);
    this.applyVehicleDamageVisuals(v);
    this.audio.setHornActive(false);
    this.audio.playWindshieldShatter();

    const windX = v.x + fwdX * 1.35;
    const windZ = v.z + fwdZ * 1.35;
    const windY = v.y + 1.15;
    this.spawnGlassBurst(windX, windY, windZ, fwdX, fwdZ, impactSpeed);
    this.spawnSmokePuff(windX, windY, windZ, 0xe0f2fe, 0.46, 0.45);
    this.spawnSmokePuff(windX + fwdX * 0.5, windY + 0.15, windZ + fwdZ * 0.5, 0xf8fafc, 0.36, 0.35);

    // Put player cleanly outside in front of the hood (resolved away from any wall!)
    const startCol = this.resolveCircleColliders(v.x + fwdX * 1.85, v.z + fwdZ * 1.85, 0.5, false, v.y + 1.1);
    this.px = startCol.x;
    this.pz = startCol.z;
    this.py = Math.max(this.world.groundHeightAt(this.px, this.pz, v.y), v.y + 1.12);
    this.pyaw = v.yaw;
    this.isSwimming = false;
    this.pGrounded = false;
    this.currentVehicle = null;
    this.headlightSpot.intensity = 0;
    this.protagonist.root.visible = true;

    const ejectSpd = THREE.MathUtils.clamp(impactSpeed * 0.62, 11.0, 22.0);
    // If right against a solid wall, arc upward & slightly back so player never clips inside geometry
    const dirSign = startCol.hit ? -0.35 : 1.0;
    this.playerKbVx = fwdX * ejectSpd * dirSign;
    this.playerKbVz = fwdZ * ejectSpd * dirSign;
    this.pvy = THREE.MathUtils.clamp(5.2 + impactSpeed * 0.14, 5.6, 9.2);
    this.playerTumbleSign = 1;
    this.playerKnockbackTimer = THREE.MathUtils.clamp(1.35 + impactSpeed * 0.025, 1.45, 2.15);

    this.camShakeTimer = 0.48;
    this.camShakeMag = 0.65;
    // Speed-scaled windshield ejection damage (18 m/s ≈ 32 HP, 30 m/s ≈ 64 HP, 40+ m/s ≈ 94 HP)
    if (this.armor > 0) this.armor = Math.max(0, this.armor - Math.round(THREE.MathUtils.clamp((impactSpeed - 14) * 0.8, 5, 22)));
    const crashDmg = Math.round(THREE.MathUtils.clamp(32 + (impactSpeed - 18.0) * 2.7, 30, 94));
    this.takeDamage(crashDmg, true);
    this.showToast(`ВЫЛЕТ (${Math.round(impactSpeed * 3.6)} км/ч)! -${crashDmg} HP`);
    return true;
  }

  private damageVehicle(
    v: VehicleEntity,
    amount: number,
    side: 'front' | 'rear' | 'left' | 'right' | 'all' = 'front'
  ): void {
    if (v.wrecked || amount <= 0.5) return;
    v.hp = Math.max(0, v.hp - amount);
    const hitFrac = amount / Math.max(1, v.maxHp);
    if (side === 'front' || side === 'all') v.frontDamage = Math.min(1, v.frontDamage + hitFrac * 1.45);
    if (side === 'rear' || side === 'all') v.rearDamage = Math.min(1, v.rearDamage + hitFrac * 1.45);
    if (side === 'left' || side === 'all') v.leftDamage = Math.min(1, v.leftDamage + hitFrac * 1.55);
    if (side === 'right' || side === 'all') v.rightDamage = Math.min(1, v.rightDamage + hitFrac * 1.55);

    const spec = VEHICLE_SPECS[v.kind];
    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);
    const rightX = -Math.cos(v.yaw);
    const rightZ = Math.sin(v.yaw);

    if (v.frontDamage > 0.28 && !v.glassCracked.front) {
      v.glassCracked.front = true;
    }
    if (v.frontDamage > 0.72 && v.glassIntact.front) {
      v.glassIntact.front = false;
      if (Math.hypot(v.x - this.px, v.z - this.pz) < 42) {
        this.audio.playWindshieldShatter();
        this.spawnGlassBurst(v.x + fwdX * 0.9, v.y + 1.15, v.z + fwdZ * 0.9, fwdX, fwdZ, 8);
      }
    }
    if (v.rearDamage > 0.42 && v.glassIntact.rear) {
      v.glassIntact.rear = false;
      if (Math.hypot(v.x - this.px, v.z - this.pz) < 42) {
        this.audio.playWindshieldShatter();
        this.spawnGlassBurst(v.x - fwdX * 1.1, v.y + 1.15, v.z - fwdZ * 1.1, -fwdX, -fwdZ, 7);
      }
    }
    if (v.leftDamage > 0.36 && v.glassIntact.left) {
      v.glassIntact.left = false;
      if (Math.hypot(v.x - this.px, v.z - this.pz) < 42) {
        this.audio.playWindshieldShatter();
        this.spawnGlassBurst(v.x - rightX * spec.width * 0.45, v.y + 1.1, v.z - rightZ * spec.width * 0.45, -rightX, -rightZ, 6);
      }
    }
    if (v.rightDamage > 0.36 && v.glassIntact.right) {
      v.glassIntact.right = false;
      if (Math.hypot(v.x - this.px, v.z - this.pz) < 42) {
        this.audio.playWindshieldShatter();
        this.spawnGlassBurst(v.x + rightX * spec.width * 0.45, v.y + 1.1, v.z + rightZ * spec.width * 0.45, rightX, rightZ, 6);
      }
    }

    this.applyVehicleDamageVisuals(v);

    if (v.hp <= 0 && !v.wrecked) {
      this.wreckVehicle(v);
    }
  }

  private applyGlassPaneVisual(
    mesh: THREE.Mesh | undefined,
    mat: THREE.MeshStandardMaterial | undefined,
    intact: boolean,
    cracked: boolean,
    defaultColor: number,
    defaultOpacity: number
  ): void {
    if (mesh) mesh.visible = intact;
    if (!mat || !intact) return;
    if (cracked) {
      mat.color.setHex(0xe2e8f0);
      mat.opacity = 0.72;
      mat.roughness = 0.42;
    } else {
      mat.color.setHex(defaultColor);
      mat.opacity = defaultOpacity;
      mat.roughness = 0.08;
    }
  }

  private applyVehicleDamageVisuals(v: VehicleEntity): void {
    const hpFrac = v.hp / Math.max(1, v.maxHp);
    const rig = v.rig;
    const fBaseY = rig.baseFrontBumperY ?? 0.34;
    const fBaseZ = rig.baseFrontBumperZ ?? 2.25;
    const rBaseY = rig.baseRearBumperY ?? 0.34;
    const rBaseZ = rig.baseRearBumperZ ?? -2.25;
    const hBaseY = rig.baseHoodY ?? 0.86;
    if (rig.frontBumper) {
      rig.frontBumper.position.y = fBaseY - v.frontDamage * 0.18;
      rig.frontBumper.position.z = fBaseZ + v.frontDamage * 0.08 - v.frontDamage * 0.12;
      rig.frontBumper.rotation.z = (v.leftDamage - v.rightDamage) * 0.18 + v.frontDamage * 0.18;
      rig.frontBumper.rotation.y = (v.rightDamage - v.leftDamage) * 0.14;
      rig.frontBumper.visible = v.frontDamage < 0.88;
    }
    if (rig.rearBumper) {
      rig.rearBumper.position.y = rBaseY - v.rearDamage * 0.17;
      rig.rearBumper.position.z = rBaseZ - v.rearDamage * 0.08 + v.rearDamage * 0.12;
      rig.rearBumper.rotation.z = (v.rightDamage - v.leftDamage) * 0.18 - v.rearDamage * 0.16;
      rig.rearBumper.rotation.y = (v.leftDamage - v.rightDamage) * 0.12;
      rig.rearBumper.visible = v.rearDamage < 0.88;
    }
    if (rig.hoodMesh) {
      rig.hoodMesh.rotation.x = 0.08 + (v.frontDamage > 0.22 ? (v.frontDamage - 0.22) * 0.62 : -v.frontDamage * 0.14);
      rig.hoodMesh.position.y = hBaseY + (v.frontDamage > 0.28 ? (v.frontDamage - 0.28) * 0.15 : 0);
    }
    if (rig.trunkMesh) {
      const tBaseY = rig.baseTrunkY ?? 0.82;
      const tBaseZ = rig.baseTrunkZ ?? -1.6;
      rig.trunkMesh.rotation.x = -0.05 - (v.rearDamage > 0.25 ? (v.rearDamage - 0.25) * 0.55 : 0);
      rig.trunkMesh.position.y = tBaseY + (v.rearDamage > 0.28 ? (v.rearDamage - 0.28) * 0.12 : 0);
      rig.trunkMesh.position.z = tBaseZ + v.rearDamage * 0.08;
    }
    if (rig.leftSidePanel && rig.baseLeftPanelX !== undefined) {
      rig.leftSidePanel.position.x = rig.baseLeftPanelX + v.leftDamage * 0.14;
      rig.leftSidePanel.rotation.z = -v.leftDamage * 0.16;
      rig.leftSidePanel.rotation.y = v.leftDamage * 0.08;
    }
    if (rig.rightSidePanel && rig.baseRightPanelX !== undefined) {
      rig.rightSidePanel.position.x = rig.baseRightPanelX - v.rightDamage * 0.14;
      rig.rightSidePanel.rotation.z = v.rightDamage * 0.16;
      rig.rightSidePanel.rotation.y = -v.rightDamage * 0.08;
    }
    if (rig.frontWheelSteers.length >= 2) {
      const camberL = v.frontDamage > 0.35 || v.leftDamage > 0.45 ? Math.max(v.frontDamage - 0.35, v.leftDamage - 0.45) * 0.24 : 0;
      const camberR = v.frontDamage > 0.35 || v.rightDamage > 0.45 ? Math.max(v.frontDamage - 0.35, v.rightDamage - 0.45) * 0.24 : 0;
      rig.frontWheelSteers[0].rotation.z = -camberL;
      rig.frontWheelSteers[1].rotation.z = camberR;
    }
    if (rig.tireMeshes && rig.wheelSteerPivots) {
      const baseWY = rig.wheelBaseY ?? 0.36;
      for (let i = 0; i < 4; i++) {
        const tm = rig.tireMeshes[i];
        const sp = rig.wheelSteerPivots[i];
        if (!tm || !sp) continue;
        if (!v.tires[i]) {
          tm.scale.set(1.16, 0.72, 0.72);
          sp.position.y = baseWY * 0.76;
        } else {
          tm.scale.set(1, 1, 1);
          sp.position.y = baseWY;
        }
      }
    }

    const isHeavyTint = v.kind === 'suv' || v.kind === 'sports' || v.kind === 'muscle' || v.kind === 'omon_van';
    const sideTintColor = isHeavyTint ? 0x090d14 : 0x1e293b;
    const sideTintOpacity = v.kind === 'omon_van' ? 0.68 : isHeavyTint ? 0.52 : 0.26;
    this.applyGlassPaneVisual(rig.frontGlassMesh, rig.frontGlassMat ?? rig.glassMat, v.glassIntact.front, v.glassCracked.front, 0xbae6fd, 0.24);
    this.applyGlassPaneVisual(rig.rearGlassMesh, rig.rearGlassMat, v.glassIntact.rear, v.glassCracked.rear, sideTintColor, sideTintOpacity);
    this.applyGlassPaneVisual(rig.leftGlassMesh, rig.leftGlassMat, v.glassIntact.left, v.glassCracked.left, sideTintColor, sideTintOpacity);
    this.applyGlassPaneVisual(rig.rightGlassMesh, rig.rightGlassMat, v.glassIntact.right, v.glassCracked.right, sideTintColor, sideTintOpacity);

    if (rig.fireGlowMesh) {
      rig.fireGlowMesh.visible = !v.wrecked && hpFrac < 0.22;
    }
    const nightBoost = this.settings.timeOfDay === 'night' ? 2.4 : 0.72;
    const hlLeftMat = rig.headlightLeftMat ?? rig.headlightMat;
    const hlRightMat = rig.headlightRightMat ?? rig.headlightMat;
    const tlLeftMat = rig.taillightLeftMat ?? rig.taillightMat;
    const tlRightMat = rig.taillightRightMat ?? rig.taillightMat;
    if (!v.wrecked) {
      hlLeftMat.emissiveIntensity =
        v.frontDamage > 0.58 || v.leftDamage > 0.65 ? 0.04 : nightBoost * (1 - v.frontDamage * 0.5);
      hlRightMat.emissiveIntensity =
        v.frontDamage > 0.58 || v.rightDamage > 0.65 ? 0.04 : nightBoost * (1 - v.frontDamage * 0.5);
      tlLeftMat.emissiveIntensity = v.rearDamage > 0.58 || v.leftDamage > 0.65 ? 0.04 : 0.6;
      tlRightMat.emissiveIntensity = v.rearDamage > 0.58 || v.rightDamage > 0.65 ? 0.04 : 0.6;
      rig.bodyMat.roughness = Math.min(0.88, 0.22 + (1 - hpFrac) * 0.58);
    } else {
      rig.bodyMat.color.setHex(0x1c1917);
      rig.bodyMat.roughness = 0.96;
      rig.bodyMat.metalness = 0.08;
      hlLeftMat.emissiveIntensity = 0;
      hlRightMat.emissiveIntensity = 0;
      tlLeftMat.emissiveIntensity = 0;
      tlRightMat.emissiveIntensity = 0;
    }
  }

  private resetVehicleDamage(v: VehicleEntity, newPaintHex?: number): void {
    v.hp = v.maxHp;
    v.wrecked = false;
    v.frontDamage = 0;
    v.rearDamage = 0;
    v.leftDamage = 0;
    v.rightDamage = 0;
    v.glassIntact = { front: true, rear: true, left: true, right: true };
    v.glassCracked = { front: false, rear: false, left: false, right: false };
    v.tires = [true, true, true, true];
    v.fuelLeaking = false;
    v.engineStalled = false;
    v.fuel = v.maxFuel;
    v.damagedByPlayer = false;
    v.damageSmokeTimer = 0;
    v.rollAngle = 0;
    v.rollVel = 0;
    v.pitchAngle = 0;
    v.pitchVel = 0;
    v.isInverted = false;
    v.airborne = false;
    if (newPaintHex !== undefined) v.paintHex = newPaintHex;
    const rig = v.rig;
    rig.bodyMat.color.setHex(v.paintHex);
    rig.bodyMat.roughness = v.kind === 'army_truck' || v.kind === 'army_tank' || v.kind === 'omon_van' ? 0.62 : 0.22;
    rig.bodyMat.metalness = v.kind === 'army_truck' || v.kind === 'army_tank' || v.kind === 'omon_van' ? 0.28 : 0.5;
    if (rig.frontBumper) {
      rig.frontBumper.visible = true;
      rig.frontBumper.position.set(0, rig.baseFrontBumperY ?? 0.34, rig.baseFrontBumperZ ?? 2.25);
      rig.frontBumper.rotation.set(0, 0, 0);
    }
    if (rig.rearBumper) {
      rig.rearBumper.visible = true;
      rig.rearBumper.position.set(0, rig.baseRearBumperY ?? 0.34, rig.baseRearBumperZ ?? -2.25);
      rig.rearBumper.rotation.set(0, 0, 0);
    }
    if (rig.hoodMesh) {
      rig.hoodMesh.rotation.x = v.kind === 'sports' ? 0.12 : 0.06;
      rig.hoodMesh.position.y = rig.baseHoodY ?? 0.86;
    }
    if (rig.trunkMesh && rig.baseTrunkY !== undefined && rig.baseTrunkZ !== undefined) {
      rig.trunkMesh.rotation.x = -0.05;
      rig.trunkMesh.position.y = rig.baseTrunkY;
      rig.trunkMesh.position.z = rig.baseTrunkZ;
    }
    if (rig.leftSidePanel && rig.baseLeftPanelX !== undefined) {
      rig.leftSidePanel.position.x = rig.baseLeftPanelX;
      rig.leftSidePanel.rotation.set(0, 0, 0);
    }
    if (rig.rightSidePanel && rig.baseRightPanelX !== undefined) {
      rig.rightSidePanel.position.x = rig.baseRightPanelX;
      rig.rightSidePanel.rotation.set(0, 0, 0);
    }
    if (rig.frontWheelSteers.length >= 2) {
      rig.frontWheelSteers[0].rotation.z = 0;
      rig.frontWheelSteers[1].rotation.z = 0;
    }
    this.applyVehicleDamageVisuals(v);
  }

  private wreckVehicle(v: VehicleEntity): void {
    v.wrecked = true;
    v.hp = 0;
    v.vx *= 0.2;
    v.vz *= 0.2;
    v.trafficSpeed = 0;
    v.hasDriver = false;
    if (v.rig.driverMesh) v.rig.driverMesh.visible = false;
    this.applyVehicleDamageVisuals(v);
    this.audio.playCrash();
    this.audio.playGunshot('shotgun');
    for (let k = 0; k < 6; k++) {
      this.spawnSmokePuff(
        v.x + (Math.random() - 0.5) * 2.2,
        v.y + 0.6 + k * 0.25,
        v.z + (Math.random() - 0.5) * 2.2,
        k % 2 === 0 ? 0xf97316 : 0x18181b,
        0.65,
        0.9
      );
    }
    if (v === this.currentVehicle) {
      this.enterOrExitVehicle();
      this.takeDamage(28);
      this.showToast('Машина взорвалась! Вы успели выпрыгнуть!');
    }
    if ((v.damagedByPlayer || v === this.lastPlayerVehicle) && Math.hypot(v.x - this.px, v.z - this.pz) < 40) {
      this.addCrimeHeat(85, false);
    }
  }

  private isInCoveWater(x: number, z: number): boolean {
    if (!(x > -162 && x < 282 && z > 198 && z < 362)) return false;
    // Grand Bay Suspension Bridge (x = 40), Wooden Beach Pier (x = 0), Port Pier (x = 165..238)
    if (Math.abs(x - 40) < 11) return false;
    if (Math.abs(x) < 7.5 && z < 274) return false;
    if (x > 165 && x < 238 && z < 270) return false;
    return true;
  }

  private pickNearbyRoadSegment(requireSidewalk: boolean, allowDirt: boolean): RoadSegment {
    const candidates: { seg: RoadSegment; dist: number }[] = [];
    for (const seg of ROAD_SEGMENTS) {
      if (requireSidewalk && seg.sidewalk <= 0) continue;
      if (!allowDirt && seg.kind === 'dirt') continue;
      const along = seg.axis === 'x' ? this.px : this.pz;
      const perp = seg.axis === 'x' ? this.pz : this.px;
      const clampedAlong = THREE.MathUtils.clamp(along, seg.start + 10, seg.end - 10);
      const dist = Math.hypot(along - clampedAlong, perp - seg.coord);
      if (dist < 240) {
        candidates.push({ seg, dist });
      }
    }
    if (candidates.length === 0) {
      return ROAD_SEGMENTS[Math.floor(Math.random() * ROAD_SEGMENTS.length)];
    }
    candidates.sort((a, b) => a.dist - b.dist);
    const pool = Math.min(5, candidates.length);
    return candidates[Math.floor(Math.random() * pool)].seg;
  }

  private findActiveRoadSegment(x: number, z: number, horizontal: boolean): RoadSegment | null {
    for (const seg of ROAD_SEGMENTS) {
      if (horizontal && seg.axis !== 'x') continue;
      if (!horizontal && seg.axis !== 'z') continue;
      if (horizontal) {
        if (Math.abs(z - seg.coord) <= seg.width * 0.55 && x >= seg.start - 4 && x <= seg.end + 4) {
          return seg;
        }
      } else {
        if (Math.abs(x - seg.coord) <= seg.width * 0.55 && z >= seg.start - 4 && z <= seg.end + 4) {
          return seg;
        }
      }
    }
    return null;
  }

  private isInsideRoadTravelLane(x: number, z: number, margin = 0): RoadSegment | null {
    for (const seg of ROAD_SEGMENTS) {
      const halfLane = seg.width * 0.5 + margin;
      if (seg.axis === 'x') {
        if (Math.abs(z - seg.coord) < halfLane && x >= seg.start - 2 && x <= seg.end + 2) return seg;
      } else {
        if (Math.abs(x - seg.coord) < halfLane && z >= seg.start - 2 && z <= seg.end + 2) return seg;
      }
    }
    return null;
  }

  private ensureOffRoadSpot(
    x: number,
    z: number,
    yaw: number,
    spec: VehicleSpec
  ): { x: number; z: number } {
    let cx = x;
    let cz = z;
    for (let iter = 0; iter < 3; iter++) {
      const seg = this.isInsideRoadTravelLane(cx, cz, 0.9);
      if (!seg) break;
      const offsetDist = seg.width * 0.5 + 2.4;
      const currentSide = seg.axis === 'x' ? (cz >= seg.coord ? 1 : -1) : cx >= seg.coord ? 1 : -1;
      const candidates = [currentSide, -currentSide];
      let moved = false;
      for (const s of candidates) {
        const tx = seg.axis === 'x' ? cx : seg.coord + s * offsetDist;
        const tz = seg.axis === 'x' ? seg.coord + s * offsetDist : cz;
        if (this.world.isDeepWater(tx, tz)) continue;
        const col = this.resolveVehicleColliders(tx, tz, yaw, spec, this.world.groundHeightAt(tx, tz, 0));
        if (!col.hit && !this.isInsideRoadTravelLane(tx, tz, 0.2)) {
          cx = tx;
          cz = tz;
          moved = true;
          break;
        }
      }
      if (!moved) {
        if (seg.axis === 'x') cz = seg.coord + currentSide * offsetDist;
        else cx = seg.coord + currentSide * offsetDist;
      }
    }
    return { x: cx, z: cz };
  }

  /**
   * Evaluates a forward corridor shifted laterally by `latShift` (positive along right-hand normal `selfRx,selfRz`)
   * and returns true if no vehicles, walls, or water block the bypass path.
   */
  private isBypassCorridorClear(
    v: VehicleEntity,
    selfFx: number,
    selfFz: number,
    selfRx: number,
    selfRz: number,
    latShift: number,
    corridorLen: number
  ): boolean {
    const spec = VEHICLE_SPECS[v.kind];
    const halfW = spec.width * 0.5 + 0.55;
    const baseCx = v.x + selfRx * latShift;
    const baseCz = v.z + selfRz * latShift;

    // 1. Keep away from water and solid buildings/poles along the shifted corridor
    for (const d of [3.5, 9.0, 15.0, corridorLen]) {
      const px = baseCx + selfFx * d;
      const pz = baseCz + selfFz * d;
      if (this.world.isDeepWater(px, pz)) return false;
      const wallHit = this.resolveCircleColliders(px, pz, halfW * 0.72, true, v.y);
      if (wallHit.hit) return false;
    }

    // 2. Check all active vehicles for clearance (oriented bounding extent + oncoming closing safety)
    for (const other of this.vehicles) {
      if (other === v || !other.active) continue;
      const relX = other.x - baseCx;
      const relZ = other.z - baseCz;
      if (Math.abs(relX) > corridorLen + 14 || Math.abs(relZ) > corridorLen + 14) continue;
      const fwd = relX * selfFx + relZ * selfFz;
      const lat = Math.abs(relX * selfRx + relZ * selfRz);
      const oSpec = VEHICLE_SPECS[other.kind];
      const oFx = Math.sin(other.yaw);
      const oFz = Math.cos(other.yaw);
      const oRx = -oFz;
      const oRz = oFx;
      const oExtFwd =
        oSpec.length * 0.5 * Math.abs(oFx * selfFx + oFz * selfFz) +
        oSpec.width * 0.5 * Math.abs(oRx * selfFx + oRz * selfFz);
      const oExtLat =
        oSpec.length * 0.5 * Math.abs(oFx * selfRx + oFz * selfRz) +
        oSpec.width * 0.5 * Math.abs(oRx * selfRx + oRz * selfRz);

      if (lat >= halfW + oExtLat + 0.35) continue;
      const otherFwdSpd = other.vx * selfFx + other.vz * selfFz;
      // If vehicle is oncoming (moving towards us), require a much larger longitudinal clearance window
      const aheadLimit = otherFwdSpd < -2.5 ? corridorLen + 16 + oExtFwd : corridorLen + oExtFwd;
      if (fwd > -(spec.length * 0.5 + oExtFwd + 1.2) && fwd < aheadLimit) {
        return false;
      }
    }
    return true;
  }

  // Pixel-exact right-hand lane centers derived DIRECTLY from textures.ts stripe coordinates (512px canvas)!
  // Highway (3 lanes/side): median 276px, dashes 341px & 408px, edge 475px -> 0.1006 / 0.2314 / 0.3643 * width
  // Road/Ave/Bridge (2 lanes/side): yellow 264px, dash 384px, curb 498px -> 0.1309 / 0.3633 * width
  private getRightHandLaneOffset(seg: RoadSegment, dir: number, laneIdx: number): number {
    let dist = seg.width * 0.25;
    if (seg.kind === 'highway') {
      const idx = ((laneIdx % 3) + 3) % 3;
      const ratio = idx === 0 ? 0.1006 : idx === 1 ? 0.2314 : 0.3643;
      dist = seg.width * ratio;
    } else if (seg.kind === 'dirt') {
      dist = seg.width * 0.25;
    } else {
      // street (14m), avenue (16m), bridge (18m)
      const ratio = laneIdx % 2 === 0 ? 0.1309 : 0.3633;
      dist = seg.width * ratio;
    }
    // Right-hand rule in Three.js Y-up: +X (East) -> +Z; -X (West) -> -Z; +Z (South) -> -X; -Z (North) -> +X!
    return seg.axis === 'x' ? dir * dist : -dir * dist;
  }

  // Finds a valid perpendicular road segment at the current position to turn smoothly at L-corners & intersections!
  private findTurnDirectionAt(
    x: number,
    z: number,
    currHorizontal: boolean
  ): { dx: number; dz: number; seg: RoadSegment } | null {
    const options: { dx: number; dz: number; seg: RoadSegment }[] = [];
    for (const seg of ROAD_SEGMENTS) {
      if (currHorizontal && seg.axis !== 'z') continue;
      if (!currHorizontal && seg.axis !== 'x') continue;
      if (seg.kind === 'dirt') continue;
      const distCross = currHorizontal ? Math.abs(x - seg.coord) : Math.abs(z - seg.coord);
      if (distCross > 22) continue;
      const along = currHorizontal ? z : x;
      if (along < seg.start - 14 || along > seg.end + 14) continue;
      if (along + 28 < seg.end) {
        options.push({ dx: currHorizontal ? 0 : 1, dz: currHorizontal ? 1 : 0, seg });
      }
      if (along - 28 > seg.start) {
        options.push({ dx: currHorizontal ? 0 : -1, dz: currHorizontal ? -1 : 0, seg });
      }
    }
    if (options.length === 0) return null;
    return options[Math.floor(Math.random() * options.length)];
  }

  private streamTrafficVehicleNearPlayer(v: VehicleEntity): void {
    let seg = this.pickNearbyRoadSegment(false, false);
    let horizontal = seg.axis === 'x';
    let dir = Math.random() < 0.5 ? 1 : -1;
    let laneIdx = Math.random() < 0.55 ? 1 : 0;
    let nx = 0;
    let nz = 0;
    let foundClear = false;

    // Try up to 6 times to spawn in an open, un-congested spot (never stacking cars on top of each other!)
    for (let attempt = 0; attempt < 6; attempt++) {
      seg = attempt === 0 ? seg : this.pickNearbyRoadSegment(false, false);
      horizontal = seg.axis === 'x';
      dir = Math.random() < 0.5 ? 1 : -1;
      laneIdx = seg.kind === 'highway' ? attempt % 3 : attempt % 2;
      const laneOffset = this.getRightHandLaneOffset(seg, dir, laneIdx);
      const alongRef = horizontal ? this.px : this.pz;
      const alongSign = Math.random() < 0.5 ? 1 : -1;
      const alongDist = 42 + Math.random() * 88;
      const minAlong = seg.start + 26;
      const maxAlong = seg.end - 26;
      const rawAlong = alongRef + alongSign * alongDist;
      const clampedAlong =
        minAlong < maxAlong ? THREE.MathUtils.clamp(rawAlong, minAlong, maxAlong) : (seg.start + seg.end) * 0.5;
      nx = horizontal ? clampedAlong : seg.coord + laneOffset;
      nz = horizontal ? seg.coord + laneOffset : clampedAlong;
      let blocked = false;
      for (const other of this.vehicles) {
        if (other === v || !other.active) continue;
        if (Math.hypot(other.x - nx, other.z - nz) < 16) {
          blocked = true;
          break;
        }
      }
      if (!blocked && Math.hypot(nx - this.px, nz - this.pz) > 28) {
        foundClear = true;
        break;
      }
    }
    if (!foundClear) {
      // Fall back cleanly along midpoint of current segment
      const laneOffset = this.getRightHandLaneOffset(seg, dir, laneIdx);
      const midAlong = (seg.start + seg.end) * 0.5;
      nx = horizontal ? midAlong : seg.coord + laneOffset;
      nz = horizontal ? seg.coord + laneOffset : midAlong;
    }

    const ny = Math.max(0, this.world.groundHeightAt(nx, nz, 0));
    const dx = horizontal ? dir : 0;
    const dz = horizontal ? 0 : dir;
    v.x = nx;
    v.z = nz;
    v.y = ny;
    v.vy = 0;
    v.angularVel = 0;
    v.steerAngle = 0;
    v.pitchAngle = 0;
    v.rollAngle = 0;
    v.rollVel = 0;
    v.pitchVel = 0;
    v.isInverted = false;
    v.airborne = false;
    v.mudSink = 0;
    v.suspOffset = 0;
    v.suspVel = 0;
    v.trafficDir = { dx, dz };
    v.trafficLaneIdx = laneIdx;
    v.trafficStuckTimer = 0;
    v.trafficTurnCooldown = 1.5;
    v.trafficBypassOffset = 0;
    v.trafficBypassTimer = 0;
    v.trafficReverseTimer = 0;
    v.abandonedOnRoadTimer = 0;
    v.yaw = Math.atan2(dx, dz);
    const initSpeed = (seg.kind === 'highway' ? 16 : 10.5) * v.trafficCruiseScale;
    v.trafficSpeed = initSpeed;
    v.vx = dx * initSpeed;
    v.vz = dz * initSpeed;
    v.hasDriver = true;
    if (v.rig.driverMesh) v.rig.driverMesh.visible = true;

    const zone = this.world.zoneProfileAt(nx, nz);
    const paint = v.isPolice ? 0x111827 : this.pickZoneVehicleColor(zone);
    this.resetVehicleDamage(v, paint);
    v.rig.root.position.set(v.x, v.y, v.z);
    v.rig.root.rotation.set(0, v.yaw, 0);
  }

  private streamPedNearPlayer(p: PedEntity): void {
    const seg = this.pickNearbyRoadSegment(true, false);
    const horizontal = seg.axis === 'x';
    const sideSign = Math.random() < 0.5 ? 1 : -1;
    const sidewalkOffset = sideSign * (seg.width * 0.5 + seg.sidewalk * 0.5);
    const alongRef = horizontal ? this.px : this.pz;
    const alongSign = Math.random() < 0.5 ? 1 : -1;
    const alongDist = 18 + Math.random() * 46;
    const minAlong = seg.start + 12;
    const maxAlong = seg.end - 12;
    const clampedAlong =
      minAlong < maxAlong
        ? THREE.MathUtils.clamp(alongRef + alongSign * alongDist, minAlong, maxAlong)
        : (seg.start + seg.end) * 0.5;

    const nx = horizontal ? clampedAlong : seg.coord + sidewalkOffset;
    const nz = horizontal ? seg.coord + sidewalkOffset : clampedAlong;
    const col = this.resolveCircleColliders(nx, nz, 0.45, false, this.world.groundHeightAt(nx, nz, 0));
    p.x = col.x;
    p.z = col.z;
    p.y = Math.max(0, this.world.groundHeightAt(p.x, p.z, 0));
    const dir = Math.random() < 0.5 ? 1 : -1;
    p.dirX = horizontal ? dir : 0;
    p.dirZ = horizontal ? 0 : dir;
    p.yaw = Math.atan2(p.dirX, p.dirZ);
    p.speed = 1.85 + Math.random() * 0.75;
    p.aiState = Math.random() < 0.14 ? 'idle_look' : 'walk';
    p.stateTimer = 2 + Math.random() * 4;
    this.applyZonePedOutfit(p, p.x, p.z);
  }

  private updatePlayerOnFoot(dt: number): void {
    if (this.sprintTackleCooldown > 0) this.sprintTackleCooldown -= dt;

    // Realistic tumble & slide recovery when knocked down by a moving car!
    if (this.playerKnockbackTimer > 0) {
      this.playerKnockbackTimer -= dt;
      this.playerSpeedFoot = 0;
      this.pvy -= 22 * dt;
      const nx = this.px + this.playerKbVx * dt;
      const nz = this.pz + this.playerKbVz * dt;
      const kcol = this.resolveCircleColliders(nx, nz, 0.44, false, this.py);
      this.px = kcol.x;
      this.pz = kcol.z;
      if (kcol.hit) {
        this.playerKbVx *= -0.3;
        this.playerKbVz *= -0.3;
      }
      this.py += this.pvy * dt;
      const floorY = this.world.groundHeightAt(this.px, this.pz, this.py);
      if (this.py <= floorY) {
        if (this.pvy < -4.5) {
          this.spawnSmokePuff(this.px, floorY + 0.15, this.pz, 0xd4d4d8, 0.4, 0.48);
          this.audio.playPunch();
        }
        this.py = floorY;
        this.pvy = this.pvy < -5 ? -this.pvy * 0.22 : 0;
        this.playerKbVx *= Math.exp(-7.5 * dt);
        this.playerKbVz *= Math.exp(-7.5 * dt);
        this.pGrounded = true;
      } else {
        this.playerKbVx *= Math.exp(-1.4 * dt);
        this.playerKbVz *= Math.exp(-1.4 * dt);
        this.pGrounded = false;
      }

      this.protagonist.root.rotation.order = 'YXZ';
      const targetTilt = this.playerKnockbackTimer > 0.22 ? Math.PI * 0.46 * this.playerTumbleSign : 0;
      this.protagonist.root.rotation.x = THREE.MathUtils.damp(this.protagonist.root.rotation.x, targetTilt, 10, dt);
      this.protagonist.root.rotation.y = this.pyaw;
      this.protagonist.root.position.set(this.px, this.py + (targetTilt !== 0 ? 0.15 : 0), this.pz);
      animateCharacter(this.protagonist, 0.08, this.pGrounded, 0, 'fist', this.elapsed, false);
      return;
    }
    this.protagonist.root.rotation.x = THREE.MathUtils.damp(this.protagonist.root.rotation.x, 0, 12, dt);

    // While dancing in Guitar Hero rhythm mode, arrow/WASD keys hit notes instead of canceling dance
    if (this.isDancing) {
      this.playerSpeedFoot = 0;
      this.protagonist.root.position.set(this.px, this.py, this.pz);
      this.protagonist.root.rotation.y = this.pyaw;
      animateCharacter(
        this.protagonist,
        0,
        true,
        0,
        this.weapon,
        this.elapsed,
        true
      );
      return;
    }

    let jx = this.input.moveX;
    let jy = this.input.moveY;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) jx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) jx += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) jy += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) jy -= 1;

    const mag = Math.hypot(jx, jy);
    if (mag > 1) {
      jx /= mag;
      jy /= mag;
    }

    const inDeepWater = this.world.isDeepWater(this.px, this.pz);
    this.isSwimming = inDeepWater;
    const aiming = !inDeepWater && this.isAimingActive();
    const maxStam = this.getMaxStamina();
    const wantsSprint =
      !aiming && (this.input.sprint || this.keys['ShiftLeft'] || this.keys['ShiftRight']);
    const isMoving = mag > 0.08;
    const sprinting = wantsSprint && isMoving && !this.staminaExhausted && this.stamina > 0.5;
    this.isSprintingFoot = sprinting;

    // Finite stamina system: regular walking recovers stamina; sprinting drains it (scaled by Gym stamina level!)
    if (sprinting) {
      const drainRate = inDeepWater ? 24 : 20;
      const lvlDiscount = 1 - (this.playerStats.staminaLevel - 1) * 0.045;
      this.stamina = Math.max(0, this.stamina - drainRate * lvlDiscount * dt);
      if (this.stamina <= 0) {
        this.staminaExhausted = true;
        this.showToast('Вы выдохлись! Переход на шаг.');
      }
    } else {
      const regenRate = isMoving ? (inDeepWater ? 7 : 12) : 22;
      this.stamina = Math.min(maxStam, this.stamina + regenRate * dt);
      if (this.staminaExhausted && this.stamina >= maxStam * 0.24) {
        this.staminaExhausted = false;
      }
    }

    const speed = isMoving
      ? inDeepWater
        ? sprinting
          ? 7.6
          : 4.1
        : aiming
        ? 3.8
        : sprinting
        ? 10.6
        : 4.9 // Distinct comfortable regular walk speed!
      : 0;
    this.playerSpeedFoot = speed;

    if (aiming) {
      const aimYaw = this.camYaw + Math.PI;
      let diff = aimYaw - this.pyaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.pyaw += diff * Math.min(1, dt * 18);
    }

    if (mag > 0.08) {
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const moveDirX = fwdX * jy + rightX * jx;
      const moveDirZ = fwdZ * jy + rightZ * jx;
      const moveLen = Math.max(0.001, Math.hypot(moveDirX, moveDirZ));
      const nx = moveDirX / moveLen;
      const nz = moveDirZ / moveLen;
      this.playerMoveDirX = nx;
      this.playerMoveDirZ = nz;

      if (!aiming) {
        const targetYaw = Math.atan2(nx, nz);
        let diff = targetYaw - this.pyaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.pyaw += diff * Math.min(1, dt * (inDeepWater ? 7.5 : 12));
      }

      const nextX = this.px + nx * speed * dt;
      const nextZ = this.pz + nz * speed * dt;
      const res = this.resolveCircleColliders(nextX, nextZ, 0.44, false, this.py);
      this.px = res.x;
      this.pz = res.z;
    }

    const maxOxy = this.getMaxOxygen();
    if (inDeepWater) {
      const waterY = this.world.getWaterSurfaceY(this.px, this.pz, this.elapsed);
      const surfaceY = waterY - 0.85;
      const wantDive = this.input.dive || this.keys['KeyC'] || this.keys['ControlLeft'];
      const wantSurface = this.input.jump || this.keys['Space'];
      if (wantDive) {
        this.py = Math.max(-6.8, this.py - (sprinting ? 4.2 : 3.0) * dt);
      } else if (wantSurface) {
        this.py = Math.min(surfaceY, this.py + 4.4 * dt);
      } else if (this.py < surfaceY - 0.35) {
        // Gentle buoyancy keeps diver submerged unless pressing Space to surface
        this.py = Math.min(surfaceY, this.py + 0.12 * dt);
      } else {
        this.py = THREE.MathUtils.damp(this.py, surfaceY, 8.5, dt);
      }
      this.isUnderwater = this.py < waterY - 1.5;

      if (this.isUnderwater) {
        const drainOxy = 10.5 * (sprinting ? 1.35 : 1.0);
        this.oxygen = Math.max(0, this.oxygen - drainOxy * dt);
        // Lung capacity automatically trains and levels up while diving underwater!
        this.gainPlayerStatXp('oxygen', 4.5 * dt);
        if (this.oxygen <= 0) {
          this.drownTickTimer -= dt;
          if (this.drownTickTimer <= 0) {
            this.drownTickTimer = 0.85;
            this.takeDamage(8, true);
            this.showToast('Кончился кислород! Всплывайте [Прыжок]!');
          }
        }
        if (Math.random() < 0.24) {
          this.spawnSmokePuff(this.px, this.py + 1.35, this.pz, 0xbae6fd, 0.16, 0.45);
        }
      } else {
        this.oxygen = Math.min(maxOxy, this.oxygen + 36 * dt);
        this.drownTickTimer = 0.4;
      }

      this.pvy = 0;
      this.pGrounded = false;
      this.wasGrounded = false;
      if (speed > 0.8 && !this.isUnderwater) {
        this.footstepTimer -= dt;
        if (this.footstepTimer <= 0) {
          this.audio.playFootstep(sprinting, true);
          this.footstepTimer = sprinting ? 0.36 : 0.52;
        }
      } else {
        this.footstepTimer = Math.min(this.footstepTimer, 0.08);
      }
      if (!this.isUnderwater && speed > 1.2 && Math.random() < 0.28) {
        this.spawnSmokePuff(
          this.px - this.playerMoveDirX * 0.6,
          waterY + 0.08,
          this.pz - this.playerMoveDirZ * 0.6,
          0xe0f2fe,
          0.26,
          0.38
        );
      }
    } else {
      this.isUnderwater = false;
      this.oxygen = Math.min(maxOxy, this.oxygen + 50 * dt);
      this.drownTickTimer = 0.4;
      const wantJump = this.input.jump || this.keys['Space'];
      if (wantJump && this.pGrounded) {
        if (this.isDancing) this.stopDance();
        this.pvy = 8.4;
        this.pGrounded = false;
        this.input.jump = false;
      }
      this.pvy -= 22 * dt;
      this.py += this.pvy * dt;
      const floorY = this.world.groundHeightAt(this.px, this.pz, this.py);
      if (this.py <= floorY) {
        this.py = floorY;
        this.pvy = 0;
        this.pGrounded = true;
      }
      if (!this.wasGrounded && this.pGrounded) {
        this.audio.playFootstep(true, false);
        this.footstepTimer = 0.22;
      }
      this.wasGrounded = this.pGrounded;
      if (this.pGrounded && speed > 0.7) {
        this.footstepTimer -= dt;
        if (this.footstepTimer <= 0) {
          this.audio.playFootstep(sprinting, false);
          this.footstepTimer = sprinting ? 0.27 : 0.43;
        }
      } else {
        this.footstepTimer = Math.min(this.footstepTimer, 0.08);
      }
    }

    // Check Enterable Buildings, Multi-Floor Skyscraper Visibility & Interactive Shops!
    this.insideBuildingName = null;
    this.activeShopType = null;
    this.activeShopName = null;
    for (const b of this.world.buildings) {
      const inside =
        this.px >= b.minX && this.px <= b.maxX && this.pz >= b.minZ && this.pz <= b.maxZ;
      b.upperGroup.visible = !inside;
      if (b.skyFloorGroups) {
        for (const fg of b.skyFloorGroups) {
          fg.group.visible = inside && this.py >= fg.minY;
        }
      }
      const nearDoorPad =
        Boolean(b.serviceType) &&
        Math.abs(this.px - b.centerX) <= 3.0 &&
        this.pz >= b.maxZ - 0.5 &&
        this.pz <= b.maxZ + 3.6;
      if (inside) {
        const floorNum = b.isSkyscraper ? Math.min(3, Math.floor((this.py + 0.9) / 4.0) + 1) : 1;
        this.insideBuildingName = b.isSkyscraper ? `${b.name} · ${floorNum} эт.` : b.name;
      }
      if ((inside || nearDoorPad) && b.serviceType) {
        this.activeShopType = b.serviceType;
        this.activeShopName = b.name;
      }
    }

    this.protagonist.root.position.set(this.px, this.py, this.pz);
    this.protagonist.root.rotation.y = this.pyaw;

    animateCharacter(
      this.protagonist,
      speed / (inDeepWater ? 7.4 : 10.6),
      this.pGrounded,
      this.attackTimer,
      this.weapon,
      this.elapsed,
      this.isDancing,
      aiming,
      this.camPitch,
      this.isSwimming
    );

    if (this.input.attack && !this.isSwimming) {
      this.triggerAttack();
    }
  }

  private updatePlayerVehicle(dt: number): void {
    const v = this.currentVehicle!;
    const spec = VEHICLE_SPECS[v.kind];

    // Ensure all building roofs stay visible while driving outside
    for (const b of this.world.buildings) {
      b.upperGroup.visible = true;
      if (b.skyFloorGroups) {
        for (const fg of b.skyFloorGroups) fg.group.visible = false;
      }
    }
    this.insideBuildingName = null;
    this.activeShopType = null;
    this.activeShopName = null;

    let throttle = this.input.throttle;
    let brake = this.input.brake;
    let steer = this.input.steer;
    const handbrake = this.input.handbrake || this.keys['Space'];

    if (this.keys['KeyW'] || this.keys['ArrowUp']) throttle = 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) brake = 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) steer -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) steer += 1;
    steer = THREE.MathUtils.clamp(steer, -1, 1);

    if (this.input.horn) {
      this.audio.playHorn(this.getHornProfile(v));
      this.input.horn = false;
    }

    // Dedicated Rideable Skateboard Physics (snappy carving, ollie jumps, ramp launches & visible rider!)
    if (isSkateboardKind(v.kind)) {
      this.isSwimming = false;
      const fwdX = Math.sin(v.yaw);
      const fwdZ = Math.cos(v.yaw);
      let vFwd = v.vx * fwdX + v.vz * fwdZ;
      const maxSpd = spec.maxSpeed;
      const groundAt = this.world.groundHeightAt(v.x, v.z, v.y);
      const onGround = v.y <= groundAt + 0.14 && v.vy <= 0.8;

      if (onGround) {
        if (throttle > 0.05) {
          vFwd += spec.accel * throttle * dt;
        } else if (brake > 0.05) {
          vFwd = vFwd > 0.6 ? vFwd - 14.0 * brake * dt : vFwd - 5.0 * brake * dt;
        } else {
          // Smooth urethane wheel coasting drag
          vFwd *= Math.exp(-0.55 * dt);
        }
        vFwd = THREE.MathUtils.clamp(vFwd, -5.5, maxSpd);
        const turnRate = spec.turnSpeed * (0.45 + 0.55 * Math.min(1, Math.abs(vFwd) / 5.5));
        v.yaw -= steer * turnRate * dt;
      } else {
        // Gentle mid-air spin carving while doing an ollie or ramp launch
        v.yaw -= steer * 2.2 * dt;
      }

      // Ollie / Jump!
      if ((this.input.jump || this.keys['Space']) && onGround) {
        v.vy = 7.4 + Math.min(2.2, Math.abs(vFwd) * 0.1);
        this.input.jump = false;
        this.audio.playFootstep(true, false);
      }

      const nfx = Math.sin(v.yaw);
      const nfz = Math.cos(v.yaw);
      v.vx = nfx * vFwd;
      v.vz = nfz * vFwd;

      const candX = THREE.MathUtils.clamp(v.x + v.vx * dt, -1040, 1880);
      const candZ = THREE.MathUtils.clamp(v.z + v.vz * dt, -980, 980);
      const col = this.resolveCircleColliders(candX, candZ, 0.36, true, v.y);
      v.x = col.x;
      v.z = col.z;
      if (col.hit) {
        v.vx *= 0.25;
        v.vz *= 0.25;
      }

      const nextGround = this.world.groundHeightAt(v.x, v.z, v.y);
      // Natural launch off Skate Park & beach ramps when riding fast!
      const rampProg = this.world.getStuntRampProgress(v.x, v.z);
      if (rampProg !== null && rampProg > 0.84 && vFwd > 6.5 && v.vy < 4.5) {
        v.vy = Math.min(10.5, 4.6 + vFwd * 0.34);
      }

      if (v.y > nextGround + 0.04 || v.vy > 0) {
        v.vy -= 19.5 * dt;
        v.y += v.vy * dt;
        if (v.y <= nextGround) {
          v.y = nextGround;
          v.vy = 0;
        }
      } else {
        v.y = nextGround;
        v.vy = 0;
      }

      // Drop into swimming automatically if riding into deep water
      if (this.world.isDeepWater(v.x, v.z) && v.y < 0.2) {
        this.currentVehicle = null;
        this.protagonist.root.visible = true;
        this.showToast('Скейт остался на берегу!');
        v.x -= nfx * 2.5;
        v.z -= nfz * 2.5;
        v.vx = 0;
        v.vz = 0;
        v.rig.root.position.set(v.x, this.world.groundHeightAt(v.x, v.z, 0), v.z);
        return;
      }

      const frontY = this.world.groundHeightAt(v.x + nfx * 0.38, v.z + nfz * 0.38, v.y);
      const rearY = this.world.groundHeightAt(v.x - nfx * 0.38, v.z - nfz * 0.38, v.y);
      const slopePitch = v.y <= nextGround + 0.14 ? Math.atan2(rearY - frontY, 0.76) : -THREE.MathUtils.clamp(v.vy * 0.06, -0.45, 0.45);
      v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, slopePitch, 12, dt);
      v.rollAngle = THREE.MathUtils.damp(v.rollAngle, steer * Math.min(1, Math.abs(vFwd) / 8) * 0.26, 10, dt);

      v.rig.root.position.set(v.x, v.y, v.z);
      v.rig.root.rotation.order = 'YXZ';
      v.rig.root.rotation.set(v.pitchAngle, v.yaw, v.rollAngle);
      for (const w of v.rig.wheels) w.rotation.x += (vFwd / 0.052) * dt;

      // Visible player rider standing sideways on the skateboard deck!
      this.px = v.x;
      this.py = v.y + 0.14;
      this.pz = v.z;
      this.pyaw = v.yaw;
      this.protagonist.root.visible = true;
      this.protagonist.root.position.set(v.x, v.y + 0.14, v.z);
      this.protagonist.root.rotation.order = 'YXZ';
      this.protagonist.root.rotation.set(v.pitchAngle * 0.5, v.yaw - Math.PI * 0.38, v.rollAngle * 0.85);
      animateCharacter(this.protagonist, Math.abs(vFwd) * 0.04, false, 0, 'fist', this.elapsed);

      if (!this.cameraDragging && Math.abs(vFwd) > 1.8) {
        const targetCamYaw = v.yaw + Math.PI;
        let diff = targetCamYaw - this.camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.camYaw += diff * Math.min(1, dt * 3.5);
      }
      this.headlightSpot.intensity = 0;
      return;
    }

    // Dedicated Realistic Watercraft Buoyancy & Wake Physics (speedboats, motorboats, jetskis)
    if (isBoatKind(v.kind)) {
      this.isSwimming = false;
      const fwdX = Math.sin(v.yaw);
      const fwdZ = Math.cos(v.yaw);
      const rightX = -Math.cos(v.yaw);
      const rightZ = Math.sin(v.yaw);
      let vForward = v.vx * fwdX + v.vz * fwdZ;
      let vLateral = v.vx * rightX + v.vz * rightZ;

      if (v.maxFuel > 0) {
        if (v.fuelLeaking && v.fuel > 0) {
          v.fuel = Math.max(0, v.fuel - 2.2 * dt);
        }
        if (!v.wrecked && !v.engineStalled && (throttle > 0.05 || brake > 0.05)) {
          v.fuel = Math.max(0, v.fuel - spec.fuelBurnPerSec * (0.25 + 0.9 * Math.max(throttle, brake * 0.4)) * dt);
        }
        if (v.fuel <= 0) {
          v.fuel = 0;
          if (!v.engineStalled) {
            v.engineStalled = true;
            this.showToast('Топливо в лодке закончилось!');
          }
          throttle = 0;
        }
      }

      const maxSpd = spec.maxSpeed;
      const spdFrac = Math.min(1.05, Math.abs(vForward) / Math.max(1, maxSpd));
      const waterDrag =
        ((vForward * Math.abs(vForward)) / Math.max(1, maxSpd * maxSpd)) * spec.accel * 0.72;
      if (throttle > 0.05 && !v.wrecked && !v.engineStalled) {
        const boatTorque = 1.0 - 0.35 * spdFrac * spdFrac;
        vForward += (spec.accel * boatTorque - Math.max(0, waterDrag)) * throttle * dt;
      } else if (brake > 0.05) {
        if (vForward > 1.0) vForward -= (spec.accel * 1.3 + 2.2) * brake * dt;
        else if (!v.wrecked && !v.engineStalled) vForward -= Math.min(3.5, spec.accel * 0.6) * brake * dt;
      } else {
        vForward *= Math.exp(-0.92 * dt);
      }
      if (handbrake) vForward *= Math.exp(-2.4 * dt);
      vForward = THREE.MathUtils.clamp(vForward, -spec.maxSpeed * 0.28, maxSpd);
      vLateral *= Math.exp(-3.4 * dt);

      const absFwd = Math.abs(vForward);
      const turnEff = THREE.MathUtils.clamp(0.45 + absFwd / 12, 0.45, 1.12);
      const targetAngular = -steer * spec.turnSpeed * turnEff * (vForward >= -0.2 ? 1 : -1);
      v.angularVel = THREE.MathUtils.damp(v.angularVel, targetAngular, 7.2, dt);
      v.yaw += v.angularVel * dt;

      const nfx = Math.sin(v.yaw);
      const nfz = Math.cos(v.yaw);
      const nrx = -Math.cos(v.yaw);
      const nrz = Math.sin(v.yaw);
      v.vx = nfx * vForward + nrx * vLateral;
      v.vz = nfz * vForward + nrz * vLateral;

      const candX = THREE.MathUtils.clamp(v.x + v.vx * dt, -1060, 1900);
      const candZ = THREE.MathUtils.clamp(v.z + v.vz * dt, -1000, 1000);
      const col = this.resolveCircleColliders(candX, candZ, spec.width * 0.65, true);
      if (!col.hit && this.world.isDeepWater(col.x, col.z)) {
        v.x = col.x;
        v.z = col.z;
      } else if (this.world.isDeepWater(candX, v.z)) {
        v.x = candX;
        v.vz *= -0.25;
      } else if (this.world.isDeepWater(v.x, candZ)) {
        v.z = candZ;
        v.vx *= -0.25;
      } else {
        v.vx *= -0.2;
        v.vz *= -0.2;
      }

      const waterY = this.world.getWaterSurfaceY(v.x, v.z, this.elapsed);
      const wavePitch =
        (this.world.getWaterSurfaceY(v.x + nfx * 2.2, v.z + nfz * 2.2, this.elapsed) - waterY) * 0.14;
      const waveRoll =
        (this.world.getWaterSurfaceY(v.x + nrx * 1.6, v.z + nrz * 1.6, this.elapsed) - waterY) * 0.16;
      const bowLift = -THREE.MathUtils.clamp(vForward / maxSpd, 0, 1) * (v.kind === 'jetski' ? 0.14 : 0.09);
      const bankRoll = steer * Math.min(1, absFwd / 14) * (v.kind === 'jetski' ? 0.28 : 0.14);

      v.y = THREE.MathUtils.damp(v.y, waterY, 9.5, dt);
      v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, wavePitch + bowLift, 7, dt);
      v.rollAngle = THREE.MathUtils.damp(v.rollAngle, waveRoll + bankRoll, 7, dt);

      // Foam wake spray behind stern
      if (absFwd > 2.6 && Math.random() < 0.68) {
        const sternX = v.x - nfx * (spec.length * 0.52);
        const sternZ = v.z - nfz * (spec.length * 0.52);
        this.spawnSmokePuff(sternX + nrx * 0.6, waterY + 0.12, sternZ + nrz * 0.6, 0xe0f2fe, 0.36, 0.55);
        this.spawnSmokePuff(sternX - nrx * 0.6, waterY + 0.12, sternZ - nrz * 0.6, 0xf0f9ff, 0.36, 0.55);
      }

      v.rig.root.position.set(v.x, v.y, v.z);
      v.rig.root.rotation.order = 'YXZ';
      v.rig.root.rotation.y = v.yaw;
      v.rig.root.rotation.x = v.pitchAngle;
      v.rig.root.rotation.z = v.rollAngle;

      this.px = v.x;
      this.py = v.y + 0.4;
      this.pz = v.z;
      this.pyaw = v.yaw;

      if (!this.cameraDragging && absFwd > 2.2) {
        const targetCamYaw = v.yaw + Math.PI;
        let diff = targetCamYaw - this.camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.camYaw += diff * Math.min(1, dt * 2.8);
      }

      if ((this.settings.timeOfDay === 'night' || this.settings.timeOfDay === 'sunset') && !v.wrecked) {
        this.headlightSpot.intensity = this.settings.timeOfDay === 'night' ? 76 : 28;
        this.headlightSpot.position.set(v.x + nfx * 2.2, v.y + 1.2, v.z + nfz * 2.2);
        this.headlightSpot.target.position.set(v.x + nfx * 22, v.y, v.z + nfz * 22);
      } else {
        this.headlightSpot.intensity = 0;
      }
      return;
    }

    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);
    // Right-hand side vector in Three.js Y-up space (fwd × up = (-cos(yaw), 0, sin(yaw)))
    const rightX = -Math.cos(v.yaw);
    const rightZ = Math.sin(v.yaw);

    // Decompose world velocity into forward & lateral components
    let vForward = v.vx * fwdX + v.vz * fwdZ;
    let vLateral = v.vx * rightX + v.vz * rightZ;

    if (v.maxFuel > 0) {
      if (v.fuelLeaking && v.fuel > 0) {
        v.fuel = Math.max(0, v.fuel - 2.2 * dt);
        v.fuelLeakTimer += dt;
        if (v.fuelLeakTimer > 0.16) {
          v.fuelLeakTimer = 0;
          this.spawnSmokePuff(
            v.x - fwdX * spec.length * 0.32 - rightX * spec.width * 0.25,
            v.y + 0.18,
            v.z - fwdZ * spec.length * 0.32 - rightZ * spec.width * 0.25,
            0x78350f,
            0.22,
            0.35
          );
        }
      }
      if (!v.wrecked && !v.engineStalled && (throttle > 0.05 || brake > 0.05)) {
        v.fuel = Math.max(
          0,
          v.fuel - spec.fuelBurnPerSec * (0.28 + 0.95 * Math.max(throttle, brake * 0.35)) * dt
        );
      }
      if (v.fuel <= 0) {
        v.fuel = 0;
        if (!v.engineStalled) {
          v.engineStalled = true;
          this.showToast('Бензин закончился! Заедьте на АЗС или купите канистру!');
        }
        throttle = 0;
      }
    }

    const flatFrontCount = (v.tires[0] ? 0 : 1) + (v.tires[1] ? 0 : 1);
    const flatRearCount = (v.tires[2] ? 0 : 1) + (v.tires[3] ? 0 : 1);
    const flatTotal = flatFrontCount + flatRearCount;
    const tireSpeedMult =
      flatTotal === 0 ? 1.0 : flatTotal === 1 ? 0.84 : flatTotal === 2 ? 0.65 : 0.45;

    const massKg = spec.mass;
    const weightInertia = THREE.MathUtils.clamp(Math.sqrt(1500 / massKg), 0.45, 1.08);
    const damagePerf = v.wrecked ? 0 : 0.65 + 0.35 * (v.hp / Math.max(1, v.maxHp));

    const maxSpd = spec.maxSpeed * damagePerf * tireSpeedMult;
    const baseAccel = spec.accel * damagePerf * (v.engineStalled ? 0 : flatTotal > 1 ? 0.72 : 1.0);

    // Sample road/off-road/puddle/mud surface & check airborne status before physics integration
    const preGroundY = this.world.groundHeightAt(v.x, v.z, v.y);
    const prevY = v.y;
    const surf = this.world.getSurfaceAt(v.x, v.z, this.roadWetness);
    const prevSurface = v.surfaceType;
    v.surfaceType = surf.surface;

    const isOffroader =
      v.kind === 'suv' || v.kind === 'army_truck' || v.kind === 'omon_van' || v.kind === 'army_tank';
    const preAbsFwd = Math.abs(vForward);
    const hydroplaning = surf.surface === 'puddle' && preAbsFwd > 13.0;
    const mu =
      surf.surface === 'dry'
        ? 0.88
        : surf.surface === 'wet'
          ? 0.48
          : surf.surface === 'dirt'
            ? isOffroader
              ? 0.74
              : 0.6
            : surf.surface === 'mud'
              ? isOffroader
                ? 0.52
                : 0.34
              : hydroplaning
                ? 0.1
                : 0.42;

    // Tripped rollover impulse when skidding sideways out of a puddle onto high-friction ground
    if (
      !v.airborne &&
      !v.isInverted &&
      prevSurface === 'puddle' &&
      surf.surface !== 'puddle' &&
      Math.abs(vLateral) > 7.5
    ) {
      v.rollVel += Math.sign(vLateral) * Math.min(3.4, (Math.abs(vLateral) - 6.0) * 0.36);
    }

    const isAirborneNow = v.airborne && v.y > preGroundY + 0.16;

    // Smooth throttle pedal response (prevents jerky instant 0 -> 100% torque snap)
    this.playerThrottleSmooth = THREE.MathUtils.damp(
      this.playerThrottleSmooth,
      throttle,
      throttle > 0.05 ? 6.5 : 10.0,
      dt
    );

    // Real-world 6-speed gearbox with downshift hysteresis + ICE torque band + v^2 aero drag
    const speedFrac = Math.min(1.05, Math.max(0, vForward) / Math.max(1, maxSpd));
    const gearBounds = [0, 0.16, 0.34, 0.52, 0.70, 0.86, 1.05];
    if (this.playerGear < 6 && speedFrac >= gearBounds[this.playerGear] && throttle > 0.25 && vForward > 3.0) {
      this.playerGear += 1;
      this.playerShiftTimer = 0.13;
    } else if (this.playerGear > 1 && speedFrac < gearBounds[this.playerGear - 1] - 0.04) {
      this.playerGear -= 1;
    }
    if (this.playerShiftTimer > 0) {
      this.playerShiftTimer = Math.max(0, this.playerShiftTimer - dt);
    }

    const gMin = gearBounds[this.playerGear - 1];
    const gMax = gearBounds[this.playerGear];
    const rpmFrac = THREE.MathUtils.clamp((speedFrac - gMin) / Math.max(0.08, gMax - gMin), 0, 1);
    const rpmTorque = 0.74 + 0.26 * Math.sin(rpmFrac * Math.PI * 0.85);
    const gearPowerFade = 1.0 / (1.0 + 0.22 * speedFrac + 0.14 * speedFrac * speedFrac);
    const shiftMult = this.playerShiftTimer > 0 ? 0.22 : 1.0;

    const dragCoef =
      v.kind === 'sports'
        ? 0.24
        : v.kind === 'suv' ||
            v.kind === 'omon_van' ||
            v.kind === 'army_truck' ||
            v.kind === 'ambulance' ||
            v.kind === 'army_tank'
          ? 0.32
          : 0.28;
    const aeroDrag =
      ((vForward * Math.abs(vForward)) / Math.max(1, maxSpd * maxSpd)) * baseAccel * dragCoef;
    const mudDragMult =
      surf.surface === 'mud'
        ? isOffroader
          ? 2.1
          : 5.2
        : surf.surface === 'puddle'
          ? 1.85
          : surf.surface === 'dirt'
            ? 1.45
            : 1.0;
    const rollingResist = (vForward > 0.15 ? 0.22 + 0.1 * speedFrac : 0) * mudDragMult;

    let accelInput = 0;
    if (v.isInverted) {
      // Inverted roof-slide friction; holding Space recovers upright
      vForward *= Math.exp(-1.75 * dt);
      vLateral *= Math.exp(-1.75 * dt);
      if (handbrake) {
        this.flipHoldTimer += dt;
        if (this.flipHoldTimer >= 0.42) {
          this.flipHoldTimer = 0;
          this.flipCurrentVehicle();
        }
      } else {
        this.flipHoldTimer = 0;
      }
    } else if (isAirborneNow) {
      // Pure 3D ballistic projectile inertia while airborne (no mid-air throttle/brake acceleration)
      vForward *= Math.exp(-0.06 * dt);
      vLateral *= Math.exp(-0.06 * dt);
      this.flipHoldTimer = 0;
    } else {
      this.flipHoldTimer = 0;
      const driveTraction = THREE.MathUtils.clamp(0.32 + mu * 0.78, 0.28, 1.0);
      const brakeGripScale = THREE.MathUtils.clamp(mu / 0.82, 0.22, 1.08);
      if (throttle > 0.05 && !v.wrecked && !v.engineStalled) {
        const tractive = baseAccel * rpmTorque * gearPowerFade * shiftMult * this.playerThrottleSmooth * driveTraction;
        const netAccel = tractive - Math.max(0, aeroDrag) - rollingResist;
        vForward += netAccel * dt;
        accelInput = this.playerThrottleSmooth * shiftMult;
      } else if (brake > 0.05) {
        if (vForward > 0.8) {
          const brakeDecel = (8.4 + 2.4 * weightInertia) * brakeGripScale;
          vForward = Math.max(0, vForward - brakeDecel * brake * dt);
          accelInput = -brake;
        } else if (!v.wrecked && !v.engineStalled) {
          const revAccel = 3.4 * weightInertia * driveTraction;
          vForward -= revAccel * brake * dt;
          accelInput = -brake * 0.4;
        }
      } else {
        const coastDecel =
          (0.42 + 0.22 * weightInertia) * mudDragMult * (vForward >= 0 ? 1 : -1) + aeroDrag * 0.45;
        if (Math.abs(vForward) <= Math.abs(coastDecel * dt)) vForward = 0;
        else vForward -= coastDecel * dt;
      }

      if (surf.surface === 'mud') {
        vForward *= Math.exp(-(isOffroader ? 0.45 : 1.55) * dt);
      }

      if (handbrake) {
        vForward *= Math.exp(-2.6 * brakeGripScale * dt);
      }
    }

    vForward = THREE.MathUtils.clamp(vForward, -spec.maxSpeed * 0.25, maxSpd);

    // Tire lateral grip scaled by real road friction AND rear flat-tire blowouts (fishtailing/drift)
    const latGripScale = THREE.MathUtils.clamp(mu / 0.85, 0.14, 1.05);
    const rearTireGripMult = flatRearCount === 0 ? 1.0 : flatRearCount === 1 ? 0.56 : 0.3;
    const lateralGrip =
      isAirborneNow || v.isInverted
        ? 0.15
        : (handbrake ? 1.55 : 6.4 + 1.6 * weightInertia) * latGripScale * rearTireGripMult;
    vLateral *= Math.exp(-lateralGrip * dt);

    const absFwd = Math.abs(vForward);
    const speedFactor = absFwd > 0.08 ? THREE.MathUtils.clamp(absFwd / 3.4, 0.38, 1.0) : 0;
    const reverseSign = vForward >= -0.25 ? 1 : -1;
    const flatFrontPull = (!v.tires[0] ? 0.17 : 0) + (!v.tires[1] ? -0.17 : 0);
    const damagePull =
      flatFrontPull + (v.frontDamage > 0.45 ? (v.frontDamage - 0.45) * 0.14 * (v.id % 2 === 0 ? 1 : -1) : 0);
    const steerAuthority =
      isAirborneNow || v.isInverted
        ? 0
        : hydroplaning
          ? 0.22
          : THREE.MathUtils.clamp(0.42 + 0.65 * mu, 0.32, 1.0) * (flatFrontCount > 0 ? 0.68 : 1.0);
    const targetSteer = isAirborneNow || v.isInverted ? 0 : (-steer * 0.54 + damagePull) * steerAuthority;
    v.steerAngle = THREE.MathUtils.damp(v.steerAngle, targetSteer, 12 * Math.max(0.7, weightInertia), dt);

    if (!isAirborneNow && !v.isInverted && absFwd > 2.2 && Math.abs(v.steerAngle) > 0.04) {
      const turnDrag = Math.abs(v.steerAngle) * Math.min(absFwd, 30) * 0.42 * dt;
      vForward -= Math.sign(vForward) * Math.min(absFwd - 1.5, turnDrag);
    }

    if (!isAirborneNow && !v.isInverted) {
      const targetAngular =
        v.steerAngle * spec.turnSpeed * speedFactor * reverseSign * (handbrake ? 1.38 : 1.0);
      v.angularVel = THREE.MathUtils.damp(v.angularVel, targetAngular, 10 + 4 * weightInertia, dt);
      v.yaw += v.angularVel * dt;
    } else {
      v.angularVel *= Math.exp(-1.5 * dt);
      v.yaw += v.angularVel * dt * 0.35;
    }

    // Reconstruct world velocity from updated heading + slip
    const newFwdX = Math.sin(v.yaw);
    const newFwdZ = Math.cos(v.yaw);
    const newRightX = -Math.cos(v.yaw);
    const newRightZ = Math.sin(v.yaw);
    v.vx = newFwdX * vForward + newRightX * vLateral;
    v.vz = newFwdZ * vForward + newRightZ * vLateral;

    const nextX = v.x + v.vx * dt;
    const nextZ = v.z + v.vz * dt;
    const col = this.resolveVehicleColliders(nextX, nextZ, v.yaw, spec, v.y);
    v.x = col.x;
    v.z = col.z;
    if (col.hit) {
      const wallImpactSpd = Math.hypot(v.vx, v.vz);
      const fwdDot = -(newFwdX * col.normalX + newFwdZ * col.normalZ);
      const rightDot = -(newRightX * col.normalX + newRightZ * col.normalZ);
      const frontalImpactSpd = -(v.vx * col.normalX + v.vz * col.normalZ);
      const isFrontalHit = fwdDot >= 0.788;
      if (wallImpactSpd > 8.5 && frontalImpactSpd > 4.2) {
        const wallDmg = Math.pow((frontalImpactSpd - 3.5) / 6.5, 1.45) * 14 * (1500 / massKg);
        const side: 'front' | 'rear' | 'left' | 'right' =
          Math.abs(fwdDot) >= Math.abs(rightDot)
            ? fwdDot >= 0
              ? 'front'
              : 'rear'
            : rightDot >= 0
              ? 'right'
              : 'left';
        v.damagedByPlayer = true;
        this.damageVehicle(v, wallDmg, side);
        // High-speed angled wall hit imparts rollover kick
        if (Math.abs(fwdDot) < 0.7 && frontalImpactSpd > 11.0) {
          const latDot = newRightX * col.normalX + newRightZ * col.normalZ;
          v.rollVel += Math.sign(latDot || 1) * Math.min(3.5, (frontalImpactSpd - 10) * 0.24);
        }
        if (
          isFrontalHit &&
          vForward >= 21.0 &&
          frontalImpactSpd >= 18.0 &&
          this.ejectPlayerThroughWindshield(v, frontalImpactSpd)
        ) {
          v.vx *= -0.18;
          v.vz *= -0.18;
          v.suspVel -= 3.6;
          return;
        }
        if (frontalImpactSpd > 11.5) {
          const driverDmg = Math.round(THREE.MathUtils.clamp((frontalImpactSpd - 10.5) * 1.45, 3, 24));
          this.takeDamage(driverDmg, false);
        }
        const vn = v.vx * col.normalX + v.vz * col.normalZ;
        v.vx -= col.normalX * vn * 1.25;
        v.vz -= col.normalZ * vn * 1.25;
        v.vx *= 0.78;
        v.vz *= 0.78;
        v.suspVel -= 2.2;
        this.audio.playCrash();
      } else {
        const vn = v.vx * col.normalX + v.vz * col.normalZ;
        if (vn < 0) {
          v.vx -= col.normalX * vn * 1.05;
          v.vz -= col.normalZ * vn * 1.05;
        }
        v.vx *= 0.96;
        v.vz *= 0.96;
      }
    }

    // Spatial-grid Lamp Post collisions & High-Speed Knockdown!
    const carSpeed = Math.hypot(v.vx, v.vz);
    const lcgX = Math.floor(v.x / 32);
    const lcgZ = Math.floor(v.z / 32);
    const hitLampR = spec.width * 0.65 + 0.35;
    const hitLampRSq = hitLampR * hitLampR;
    for (let gx = lcgX - 1; gx <= lcgX + 1; gx++) {
      for (let gz = lcgZ - 1; gz <= lcgZ + 1; gz++) {
        const lamps = this.lampGrid.get(this.cellKey(gx, gz));
        if (!lamps) continue;
        for (const lamp of lamps) {
          if (lamp.knocked) continue;
          const dx = lamp.x - v.x;
          const dz = lamp.z - v.z;
          const distSq = dx * dx + dz * dz;
          if (distSq < hitLampRSq) {
            if (carSpeed >= 8.0) {
              lamp.knocked = true;
              lamp.fallProgress = 0;
              lamp.respawnTimer = 24;
              lamp.poolMesh.visible = false;
              const spdLen = Math.max(0.1, carSpeed);
              lamp.fallDirX = v.vx / spdLen;
              lamp.fallDirZ = v.vz / spdLen;
              const slowdown = THREE.MathUtils.clamp(1 - 180 / massKg, 0.82, 0.98);
              v.vx *= slowdown;
              v.vz *= slowdown;
              v.suspVel -= 1.4 * weightInertia;
              this.damageVehicle(v, 2.5 * (1500 / massKg), 'front');
              this.audio.playCrash();
              this.spawnSmokePuff(lamp.x, 0.6, lamp.z);
              this.spawnSmokePuff(lamp.x, 1.2, lamp.z);
            } else {
              const dist = Math.sqrt(distSq);
              const pushDist = Math.max(0.01, dist);
              const overlap = hitLampR - dist;
              v.x -= (dx / pushDist) * overlap;
              v.z -= (dz / pushDist) * overlap;
              v.vx *= 0.45;
              v.vz *= 0.45;
              if (carSpeed > 2.5) this.audio.playCrash();
            }
          }
        }
      }
    }

    // Cars sink in deep water!
    const carInWater = this.world.isDeepWater(v.x, v.z);
    if (carInWater) {
      const wy = this.world.getWaterSurfaceY(v.x, v.z, this.elapsed);
      if (!v.sinking) {
        v.sinking = true;
        this.showToast('Машина тонет! Нажмите «Выйти»!');
      }
      v.sinkDepth = Math.min(6.6, (v.sinkDepth ?? 0) + 0.85 * dt);
      v.vx *= Math.exp(-2.8 * dt);
      v.vz *= Math.exp(-2.8 * dt);
      v.y = wy - 0.35 - v.sinkDepth;
      v.vy = 0;
      v.hp = Math.max(0, v.hp - 12 * dt);
      if (v.sinkDepth > 1.8 && !v.wrecked) {
        v.wrecked = true;
        v.hp = 0;
        this.showToast('Двигатель затоплен! Выбирайтесь вплавь!');
      }
      if (Math.random() < 0.35) {
        this.spawnSmokePuff(v.x, wy + 0.14, v.z, 0xe0f2fe, 0.42, 0.55);
      }
      v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, 0.24, 3.0, dt);
      v.rig.root.position.set(v.x, v.y, v.z);
      v.rig.root.rotation.order = 'YXZ';
      v.rig.root.rotation.set(v.pitchAngle, v.yaw, Math.sin(this.elapsed * 2.5) * 0.08);
      this.px = v.x;
      this.py = v.y + 0.55;
      this.pz = v.z;
      this.pyaw = v.yaw;
      return;
    }

    // 3D Ballistic Trajectory + Stunt Ramp & Steep Hill Crest Launch + Axle Slope Sampling
    const groundY = this.world.groundHeightAt(v.x, v.z, v.y);
    const halfWb = spec.wheelBase * 0.5;
    const halfTrack = spec.width * 0.46;
    const frontY = this.world.groundHeightAt(v.x + newFwdX * halfWb, v.z + newFwdZ * halfWb, v.y);
    const rearY = this.world.groundHeightAt(v.x - newFwdX * halfWb, v.z - newFwdZ * halfWb, v.y);
    const leftY = this.world.groundHeightAt(v.x - newRightX * halfTrack, v.z - newRightZ * halfTrack, v.y);
    const rightY = this.world.groundHeightAt(v.x + newRightX * halfTrack, v.z + newRightZ * halfTrack, v.y);
    const roadSlopePitch = Math.atan2(rearY - frontY, spec.wheelBase);
    const terrainRoll = Math.atan2(leftY - rightY, spec.width);
    const axleMidY = Math.max(groundY, (frontY + rearY) * 0.5);

    const rampProgress = this.world.getStuntRampProgress(v.x, v.z);
    if (rampProgress !== null && rampProgress >= 0.72 && v.y <= axleMidY + 0.14 && absFwd > 9) {
      v.vy = Math.max(v.vy, absFwd * 0.30);
      v.pitchVel = -Math.min(1.4, absFwd * 0.032);
      v.airborne = true;
    } else if (!v.airborne && prevY > axleMidY + 0.18 && absFwd > 13) {
      // Natural ballistic launch over steep hill crests!
      const crestSlopeVy = Math.max(0, vForward * ((frontY - rearY) / Math.max(0.5, spec.wheelBase)));
      v.vy = Math.max(v.vy, crestSlopeVy);
      v.pitchVel = Math.max(-1.2, Math.min(1.2, -crestSlopeVy * 0.12));
      v.airborne = true;
    }

    const prevVy = v.vy;
    v.vy -= 21 * dt;
    v.y += v.vy * dt;
    if (v.y <= axleMidY) {
      if (v.airborne && prevVy < -6.5) {
        if (prevVy < -11.5) {
          v.vy = -prevVy * 0.24;
          v.suspVel += prevVy * 0.32;
          const impactDmg = Math.min(34, (-prevVy - 10.5) * 2.2);
          this.damageVehicle(v, impactDmg, 'all');
          this.audio.playCrash();
          this.camShakeTimer = 0.22;
          this.camShakeMag = Math.min(0.38, -prevVy * 0.02);
          this.spawnSmokePuff(v.x, axleMidY + 0.25, v.z, 0xf97316, 0.32, 0.28);
          if (Math.abs(normalizeAngle(v.rollAngle)) > 1.25) {
            v.isInverted = true;
          }
        } else {
          v.suspVel += prevVy * 0.25;
          v.vy = 0;
        }
      } else {
        v.vy = 0;
      }
      v.y = axleMidY;
      v.airborne = false;
    } else {
      v.airborne = v.y > axleMidY + 0.18;
    }

    // Dynamic wheel mud sinkage & water/mud splashes
    const mudSinkTarget =
      v.airborne || v.isInverted
        ? 0
        : surf.surface === 'mud'
          ? isOffroader
            ? 0.1
            : 0.21
          : surf.surface === 'puddle'
            ? Math.min(0.06, surf.puddleDepth * 0.4)
            : 0;
    v.mudSink = THREE.MathUtils.damp(v.mudSink, mudSinkTarget, 7.5, dt);

    if (!v.airborne && !v.isInverted) {
      if ((hydroplaning || (surf.surface === 'puddle' && absFwd > 7.5)) && Math.random() < 0.65) {
        this.spawnSmokePuff(v.x - newFwdX * 1.35 + newRightX * 0.75, v.y + 0.12, v.z - newFwdZ * 1.35 + newRightZ * 0.75, 0xe0f2fe, 0.34, 0.36);
        this.spawnSmokePuff(v.x - newFwdX * 1.35 - newRightX * 0.75, v.y + 0.12, v.z - newFwdZ * 1.35 - newRightZ * 0.75, 0xf0f9ff, 0.34, 0.36);
      } else if (surf.surface === 'mud' && absFwd > 2.4 && Math.random() < 0.55) {
        this.spawnSmokePuff(v.x - newFwdX * 1.55 + newRightX * 0.72, v.y + 0.14, v.z - newFwdZ * 1.55 + newRightZ * 0.72, 0x5c3a21, 0.32, 0.4);
        this.spawnSmokePuff(v.x - newFwdX * 1.55 - newRightX * 0.72, v.y + 0.14, v.z - newFwdZ * 1.55 - newRightZ * 0.72, 0x451a03, 0.32, 0.4);
      }
    }

    // Class-tuned Spring-Damper Chassis Suspension + SSF Rollover Physics
    const rollWeight = THREE.MathUtils.clamp(massKg / 1500, 0.8, 2.05);
    v.suspVel += (-v.suspOffset * spec.suspStiffness - v.suspVel * spec.suspDamping) * dt;
    v.suspOffset = THREE.MathUtils.clamp(v.suspOffset + v.suspVel * dt, -0.24, 0.2);

    const dynamicDivePitch = -accelInput * 0.056 * Math.min(1.45, rollWeight);
    const targetPitch =
      (rampProgress !== null ? -0.2 : roadSlopePitch) + (v.rig.bodyGroup ? 0 : dynamicDivePitch);
    const targetRoll = THREE.MathUtils.clamp(
      (-vLateral * 0.02 + steer * speedFactor * 0.04) * Math.min(1.55, rollWeight),
      -0.14,
      0.14
    );

    const cgHeight =
      v.kind === 'bus'
        ? 1.25
        : isOffroader || v.kind === 'ambulance'
          ? 0.92
          : v.kind === 'sports'
            ? 0.48
            : 0.62;
    const ssf = spec.width / (2 * cgHeight);
    const latAccelG = (vForward * v.angularVel) / 9.81;
    const effectiveLatG =
      Math.abs(latAccelG) * 0.42 + Math.abs(vLateral) * 0.045 + Math.abs(Math.sin(terrainRoll)) * 1.15;
    const rollThreshold = ssf * (surf.surface === 'dry' ? 0.96 : 1.15);

    if (v.airborne) {
      v.rollAngle += v.rollVel * dt;
      v.pitchAngle += v.pitchVel * dt;
      v.rollVel *= Math.exp(-0.35 * dt);
      v.pitchVel *= Math.exp(-0.35 * dt);
    } else if (v.isInverted || Math.abs(normalizeAngle(v.rollAngle)) > 1.32) {
      if (!v.isInverted) {
        v.isInverted = true;
        this.showToast('Машина перевернулась! Нажмите X или «Перевернуть»');
      }
      const normRoll = normalizeAngle(v.rollAngle);
      const targetInv = normRoll >= 0 ? Math.PI : -Math.PI;
      v.rollAngle = THREE.MathUtils.damp(normRoll, targetInv, 5.5, dt);
      v.rollVel *= Math.exp(-6.0 * dt);
      v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, -roadSlopePitch, 7.0, dt);
      if (carSpeed > 2.4) {
        this.damageVehicle(v, carSpeed * 0.55 * dt, 'all');
        if (Math.random() < 0.45) {
          this.spawnSmokePuff(v.x, v.y + 0.55, v.z, 0xf97316, 0.24, 0.22);
        }
      }
    } else if (effectiveLatG > rollThreshold || Math.abs(v.rollAngle) > 0.34 || Math.abs(v.rollVel) > 1.2) {
      const tipDir = Math.sign(v.angularVel || vLateral || terrainRoll || v.rollAngle || 1);
      const excessG = Math.max(0, effectiveLatG - rollThreshold * 0.72);
      const rollTorque = tipDir * excessG * 5.8 + Math.sin(terrainRoll) * 3.5;
      const restoreTorque = -Math.sin(v.rollAngle) * ssf * 6.8;
      v.rollVel += (rollTorque + restoreTorque) * dt;
      v.rollVel *= Math.exp(-1.6 * dt);
      v.rollAngle += v.rollVel * dt;
      if (Math.abs(normalizeAngle(v.rollAngle)) > 1.42) {
        v.isInverted = true;
        this.showToast('Машина перевернулась! Нажмите X или «Перевернуть»');
      }
      v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, targetPitch, 11, dt);
    } else {
      v.rollVel = 0;
      v.pitchVel = 0;
      v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, targetPitch, 11, dt);
      v.rollAngle = THREE.MathUtils.damp(v.rollAngle, targetRoll + terrainRoll * 0.55, 9.5, dt);
    }

    // Dynamic brake lights glow bright red whenever braking or handbraking!
    const hpFrac = v.hp / Math.max(1, v.maxHp);
    if (!v.wrecked && v.rearDamage <= 0.62) {
      const brakeVal =
        (brake > 0.1 && vForward > 0.8) || handbrake ? 2.5 : this.settings.timeOfDay === 'night' ? 1.1 : 0.6;
      const tlL = v.rig.taillightLeftMat ?? v.rig.taillightMat;
      const tlR = v.rig.taillightRightMat ?? v.rig.taillightMat;
      if (v.leftDamage <= 0.65) tlL.emissiveIntensity = brakeVal;
      if (v.rightDamage <= 0.65) tlR.emissiveIntensity = brakeVal;
    }

    // Flat tire rim sparks + wobble when driving fast on punctured tires!
    if (flatTotal > 0 && absFwd > 6.5 && !v.airborne) {
      const halfT = spec.width * 0.46;
      const halfW = spec.wheelBase * 0.5;
      const wOff: [number, number][] = [
        [-halfT, halfW],
        [halfT, halfW],
        [-halfT, -halfW],
        [halfT, -halfW],
      ];
      for (let wi = 0; wi < 4; wi++) {
        if (!v.tires[wi] && Math.random() < 0.25) {
          const sx = v.x + newFwdX * wOff[wi][1] + newRightX * wOff[wi][0];
          const sz = v.z + newFwdZ * wOff[wi][1] + newRightZ * wOff[wi][0];
          this.spawnSmokePuff(sx, v.y + 0.16, sz, 0xfb923c, 0.22, 0.2);
        }
      }
    }

    // Drift tire smoke & Engine Damage Smoke
    if (!v.airborne && !v.isInverted && (Math.abs(vLateral) > 4.2 || (handbrake && absFwd > 5.5)) && Math.random() < 0.42) {
      this.spawnSmokePuff(v.x - newFwdX * 1.65, v.y, v.z - newFwdZ * 1.65);
    }
    if (hpFrac < 0.55) {
      v.damageSmokeTimer -= dt;
      if (v.damageSmokeTimer <= 0) {
        v.damageSmokeTimer = hpFrac < 0.25 ? 0.12 : 0.24;
        const hoodX = v.x + newFwdX * 1.45;
        const hoodZ = v.z + newFwdZ * 1.45;
        this.spawnSmokePuff(
          hoodX,
          v.y + 0.9,
          hoodZ,
          hpFrac < 0.22 ? 0x18181b : 0x52525b,
          hpFrac < 0.22 ? 0.48 : 0.36,
          0.65
        );
        if (hpFrac < 0.22 && Math.random() < 0.5) {
          this.spawnSmokePuff(hoodX, v.y + 0.85, hoodZ, 0xf97316, 0.34, 0.32);
        }
      }
    }

    const roofLift = v.isInverted ? Math.abs(Math.sin(v.rollAngle * 0.5)) * 0.72 : 0;
    const fullBodyRoll = v.airborne || v.isInverted || Math.abs(v.rollAngle) > 0.24;
    v.rig.root.position.set(v.x, v.y - v.mudSink + roofLift, v.z);
    v.rig.root.rotation.order = 'YXZ';
    v.rig.root.rotation.y = v.yaw;
    v.rig.root.rotation.x = v.pitchAngle;
    v.rig.root.rotation.z = fullBodyRoll ? v.rollAngle : v.rig.bodyGroup ? 0 : v.rollAngle;

    if (v.rig.bodyGroup) {
      v.rig.bodyGroup.position.y = v.suspOffset;
      v.rig.bodyGroup.rotation.x = THREE.MathUtils.damp(v.rig.bodyGroup.rotation.x, dynamicDivePitch, 10, dt);
      v.rig.bodyGroup.rotation.z = fullBodyRoll ? 0 : v.rollAngle;
    }

    v.rig.frontWheelSteers.forEach((w) => {
      w.rotation.y = v.steerAngle * 0.72;
    });
    v.rig.wheels.forEach((w, idx) => {
      w.rotation.x += (vForward / 0.36) * dt;
      w.rotation.z = !v.tires[idx] ? Math.sin(this.elapsed * 22 + idx) * 0.08 : 0;
    });

    this.px = v.x;
    this.py = v.y;
    this.pz = v.z;
    this.pyaw = v.yaw;

    if (!this.cameraDragging && absFwd > 2.5) {
      const targetCamYaw = v.yaw + Math.PI;
      let diff = targetCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(1, dt * 2.8);
    }

    if ((this.settings.timeOfDay === 'night' || this.settings.timeOfDay === 'sunset') && !v.wrecked) {
      this.headlightSpot.intensity = (this.settings.timeOfDay === 'night' ? 88 : 34) * (hpFrac < 0.2 ? 0.4 : 1);
      this.headlightSpot.position.set(v.x + newFwdX * 2.0, v.y + 1.0, v.z + newFwdZ * 2.0);
      this.headlightSpot.target.position.set(v.x + newFwdX * 20, v.y + 0.15, v.z + newFwdZ * 20);
    } else {
      this.headlightSpot.intensity = 0;
    }

    const pedImpactSlowdown = THREE.MathUtils.clamp(1 - 240 / massKg, 0.82, 0.99);

    for (const ped of this.peds) {
      if (!ped.active || ped.traumaState === 'dead' || ped.knockbackTimer > 0.25) continue;
      if (absFwd <= 4.2) continue;
      const pdx = ped.x - v.x;
      const pdz = ped.z - v.z;
      const locFwd = pdx * newFwdX + pdz * newFwdZ;
      const locSide = pdx * newRightX + pdz * newRightZ;
      if (Math.abs(locFwd) < spec.length * 0.52 + 0.25 && Math.abs(locSide) < spec.width * 0.5 + 0.25) {
        const plen = Math.max(0.1, Math.hypot(pdx, pdz));
        const launch = Math.max(5.2, absFwd * 0.65);
        const ivx = newFwdX * launch * 0.72 + (pdx / plen) * launch * 0.42;
        const ivz = newFwdZ * launch * 0.72 + (pdz / plen) * launch * 0.42;
        const lift = 1.8 + Math.min(4.8, absFwd * 0.22);
        const kmh = absFwd * 3.6;
        const highFrontMult =
          v.kind === 'suv' || v.kind === 'omon_van' || v.kind === 'army_truck' || v.kind === 'ambulance' ? 1.18 : 1.0;
        let carHitDmg: number;
        if (kmh < 20) carHitDmg = 8 + kmh * 0.45;
        else if (kmh < 35) carHitDmg = 17 + (kmh - 20) * 1.3;
        else if (kmh < 55) carHitDmg = 36.5 + (kmh - 35) * 1.9;
        else carHitDmg = 74.5 + (kmh - 55) * 2.6;
        this.hitPedestrian(ped, Math.round(carHitDmg * highFrontMult), ivx, ivz, lift, true);

        v.vx *= pedImpactSlowdown;
        v.vz *= pedImpactSlowdown;
        v.suspVel -= 1.2 * weightInertia;
        this.audio.playCrash();
      }
    }
    for (const off of this.policeOfficers) {
      if (!off.active || off.hp <= 0) continue;
      if (Math.hypot(off.x - v.x, off.z - v.z) < 2.1 && absFwd > 4.5) {
        const odx = off.x - v.x;
        const odz = off.z - v.z;
        const olen = Math.max(0.1, Math.hypot(odx, odz));
        const launch = Math.max(7.0, absFwd * 0.68);
        this.hitLawUnit(
          off,
          absFwd > 10 ? 75 : 38,
          newFwdX * launch * 0.75 + (odx / olen) * launch * 0.45,
          newFwdZ * launch * 0.75 + (odz / olen) * launch * 0.45,
          3.4 + Math.min(4.2, absFwd * 0.2)
        );
        v.vx *= pedImpactSlowdown;
        v.vz *= pedImpactSlowdown;
        v.suspVel -= 1.1 * weightInertia;
        this.audio.playCrash();
      }
    }
    for (const en of this.missionEnemies) {
      if (!en.alive) continue;
      if (Math.hypot(en.x - v.x, en.z - v.z) < 2.0 && absFwd > 6) {
        this.hitMissionEnemy(en, 65);
        v.vx *= pedImpactSlowdown;
        v.vz *= pedImpactSlowdown;
        v.suspVel -= 1.0 * weightInertia;
      }
    }
    if (this.boss && this.boss.alive && Math.hypot(this.boss.x - v.x, this.boss.z - v.z) < 2.7 && absFwd > 4) {
      const bdx = this.boss.x - v.x;
      const bdz = this.boss.z - v.z;
      const bLen = Math.max(0.01, Math.hypot(bdx, bdz));
      const bossFwdDot = (bdx / bLen) * newFwdX + (bdz / bLen) * newFwdZ;
      const hitDmg = Math.min(140, absFwd * 3.8);
      this.hitGiantBoss(hitDmg, newFwdX * 8, newFwdZ * 8);
      // Giant boss barely budges and slams back against lighter cars!
      v.vx *= -0.35;
      v.vz *= -0.35;
      v.suspVel -= 3.2;
      this.damageVehicle(v, 10, 'front');
      if (bossFwdDot >= 0.788 && vForward >= 21.0 && absFwd >= 20.0 && this.ejectPlayerThroughWindshield(v, absFwd)) {
        v.vx *= -0.18;
        v.vz *= -0.18;
        return;
      }
      this.camShakeTimer = 0.25;
      this.camShakeMag = 0.35;
      this.audio.playCrash();
    }
    // Exact SAT Oriented Bounding Box (OBB) Vehicle-to-Vehicle Collisions — ZERO clipping inside car meshes!
    for (const other of this.vehicles) {
      if (other === v || !other.active) continue;
      this.resolveVehiclePairOBB(v, other, true);
      if (this.currentVehicle !== v) return;
    }
  }

  private triggerBusted(): void {
    this.bustedTimer = 3.0;
    this.arrestProgress = 0;
    this.wantedLevel = 0;
    this.crimeHeat = 0;
    this.wantedGainCooldown = 0;
    this.pendingDispatchTimer = 0;
    this.pendingDispatchStars = 0;
    this.omonDispatchTimer = 0;
    this.armyDispatchTimer = 0;
    this.playerKnockbackTimer = 0;
    this.aimToggle = false;
    this.input.aim = false;
    this.currentVehicle = null;
    this.audio.setHornActive(false);
    this.protagonist.root.visible = true;
    this.headlightSpot.intensity = 0;
    this.stopDance();
    for (const off of this.policeOfficers) {
      off.active = false;
      off.rig.root.visible = false;
    }
    this.speakLine('Стоять! Вы арестованы! Проедемте в участок.');
    this.showToast('АРЕСТОВАН! Штраф -$150');
  }

  private spawnLawVehicleNearPlayer(v: VehicleEntity, angleOffset: number): void {
    const angle = this.pyaw + angleOffset;
    // Spawn far down the road (115-160m) so reinforcements realistically arrive instead of popping up next to you!
    const dist = 115 + Math.random() * 45;
    const sx = THREE.MathUtils.clamp(
      this.px + Math.sin(angle) * dist,
      this.world.cityBounds.minX + 18,
      this.world.cityBounds.maxX - 18
    );
    const sz = THREE.MathUtils.clamp(
      this.pz + Math.cos(angle) * dist,
      this.world.cityBounds.minZ + 18,
      this.world.cityBounds.maxZ - 18
    );
    const res = this.resolveCircleColliders(sx, sz, 1.8, true, this.world.groundHeightAt(sx, sz, 0));
    v.x = res.x;
    v.z = res.z;
    v.yaw = Math.atan2(this.px - v.x, this.pz - v.z);
    v.active = true;
    v.rig.root.visible = true;
    v.rig.root.position.set(v.x, v.y, v.z);
    v.rig.root.rotation.y = v.yaw;
  }

  private getTrafficSignalState(): { ewGreen: boolean; ewYellow: boolean; nsGreen: boolean; nsYellow: boolean } {
    const cycle = this.elapsed % 16;
    if (cycle < 6.2) return { ewGreen: true, ewYellow: false, nsGreen: false, nsYellow: false };
    if (cycle < 8.0) return { ewGreen: false, ewYellow: true, nsGreen: false, nsYellow: false };
    if (cycle < 14.2) return { ewGreen: false, ewYellow: false, nsGreen: true, nsYellow: false };
    return { ewGreen: false, ewYellow: false, nsGreen: false, nsYellow: true };
  }

  private updateTrafficSignalsVisual(sig: {
    ewGreen: boolean;
    ewYellow: boolean;
    nsGreen: boolean;
    nsYellow: boolean;
  }): void {
    const m = this.world.trafficSignalMats;
    const on = 2.8;
    const off = 0.04;
    m.ewGreen.emissiveIntensity = sig.ewGreen ? on : off;
    m.ewYellow.emissiveIntensity = sig.ewYellow ? on : off;
    m.ewRed.emissiveIntensity = !sig.ewGreen && !sig.ewYellow ? on : off;

    m.nsGreen.emissiveIntensity = sig.nsGreen ? on : off;
    m.nsYellow.emissiveIntensity = sig.nsYellow ? on : off;
    m.nsRed.emissiveIntensity = !sig.nsGreen && !sig.nsYellow ? on : off;
  }

  private updateTrafficAndPolice(dt: number): void {
    const sig = this.getTrafficSignalState();
    this.updateTrafficSignalsVisual(sig);

    const playerVx = this.currentVehicle
      ? this.currentVehicle.vx
      : this.playerMoveDirX * this.playerSpeedFoot;
    const playerVz = this.currentVehicle
      ? this.currentVehicle.vz
      : this.playerMoveDirZ * this.playerSpeedFoot;
    const playerSpeed = this.currentVehicle
      ? Math.hypot(this.currentVehicle.vx, this.currentVehicle.vz)
      : this.playerSpeedFoot;

    if (this.policeRadioCooldown > 0) this.policeRadioCooldown -= dt;

    // Shared tactical police line-of-sight & Last Known Position memory
    if (this.wantedLevel > 0 && !this.isDancing) {
      let anySawPlayer = false;
      for (const lv of this.vehicles) {
        if (!lv.active || !lv.isPolice) continue;
        if (this.hasLineOfSightToPlayer(lv.x, lv.z)) {
          anySawPlayer = true;
          break;
        }
      }
      if (!anySawPlayer) {
        for (const off of this.policeOfficers) {
          if (off.active && this.hasLineOfSightToPlayer(off.x, off.z)) {
            anySawPlayer = true;
            break;
          }
        }
      }

      if (anySawPlayer) {
        if (!this.hasPoliceVisual && this.policeLostVisualTimer > 3.5 && this.policeRadioCooldown <= 0) {
          this.audio.playRadioBeep();
          this.speakLine('Диспетчер: цель снова в зоне видимости, берём в клещи!');
          this.policeRadioCooldown = 14;
        }
        this.hasPoliceVisual = true;
        this.policeLostVisualTimer = 0;
        this.lastKnownPlayerX = this.px;
        this.lastKnownPlayerZ = this.pz;
      } else {
        if (this.hasPoliceVisual && this.policeRadioCooldown <= 0 && this.wantedLevel >= 1) {
          this.audio.playRadioBeep();
          this.speakLine('Экипаж: потеряли визуальный контакт, прочёсываем квадрат.');
          this.policeRadioCooldown = 14;
        }
        this.hasPoliceVisual = false;
        this.policeLostVisualTimer += dt;
      }
    } else {
      this.hasPoliceVisual = true;
      this.policeLostVisualTimer = 0;
      this.lastKnownPlayerX = this.px;
      this.lastKnownPlayerZ = this.pz;
    }

    let anyOfficerArresting = false;
    let omonIdx = 0;
    let armyIdx = 0;
    let activeLawIdx = 0;
    const roleOrder: PoliceCarRole[] = ['intercept', 'flank_left', 'flank_right', 'pit_block'];

    for (const v of this.vehicles) {
      if (v === this.currentVehicle) continue;

      // Dynamic OMON (3+ stars) and Army (5 stars) escalation spawning AFTER realistic dispatch ETA
      if (v.lawTier === 'omon') {
        const shouldBeActive =
          this.wantedLevel >= 3 &&
          this.omonDispatchTimer <= 0 &&
          this.bustedTimer <= 0 &&
          this.wastedTimer <= 0;
        if (shouldBeActive && !v.active) {
          this.spawnLawVehicleNearPlayer(v, omonIdx === 0 ? 0.65 : -0.75);
        } else if (!shouldBeActive && v.active) {
          v.active = false;
          v.rig.root.visible = false;
        }
        omonIdx++;
      } else if (v.lawTier === 'army') {
        const shouldBeActive =
          this.wantedLevel >= 5 &&
          this.armyDispatchTimer <= 0 &&
          this.bustedTimer <= 0 &&
          this.wastedTimer <= 0;
        if (shouldBeActive && !v.active) {
          this.spawnLawVehicleNearPlayer(v, armyIdx === 0 ? 2.1 : -2.1);
        } else if (!shouldBeActive && v.active) {
          v.active = false;
          v.rig.root.visible = false;
        }
        armyIdx++;
      }

      if (!v.active) continue;

      if (v.isPolice) {
        if (v.rig.sirenRedMat && v.rig.sirenBlueMat) {
          const flash = Math.sin(this.elapsed * 16) > 0;
          const sirensOn = this.wantedLevel > 0 || this.isDancing;
          v.rig.sirenRedMat.emissiveIntensity = sirensOn && flash ? 3.5 : 0.2;
          v.rig.sirenBlueMat.emissiveIntensity = sirensOn && !flash ? 3.5 : 0.2;
        }

        const tierNeeded = v.lawTier === 'army' ? 5 : v.lawTier === 'omon' ? 3 : 1;
        const deployedUnits = this.policeOfficers.filter((o) => o.cruiser === v);

        // If player is dancing Oppa Gangnam Style, all police / OMON / Army stop chasing & dance!
        if (this.isDancing) {
          deployedUnits.forEach((unit, uIdx) => {
            if (!unit.active && Math.hypot(v.x - this.px, v.z - this.pz) < 42) {
              unit.active = true;
              unit.hp = unit.tier === 'army' ? 130 : unit.tier === 'omon' ? 95 : 65;
              const sideSign = uIdx % 2 === 0 ? 1 : -1;
              unit.x = v.x + Math.cos(v.yaw) * 2.1 * sideSign;
              unit.z = v.z - Math.sin(v.yaw) * 2.1 * sideSign;
              unit.y = 0;
              unit.rig.root.visible = true;
            }
            if (unit.active) {
              unit.yaw = Math.atan2(this.px - unit.x, this.pz - unit.z);
              unit.rig.root.position.set(unit.x, 0, unit.z);
              unit.rig.root.rotation.y = unit.yaw;
              animateCharacter(unit.rig, 0, true, 0, 'fist', this.elapsed, true);
            }
          });
          if (this.wantedLevel >= tierNeeded) {
            continue;
          }
        }

        if (this.wantedLevel >= tierNeeded && this.bustedTimer <= 0 && this.wastedTimer <= 0) {
          const dx = this.px - v.x;
          const dz = this.pz - v.z;
          const dist = Math.hypot(dx, dz);

          // Reposition distant OMON/Army reinforcements if player drove far across the island
          if (dist > 145 && (v.lawTier === 'omon' || v.lawTier === 'army')) {
            this.spawnLawVehicleNearPlayer(v, Math.random() * Math.PI * 2);
          }

          // Tank Turret Tracking & Cannon Fire at 5 stars!
          if (v.kind === 'army_tank' && v.rig.turretGroup) {
            const worldAimYaw = Math.atan2(dx, dz);
            let relYaw = worldAimYaw - v.yaw;
            while (relYaw > Math.PI) relYaw -= Math.PI * 2;
            while (relYaw < -Math.PI) relYaw += Math.PI * 2;
            v.rig.turretGroup.rotation.y = relYaw;

            v.tankFireCooldown = (v.tankFireCooldown ?? 2.0) - dt;
            if (dist < 46 && dist > 9 && v.tankFireCooldown <= 0) {
              v.tankFireCooldown = 2.9;
              this.audio.playGunshot('shotgun');
              const barrelDirX = Math.sin(worldAimYaw);
              const barrelDirZ = Math.cos(worldAimYaw);
              const shell = new THREE.Mesh(this.sharedShellGeo, this.getBulletMat(0xfacc15));
              shell.position.set(v.x + barrelDirX * 4.1, 1.45, v.z + barrelDirZ * 4.1);
              shell.rotation.y = worldAimYaw;
              this.scene.add(shell);
              this.bullets.push({
                mesh: shell,
                vx: barrelDirX * 56,
                vy: 0,
                vz: barrelDirZ * 56,
                life: 0.95,
                dmg: 18,
                fromEnemy: true,
              });
              this.spawnSmokePuff(v.x + barrelDirX * 4.2, 1.3, v.z + barrelDirZ * 4.2);
            }
          }

          const role: PoliceCarRole = !this.hasPoliceVisual
            ? 'search'
            : roleOrder[activeLawIdx % roleOrder.length];
          activeLawIdx++;

          const stopDist = v.kind === 'army_tank' ? 14 : 7.5;
          const exitDist = v.lawTier === 'police' ? 13 : 25;

          // Disembark officers / OMON / Army soldiers when close enough
          deployedUnits.forEach((unit, uIdx) => {
            if (unit.respawnTimer > 0) {
              unit.respawnTimer -= dt;
              return;
            }
            if (!unit.active && dist < exitDist && (v.lawTier !== 'police' || playerSpeed < 6.5)) {
              unit.active = true;
              unit.hp = unit.tier === 'army' ? 130 : unit.tier === 'omon' ? 95 : 65;
              unit.aiState = 'advance';
              unit.knockbackTimer = 0;
              unit.rig.root.rotation.x = 0;
              const sideSign = uIdx % 2 === 0 ? 1 : -1;
              unit.x = v.x + Math.cos(v.yaw) * 2.1 * sideSign;
              unit.z = v.z - Math.sin(v.yaw) * 2.1 * sideSign;
              unit.y = 0;
              unit.vx = 0;
              unit.vy = 0;
              unit.vz = 0;
              unit.rig.root.visible = true;
            } else if (unit.active && Math.hypot(unit.x - this.px, unit.z - this.pz) > 38) {
              unit.active = false;
              unit.rig.root.visible = false;
            }
          });

          const targetPt = computePoliceCarTarget(
            role,
            this.px,
            this.pz,
            playerVx,
            playerVz,
            v.x,
            v.z,
            this.lastKnownPlayerX,
            this.lastKnownPlayerZ,
            this.hasPoliceVisual,
            this.elapsed
          );
          const tdx = targetPt.tx - v.x;
          const tdz = targetPt.tz - v.z;
          const tdist = Math.hypot(tdx, tdz);

          if (dist > stopDist || !this.hasPoliceVisual) {
            let desiredYaw = Math.atan2(tdx, tdz);
            // Left/Right whisker probes so police cars steer smoothly around buildings!
            const probeDist = 6.2;
            const probeRadius = v.kind === 'army_tank' ? 1.8 : 1.4;
            const fwdHit = this.resolveCircleColliders(
              v.x + Math.sin(desiredYaw) * probeDist,
              v.z + Math.cos(desiredYaw) * probeDist,
              probeRadius,
              true,
              v.y
            ).hit;
            if (fwdHit) {
              const leftYaw = desiredYaw - 0.65;
              const rightYaw = desiredYaw + 0.65;
              const leftBlocked = this.resolveCircleColliders(
                v.x + Math.sin(leftYaw) * probeDist,
                v.z + Math.cos(leftYaw) * probeDist,
                probeRadius,
                true,
                v.y
              ).hit;
              const rightBlocked = this.resolveCircleColliders(
                v.x + Math.sin(rightYaw) * probeDist,
                v.z + Math.cos(rightYaw) * probeDist,
                probeRadius,
                true,
                v.y
              ).hit;
              if (!leftBlocked) desiredYaw = leftYaw;
              else if (!rightBlocked) desiredYaw = rightYaw;
              else desiredYaw += 1.25;
            }

            const diff = normalizeAngle(desiredYaw - v.yaw);
            v.yaw += diff * Math.min(1, dt * (v.kind === 'army_tank' ? 2.2 : 3.8));
            const baseChase =
              v.kind === 'army_tank' ? 13.5 : v.lawTier === 'army' ? 19 : v.lawTier === 'omon' ? 20 : 14;
            const chaseSpeed =
              (!this.hasPoliceVisual ? baseChase * 0.78 : baseChase + this.wantedLevel * 1.7) *
              (tdist < 5 ? 0.65 : 1);
            const desiredVx = Math.sin(v.yaw) * chaseSpeed;
            const desiredVz = Math.cos(v.yaw) * chaseSpeed;
            v.vx = THREE.MathUtils.damp(v.vx, desiredVx, 5.2, dt);
            v.vz = THREE.MathUtils.damp(v.vz, desiredVz, 5.2, dt);
            const nx = v.x + v.vx * dt;
            const nz = v.z + v.vz * dt;
            const res = this.resolveVehicleColliders(nx, nz, v.yaw, VEHICLE_SPECS[v.kind], v.y);
            v.x = res.x;
            v.z = res.z;
            if (res.hit) {
              v.yaw += 0.75 * (role === 'flank_left' ? -1 : 1);
              v.vx *= 0.65;
              v.vz *= 0.65;
            }
            v.rig.wheels.forEach((w) => (w.rotation.x += (chaseSpeed / 0.36) * dt));
          } else {
            v.vx = THREE.MathUtils.damp(v.vx, 0, 7, dt);
            v.vz = THREE.MathUtils.damp(v.vz, 0, 7, dt);
          }

          v.rig.root.position.set(v.x, v.y, v.z);
          v.rig.root.rotation.y = v.yaw;

          // Update stepped-out Police / OMON / Army units with squad tactics & knockback physics!
          for (const unit of deployedUnits) {
            if (!unit.active) continue;

            // Tumble / knockback physics if hit by car or sprint-tackled!
            if (unit.knockbackTimer > 0 || unit.y > 0 || Math.hypot(unit.vx, unit.vz) > 0.45) {
              if (unit.knockbackTimer > 0) unit.knockbackTimer -= dt;
              unit.vy -= 22 * dt;
              const kx = unit.x + unit.vx * dt;
              const kz = unit.z + unit.vz * dt;
              const kcol = this.resolveCircleColliders(kx, kz, 0.42, false, unit.y);
              unit.x = kcol.x;
              unit.z = kcol.z;
              unit.y += unit.vy * dt;
              if (unit.y <= 0) {
                unit.y = 0;
                unit.vy = 0;
                unit.vx *= Math.exp(-8.0 * dt);
                unit.vz *= Math.exp(-8.0 * dt);
              } else {
                unit.vx *= Math.exp(-1.5 * dt);
                unit.vz *= Math.exp(-1.5 * dt);
              }
              unit.rig.root.rotation.order = 'YXZ';
              unit.rig.root.rotation.x = THREE.MathUtils.damp(
                unit.rig.root.rotation.x,
                unit.knockbackTimer > 0 ? Math.PI * 0.44 * unit.tumbleSign : 0,
                10,
                dt
              );
              unit.rig.root.position.set(unit.x, unit.y + (unit.knockbackTimer > 0 ? 0.14 : 0), unit.z);
              unit.rig.root.rotation.y = unit.yaw;
              animateCharacter(unit.rig, 0.1, unit.y <= 0.05, 0, 'fist', this.elapsed);
              continue;
            }
            unit.rig.root.rotation.x = THREE.MathUtils.damp(unit.rig.root.rotation.x, 0, 12, dt);

            const targetX = this.hasPoliceVisual ? this.px : this.lastKnownPlayerX;
            const targetZ = this.hasPoliceVisual ? this.pz : this.lastKnownPlayerZ;
            const odx = targetX - unit.x;
            const odz = targetZ - unit.z;
            const odist = Math.hypot(odx, odz);
            const hasUnitLos = this.hasLineOfSightToPlayer(unit.x, unit.z);

            unit.stateTimer -= dt;
            if (!this.hasPoliceVisual) {
              unit.aiState = 'search_lkp';
            } else if (unit.hp < 35 && unit.tier !== 'police') {
              unit.aiState = 'retreat_cover';
            } else if (unit.tier === 'police' && odist < 4.5) {
              unit.aiState = 'arrest';
            } else if (unit.tier !== 'police' && odist < 22 && hasUnitLos) {
              unit.aiState = 'strafe_fire';
            } else {
              unit.aiState = 'advance';
            }

            // Compute desired tactical movement vector
            let moveX = 0;
            let moveZ = 0;
            const runSpeed = unit.tier === 'omon' ? 6.8 : unit.tier === 'army' ? 6.4 : 6.1;

            if (unit.aiState === 'advance' || unit.aiState === 'arrest') {
              const idealRange = unit.tier === 'police' ? 2.0 : 9.5;
              if (odist > idealRange) {
                const flankX = Math.sin(unit.flankAngle) * Math.min(3.5, odist * 0.25);
                const flankZ = Math.cos(unit.flankAngle) * Math.min(3.5, odist * 0.25);
                const gx = targetX + flankX - unit.x;
                const gz = targetZ + flankZ - unit.z;
                const glen = Math.max(0.1, Math.hypot(gx, gz));
                moveX = gx / glen;
                moveZ = gz / glen;
              }
            } else if (unit.aiState === 'strafe_fire') {
              if (unit.stateTimer <= 0) {
                unit.stateTimer = 1.6 + Math.random() * 1.4;
                unit.strafeDir = -unit.strafeDir;
              }
              const inv = 1 / Math.max(0.1, odist);
              const rightX = -odz * inv;
              const rightZ = odx * inv;
              moveX = rightX * unit.strafeDir * 0.68;
              moveZ = rightZ * unit.strafeDir * 0.68;
              if (odist > 16) {
                moveX += odx * inv * 0.45;
                moveZ += odz * inv * 0.45;
              } else if (odist < 7.5) {
                moveX -= odx * inv * 0.45;
                moveZ -= odz * inv * 0.45;
              }
            } else if (unit.aiState === 'retreat_cover') {
              const inv = 1 / Math.max(0.1, odist);
              moveX = -odx * inv;
              moveZ = -odz * inv;
            } else if (unit.aiState === 'search_lkp') {
              if (odist > 5.5) {
                moveX = odx / Math.max(0.1, odist);
                moveZ = odz / Math.max(0.1, odist);
              } else {
                const ang = this.elapsed * 0.9 + unit.flankAngle;
                moveX = Math.cos(ang) * 0.65;
                moveZ = Math.sin(ang) * 0.65;
              }
            }

            const moveMag = Math.hypot(moveX, moveZ);
            if (moveMag > 0.1) {
              const spd = unit.aiState === 'strafe_fire' ? runSpeed * 0.58 : runSpeed;
              const ox = unit.x + (moveX / moveMag) * spd * dt;
              const oz = unit.z + (moveZ / moveMag) * spd * dt;
              const ocol = this.resolveCircleColliders(ox, oz, 0.42, false, unit.y);
              unit.x = ocol.x;
              unit.z = ocol.z;
              unit.yaw = Math.atan2(odx, odz);
              animateCharacter(
                unit.rig,
                spd / 7.2,
                true,
                0,
                unit.tier === 'army' ? 'rifle' : unit.tier === 'omon' ? 'smg' : 'pistol',
                this.elapsed
              );
            } else {
              unit.yaw = Math.atan2(odx, odz);
              animateCharacter(
                unit.rig,
                0,
                true,
                0,
                unit.tier === 'army' ? 'rifle' : unit.tier === 'omon' ? 'smg' : 'pistol',
                this.elapsed
              );
            }

            // OMON (SMG) & Army (AK-47) fire tactical bursts only when LOS is clear!
            if (unit.tier !== 'police' && hasUnitLos && odist < 28 && odist > 2.2) {
              unit.fireCooldown -= dt;
              if (unit.fireCooldown <= 0) {
                if (unit.burstLeft > 0) {
                  unit.burstLeft--;
                  unit.fireCooldown = unit.tier === 'army' ? 0.14 : 0.11;
                } else {
                  unit.burstLeft = unit.tier === 'army' ? 2 : 3;
                  unit.fireCooldown = unit.tier === 'army' ? 0.85 + Math.random() * 0.45 : 1.05 + Math.random() * 0.55;
                }
                const spread = (Math.random() - 0.5) * 0.09;
                const sYaw = unit.yaw + spread;
                const b = new THREE.Mesh(
                  this.sharedBulletGeo,
                  this.getBulletMat(unit.tier === 'army' ? 0xfacc15 : 0x60a5fa)
                );
                b.position.set(unit.x, 1.32, unit.z);
                b.rotation.y = sYaw;
                this.scene.add(b);
                this.bullets.push({
                  mesh: b,
                  vx: Math.sin(sYaw) * 54,
                  vy: 0,
                  vz: Math.cos(sYaw) * 54,
                  life: 0.72,
                  dmg: unit.tier === 'army' ? 9 : 6,
                  fromEnemy: true,
                });
              }
            }

            unit.rig.root.position.set(unit.x, unit.y, unit.z);
            unit.rig.root.rotation.y = unit.yaw;

            // Police & OMON arrest if player is cornered on foot or stopped
            if (unit.tier !== 'army' && odist < 3.5 && (!this.currentVehicle || playerSpeed < 4.5)) {
              anyOfficerArresting = true;
            }
          }
          continue;
        } else if (!this.isDancing) {
          for (const unit of deployedUnits) {
            if (unit.active) {
              unit.active = false;
              unit.rig.root.visible = false;
            }
          }
        }
      }

      // Damaged car smoke for non-player active cars
      const otherHpFrac = v.hp / Math.max(1, v.maxHp);
      if (otherHpFrac < 0.55) {
        v.damageSmokeTimer -= dt;
        if (v.damageSmokeTimer <= 0) {
          v.damageSmokeTimer = v.wrecked ? 0.22 : otherHpFrac < 0.25 ? 0.15 : 0.3;
          this.spawnSmokePuff(
            v.x + Math.sin(v.yaw) * 1.35,
            v.y + 0.85,
            v.z + Math.cos(v.yaw) * 1.35,
            otherHpFrac < 0.22 ? 0x18181b : 0x52525b,
            0.38,
            0.65
          );
        }
      }

      // Clean up abandoned empty / wrecked cars left blocking travel lanes once player is away
      if (
        !v.isTraffic &&
        !v.isPolice &&
        !v.hasDriver &&
        v !== this.currentVehicle &&
        v !== this.clientTaxi.vehicle &&
        v.kind !== 'bus' &&
        !isBoatKind(v.kind) &&
        !isSkateboardKind(v.kind)
      ) {
        const idleSpd = Math.hypot(v.vx, v.vz);
        const blockingSeg = idleSpd < 0.85 ? this.isInsideRoadTravelLane(v.x, v.z, -0.35) : null;
        if (blockingSeg) {
          v.abandonedOnRoadTimer = (v.abandonedOnRoadTimer ?? 0) + dt;
          const distP = Math.hypot(v.x - this.px, v.z - this.pz);
          if (distP > 48 && (v.wrecked || v.abandonedOnRoadTimer > 12)) {
            if (v.id >= 20) {
              v.isTraffic = true;
              v.abandonedOnRoadTimer = 0;
              this.streamTrafficVehicleNearPlayer(v);
              continue;
            } else {
              const safePos = this.ensureOffRoadSpot(v.x, v.z, v.yaw, VEHICLE_SPECS[v.kind]);
              v.x = safePos.x;
              v.z = safePos.z;
              v.vx = 0;
              v.vz = 0;
              v.abandonedOnRoadTimer = 0;
              v.rig.root.position.set(v.x, v.y, v.z);
            }
          }
        } else {
          v.abandonedOnRoadTimer = 0;
        }
      }

      if (v.isTraffic || (v.isPolice && v.lawTier === 'police')) {
        if (v.wrecked) {
          v.vx *= Math.exp(-3.5 * dt);
          v.vz *= Math.exp(-3.5 * dt);
          v.x += v.vx * dt;
          v.z += v.vz * dt;
          v.rig.root.position.set(v.x, v.y, v.z);
          if (v.kind !== 'bus' && Math.hypot(v.x - this.px, v.z - this.pz) > 135) {
            this.streamTrafficVehicleNearPlayer(v);
          }
          continue;
        }

        const distPlayer = Math.hypot(v.x - this.px, v.z - this.pz);
        // Keep buses & client taxi persistent along their routes; stream ambient traffic around player
        if (v.kind !== 'bus' && v !== this.clientTaxi.vehicle && distPlayer > 148) {
          this.streamTrafficVehicleNearPlayer(v);
          continue;
        }

        const isRouteBus = v.kind === 'bus' && v.busRouteIdx !== undefined;
        let horizontal = v.trafficDir.dx !== 0;
        let activeSeg = isRouteBus ? null : this.findActiveRoadSegment(v.x, v.z, horizontal);
        if (v.trafficTurnCooldown > 0) v.trafficTurnCooldown -= dt;
        if (v.aiHornCooldown && v.aiHornCooldown > 0) v.aiHornCooldown -= dt;

        // Route Bus waypoint & bus-stop schedule handling
        let busDestX = v.x;
        let busDestZ = v.z;
        let busAtStop = false;
        if (isRouteBus) {
          const route = BUS_ROUTES[v.busRouteIdx!];
          const wpIdx = v.busWpIdx ?? 0;
          const prevWp = route.waypoints[(wpIdx - 1 + route.waypoints.length) % route.waypoints.length];
          const targetWp = route.waypoints[wpIdx];
          const segDx = targetWp.x - prevWp.x;
          const segDz = targetWp.z - prevWp.z;
          const segLen = Math.max(0.01, Math.hypot(segDx, segDz));
          const ux = segDx / segLen;
          const uz = segDz / segLen;
          // Right-hand lane / curbside pull-in offset
          const curbOffset = targetWp.stopName ? 3.5 : 2.9;
          busDestX = targetWp.x - uz * curbOffset;
          busDestZ = targetWp.z + ux * curbOffset;
          v.trafficDir = { dx: ux, dz: uz };

          if ((v.busStopTimer ?? 0) > 0) {
            v.busStopTimer = Math.max(0, (v.busStopTimer ?? 0) - dt);
            busAtStop = true;
            if (v.busStopTimer <= 0) {
              v.busWpIdx = (wpIdx + 1) % route.waypoints.length;
              const nextWp = route.waypoints[v.busWpIdx];
              v.busCurrentStopName = nextWp.stopName ?? route.name;
            }
          } else {
            const distWp = Math.hypot(busDestX - v.x, busDestZ - v.z);
            if (distWp < 5.8) {
              if (targetWp.stopName) {
                v.busStopTimer = 5.5;
                v.busCurrentStopName = targetWp.stopName;
                busAtStop = true;
                if (this.currentVehicle === v && this.passengerMode === 'bus') {
                  this.showToast(`Остановка: ${targetWp.stopName}`);
                  this.audio.playHorn();
                }
              } else {
                v.busWpIdx = (wpIdx + 1) % route.waypoints.length;
              }
            }
          }
        } else if (activeSeg && v.trafficTurnCooldown <= 0) {
          // Smooth Automatic Corner Turning at Road Ends (e.g., NW Outer Ring corner -880,-840!)
          const along = horizontal ? v.x : v.z;
          const dirSignCur = horizontal ? v.trafficDir.dx : v.trafficDir.dz;
          const distToEnd = dirSignCur > 0 ? activeSeg.end - along : along - activeSeg.start;
          if (distToEnd < 24) {
            const turn = this.findTurnDirectionAt(v.x, v.z, horizontal);
            if (turn) {
              v.trafficDir = { dx: turn.dx, dz: turn.dz };
              v.trafficTurnCooldown = 2.6;
              v.trafficStuckTimer = 0;
              activeSeg = turn.seg;
              horizontal = turn.dx !== 0;
            } else {
              v.trafficDir = { dx: -v.trafficDir.dx, dz: -v.trafficDir.dz };
              v.trafficTurnCooldown = 2.8;
              v.trafficStuckTimer = 0;
            }
          }
        }

        const zone = this.world.zoneProfileAt(v.x, v.z);
        const onHighway = activeSeg?.kind === 'highway';
        const baseCruise = isRouteBus
          ? 10.6
          : (onHighway
              ? 17.5
              : activeSeg?.kind === 'bridge'
              ? 14.5
              : zone === 'rich' || zone === 'megacity'
              ? 11.4
              : zone === 'village'
              ? 8.2
              : 9.8) * v.trafficCruiseScale;
        let targetSpd = busAtStop ? 0 : v.obeysTrafficLaws ? baseCruise : baseCruise * 1.24;
        let stoppedForSignalOrObstacle = busAtStop;
        if (isRouteBus && !busAtStop) {
          const distWp = Math.hypot(busDestX - v.x, busDestZ - v.z);
          if (routeHasStopAhead(v, distWp)) {
            targetSpd = Math.min(targetSpd, Math.max(2.6, distWp * 0.72));
          }
        }

        // Traffic Signal Stop Lines across ALL major intersections (not just central 4 streets)
        if (!isRouteBus && v.obeysTrafficLaws && !onHighway && activeSeg?.kind !== 'bridge' && targetSpd > 0) {
          const greenForLane = horizontal ? sig.ewGreen : sig.nsGreen;
          if (!greenForLane) {
            const crossGrid = horizontal ? ALL_ROADS_X : ALL_ROADS_Z;
            const posAlong = horizontal ? v.x : v.z;
            const dirSignS = horizontal ? v.trafficDir.dx : v.trafficDir.dz;
            for (const c of crossGrid) {
              const aheadDist = (c - posAlong) * dirSignS;
              if (aheadDist > 9.0 && aheadDist < 22.0) {
                targetSpd = Math.min(targetSpd, Math.max(0, (aheadDist - 11.2) * 1.25));
                if (targetSpd < 0.7) stoppedForSignalOrObstacle = true;
                break;
              }
            }
          }
        }

        // === SMART FORWARD-CORRIDOR OBSTACLE SCAN (Vehicles at ANY angle + Peds + Player + Walls!) ===
        const selfFx = Math.sin(v.yaw);
        const selfFz = Math.cos(v.yaw);
        const selfRx = -selfFz;
        const selfRz = selfFx;
        const selfSpec = VEHICLE_SPECS[v.kind];
        const selfHalfLen = selfSpec.length * 0.5;
        const corridorHalfW = selfSpec.width * 0.5 + 0.52;
        const curActualSpd = Math.hypot(v.vx, v.vz);
        const lookDist = Math.max(12.5, Math.max(v.trafficSpeed, curActualSpd) * 1.95 + 7.5);
        let obstacleBlocking = false;
        let blockedBySlowCarAhead = false;
        let blockingObstacleGap = Infinity;
        let blockingObstacleLat = 0;
        let blockingObstacleWidth = 2.2;
        if (v.trafficBypassTimer && v.trafficBypassTimer > 0) {
          v.trafficBypassTimer = Math.max(0, v.trafficBypassTimer - dt);
          if (v.trafficBypassTimer <= 0) {
            v.trafficBypassOffset = 0;
          }
        }
        if (v.trafficReverseTimer && v.trafficReverseTimer > 0) {
          v.trafficReverseTimer = Math.max(0, v.trafficReverseTimer - dt);
        }

        if (targetSpd > 0 && distPlayer < 160) {
          for (const other of this.vehicles) {
            if (other === v || !other.active) continue;
            const relX = other.x - v.x;
            const relZ = other.z - v.z;
            if (Math.abs(relX) > lookDist + 8 || Math.abs(relZ) > lookDist + 8) continue;

            const fwd = relX * selfFx + relZ * selfFz;
            if (fwd <= 0) continue;

            const signedLat = relX * selfRx + relZ * selfRz;
            const lat = Math.abs(signedLat);
            const oSpec = VEHICLE_SPECS[other.kind];
            const oFx = Math.sin(other.yaw);
            const oFz = Math.cos(other.yaw);
            const oRx = -oFz;
            const oRz = oFx;
            const oExtentFwd =
              oSpec.length * 0.5 * Math.abs(oFx * selfFx + oFz * selfFz) +
              oSpec.width * 0.5 * Math.abs(oRx * selfFx + oRz * selfFz);
            const oExtentLat =
              oSpec.length * 0.5 * Math.abs(oFx * selfRx + oFz * selfRz) +
              oSpec.width * 0.5 * Math.abs(oRx * selfRx + oRz * selfRz);

            if (lat < corridorHalfW + oExtentLat && fwd < lookDist + oExtentFwd) {
              const gap = fwd - selfHalfLen - oExtentFwd;
              const stopGap = 3.0;
              const otherFwdSpd = other.vx * selfFx + other.vz * selfFz;
              const isSlowObstacle =
                otherFwdSpd < Math.max(3.6, baseCruise * 0.45) || other.wrecked || !other.hasDriver;
              if (isSlowObstacle && gap < blockingObstacleGap) {
                blockingObstacleGap = gap;
                blockingObstacleLat = signedLat;
                blockingObstacleWidth = oExtentLat;
                blockedBySlowCarAhead = true;
              }
              if (gap <= stopGap) {
                targetSpd = 0;
                stoppedForSignalOrObstacle = true;
                obstacleBlocking = true;
                break;
              }
              const safeFrac = THREE.MathUtils.clamp((gap - stopGap) / Math.max(5.5, lookDist - stopGap), 0, 1);
              const limitSpd = Math.max(0, otherFwdSpd * 0.92) + safeFrac * safeFrac * baseCruise;
              if (limitSpd < targetSpd) {
                targetSpd = limitSpd;
                if (targetSpd < 0.7) stoppedForSignalOrObstacle = true;
              }
            }
          }

          // Smart Corridor-Based Obstacle Bypass (works for cars, police & route buses on ANY road!)
          if (blockedBySlowCarAhead && blockingObstacleGap < 22) {
            const needMinShift = Math.max(
              selfSpec.width * 0.5 + blockingObstacleWidth + 1.05,
              3.4
            );
            const curBypass = v.trafficBypassOffset ?? 0;
            const bypassStillClear =
              Math.abs(curBypass) > 0.6 &&
              this.isBypassCorridorClear(v, selfFx, selfFz, selfRx, selfRz, curBypass, 19);

            if (!bypassStillClear) {
              const candidateShifts: number[] = [];
              if (!isRouteBus && activeSeg && activeSeg.kind !== 'dirt') {
                // First try switching to an open same-direction lane
                const dirSignL = horizontal ? v.trafficDir.dx : v.trafficDir.dz;
                const laneCount = activeSeg.kind === 'highway' ? 3 : 2;
                const curCrossVal = horizontal ? v.z - activeSeg.coord : v.x - activeSeg.coord;
                const axisRightSign = horizontal ? dirSignL : -dirSignL;
                for (let li = 0; li < laneCount; li++) {
                  if (li === v.trafficLaneIdx) continue;
                  const altOffset = this.getRightHandLaneOffset(activeSeg, dirSignL, li);
                  const shiftLat = (altOffset - curCrossVal) * axisRightSign;
                  if (Math.abs(shiftLat) >= 2.2) {
                    if (this.isBypassCorridorClear(v, selfFx, selfFz, selfRx, selfRz, shiftLat, 20)) {
                      v.trafficLaneIdx = li;
                      v.trafficBypassOffset = 0;
                      v.trafficBypassTimer = 0;
                      v.trafficTurnCooldown = Math.max(v.trafficTurnCooldown, 1.3);
                      targetSpd = Math.max(targetSpd, Math.min(baseCruise * 0.85, 9.0));
                      obstacleBlocking = false;
                      stoppedForSignalOrObstacle = false;
                      break;
                    }
                  }
                }
              }

              // If lane switch didn't resolve it (2-lane street, angled wreck, bus, or both lanes blocked),
              // compute lateral bypass left (preferred overtake) or right (shoulder dodge)
              if (obstacleBlocking || targetSpd < baseCruise * 0.6) {
                const awayLeft = -(needMinShift + Math.max(0, blockingObstacleLat));
                const awayRight = needMinShift - Math.min(0, blockingObstacleLat);
                candidateShifts.push(
                  THREE.MathUtils.clamp(awayLeft, -8.2, -2.6),
                  THREE.MathUtils.clamp(awayLeft - 2.0, -9.8, -4.0),
                  THREE.MathUtils.clamp(awayRight, 2.6, 8.2),
                  THREE.MathUtils.clamp(awayRight + 2.0, 4.0, 9.8)
                );
                for (const shift of candidateShifts) {
                  if (this.isBypassCorridorClear(v, selfFx, selfFz, selfRx, selfRz, shift, 19)) {
                    v.trafficBypassOffset = shift;
                    v.trafficBypassTimer = isRouteBus ? 2.8 : 2.3;
                    break;
                  }
                }
              }
            } else {
              v.trafficBypassTimer = Math.max(v.trafficBypassTimer ?? 0, 1.4);
            }

            // If we have a valid bypass vector, keep moving/creeping around the obstacle instead of freezing!
            if (Math.abs(v.trafficBypassOffset ?? 0) > 0.6) {
              if (blockingObstacleGap <= 2.3 && curActualSpd < 1.8 && (v.trafficReverseTimer ?? 0) <= 0) {
                v.trafficReverseTimer = 0.55;
              }
              const bypassSpd = Math.min(baseCruise * 0.68, 7.6);
              if (targetSpd < bypassSpd && blockingObstacleGap > 2.3) {
                targetSpd = bypassSpd;
                obstacleBlocking = false;
                stoppedForSignalOrObstacle = false;
              }
            }
          }

          // Yield & Honk for Player on Foot cleanly inside forward corridor
          if (!this.currentVehicle && this.passengerMode === 'none') {
            const relPX = this.px - v.x;
            const relPZ = this.pz - v.z;
            const fwdP = relPX * selfFx + relPZ * selfFz;
            const latP = Math.abs(relPX * selfRx + relPZ * selfRz);
            if (fwdP > 0 && fwdP < lookDist * 0.85 && latP < corridorHalfW + 0.95) {
              const gapP = fwdP - selfHalfLen;
              if (gapP <= 3.6) {
                targetSpd = 0;
                stoppedForSignalOrObstacle = true;
                obstacleBlocking = true;
              } else {
                targetSpd = Math.min(targetSpd, Math.max(0, (gapP - 3.6) * 1.45));
              }
              if (gapP < 11.5 && curActualSpd > 3.2 && (!v.aiHornCooldown || v.aiHornCooldown <= 0)) {
                v.aiHornCooldown = 2.6;
                this.audio.playHorn();
              }
            }
          }

          // Yield for Pedestrians crossing inside forward lane corridor
          if (distPlayer < 95 && targetSpd > 0) {
            for (const p of this.peds) {
              if (!p.active || p.traumaState === 'dead') continue;
              const rpx = p.x - v.x;
              const rpz = p.z - v.z;
              if (Math.abs(rpx) > 16 || Math.abs(rpz) > 16) continue;
              const fwdPed = rpx * selfFx + rpz * selfFz;
              const latPed = Math.abs(rpx * selfRx + rpz * selfRz);
              if (fwdPed > 0 && fwdPed < selfHalfLen + 10.5 && latPed < corridorHalfW + 0.55) {
                const gapPed = fwdPed - selfHalfLen;
                targetSpd = Math.min(targetSpd, gapPed <= 2.6 ? 0 : Math.max(0, (gapPed - 2.6) * 1.5));
                if (targetSpd < 0.7) {
                  stoppedForSignalOrObstacle = true;
                  break;
                }
              }
            }
          }
        }

        // World Wall/Prop Lookahead so vehicles steer around pillars/props instead of blindly ramming them
        if (!isRouteBus && curActualSpd > 1.2 && distPlayer < 120) {
          const wallProbe = this.resolveCircleColliders(v.x + selfFx * 6.2, v.z + selfFz * 6.2, 0.95, true, v.y);
          if (wallProbe.hit) {
            targetSpd = Math.min(targetSpd, 3.2);
            if (Math.abs(v.trafficBypassOffset ?? 0) < 0.5) {
              for (const shift of [-3.8, 3.8, -6.2, 6.2]) {
                if (this.isBypassCorridorClear(v, selfFx, selfFz, selfRx, selfRz, shift, 14)) {
                  v.trafficBypassOffset = shift;
                  v.trafficBypassTimer = 1.8;
                  break;
                }
              }
            }
          }
        }

        if (obstacleBlocking && distPlayer < 35 && curActualSpd > 1.5 && (!v.aiHornCooldown || v.aiHornCooldown <= 0)) {
          v.aiHornCooldown = 3.2;
          this.audio.playHorn();
        }

        // Anti-Gridlock Self-Recovery (don't trigger while actively bypassing or gently backing out!)
        const activeBypass = Math.abs(v.trafficBypassOffset ?? 0) > 0.5 || (v.trafficReverseTimer ?? 0) > 0;
        if (curActualSpd < 0.85 && !stoppedForSignalOrObstacle && !isRouteBus && !activeBypass) {
          v.trafficStuckTimer += dt;
          if (v.trafficStuckTimer > 3.2) {
            const escapeTurn = this.findTurnDirectionAt(v.x, v.z, horizontal);
            if (escapeTurn && v.trafficTurnCooldown <= 0) {
              v.trafficDir = { dx: escapeTurn.dx, dz: escapeTurn.dz };
              v.trafficTurnCooldown = 3.0;
              v.trafficStuckTimer = 0;
              v.trafficBypassOffset = 0;
              activeSeg = escapeTurn.seg;
              horizontal = escapeTurn.dx !== 0;
            } else {
              this.streamTrafficVehicleNearPlayer(v);
              continue;
            }
          }
        } else {
          v.trafficStuckTimer = 0;
        }

        const prevSpd = v.trafficSpeed;
        const braking = targetSpd < v.trafficSpeed;
        const accelRate = braking ? 15.5 : 4.6;
        v.trafficSpeed = THREE.MathUtils.damp(v.trafficSpeed, targetSpd, accelRate, dt);
        if (targetSpd <= 0.1 && v.trafficSpeed < 0.35) v.trafficSpeed = 0;
        const isBraking = v.trafficSpeed < prevSpd - 0.1 || targetSpd < 0.5;
        if (!v.wrecked && v.rearDamage <= 0.62 && distPlayer < 95) {
          v.rig.taillightMat.emissiveIntensity = isBraking ? 2.4 : 0.55;
        }

        const bypassShift = v.trafficBypassOffset ?? 0;
        const reversingOut = (v.trafficReverseTimer ?? 0) > 0;

        if (isRouteBus) {
          const toX = busDestX - v.x;
          const toZ = busDestZ - v.z;
          const toLen = Math.max(0.01, Math.hypot(toX, toZ));
          const ux = toX / toLen;
          const uz = toZ / toLen;
          const rUx = -uz;
          const rUz = ux;
          const latVel = THREE.MathUtils.clamp(bypassShift * 1.4, -3.4, 3.4);
          const spdCmd = reversingOut ? -2.2 : v.trafficSpeed;
          const velDamp = braking ? 13.5 : 6.2;
          const goalVx = ux * spdCmd + rUx * latVel * (Math.abs(bypassShift) > 0.4 ? 1 : 0);
          const goalVz = uz * spdCmd + rUz * latVel * (Math.abs(bypassShift) > 0.4 ? 1 : 0);
          v.vx = THREE.MathUtils.damp(v.vx, goalVx, velDamp, dt);
          v.vz = THREE.MathUtils.damp(v.vz, goalVz, velDamp, dt);
          v.x += v.vx * dt;
          v.z += v.vz * dt;
          const desiredYaw = Math.atan2(ux + rUx * THREE.MathUtils.clamp(latVel * 0.08, -0.25, 0.25), uz + rUz * THREE.MathUtils.clamp(latVel * 0.08, -0.25, 0.25));
          let yDiff = desiredYaw - v.yaw;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          v.yaw += yDiff * Math.min(1, dt * 6.0);
        } else {
          // ACTIVE RIGHT-HAND LANE CENTERING + SMOOTH OBSTACLE BYPASS STEERING
          const dirSign = horizontal ? v.trafficDir.dx : v.trafficDir.dz;
          const baseLaneOffset = activeSeg ? this.getRightHandLaneOffset(activeSeg, dirSign, v.trafficLaneIdx) : 0;
          const axisRightSign = horizontal ? dirSign : -dirSign;
          const bypassWorldOffset = bypassShift * axisRightSign;
          const targetCross = activeSeg ? activeSeg.coord + baseLaneOffset + bypassWorldOffset : horizontal ? v.z : v.x;
          const crossErr = targetCross - (horizontal ? v.z : v.x);
          const correctCrossVel = THREE.MathUtils.clamp(crossErr * 2.8, -5.2, 5.2);

          const allowLateral = v.trafficSpeed > 0.3 || Math.abs(bypassShift) > 0.4 || reversingOut;
          const fwdSpdCmd = reversingOut ? -2.4 : v.trafficSpeed;
          const laneVx = horizontal ? v.trafficDir.dx * fwdSpdCmd : allowLateral ? correctCrossVel : 0;
          const laneVz = horizontal ? (allowLateral ? correctCrossVel : 0) : v.trafficDir.dz * fwdSpdCmd;
          const velDamp = braking && !activeBypass ? 13.5 : 6.5;
          v.vx = THREE.MathUtils.damp(v.vx, laneVx, velDamp, dt);
          v.vz = THREE.MathUtils.damp(v.vz, laneVz, velDamp, dt);
          v.x += v.vx * dt;
          v.z += v.vz * dt;

          const desiredYaw =
            Math.atan2(v.trafficDir.dx, v.trafficDir.dz) +
            THREE.MathUtils.clamp(crossErr * 0.055, -0.32, 0.32) * (horizontal ? -dirSign : dirSign);
          let yDiff = desiredYaw - v.yaw;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          v.yaw += yDiff * Math.min(1, dt * 6.5);

          if (
            !activeSeg ||
            this.isInCoveWater(v.x, v.z) ||
            v.x < -1040 ||
            v.x > 1890 ||
            Math.abs(v.z) > 960
          ) {
            this.streamTrafficVehicleNearPlayer(v);
            continue;
          }
        }

        // Enforce multi-wheel OBB solid world collision on nearby traffic & buses too!
        if (distPlayer < 95) {
          const tCol = this.resolveVehicleColliders(v.x, v.z, v.yaw, VEHICLE_SPECS[v.kind], v.y);
          if (tCol.hit) {
            v.x = tCol.x;
            v.z = tCol.z;
            const vn = v.vx * tCol.normalX + v.vz * tCol.normalZ;
            if (vn < 0) {
              v.vx -= tCol.normalX * vn;
              v.vz -= tCol.normalZ * vn;
            }
          }
        }

        // Axle-sampled slope pitch so traffic & buses smoothly ride the sloped Grand Bay Bridge!
        if (distPlayer < 95) {
          const halfWb = VEHICLE_SPECS[v.kind].wheelBase * 0.5;
          const fx = Math.sin(v.yaw);
          const fz = Math.cos(v.yaw);
          const frontY = Math.max(0, this.world.groundHeightAt(v.x + fx * halfWb, v.z + fz * halfWb, v.y));
          const rearY = Math.max(0, this.world.groundHeightAt(v.x - fx * halfWb, v.z - fz * halfWb, v.y));
          v.y = (frontY + rearY) * 0.5;
          const targetPitch = Math.atan2(rearY - frontY, halfWb * 2);
          v.pitchAngle = THREE.MathUtils.damp(v.pitchAngle, targetPitch, 10, dt);
          v.rig.root.rotation.order = 'YXZ';
          v.rig.root.rotation.set(v.pitchAngle, v.yaw, 0);
          v.rig.root.position.set(v.x, v.y, v.z);
          if (v.rig.bodyGroup) {
            const brakeDive = isBraking ? 0.032 : 0;
            v.rig.bodyGroup.rotation.x = THREE.MathUtils.damp(v.rig.bodyGroup.rotation.x, brakeDive, 8, dt);
          }
          const spinDelta = (v.trafficSpeed / 0.36) * dt;
          for (let wi = 0; wi < v.rig.wheels.length; wi++) {
            v.rig.wheels[wi].rotation.x += spinDelta;
          }
        } else {
          v.y = Math.max(0, this.world.groundHeightAt(v.x, v.z, v.y));
          v.rig.root.position.set(v.x, v.y, v.z);
          v.rig.root.rotation.y = v.yaw;
        }
      }
    }

    function routeHasStopAhead(bus: VehicleEntity, distWp: number): boolean {
      if (bus.busRouteIdx === undefined || bus.busWpIdx === undefined) return false;
      const wp = BUS_ROUTES[bus.busRouteIdx].waypoints[bus.busWpIdx];
      return Boolean(wp.stopName) && distWp < 28;
    }

    if (anyOfficerArresting && !this.isDancing) {
      this.arrestProgress = Math.min(1, this.arrestProgress + dt / 2.2);
      if (this.arrestProgress >= 1) {
        this.triggerBusted();
      }
    } else if (!this.isDancing) {
      this.arrestProgress = Math.max(0, this.arrestProgress - dt * 1.4);
    }
  }

  private updatePedestriansAndEnemies(dt: number): void {
    for (const p of this.peds) {
      if (p.traumaState === 'dead' && p.knockbackTimer <= 0) {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.hp = 100;
          p.maxHp = 100;
          p.traumaState = 'ok';
          p.downedTimer = 0;
          p.emsClaimed = false;
          p.y = this.world.groundHeightAt(p.x, p.z);
          p.vx = 0;
          p.vy = 0;
          p.vz = 0;
          p.rig.root.rotation.x = 0;
          p.speed = 2.0;
          p.fleeTimer = 0;
          p.active = true;
          p.rig.root.visible = true;
        }
        continue;
      }
      if (!p.active) continue;

      // Downed/Critical Civilian waiting on ground for EMS Ambulance resuscitation!
      if (p.traumaState === 'downed' && p.knockbackTimer <= 0) {
        p.downedTimer = (p.downedTimer ?? 55) - dt;
        const gy = this.world.groundHeightAt(p.x, p.z);
        p.rig.root.rotation.order = 'YXZ';
        p.rig.root.rotation.x = Math.PI * 0.48 * p.tumbleSign;
        p.rig.root.position.set(p.x, gy + 0.14, p.z);
        // Subtle breathing chest pulse on downed victims
        p.rig.torso.rotation.x = Math.sin(this.elapsed * 3.2) * 0.04;
        if (p.downedTimer <= 0) {
          p.traumaState = 'dead';
          p.active = false;
          p.rig.root.visible = false;
          p.rig.root.rotation.x = 0;
          p.respawnTimer = 16;
        }
        continue;
      }

      // Skip heavy skeletal animations for very distant healthy NPCs (mobile optimization)
      const pedDistSq = (p.x - this.px) * (p.x - this.px) + (p.z - this.pz) * (p.z - this.pz);
      if (pedDistSq > 92 * 92 && p.knockbackTimer <= 0 && !p.isCallingPolice && p.hostileTimer <= 0) {
        p.rig.root.visible = false;
        continue;
      }
      p.rig.root.visible = true;

      // Knockback / Car Hit Ragdoll Launch Physics!
      if (p.knockbackTimer > 0) {
        p.knockbackTimer -= dt;
        p.vy -= 22 * dt;
        const nx = p.x + p.vx * dt;
        const nz = p.z + p.vz * dt;
        const kcol = this.resolveCircleColliders(nx, nz, 0.42, false, p.y);
        p.x = kcol.x;
        p.z = kcol.z;
        if (kcol.hit) {
          p.vx *= -0.3;
          p.vz *= -0.3;
        }
        p.y += p.vy * dt;
        const groundY = this.world.groundHeightAt(p.x, p.z);
        if (p.y <= groundY) {
          p.y = groundY;
          p.vy = p.vy < -5 ? -p.vy * 0.25 : 0;
          p.vx *= Math.exp(-8.5 * dt);
          p.vz *= Math.exp(-8.5 * dt);
        } else {
          p.vx *= Math.exp(-1.2 * dt);
          p.vz *= Math.exp(-1.2 * dt);
        }
        const targetTilt = (Math.PI * 0.46) * p.tumbleSign;
        p.rig.root.rotation.order = 'YXZ';
        p.rig.root.rotation.x = THREE.MathUtils.damp(p.rig.root.rotation.x, targetTilt, 10, dt);
        p.rig.root.position.set(p.x, p.y + 0.16, p.z);
        animateCharacter(p.rig, 0.1, false, 0, 'fist', this.elapsed);

        if (p.knockbackTimer <= 0) {
          if (p.traumaState === 'dead') {
            p.active = false;
            p.rig.root.visible = false;
            p.rig.root.rotation.x = 0;
            p.respawnTimer = 18;
          } else if (p.traumaState === 'downed') {
            // Stay visibly lying on the ground waiting for EMS Ambulance!
            p.rig.root.rotation.x = Math.PI * 0.48 * p.tumbleSign;
            p.rig.root.position.set(p.x, groundY + 0.14, p.z);
          } else {
            p.rig.root.rotation.x = 0;
            p.y = groundY;
          }
        }
        continue;
      }

      if (this.isDancing) {
        // Only animate nearby crowd dancing (skip distant NPCs to keep dance super smooth!)
        if (Math.hypot(p.x - this.px, p.z - this.pz) > 40) continue;
        if (p.isCallingPolice) {
          p.isCallingPolice = false;
          p.callTimer = 0;
          p.witnessMarker.visible = false;
        }
        p.yaw = Math.atan2(this.px - p.x, this.pz - p.z);
        p.rig.root.position.set(p.x, p.y, p.z);
        p.rig.root.rotation.x = 0;
        p.rig.root.rotation.y = p.yaw;
        animateCharacter(p.rig, 0, true, 0, 'fist', this.elapsed, true);
        continue;
      }

      if (p.isCallingPolice) {
        p.callTimer += dt;
        p.witnessMarker.rotation.y += dt * 5;
        p.witnessMarker.position.y = 2.25 + Math.sin(this.elapsed * 10) * 0.12;
        // Stand still facing player/phone while calling
        p.yaw = Math.atan2(this.px - p.x, this.pz - p.z);
        p.rig.root.position.set(p.x, 0, p.z);
        p.rig.root.rotation.y = p.yaw;
        p.rig.root.rotation.x = 0;
        animateCharacter(p.rig, 0, true, 0, 'fist', this.elapsed);
        p.rig.rightArm.rotation.x = -1.6; // holding phone to ear

        if (p.callTimer >= p.callDuration) {
          p.isCallingPolice = false;
          p.callTimer = 0;
          p.witnessMarker.visible = false;
          this.queuePoliceDispatch(
            1,
            8.5,
            'Диспетчер: поступил вызов от очевидца, ближайший патруль направлен в район.'
          );
        }
        continue;
      }

      if (p.hostileTimer > 0 && !this.isDancing) {
        p.hostileTimer -= dt;
        const hdx = this.px - p.x;
        const hdz = this.pz - p.z;
        const hdist = Math.hypot(hdx, hdz);
        p.yaw = Math.atan2(hdx, hdz);

        if (hdist > 1.75) {
          const chaseSpd = 5.5;
          const hnx = p.x + (hdx / Math.max(0.1, hdist)) * chaseSpd * dt;
          const hnz = p.z + (hdz / Math.max(0.1, hdist)) * chaseSpd * dt;
          const hcol = this.resolveCircleColliders(hnx, hnz, 0.42, false, p.y);
          p.x = hcol.x;
          p.z = hcol.z;
          p.rig.root.position.set(p.x, 0, p.z);
          p.rig.root.rotation.x = 0;
          p.rig.root.rotation.y = p.yaw;
          animateCharacter(p.rig, 0.85, true, 0, 'fist', this.elapsed, false);
        } else {
          p.attackCooldown -= dt;
          let punchTimer = 0;
          if (this.currentVehicle) {
            const carSpd = Math.hypot(this.currentVehicle.vx, this.currentVehicle.vz);
            if (carSpd < 6.5) {
              p.yankProgress += dt;
              if (p.attackCooldown <= 0) {
                p.attackCooldown = 0.85;
                punchTimer = 0.25;
                this.audio.playPunch();
                this.currentVehicle.suspVel -= 1.6;
                this.takeDamage(4);
              }
              if (p.yankProgress >= 1.9) {
                p.yankProgress = 0;
                this.enterOrExitVehicle();
                this.showToast('Водитель вытащил вас из машины!');
              }
            } else {
              p.yankProgress = 0;
            }
          } else if (p.attackCooldown <= 0) {
            p.attackCooldown = 0.9;
            punchTimer = 0.25;
            this.audio.playPunch();
            this.takeDamage(7);
          }
          p.rig.root.position.set(p.x, 0, p.z);
          p.rig.root.rotation.x = 0;
          p.rig.root.rotation.y = p.yaw;
          animateCharacter(p.rig, 0, true, punchTimer, 'fist', this.elapsed, false);
        }
        continue;
      }

      if (p.fleeTimer > 0) {
        p.fleeTimer -= dt;
        p.aiState = 'flee';
        if (p.fleeTimer <= 0) {
          p.speed = 2.0;
          p.aiState = 'walk';
        }
      }

      if (
        !p.isCallingPolice &&
        p.hostileTimer <= 0 &&
        p.fleeTimer <= 0 &&
        Math.hypot(p.x - this.px, p.z - this.pz) > 82
      ) {
        this.streamPedNearPlayer(p);
      }

      // Smart NPC AI reactions: aim threat, speeding car dodge, curious watching, idle look & chat!
      const pdxP = this.px - p.x;
      const pdzP = this.pz - p.z;
      const distPlayer = Math.hypot(pdxP, pdzP);

      if (p.fleeTimer <= 0 && distPlayer < 16 && this.isAimingActive() && !this.currentVehicle) {
        const aimFwdX = -Math.sin(this.camYaw);
        const aimFwdZ = -Math.cos(this.camYaw);
        const dot = (aimFwdX * -pdxP + aimFwdZ * -pdzP) / Math.max(0.1, distPlayer);
        if (dot > 0.78) {
          if (p.personality === 'bold') {
            p.hostileTimer = 6.5;
            p.aiState = 'walk';
          } else if (p.personality === 'curious') {
            p.aiState = 'watch';
            p.stateTimer = 1.6;
          } else {
            p.fleeTimer = 5.5;
            p.aiState = 'flee';
            p.dirX = -pdxP / Math.max(0.1, distPlayer);
            p.dirZ = -pdzP / Math.max(0.1, distPlayer);
            p.speed = 5.4;
          }
        }
      }

      // Speeding car dodge: sidestep perpendicularly if an oncoming vehicle approaches fast
      let dodgingCar = false;
      if (p.aiState !== 'flee' || p.fleeTimer < 4.5) {
        for (const cv of this.vehicles) {
          if (!cv.active) continue;
          const vSpd = Math.hypot(cv.vx, cv.vz);
          if (vSpd < 4.6) continue;
          const vxToP = p.x - cv.x;
          const vzToP = p.z - cv.z;
          const vDist = Math.hypot(vxToP, vzToP);
          if (vDist > 11 || vDist < 0.1) continue;
          const vDirX = cv.vx / vSpd;
          const vDirZ = cv.vz / vSpd;
          const ahead = vxToP * vDirX + vzToP * vDirZ;
          const lateral = vxToP * -vDirZ + vzToP * vDirX;
          if (ahead > 0 && Math.abs(lateral) < 3.4) {
            const side = lateral >= 0 ? 1 : -1;
            p.dirX = -vDirZ * side;
            p.dirZ = vDirX * side;
            p.speed = 5.2;
            p.aiState = 'dodge_car';
            p.stateTimer = 0.7;
            dodgingCar = true;
            break;
          }
        }
      }

      p.stateTimer -= dt;
      if (!dodgingCar && p.fleeTimer <= 0 && p.stateTimer <= 0) {
        if (p.aiState === 'walk') {
          const roll = Math.random();
          if (roll < 0.18) {
            p.aiState = 'idle_look';
            p.stateTimer = 1.6 + Math.random() * 2.2;
          } else {
            p.stateTimer = 3.5 + Math.random() * 4.5;
          }
        } else {
          p.aiState = 'walk';
          p.speed = 1.85 + Math.random() * 0.5;
          p.stateTimer = 4 + Math.random() * 4;
        }
      }

      let moveSpeed = p.speed;
      if (p.aiState === 'idle_look' || p.aiState === 'watch' || p.aiState === 'chat') {
        moveSpeed = 0;
        if (p.aiState === 'watch') {
          p.yaw = Math.atan2(pdxP, pdzP);
        }
      } else {
        const nx = p.x + p.dirX * moveSpeed * dt;
        const nz = p.z + p.dirZ * moveSpeed * dt;
        const res = this.resolveCircleColliders(nx, nz, 0.4, false, p.y);
        p.x = res.x;
        p.z = res.z;
        if (res.hit) {
          // Wall-slide steering turn instead of abrupt 180 flip
          const turn = Math.random() < 0.5 ? 1.2 : -1.2;
          const cosT = Math.cos(turn);
          const sinT = Math.sin(turn);
          const rx = p.dirX * cosT - p.dirZ * sinT;
          const rz = p.dirX * sinT + p.dirZ * cosT;
          p.dirX = rx;
          p.dirZ = rz;
        }
        p.yaw = Math.atan2(p.dirX, p.dirZ);
      }

      const groundY = this.world.groundHeightAt(p.x, p.z, p.y);
      p.y = groundY;
      p.rig.root.position.set(p.x, p.y, p.z);
      p.rig.root.rotation.x = 0;
      p.rig.root.rotation.y = p.yaw;
      animateCharacter(p.rig, moveSpeed / 6, true, 0, 'fist', this.elapsed, false);
    }

    // Mission Enemies
    for (const en of this.missionEnemies) {
      if (!en.alive) continue;
      const dx = this.px - en.x;
      const dz = this.pz - en.z;
      const dist = Math.hypot(dx, dz);
      en.yaw = Math.atan2(dx, dz);
      en.rig.root.rotation.y = en.yaw;

      if (this.isDancing) {
        animateCharacter(en.rig, 0, true, 0, 'fist', this.elapsed, true);
        continue;
      }

      if (dist > 7 && dist < 35) {
        const nx = en.x + (dx / dist) * 3.4 * dt;
        const nz = en.z + (dz / dist) * 3.4 * dt;
        const col = this.resolveCircleColliders(nx, nz, 0.42, false, this.world.groundHeightAt(nx, nz, 0));
        en.x = col.x;
        en.z = col.z;
        en.rig.root.position.set(en.x, this.world.groundHeightAt(en.x, en.z, 0), en.z);
        animateCharacter(en.rig, 0.55, true, 0, 'pistol', this.elapsed);
      } else {
        animateCharacter(en.rig, 0, true, 0, 'pistol', this.elapsed);
      }

      if (dist < 28 && this.wastedTimer <= 0 && this.bustedTimer <= 0) {
        en.fireCooldown -= dt;
        if (en.fireCooldown <= 0) {
          en.fireCooldown = 1.45 + Math.random() * 0.7;
          const b = new THREE.Mesh(this.sharedBulletGeo, this.getBulletMat(0xf87171));
          b.position.set(en.x, en.rig.root.position.y + 1.3, en.z);
          b.rotation.y = en.yaw;
          this.scene.add(b);
          this.bullets.push({
            mesh: b,
            vx: (dx / Math.max(0.1, dist)) * 46,
            vy: 0,
            vz: (dz / Math.max(0.1, dist)) * 46,
            life: 0.75,
            dmg: 8,
            fromEnemy: true,
          });
        }
      }
    }
  }

  private resolveWorldSolidCollisions(dt: number): void {
    // While dancing, crowds stand in place — skip heavy O(n²) collision checks for smooth FPS!
    if (this.isDancing) return;
    const activeVehicles = this.vehicles.filter((v) => v.active);

    // 1. ALL Vehicle-vs-Vehicle exact SAT OBB solid collisions (zero bumper/body clipping!)
    for (let i = 0; i < activeVehicles.length; i++) {
      const a = activeVehicles[i];
      if (a === this.currentVehicle) continue; // Player car already resolved against others in updatePlayerVehicle
      for (let j = i + 1; j < activeVehicles.length; j++) {
        const b = activeVehicles[j];
        if (b === this.currentVehicle) continue;
        this.resolveVehiclePairOBB(a, b, false);
      }
    }

    // 2. ALL NPC/Police Vehicles vs Pedestrians & Officers (knock down if moving, push out if stopped)
    for (const v of activeVehicles) {
      if (v === this.currentVehicle) continue;
      const spec = VEHICLE_SPECS[v.kind];
      const carRad = Math.max(spec.width * 0.72, spec.length * 0.38);
      const vSpd = Math.hypot(v.vx, v.vz);
      const vDirX = vSpd > 0.2 ? v.vx / vSpd : Math.sin(v.yaw);
      const vDirZ = vSpd > 0.2 ? v.vz / vSpd : Math.cos(v.yaw);

      // Peds
      for (const p of this.peds) {
        if (!p.active || p.knockbackTimer > 0.35) continue;
        const dx = p.x - v.x;
        const dz = p.z - v.z;
        const minSep = carRad + 0.52;
        if (Math.abs(dx) > minSep || Math.abs(dz) > minSep) continue;
        const dist = Math.hypot(dx, dz);
        if (dist >= minSep) continue;

        const nx = dist > 0.001 ? dx / dist : vDirX;
        const nz = dist > 0.001 ? dz / dist : vDirZ;
        if (vSpd > 3.6) {
          const launch = Math.max(6.2, vSpd * 0.78);
          this.hitPedestrian(
            p,
            vSpd > 10 ? 28 : 14,
            vDirX * launch * 0.7 + nx * launch * 0.45,
            vDirZ * launch * 0.7 + nz * launch * 0.45,
            2.9 + Math.min(3.5, vSpd * 0.2),
            false
          );
          if (Math.hypot(v.x - this.px, v.z - this.pz) < 42) {
            this.audio.playPunch();
          }
          v.vx *= 0.88;
          v.vz *= 0.88;
        } else {
          p.x = v.x + nx * minSep;
          p.z = v.z + nz * minSep;
          p.rig.root.position.set(p.x, p.y, p.z);
        }
      }

      // Officers
      for (const off of this.policeOfficers) {
        if (!off.active || off.hp <= 0 || off.cruiser === v) continue;
        const dx = off.x - v.x;
        const dz = off.z - v.z;
        const minSep = carRad + 0.52;
        if (Math.abs(dx) > minSep || Math.abs(dz) > minSep) continue;
        const dist = Math.hypot(dx, dz);
        if (dist >= minSep) continue;

        const nx = dist > 0.001 ? dx / dist : vDirX;
        const nz = dist > 0.001 ? dz / dist : vDirZ;
        if (vSpd > 4.2 && off.knockbackTimer <= 0.1) {
          const launch = Math.max(5.5, vSpd * 0.7);
          this.hitLawUnit(
            off,
            vSpd > 10 ? 22 : 10,
            vDirX * launch * 0.65 + nx * launch * 0.5,
            vDirZ * launch * 0.65 + nz * launch * 0.5,
            2.6 + Math.min(2.8, vSpd * 0.18),
            false
          );
          if (Math.hypot(v.x - this.px, v.z - this.pz) < 42) {
            this.audio.playPunch();
          }
        } else {
          off.x = v.x + nx * minSep;
          off.z = v.z + nz * minSep;
          off.rig.root.position.set(off.x, off.y, off.z);
        }
      }
    }

    // 3. Player on foot vs Vehicles: exact OBB bounds & closing impact speed (NO lethal touch bugs!)
    if (this.playerVehicleHitGraceTimer > 0) this.playerVehicleHitGraceTimer -= dt;
    if (!this.currentVehicle && !this.activeCutscene && this.wastedTimer <= 0 && this.bustedTimer <= 0) {
      const pR = 0.44;
      for (const v of activeVehicles) {
        const spec = VEHICLE_SPECS[v.kind];
        const maxBound = spec.length * 0.5 + pR + 0.4;
        const relX = this.px - v.x;
        const relZ = this.pz - v.z;
        if (Math.abs(relX) > maxBound || Math.abs(relZ) > maxBound) continue;

        const fx = Math.sin(v.yaw);
        const fz = Math.cos(v.yaw);
        const rx = -fz;
        const rz = fx;
        const localF = relX * fx + relZ * fz;
        const localR = relX * rx + relZ * rz;
        const halfL = spec.length * 0.5;
        const halfW = spec.width * 0.5;

        const clampedF = THREE.MathUtils.clamp(localF, -halfL, halfL);
        const clampedR = THREE.MathUtils.clamp(localR, -halfW, halfW);
        const df = localF - clampedF;
        const dr = localR - clampedR;
        const dist = Math.hypot(df, dr);
        if (dist >= pR) continue;

        // Contact normal pointing OUT from car hull toward player
        let nx: number;
        let nz: number;
        if (dist > 0.001) {
          nx = (fx * df + rx * dr) / dist;
          nz = (fz * df + rz * dr) / dist;
        } else {
          nx = rx;
          nz = rz;
        }

        const pushOut = pR - dist + 0.04;
        const safePos = this.resolveCircleColliders(this.px + nx * pushOut, this.pz + nz * pushOut, pR, false, this.py);
        this.px = safePos.x;
        this.pz = safePos.z;

        const vSpd = Math.hypot(v.vx, v.vz);
        // Require the VEHICLE ITSELF to be moving fast into the player (eliminates phantom damage when touching parked/slow/side-brushing cars!)
        const carOnlyClosing = v.vx * nx + v.vz * nz;
        const isFriendlyCab = v === this.clientTaxi.vehicle && this.clientTaxi.stage === 'approaching';
        const isFriendlyBus = v.kind === 'bus' && v.busRouteIdx !== undefined && vSpd < 9.5;

        // Require same elevation AND the VEHICLE ITSELF driving fast directly toward the player!
        const sameHeight = Math.abs(this.py - v.y) < 2.2;
        if (
          sameHeight &&
          !isFriendlyCab &&
          !isFriendlyBus &&
          carOnlyClosing > 7.2 &&
          vSpd > 8.0 &&
          this.playerVehicleHitGraceTimer <= 0 &&
          this.playerKnockbackTimer <= 0.1
        ) {
          const massMult = THREE.MathUtils.clamp(Math.sqrt(spec.mass / 1500), 0.78, 1.45);
          const dmg = Math.round(THREE.MathUtils.clamp((carOnlyClosing - 5.5) * 3.0 * massMult, 8, 56));
          const launch = THREE.MathUtils.clamp(carOnlyClosing * 0.68 * massMult, 5.5, 16.0);
          const vDirX = v.vx / Math.max(0.1, vSpd);
          const vDirZ = v.vz / Math.max(0.1, vSpd);

          this.playerKbVx = vDirX * launch * 0.65 + nx * launch * 0.45;
          this.playerKbVz = vDirZ * launch * 0.65 + nz * launch * 0.45;
          this.pvy = Math.max(this.pvy, carOnlyClosing > 12 ? 5.2 : 3.4);
          this.pGrounded = false;
          this.playerKnockbackTimer = carOnlyClosing > 12 ? 1.2 : 0.75;
          this.playerVehicleHitGraceTimer = 1.25;
          this.playerTumbleSign = Math.random() < 0.5 ? 1 : -1;
          this.takeDamage(dmg);
          this.damageVehicle(v, Math.min(3.5, carOnlyClosing * 0.18), 'front');
          this.audio.playCrash();
          this.spawnSmokePuff(this.px, this.py + 0.55, this.pz, 0xd4d4d8, 0.34, 0.44);
          this.showToast(`Вас сбила машина! -${dmg} HP`);
        }
        this.protagonist.root.position.set(this.px, this.py, this.pz);
      }
    }

    // 4. Pedestrian-vs-Pedestrian solid separation & brief friendly chats
    const bodySep = 0.88;
    for (let i = 0; i < this.peds.length; i++) {
      const a = this.peds[i];
      if (!a.active) continue;
      for (let j = i + 1; j < this.peds.length; j++) {
        const b = this.peds[j];
        if (!b.active) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        if (Math.abs(dx) > bodySep || Math.abs(dz) > bodySep) continue;
        const dist = Math.hypot(dx, dz);
        if (dist >= bodySep) continue;

        const nx = dist > 0.001 ? dx / dist : 1;
        const nz = dist > 0.001 ? dz / dist : 0;
        const push = (bodySep - dist) * 0.5;
        a.x -= nx * push;
        a.z -= nz * push;
        b.x += nx * push;
        b.z += nz * push;
        a.rig.root.position.set(a.x, a.y, a.z);
        b.rig.root.position.set(b.x, b.y, b.z);
      }
    }

    // 5. Officer-vs-Officer & Officer-vs-Pedestrian solid separation
    for (let i = 0; i < this.policeOfficers.length; i++) {
      const a = this.policeOfficers[i];
      if (!a.active || a.hp <= 0) continue;
      for (let j = i + 1; j < this.policeOfficers.length; j++) {
        const b = this.policeOfficers[j];
        if (!b.active || b.hp <= 0) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        if (Math.abs(dx) > bodySep || Math.abs(dz) > bodySep) continue;
        const dist = Math.hypot(dx, dz);
        if (dist >= bodySep) continue;
        const nx = dist > 0.001 ? dx / dist : 1;
        const nz = dist > 0.001 ? dz / dist : 0;
        const push = (bodySep - dist) * 0.5;
        a.x -= nx * push;
        a.z -= nz * push;
        b.x += nx * push;
        b.z += nz * push;
        a.rig.root.position.set(a.x, a.y, a.z);
        b.rig.root.position.set(b.x, b.y, b.z);
      }
      for (const p of this.peds) {
        if (!p.active) continue;
        const dx = p.x - a.x;
        const dz = p.z - a.z;
        if (Math.abs(dx) > bodySep || Math.abs(dz) > bodySep) continue;
        const dist = Math.hypot(dx, dz);
        if (dist >= bodySep) continue;
        const nx = dist > 0.001 ? dx / dist : 1;
        const nz = dist > 0.001 ? dz / dist : 0;
        const push = (bodySep - dist) * 0.5;
        a.x -= nx * push;
        a.z -= nz * push;
        p.x += nx * push;
        p.z += nz * push;
        p.rig.root.position.set(p.x, p.y, p.z);
      }
    }

    // 6. Player on foot vs Pedestrians & Officers: solid body block + SPRINT TACKLE knockdown!
    if (!this.currentVehicle && !this.isDancing && !this.activeCutscene && this.wastedTimer <= 0 && this.bustedTimer <= 0) {
      const isSprintingFast = this.playerSpeedFoot >= 8.2;
      const tackleSep = isSprintingFast ? 1.15 : 0.88;

      for (const p of this.peds) {
        if (!p.active) continue;
        const dx = p.x - this.px;
        const dz = p.z - this.pz;
        if (Math.abs(dx) > tackleSep || Math.abs(dz) > tackleSep) continue;
        const dist = Math.hypot(dx, dz);
        if (dist >= tackleSep) continue;

        const nx = dist > 0.001 ? dx / dist : this.playerMoveDirX;
        const nz = dist > 0.001 ? dz / dist : this.playerMoveDirZ;

        if (isSprintingFast && p.knockbackTimer <= 0.05 && this.sprintTackleCooldown <= 0) {
          this.sprintTackleCooldown = 0.16;
          const launchX = this.playerMoveDirX * 7.8 + nx * 3.4;
          const launchZ = this.playerMoveDirZ * 7.8 + nz * 3.4;
          p.vx = launchX;
          p.vz = launchZ;
          p.vy = 3.2;
          p.knockbackTimer = 1.05;
          p.tumbleSign = Math.random() < 0.5 ? 1 : -1;
          p.hp -= 12;
          if (p.isCallingPolice && p.hp > 0) {
            p.isCallingPolice = false;
            p.callTimer = 0;
            p.witnessMarker.visible = false;
            this.showToast('Вы сбили свидетеля с ног!');
          }
          if (p.hp <= 0) {
            this.hitPedestrian(p, 0, launchX, launchZ, 3.2);
          } else if (p.personality === 'bold') {
            p.hostileTimer = 8;
          } else {
            p.fleeTimer = 6.5;
            p.aiState = 'flee';
            p.speed = 5.4;
            p.dirX = nx;
            p.dirZ = nz;
          }
          this.audio.playPunch();
          this.spawnSmokePuff(p.x, p.y + 0.65, p.z, 0xe4e4e7, 0.34, 0.45);
        } else {
          // Solid shoulder-to-shoulder push so player never walks through NPCs
          const overlap = Math.max(0, 0.88 - dist);
          if (overlap > 0) {
            p.x += nx * overlap * 0.65;
            p.z += nz * overlap * 0.65;
            this.px -= nx * overlap * 0.35;
            this.pz -= nz * overlap * 0.35;
            p.rig.root.position.set(p.x, p.y, p.z);
            this.protagonist.root.position.set(this.px, this.py, this.pz);
          }
        }
      }

      for (const off of this.policeOfficers) {
        if (!off.active || off.hp <= 0) continue;
        const dx = off.x - this.px;
        const dz = off.z - this.pz;
        if (Math.abs(dx) > tackleSep || Math.abs(dz) > tackleSep) continue;
        const dist = Math.hypot(dx, dz);
        if (dist >= tackleSep) continue;

        const nx = dist > 0.001 ? dx / dist : this.playerMoveDirX;
        const nz = dist > 0.001 ? dz / dist : this.playerMoveDirZ;

        if (isSprintingFast && off.knockbackTimer <= 0.05 && this.sprintTackleCooldown <= 0) {
          this.sprintTackleCooldown = 0.22;
          const launchX = this.playerMoveDirX * 7.2 + nx * 3.0;
          const launchZ = this.playerMoveDirZ * 7.2 + nz * 3.0;
          this.hitLawUnit(off, 14, launchX, launchZ, 2.8);
          this.audio.playPunch();
          this.spawnSmokePuff(off.x, off.y + 0.65, off.z, 0xe4e4e7, 0.36, 0.45);
          this.addCrimeHeat(45, true);
        } else {
          const overlap = Math.max(0, 0.88 - dist);
          if (overlap > 0) {
            off.x += nx * overlap * 0.65;
            off.z += nz * overlap * 0.65;
            this.px -= nx * overlap * 0.35;
            this.pz -= nz * overlap * 0.35;
            off.rig.root.position.set(off.x, off.y, off.z);
            this.protagonist.root.position.set(this.px, this.py, this.pz);
          }
        }
      }
    }
  }

  private updatePickupsBulletsAndMissions(dt: number): void {
    for (const pk of this.pickups) {
      if (pk.cooldown > 0) {
        pk.cooldown -= dt;
        if (pk.cooldown <= 0) pk.mesh.visible = true;
        continue;
      }
      pk.mesh.rotation.y += dt * 2.2;
      if (Math.hypot(pk.x - this.px, pk.z - this.pz) < 2.2) {
        pk.cooldown = 25;
        pk.mesh.visible = false;
        this.audio.playPickup();
        if (pk.type === 'cash') {
          this.cash += 300;
          this.showToast('+$300');
        } else if (pk.type === 'health') {
          this.health = Math.min(100, this.health + 45);
          this.showToast('Здоровье +45');
        } else if (pk.type === 'armor') {
          this.armor = Math.min(100, this.armor + 50);
          this.showToast('Броня +50');
        } else if (pk.type === 'ammo') {
          this.ammo.pistol += 24;
          this.ammo.smg += 60;
          this.ammo.shotgun += 12;
          this.ammo.rifle += 45;
          this.showToast('Боеприпасы пополнены!');
        } else if (pk.type === 'bribe') {
          this.wantedLevel = Math.max(0, this.wantedLevel - 1);
          this.showToast('Звезда розыска снята');
        }
      }
    }

    // Knocked streetlamp falling & respawn animation
    for (const lamp of this.world.lampPosts) {
      if (!lamp.knocked) continue;
      if (lamp.fallProgress < 1) {
        lamp.fallProgress = Math.min(1, lamp.fallProgress + dt * 3.1);
        const eased = 1 - Math.pow(1 - lamp.fallProgress, 2.2);
        const angle = eased * (Math.PI * 0.49);
        _poleAxis.set(lamp.fallDirZ, 0, -lamp.fallDirX).normalize();
        _poleQuat.setFromAxisAngle(_poleAxis, angle);
        lamp.group.quaternion.copy(_poleQuat);
        lamp.group.position.set(
          lamp.x + lamp.fallDirX * eased * 0.9,
          eased * 0.14,
          lamp.z + lamp.fallDirZ * eased * 0.9
        );
      }
      lamp.respawnTimer -= dt;
      if (lamp.respawnTimer <= 0 && Math.hypot(lamp.x - this.px, lamp.z - this.pz) > 25) {
        lamp.knocked = false;
        lamp.fallProgress = 0;
        lamp.poolMesh.visible = true;
        lamp.group.quaternion.identity();
        lamp.group.position.set(lamp.x, 0, lamp.z);
      }
    }

    // Smoke puffs (pooled!)
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.life -= dt;
      s.mesh.position.y += s.vy * dt;
      const grow = s.radius * (1 + (1 - s.life / s.maxLife) * 2.1);
      s.mesh.scale.setScalar(grow);
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (s.life / s.maxLife) * 0.45);
      if (s.life <= 0) {
        s.mesh.visible = false;
        this.smokePool.push(s.mesh);
        this.smokePuffs.splice(i, 1);
      }
    }

    // Flying shattered windshield glass shards
    for (let i = this.glassShards.length - 1; i >= 0; i--) {
      const g = this.glassShards[i];
      g.life -= dt;
      g.vy -= 18 * dt;
      g.mesh.position.x += g.vx * dt;
      g.mesh.position.y += g.vy * dt;
      g.mesh.position.z += g.vz * dt;
      g.mesh.rotation.x += g.rx * dt;
      g.mesh.rotation.y += g.ry * dt;
      const gFloor = this.world.groundHeightAt(g.mesh.position.x, g.mesh.position.z);
      if (g.mesh.position.y < gFloor + 0.03) {
        g.mesh.position.y = gFloor + 0.03;
        g.vy = Math.abs(g.vy) * 0.28;
        g.vx *= 0.6;
        g.vz *= 0.6;
      }
      if (g.life <= 0) {
        this.scene.remove(g.mesh);
        this.glassShards.splice(i, 1);
      }
    }

    // Bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life -= dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.z += b.vz * dt;
      let remove = b.life <= 0;

      if (b.fromEnemy) {
        if (Math.hypot(this.px - b.mesh.position.x, this.pz - b.mesh.position.z) < (this.currentVehicle ? 1.5 : 0.7)) {
          this.takeDamage(this.currentVehicle ? b.dmg * 0.35 : b.dmg);
          remove = true;
        }
      } else {
        for (const ped of this.peds) {
          if (!ped.active || ped.knockbackTimer > 0.3) continue;
          if (Math.hypot(ped.x - b.mesh.position.x, ped.z - b.mesh.position.z) < 0.85) {
            this.hitPedestrian(ped, b.dmg, b.vx * 0.08, b.vz * 0.08, 1.2);
            remove = true;
            break;
          }
        }
        if (!remove) {
          for (const off of this.policeOfficers) {
            if (!off.active || off.hp <= 0) continue;
            if (Math.hypot(off.x - b.mesh.position.x, off.z - b.mesh.position.z) < 0.9) {
              this.hitLawUnit(off, b.dmg, b.vx * 0.08, b.vz * 0.08, 1.0);
              remove = true;
              break;
            }
          }
        }
        if (!remove) {
          for (const en of this.missionEnemies) {
            if (!en.alive) continue;
            if (Math.hypot(en.x - b.mesh.position.x, en.z - b.mesh.position.z) < 0.95) {
              this.hitMissionEnemy(en, b.dmg);
              remove = true;
              break;
            }
          }
        }
        if (!remove && this.worldCrime) {
          if (Math.hypot(this.worldCrime.x - b.mesh.position.x, this.worldCrime.z - b.mesh.position.z) < 0.95) {
            this.damageWorldCriminal(b.dmg);
            remove = true;
          }
        }
        if (!remove && this.boss && this.boss.alive) {
          if (Math.hypot(this.boss.x - b.mesh.position.x, this.boss.z - b.mesh.position.z) < 1.35) {
            const isHead = b.mesh.position.y > 2.35;
            this.hitGiantBoss(isHead ? b.dmg * 1.65 : b.dmg, b.vx * 0.03, b.vz * 0.03);
            remove = true;
          }
        }
      }

      if (!remove) {
        for (const v of this.vehicles) {
          if (!v.active || v.wrecked || (!b.fromEnemy && v === this.currentVehicle)) continue;
          if (b.fromEnemy && v === this.currentVehicle) continue;
          const vSpec = VEHICLE_SPECS[v.kind];
          const bdx = b.mesh.position.x - v.x;
          const bdz = b.mesh.position.z - v.z;
          if (Math.abs(bdx) > vSpec.length * 0.7 || Math.abs(bdz) > vSpec.length * 0.7) continue;

          const vFwdX = Math.sin(v.yaw);
          const vFwdZ = Math.cos(v.yaw);
          const vRightX = -Math.cos(v.yaw);
          const vRightZ = Math.sin(v.yaw);
          const lx = bdx * vRightX + bdz * vRightZ;
          const lz = bdx * vFwdX + bdz * vFwdZ;
          const ly = b.mesh.position.y - v.y;

          if (Math.abs(lx) < vSpec.width * 0.56 && Math.abs(lz) < vSpec.length * 0.54 && ly >= -0.2 && ly <= vSpec.height + 0.35) {
            if (!b.fromEnemy) v.damagedByPlayer = true;
            // 1. Check 4 wheel tire puncture hitboxes
            let hitTire = false;
            if (!isBoatKind(v.kind) && !isSkateboardKind(v.kind) && v.kind !== 'army_tank') {
              const halfT = vSpec.width * 0.48;
              const halfWb = vSpec.wheelBase * 0.5;
              const wRad = v.rig.wheelBaseY ?? 0.38;
              const wSpots: [number, number][] = [
                [-halfT, halfWb],
                [halfT, halfWb],
                [-halfT, -halfWb],
                [halfT, -halfWb],
              ];
              for (let wi = 0; wi < 4; wi++) {
                if (v.tires[wi] && Math.hypot(lx - wSpots[wi][0], lz - wSpots[wi][1]) < 0.58 && ly < wRad * 2.2) {
                  v.tires[wi] = false;
                  hitTire = true;
                  this.applyVehicleDamageVisuals(v);
                  this.audio.playPunch();
                  this.spawnSmokePuff(b.mesh.position.x, v.y + wRad, b.mesh.position.z, 0x18181b, 0.28, 0.32);
                  if (v === this.currentVehicle) this.showToast('Пробито колесо!');
                  break;
                }
              }
            }

            // 2. Check rear-left fuel tank puncture hitbox
            if (
              !hitTire &&
              v.maxFuel > 0 &&
              v.fuel > 0 &&
              !v.fuelLeaking &&
              lz < -vSpec.length * 0.14 &&
              lz > -vSpec.length * 0.48 &&
              lx < -vSpec.width * 0.14 &&
              ly < 0.95
            ) {
              v.fuelLeaking = true;
              this.spawnSmokePuff(b.mesh.position.x, v.y + 0.45, b.mesh.position.z, 0xf59e0b, 0.3, 0.35);
              if (v === this.currentVehicle) {
                this.showToast('Пробит бензобак! Топливо вытекает!');
              } else if (!b.fromEnemy) {
                this.showToast('Вы прострелили бензобак!');
              }
            }

            // 3. Localized body & window pane damage
            const hitSide: 'front' | 'rear' | 'left' | 'right' =
              Math.abs(lz / Math.max(0.5, vSpec.length)) >= Math.abs(lx / Math.max(0.5, vSpec.width))
                ? lz >= 0
                  ? 'front'
                  : 'rear'
                : lx >= 0
                  ? 'right'
                  : 'left';
            if (ly > vSpec.height * 0.54 && v.glassIntact[hitSide]) {
              v.glassIntact[hitSide] = false;
              this.audio.playWindshieldShatter();
              this.spawnGlassBurst(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, b.vx * 0.05, b.vz * 0.05, 5);
            }

            this.damageVehicle(v, b.dmg * (hitTire ? 0.12 : 0.28), hitSide);
            if (!b.fromEnemy && v.isPolice) {
              this.reportCrime(1, true);
            }
            this.spawnSmokePuff(b.mesh.position.x, Math.max(0.4, b.mesh.position.y), b.mesh.position.z, 0xfef08a, 0.16, 0.18);
            remove = true;
            break;
          }
        }
      }

      if (remove) {
        this.scene.remove(b.mesh);
        this.bullets.splice(i, 1);
      }
    }

    // Rotate glowing storefront beacons for effortless discovery across the city
    for (let i = 0; i < this.world.shopBeacons.length; i++) {
      this.world.shopBeacons[i].rotation.y += dt * (i % 3 === 2 ? -1.4 : 1.9);
    }

    // Active Mission Loop
    if (this.activeMissionId !== null) {
      const def = MISSIONS.find((m) => m.id === this.activeMissionId);
      if (def) {
        if (this.missionTimeLeft !== null) {
          this.missionTimeLeft -= dt;
        }
        this.missionBeacon.rotation.y += dt * 1.6;
        const step = def.steps[this.missionStepIdx];

        let stepDone = false;
        if (step.type === 'reach') {
          if (Math.hypot(step.x - this.px, step.z - this.pz) < 5.5) {
            stepDone = true;
          }
        } else if (step.type === 'eliminate') {
          const aliveCount = this.missionEnemies.filter((e) => e.alive).length;
          if (aliveCount === 0) {
            stepDone = true;
          }
        }

        if (stepDone) {
          this.missionStepIdx++;
          if (this.missionStepIdx >= def.steps.length) {
            this.cash += def.reward;
            if (!this.completedMissions.includes(def.id)) {
              this.completedMissions = [...this.completedMissions, def.id];
              saveCompletedMissions(this.completedMissions);
            }
            this.activeMissionId = null;
            this.missionTimeLeft = null;
            this.missionBeacon.visible = false;
            this.clearMissionEnemies();
            this.audio.playMissionComplete();
            this.speakLine(def.completeVoice);
            this.showToast(`Миссия ${def.id} пройдена! +$${def.reward}`);
          } else {
            if (this.missionTimeLeft !== null) {
              this.missionTimeLeft += 25;
            }
            this.audio.playPickup();
            this.setupCurrentMissionStep();
          }
        } else if (this.missionTimeLeft !== null && this.missionTimeLeft <= 0) {
          this.activeMissionId = null;
          this.missionTimeLeft = null;
          this.missionBeacon.visible = false;
          this.clearMissionEnemies();
          this.showToast('Время вышло! Миссия провалена');
        }
      }
    }
  }

  private takeDamage(amount: number, bypassArmor = false): void {
    if (this.wastedTimer > 0 || this.bustedTimer > 0) return;
    if (!bypassArmor && this.armor > 0) {
      const absorb = Math.min(this.armor, amount);
      this.armor -= absorb;
      amount -= absorb;
    }
    this.health -= amount;
    if (this.health <= 0) {
      this.health = 0;
      this.wastedTimer = 3.0;
      this.currentVehicle = null;
      this.passengerMode = 'none';
      this.audio.setHornActive(false);
      this.protagonist.root.visible = true;
      this.wantedLevel = 0;
      this.stopDance();
      this.showToast('ПОТРАЧЕНО');
    }
  }

  private updateCamera(dt: number): void {
    if (this.activeCutscene) {
      const line = this.activeCutscene.lines[this.cutsceneLineIdx];
      const shot = line?.camera;
      if (shot) {
        const driftX = (shot.drift?.[0] ?? 0) * this.cutsceneLineTime;
        const driftY = (shot.drift?.[1] ?? 0) * this.cutsceneLineTime;
        const driftZ = (shot.drift?.[2] ?? 0) * this.cutsceneLineTime;
        _camGoal.set(
          this.activeCutscene.anchorX + shot.camOffset[0] + driftX,
          Math.max(0.9, shot.camOffset[1] + driftY),
          this.activeCutscene.anchorZ + shot.camOffset[2] + driftZ
        );
        _camTarget.set(
          this.activeCutscene.anchorX + shot.lookOffset[0],
          shot.lookOffset[1],
          this.activeCutscene.anchorZ + shot.lookOffset[2]
        );
        const targetFov = shot.fov ?? 48;
        this.currentFov = THREE.MathUtils.damp(this.currentFov, targetFov, 4, dt);
        if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
          this.camera.fov = this.currentFov;
          this.camera.updateProjectionMatrix();
        }
        this.camera.position.lerp(_camGoal, 1 - Math.exp(-3.4 * dt));
        this.camera.lookAt(_camTarget);
        this.skyDome.position.copy(this.camera.position);
        return;
      }
    }
    this.recoilPitchKick = THREE.MathUtils.damp(this.recoilPitchKick, 0, 12, dt);

    const isPortrait = this.camera.aspect < 0.92;
    const aiming = this.isAimingActive();
    const baseDist = aiming
      ? isPortrait
        ? 2.65
        : 2.25
      : this.insideBuildingName
      ? 3.8
      : this.currentVehicle
      ? isPortrait
        ? 9.4
        : 7.8
      : isPortrait
      ? 6.2
      : 5.2;
    const spd = this.currentVehicle ? Math.hypot(this.currentVehicle.vx, this.currentVehicle.vz) : 0;
    const speedRatio = this.currentVehicle
      ? Math.min(1.2, spd / Math.max(1, VEHICLE_SPECS[this.currentVehicle.kind].maxSpeed))
      : 0;
    // Dynamic chase camera pullback so high speed feels fast & planted!
    const dynamicDist = this.currentVehicle && !aiming
      ? baseDist + speedRatio * (isPortrait ? 2.1 : 1.7)
      : baseDist;
    this.camDist = THREE.MathUtils.damp(this.camDist, dynamicDist, aiming ? 13 : 5.5, dt);

    // Authentic progressive speed FOV warp (60° cruising -> 84-90° wide tunnel-vision at highway/top speed!)
    const baseFov = isPortrait ? 72 : 60;
    const maxSpeedFov = isPortrait ? 90 : 84;
    const aimFov = isPortrait ? 46 : 38;
    const targetFov = aiming
      ? aimFov
      : this.currentVehicle
      ? baseFov + Math.pow(Math.min(1, speedRatio), 0.85) * (maxSpeedFov - baseFov)
      : baseFov;
    this.currentFov = THREE.MathUtils.damp(this.currentFov, targetFov, aiming ? 12 : 4.2, dt);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    const effectivePitch =
      (aiming
        ? this.camPitch
        : this.insideBuildingName
        ? Math.max(this.camPitch, 0.52)
        : this.camPitch) - this.recoilPitchKick;
    const focusY = this.py + (aiming ? 1.66 : this.currentVehicle ? 1.45 : 1.55);

    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);
    const shoulderOffset = aiming ? 0.88 : 0;

    const horiz = Math.cos(effectivePitch) * this.camDist;
    const vert = Math.sin(effectivePitch) * this.camDist;
    _camGoal.set(
      this.px + rightX * shoulderOffset + Math.sin(this.camYaw) * horiz,
      focusY + vert,
      this.pz + rightZ * shoulderOffset + Math.cos(this.camYaw) * horiz
    );

    if (aiming) {
      // Look far straight ahead from over the right shoulder so the crosshair lines up cleanly
      const lookFwdX = -Math.sin(this.camYaw) * Math.cos(effectivePitch);
      const lookFwdY = -Math.sin(effectivePitch);
      const lookFwdZ = -Math.cos(this.camYaw) * Math.cos(effectivePitch);
      _camTarget.set(
        this.px + rightX * shoulderOffset + lookFwdX * 26,
        focusY + lookFwdY * 26,
        this.pz + rightZ * shoulderOffset + lookFwdZ * 26
      );
    } else {
      _camTarget.set(this.px, focusY, this.pz);
    }

    if (this.isUnderwater) {
      _camGoal.y = Math.max(-7.0, _camGoal.y);
    } else if (_camGoal.y < (aiming ? this.py + 0.85 : 1.1)) {
      _camGoal.y = aiming ? this.py + 0.85 : 1.1;
    }
    // Subtle high-speed road rumble / wind vibration above ~85 km/h for visceral speed feel
    if (this.currentVehicle && !aiming && spd > 23) {
      const rumble = Math.min(0.11, ((spd - 23) / 40) * 0.11);
      _camGoal.x += Math.sin(this.elapsed * 42) * rumble;
      _camGoal.y += Math.cos(this.elapsed * 54) * rumble * 0.65;
    }

    // Lift trailing camera gently above any non-current vehicle directly underneath the lens
    for (const ov of this.vehicles) {
      if (!ov.active || ov === this.currentVehicle) continue;
      if (Math.hypot(_camGoal.x - ov.x, _camGoal.z - ov.z) < 3.4) {
        _camGoal.y = Math.max(_camGoal.y, 4.15);
      }
    }

    // Raycast camera-to-player line against solid buildings & walls so you NEVER see through walls!
    const occFocusX = this.px;
    const occFocusY = focusY;
    const occFocusZ = this.pz;
    const occ = this.resolveCameraOcclusion(occFocusX, occFocusY, occFocusZ, _camGoal.x, _camGoal.y, _camGoal.z);
    _camGoal.set(occ.x, occ.y, occ.z);

    this.camera.position.lerp(_camGoal, 1 - Math.exp((aiming ? -20 : -14) * dt));
    _lookVec.copy(_camTarget);
    this.camera.lookAt(_lookVec);

    // Keep Sky Dome centered, drift clouds, animate GLSL ocean waves, factory smoke & moored boats
    this.skyUniforms.uTime.value = this.elapsed;
    this.world.oceanUniforms.uTime.value = this.elapsed;
    this.world.oceanNormalTex.offset.x = (this.elapsed * 0.045) % 1;
    this.world.oceanNormalTex.offset.y = (this.elapsed * 0.028) % 1;
    for (let i = 0; i < this.world.factorySmokePuffs.length; i++) {
      const sp = this.world.factorySmokePuffs[i];
      const cyc = (this.elapsed * 0.24 + sp.phase) % 1;
      sp.mesh.position.set(
        sp.baseX + cyc * 24,
        sp.baseY + cyc * 32,
        sp.baseZ + Math.sin(this.elapsed * 0.5 + sp.phase) * 4 + cyc * 12
      );
      const s = 0.75 + cyc * 2.15;
      sp.mesh.scale.set(s, s * 0.85, s);
    }
    for (const v of this.vehicles) {
      if (!v.active || v === this.currentVehicle || !isBoatKind(v.kind)) continue;
      const wy = this.world.getWaterSurfaceY(v.x, v.z, this.elapsed);
      v.y = wy;
      v.rig.root.position.set(v.x, wy, v.z);
      v.rig.root.rotation.order = 'YXZ';
      v.rig.root.rotation.x = Math.sin(this.elapsed * 1.3 + v.id) * 0.04;
      v.rig.root.rotation.z = Math.cos(this.elapsed * 1.1 + v.id * 1.7) * 0.05;
    }
    this.skyDome.position.copy(this.camera.position);
    this.sunLight.position.set(
      this.px + this.sunOffset.x,
      this.sunOffset.y,
      this.pz + this.sunOffset.z
    );
    this.sunLight.target.position.set(this.px, this.py, this.pz);

    // Warm interior ceiling light on whichever skyscraper/building floor the player stands on
    if (this.insideBuildingName) {
      this.interiorLight.position.set(this.px, this.py + 3.4, this.pz);
      this.interiorLight.intensity = THREE.MathUtils.damp(this.interiorLight.intensity, 22, 10, dt);
    } else {
      this.interiorLight.intensity = THREE.MathUtils.damp(this.interiorLight.intensity, 0, 12, dt);
    }

    // Dynamic Nearest-N Real 3D Streetlight Illumination + Distance-Culled Light Pools & Buildings
    const poolActive = this.settings.timeOfDay !== 'day' && !this.insideBuildingName;
    const targetLampIntensity =
      this.settings.timeOfDay === 'night' ? 68 : this.settings.timeOfDay === 'sunset' ? 24 : 0;

    if (targetLampIntensity > 0 && !this.insideBuildingName) {
      const closest = this.closestLampBuf;
      closest.length = 0;
      const cgX = Math.floor(this.px / 32);
      const cgZ = Math.floor(this.pz / 32);
      for (let gx = cgX - 2; gx <= cgX + 2; gx++) {
        for (let gz = cgZ - 2; gz <= cgZ + 2; gz++) {
          const list = this.lampGrid.get(this.cellKey(gx, gz));
          if (!list) continue;
          for (const lamp of list) {
            if (lamp.knocked) continue;
            const dx = lamp.bulbX - this.px;
            const dz = lamp.bulbZ - this.pz;
            const d2 = dx * dx + dz * dz;
            if (d2 < 68 * 68) {
              closest.push({ lamp, d2 });
            }
          }
        }
      }
      closest.sort((a, b) => a.d2 - b.d2);
      for (let i = 0; i < this.streetLights.length; i++) {
        const sl = this.streetLights[i];
        if (i < closest.length) {
          const { lamp, d2 } = closest[i];
          sl.position.set(lamp.bulbX, 5.75, lamp.bulbZ);
          const distFade = THREE.MathUtils.clamp(1 - Math.sqrt(d2) / 68, 0.2, 1);
          sl.intensity = targetLampIntensity * distFade;
        } else {
          sl.intensity = 0;
        }
      }
    } else {
      for (const sl of this.streetLights) sl.intensity = 0;
    }

    // Distance & Interior Culling (skips ~850 indoor meshes when outside & off-screen far buildings!)
    for (const lamp of this.world.lampPosts) {
      if (!poolActive || lamp.knocked) {
        lamp.poolMesh.visible = false;
      } else {
        const dx = lamp.bulbX - this.px;
        const dz = lamp.bulbZ - this.pz;
        lamp.poolMesh.visible = dx * dx + dz * dz < 115 * 115;
      }
    }
    const farCullSq = this.farCullDistSq;
    for (const b of this.world.buildings) {
      const dx = b.centerX - this.px;
      const dz = b.centerZ - this.pz;
      const d2 = dx * dx + dz * dz;
      const inRange = d2 < farCullSq;
      if (b.group.visible !== inRange) b.group.visible = inRange;
      const showGf = !b.upperGroup.visible || (Math.abs(dx) < 30 && Math.abs(dz) < 30);
      if (b.gfInterior.visible !== showGf) b.gfInterior.visible = showGf;
    }
    for (const v of this.vehicles) {
      if (!v.active || v === this.currentVehicle) continue;
      const dx = v.x - this.px;
      const dz = v.z - this.pz;
      const vis = dx * dx + dz * dz < farCullSq;
      if (v.rig.root.visible !== vis) v.rig.root.visible = vis;
    }

    if (this.rainStreaks.visible) {
      const posAttr = this.rainStreaks.geometry.getAttribute('position') as THREE.BufferAttribute;
      const offsets = this.rainStreakOffsets;
      const count = offsets.length / 3;
      const minY = this.py - 2;
      const maxY = this.py + 24;
      for (let i = 0; i < count; i++) {
        let rx = offsets[i * 3] + 4.4 * dt;
        let ry = offsets[i * 3 + 1] - 32 * dt;
        let rz = offsets[i * 3 + 2] + 2.4 * dt;
        if (ry < minY) ry = maxY;
        if (rx > 29) rx -= 58;
        if (rz > 29) rz -= 58;
        offsets[i * 3] = rx;
        offsets[i * 3 + 1] = ry;
        offsets[i * 3 + 2] = rz;
        posAttr.setXYZ(i * 2, rx, ry, rz);
        posAttr.setXYZ(i * 2 + 1, rx - 0.14, ry + 0.96, rz - 0.08);
      }
      posAttr.needsUpdate = true;
      this.rainStreaks.position.set(this.px, 0, this.pz);

      const dummy = this._splashDummy;
      for (let i = 0; i < this.rainSplashData.length; i++) {
        const sp = this.rainSplashData[i];
        sp.phase += sp.speed * dt;
        if (sp.phase >= 1) {
          sp.phase -= 1;
          sp.x = this.px + (Math.random() - 0.5) * 38;
          sp.z = this.pz + (Math.random() - 0.5) * 38;
          sp.y = this.world.isDeepWater(sp.x, sp.z)
            ? -99
            : this.world.groundHeightAt(sp.x, sp.z, 0) + 0.03;
        }
        const scale = sp.y < -50 ? 0.001 : 0.45 + sp.phase * 1.9;
        const pulse = sp.y < -50 ? 0.001 : Math.sin(sp.phase * Math.PI);
        dummy.position.set(sp.x, sp.y, sp.z);
        dummy.scale.set(scale, 1, scale * (0.4 + 0.6 * pulse));
        dummy.updateMatrix();
        this.rainSplashes.setMatrixAt(i, dummy.matrix);
      }
      this.rainSplashes.instanceMatrix.needsUpdate = true;
    }
  }

  private emitHudSnapshot(): void {
    const nearV = this.currentVehicle ? null : this.findNearestVehicle(4.8);
    const blips: MinimapBlip[] = [];
    const radarRangeSq = 320 * 320;

    for (const v of this.vehicles) {
      if (!v.active || v === this.currentVehicle) continue;
      const dx = v.x - this.px;
      const dz = v.z - this.pz;
      if (!v.isPolice && dx * dx + dz * dz > radarRangeSq) continue;
      let type: MinimapBlip['type'] = isBoatKind(v.kind) ? 'boat' : 'vehicle';
      if (v.kind === 'taxi') type = 'taxi';
      if (v.kind === 'bus' && v.busRouteIdx !== undefined) type = 'bus';
      if (v.isPolice && this.wantedLevel > 0) {
        type = v.lawTier === 'army' ? 'army' : v.lawTier === 'omon' ? 'omon' : 'police';
      }
      blips.push({
        x: v.x,
        z: v.z,
        type,
      });
    }
    blips.push({ x: TAXI_DEPOT_POS.x, z: TAXI_DEPOT_POS.z, type: 'taxiDepot' });
    for (const stop of BUS_STOPS) {
      if (Math.hypot(stop.x - this.px, stop.z - this.pz) < 360) {
        blips.push({ x: stop.x, z: stop.z, type: 'busStop' });
      }
    }
    if (this.waypoint) {
      blips.push({ x: this.waypoint.x, z: this.waypoint.z, type: 'waypoint' });
    }
    if (this.activeTaxiOrder) {
      const tx = this.activeTaxiOrder.stage === 'to_pickup' ? this.activeTaxiOrder.pickupX : this.activeTaxiOrder.dropoffX;
      const tz = this.activeTaxiOrder.stage === 'to_pickup' ? this.activeTaxiOrder.pickupZ : this.activeTaxiOrder.dropoffZ;
      blips.push({ x: tx, z: tz, type: 'taxiOrder' });
    } else if (this.driverOnShift) {
      for (const ord of this.availableTaxiOrders) {
        blips.push({ x: ord.pickupX, z: ord.pickupZ, type: 'taxiOrder' });
      }
    }
    for (const off of this.policeOfficers) {
      if (!off.active || off.hp <= 0) continue;
      blips.push({
        x: off.x,
        z: off.z,
        type: off.tier === 'army' ? 'army' : off.tier === 'omon' ? 'omon' : 'police',
      });
    }
    for (const b of this.world.buildings) {
      if (b.serviceType) {
        blips.push({ x: b.centerX, z: b.centerZ, type: b.serviceType });
      }
    }
    for (const h of this.world.hospitals) {
      blips.push({ x: h.x, z: h.z, type: 'hospital' });
    }
    for (const gs of this.world.gasStations) {
      blips.push({ x: gs.x, z: gs.z, type: 'gas' });
    }
    for (const pk of this.pickups) {
      if (pk.cooldown <= 0) {
        blips.push({ x: pk.x, z: pk.z, type: 'pickup' });
      }
    }
    for (const en of this.missionEnemies) {
      if (en.alive) {
        blips.push({ x: en.x, z: en.z, type: 'enemy' });
      }
    }
    if (this.worldCrime) {
      blips.push({ x: this.worldCrime.x, z: this.worldCrime.z, type: 'enemy' });
    }
    let witnessCallProgress = 0;
    for (const p of this.peds) {
      if (p.active && p.isCallingPolice) {
        blips.push({ x: p.x, z: p.z, type: 'witness' });
        witnessCallProgress = Math.max(witnessCallProgress, p.callTimer / p.callDuration);
      }
    }
    if (this.ems.vehicle && this.ems.state !== 'idle') {
      blips.push({ x: this.ems.vehicle.x, z: this.ems.vehicle.z, type: 'ambulance' });
    }
    if (this.boss && this.boss.alive) {
      blips.push({ x: this.boss.x, z: this.boss.z, type: 'boss' });
    }

    let mission: MissionSnapshot | null = null;
    if (this.activeMissionId !== null) {
      const def = MISSIONS.find((m) => m.id === this.activeMissionId);
      if (def) {
        const step = def.steps[this.missionStepIdx];
        blips.push({ x: step.x, z: step.z, type: 'mission' });
        mission = {
          active: true,
          missionNumber: def.id,
          title: def.title,
          objectiveText: step.label,
          targetX: step.x,
          targetZ: step.z,
          distance: Math.round(Math.hypot(step.x - this.px, step.z - this.pz)),
          reward: def.reward,
          timeLeft: this.missionTimeLeft !== null ? Math.ceil(this.missionTimeLeft) : null,
          stepIndex: this.missionStepIdx + 1,
          totalSteps: def.steps.length,
        };
      }
    }

    const storyObj = getCurrentChapterObjective(this.storyState);
    if (storyObj) {
      blips.push({ x: storyObj.x, z: storyObj.z, type: 'story' });
    }
    for (const pt of PASSIVE_TASKS) {
      if (this.storyState.passiveCompleted.includes(pt.id)) continue;
      if (
        this.storyState.trackedPassiveId === pt.id ||
        Math.hypot(pt.x - this.px, pt.z - this.pz) < 220
      ) {
        blips.push({ x: pt.x, z: pt.z, type: 'passive' });
      }
    }

    const totalMins = Math.floor(this.gameMinutes) % (24 * 60);
    const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
    const mm = String(totalMins % 60).padStart(2, '0');
    const speedKmh = this.currentVehicle
      ? Math.round(Math.hypot(this.currentVehicle.vx, this.currentVehicle.vz) * 3.6)
      : 0;

    const aiming = this.isAimingActive();
    let aimTargetHostile = false;
    if (!this.currentVehicle && this.isFirearm(this.weapon)) {
      this.camera.getWorldDirection(this._aimFwd).normalize();
      const ox = this.camera.position.x;
      const oy = this.camera.position.y;
      const oz = this.camera.position.z;
      const fx = this._aimFwd.x;
      const fy = this._aimFwd.y;
      const fz = this._aimFwd.z;
      const checkTarget = (tx: number, ty: number, tz: number, radius: number): boolean => {
        const dx = tx - ox;
        const dy = ty - oy;
        const dz = tz - oz;
        const proj = dx * fx + dy * fy + dz * fz;
        if (proj < 1.5 || proj > 75) return false;
        const px = ox + fx * proj - tx;
        const py = oy + fy * proj - ty;
        const pz = oz + fz * proj - tz;
        return px * px + py * py + pz * pz <= radius * radius;
      };
      for (const en of this.missionEnemies) {
        if (en.alive && checkTarget(en.x, 1.1, en.z, 0.95)) {
          aimTargetHostile = true;
          break;
        }
      }
      if (!aimTargetHostile) {
        for (const off of this.policeOfficers) {
          if (off.active && off.hp > 0 && checkTarget(off.x, 1.1, off.z, 0.95)) {
            aimTargetHostile = true;
            break;
          }
        }
      }
      if (!aimTargetHostile) {
        for (const p of this.peds) {
          if (p.active && p.hp > 0 && checkTarget(p.x, 1.05, p.z, 0.85)) {
            aimTargetHostile = true;
            break;
          }
        }
      }
    }

    this.onHudUpdate({
      health: Math.round(this.health),
      armor: Math.round(this.armor),
      cash: this.cash,
      wantedLevel: this.wantedLevel,
      weapon: this.weapon,
      ammo: { ...this.ammo },
      inVehicle: Boolean(this.currentVehicle),
      vehicleName: this.currentVehicle ? VEHICLE_SPECS[this.currentVehicle.kind].name : '',
      vehicleHp: this.currentVehicle
        ? Math.round((this.currentVehicle.hp / Math.max(1, this.currentVehicle.maxHp)) * 100)
        : 100,
      speedKmh,
      nearVehicle: Boolean(nearV),
      nearVehicleName: nearV ? VEHICLE_SPECS[nearV.kind].name : '',
      district: this.world.districtAt(this.px, this.pz),
      insideBuildingName: this.insideBuildingName,
      activeShopType: this.activeShopType,
      activeShopName: this.activeShopName,
      playerStyle: this.playerStyle,
      gameTimeStr: `${hh}:${mm}`,
      playerX: this.px,
      playerZ: this.pz,
      playerYaw: this.camYaw,
      fps: this.currentFps,
      wasted: this.wastedTimer > 0,
      busted: this.bustedTimer > 0,
      arrestProgress: this.arrestProgress,
      witnessCallProgress,
      aiming,
      aimTargetHostile,
      isDancing: this.isDancing,
      isSwimming: this.isSwimming,
      isUnderwater: this.isUnderwater,
      isSprinting: this.isSprintingFoot,
      stamina: Math.round((this.stamina / Math.max(1, this.getMaxStamina())) * 100),
      staminaExhausted: this.staminaExhausted,
      oxygen: Math.round((this.oxygen / Math.max(1, this.getMaxOxygen())) * 100),
      playerStats: { ...this.playerStats },
      vehicleSinking: Boolean(this.currentVehicle?.sinking),
      isVehicleFlipped: Boolean(
        this.currentVehicle &&
          (this.currentVehicle.isInverted || Math.abs(normalizeAngle(this.currentVehicle.rollAngle)) >= 0.72)
      ),
      vehicleSurface: this.currentVehicle?.surfaceType,
      fuelPct:
        this.currentVehicle && this.currentVehicle.maxFuel > 0
          ? Math.round((this.currentVehicle.fuel / this.currentVehicle.maxFuel) * 100)
          : 100,
      fuelLiters: this.currentVehicle ? Math.round(this.currentVehicle.fuel) : 0,
      fuelMaxLiters: this.currentVehicle ? this.currentVehicle.maxFuel : 0,
      fuelLeaking: Boolean(this.currentVehicle?.fuelLeaking),
      engineStalled: Boolean(this.currentVehicle?.engineStalled),
      flatTires: this.currentVehicle ? [...this.currentVehicle.tires] : [true, true, true, true],
      nearGasPump: (() => {
        const gInfo = this.getNearestGasPumpInfo(this.px, this.pz);
        return gInfo
          ? {
              stationName: gInfo.station.name,
              fillCost: gInfo.fillCost,
              needsPatch: gInfo.needsPatch,
            }
          : null;
      })(),
      nearHospital: (() => {
        const hInfo = !this.currentVehicle ? this.getNearestHospitalInfo(this.px, this.pz) : null;
        return hInfo && this.health < 100
          ? {
              name: hInfo.hospital.name,
              healCost: hInfo.healCost,
            }
          : null;
      })(),
      robbableTarget: (() => {
        if (this.activeRobbery) {
          return {
            name: this.activeRobbery.name,
            active: true,
            progress: this.activeRobbery.progress,
            rewardEstimate: 550,
            cooldownLeft: 0,
          };
        }
        const rt = this.getNearbyRobbableTarget();
        return rt
          ? {
              name: rt.name,
              active: false,
              progress: 0,
              rewardEstimate: rt.rewardEstimate,
              cooldownLeft: rt.cooldownLeft,
            }
          : null;
      })(),
      waypoint: this.waypoint ? { ...this.waypoint } : null,
      gpsRoute: this.gpsRoute,
      gpsTarget: (() => {
        const t = this.resolveActiveGpsTarget();
        if (!t) return null;
        return {
          x: t.x,
          z: t.z,
          distance: Math.round(Math.hypot(t.x - this.px, t.z - this.pz)),
          color: t.color,
          label: t.label,
        };
      })(),
      mission,
      completedMissions: this.completedMissions,
      voiceSubtitle: this.voiceSubtitle,
      toastText: this.toastText,
      blips,
      passengerMode: this.passengerMode,
      busInfo:
        this.passengerMode === 'bus' && this.currentVehicle && this.currentVehicle.busRouteIdx !== undefined
          ? (() => {
              const r = BUS_ROUTES[this.currentVehicle!.busRouteIdx!];
              const wpIdx = this.currentVehicle!.busWpIdx ?? 0;
              let nextStopName = r.name;
              for (let step = 0; step < r.waypoints.length; step++) {
                const candidate = r.waypoints[(wpIdx + step) % r.waypoints.length];
                if (candidate.stopName) {
                  nextStopName = candidate.stopName;
                  break;
                }
              }
              return {
                routeNum: r.routeNum,
                routeName: r.name,
                currentStop: this.currentVehicle!.busCurrentStopName ?? r.name,
                nextStop: nextStopName,
                atStop: (this.currentVehicle!.busStopTimer ?? 0) > 0,
                stopWaitSec: Math.ceil(this.currentVehicle!.busStopTimer ?? 0),
              };
            })()
          : null,
      nearBus: !this.currentVehicle
        ? (() => {
            const nb = this.findNearestBus(6.6);
            if (!nb || nb.busRouteIdx === undefined) return null;
            const r = BUS_ROUTES[nb.busRouteIdx];
            const wp = r.waypoints[nb.busWpIdx ?? 0];
            return {
              routeNum: r.routeNum,
              routeName: r.name,
              nextStop: wp.stopName ?? r.name,
            };
          })()
        : null,
      taxiState: {
        clientRideStage: this.clientTaxi.stage,
        clientDestName: this.clientTaxi.destName,
        clientDistM:
          this.clientTaxi.stage === 'approaching' && this.clientTaxi.vehicle
            ? Math.round(Math.hypot(this.clientTaxi.vehicle.x - this.px, this.clientTaxi.vehicle.z - this.pz))
            : this.clientTaxi.stage === 'riding'
            ? Math.round(Math.hypot(this.clientTaxi.destX - this.px, this.clientTaxi.destZ - this.pz))
            : 0,
        driverOnShift: this.driverOnShift,
        inTaxiVehicle: Boolean(this.currentVehicle && this.currentVehicle.kind === 'taxi' && this.passengerMode === 'none'),
        driverEarnedToday: this.driverEarnedToday,
        driverCompletedTrips: this.driverCompletedTrips,
        driverRating: Number(this.driverRating.toFixed(2)),
        streak: this.taxiStreak,
        multiplier: this.getTaxiMultiplier(),
        activeOrder: this.activeTaxiOrder
          ? {
              ...this.activeTaxiOrder,
              timeLeft: Math.ceil(this.activeTaxiOrder.timeLeft),
              distM: Math.round(
                Math.hypot(
                  (this.activeTaxiOrder.stage === 'to_pickup'
                    ? this.activeTaxiOrder.pickupX
                    : this.activeTaxiOrder.dropoffX) - this.px,
                  (this.activeTaxiOrder.stage === 'to_pickup'
                    ? this.activeTaxiOrder.pickupZ
                    : this.activeTaxiOrder.dropoffZ) - this.pz
                )
              ),
            }
          : null,
        availableOrders: this.availableTaxiOrders.map((o) => ({
          ...o,
          distToPickupM: Math.round(Math.hypot(o.pickupX - this.px, o.pickupZ - this.pz)),
          tripDistM: Math.round(Math.hypot(o.dropoffX - o.pickupX, o.dropoffZ - o.pickupZ)),
        })),
      },
      radio: this.audio.getRadioState(),
      story: (() => {
        const endingInfo = getEndingDetails(this.storyState.ending);
        return {
          started: this.storyState.started,
          chapter: this.storyState.chapter,
          chapterTitle: storyObj?.chapterTitle ?? (this.storyState.ending ? 'Сюжет завершён' : 'Сюжет'),
          objectiveText: storyObj?.objectiveText ?? '',
          targetX: storyObj?.x ?? 0,
          targetZ: storyObj?.z ?? 0,
          distance: storyObj ? Math.round(Math.hypot(storyObj.x - this.px, storyObj.z - this.pz)) : 0,
          trustMark: this.storyState.trustMark,
          legalRisk: this.storyState.legalRisk,
          evidenceFound: this.storyState.evidenceFound,
          initialChoice: this.storyState.initialChoice,
          postRaidChoice: this.storyState.postRaidChoice,
          ending: this.storyState.ending,
          endingTitle: endingInfo?.title ?? null,
          endingSummary: endingInfo?.summary ?? null,
          passiveCompleted: [...this.storyState.passiveCompleted],
          trackedPassiveId: this.storyState.trackedPassiveId,
          choicesSummary: [...this.storyState.choicesSummary],
        } as StoryHudSnapshot;
      })(),
      activeCutscene: this.activeCutscene
        ? (() => {
            const line = this.activeCutscene.lines[this.cutsceneLineIdx];
            return {
              sceneId: this.activeCutscene.id,
              chapterLabel: this.activeCutscene.chapterLabel,
              chapterTitle: this.activeCutscene.chapterTitle,
              lineIndex: this.cutsceneLineIdx,
              totalLines: this.activeCutscene.lines.length,
              speaker: line.speaker,
              speakerName: line.speakerName,
              text: line.text,
              mood: line.mood ?? 'calm',
              choices: line.choices ?? null,
            } as ActiveCutsceneSnapshot;
          })()
        : null,
    });
  }

  private tick = (): void => {
    if (this.disposed) return;

    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;
    this.gameMinutes += dt * 1.2;

    if (this.settings.weather === 'rain') {
      if (this.roadWetness < 1) {
        this.roadWetness = Math.min(1, this.roadWetness + dt * 0.065);
      }
    } else if (this.roadWetness > 0) {
      this.roadWetness = Math.max(0, this.roadWetness - dt * 0.028);
    }
    this.world.updateWeatherVisuals(this.roadWetness);

    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.5) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }
    if (this.voiceTimer > 0) {
      this.voiceTimer -= dt;
      if (this.voiceTimer <= 0) this.voiceSubtitle = null;
    }
    if (this.attackTimer > 0) this.attackTimer = Math.max(0, this.attackTimer - dt);
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);

    if (this.wantedGainCooldown > 0) this.wantedGainCooldown = Math.max(0, this.wantedGainCooldown - dt);
    if (this.danceCooldown > 0) this.danceCooldown = Math.max(0, this.danceCooldown - dt);
    if (this.crimeHeat > 0) this.crimeHeat = Math.max(0, this.crimeHeat - dt * 11);

    // Delayed realistic police dispatch queue (prevents instant spawning when crimes happen unseen!)
    if (this.pendingDispatchTimer > 0 && this.bustedTimer <= 0 && this.wastedTimer <= 0) {
      this.pendingDispatchTimer -= dt;
      if (this.pendingDispatchTimer <= 0) {
        const stars = Math.max(1, this.pendingDispatchStars);
        this.pendingDispatchStars = 0;
        if (this.wantedGainCooldown <= 0) {
          this.addWanted(stars, false);
          this.showToast('Патрули прибыли на вызов!');
        }
      }
    }
    if (this.omonDispatchTimer > 0) {
      this.omonDispatchTimer = Math.max(0, this.omonDispatchTimer - dt);
    }
    if (this.armyDispatchTimer > 0) {
      this.armyDispatchTimer = Math.max(0, this.armyDispatchTimer - dt);
    }

    if (this.wantedLevel > 0) {
      // Stars only decay once you break police line-of-sight!
      const decayRate = this.hasPoliceVisual ? 0 : this.isPoliceNearby(50) ? 0.35 : 1.0;
      this.wantedDecayTimer -= dt * decayRate;
      if (this.wantedDecayTimer <= 0) {
        this.wantedLevel = Math.max(0, this.wantedLevel - 1);
        this.wantedDecayTimer = 14;
      }
    }

    if (this.bustedTimer > 0) {
      this.bustedTimer -= dt;
      if (this.bustedTimer <= 0) {
        this.px = 38;
        this.py = 0;
        this.pz = -34;
        this.health = 100;
        this.cash = Math.max(0, this.cash - 150);
        this.showToast('Вы освобождены из участка');
      }
    } else if (this.wastedTimer > 0) {
      this.wastedTimer -= dt;
      if (this.wastedTimer <= 0) {
        let nearestHosp = this.world.hospitals[0];
        let bestHDist = Infinity;
        for (const h of this.world.hospitals) {
          const d = Math.hypot(h.entranceX - this.px, h.entranceZ - this.pz);
          if (d < bestHDist) {
            bestHDist = d;
            nearestHosp = h;
          }
        }
        this.px = nearestHosp ? nearestHosp.entranceX : 40;
        this.pz = nearestHosp ? nearestHosp.entranceZ : 46;
        this.py = Math.max(0, this.world.groundHeightAt(this.px, this.pz, 0));
        this.pvy = 0;
        this.pGrounded = true;
        this.isSwimming = false;
        this.isUnderwater = false;
        this.health = 100;
        this.oxygen = this.getMaxOxygen();
        this.stamina = this.getMaxStamina();
        this.cash = Math.max(0, this.cash - 100);
        this.showToast(
          nearestHosp ? `Выписан из: ${nearestHosp.name} (-$100)` : 'Выписан из госпиталя (-$100)'
        );
      }
    } else if (this.activeCutscene) {
      // Freeze player movement/physics while cinematic cutscene directs camera & actors
    } else if (this.currentVehicle && this.passengerMode !== 'none') {
      this.syncPassengerWithVehicle(dt);
    } else if (this.currentVehicle) {
      this.updatePlayerVehicle(dt);
    } else {
      this.updatePlayerOnFoot(dt);
    }

    this.updateRobberyTick(dt);
    this.updateTaxiSystems(dt);
    this.updateTrafficAndPolice(dt);
    this.updateSinkingVehicles(dt);
    this.updateGpsNavigator(dt);
    this.updatePedestriansAndEnemies(dt);
    this.updateGiantBoss(dt);
    this.updateWorldCrimeEvents(dt);
    this.updateAmbulanceEms(dt);
    this.resolveWorldSolidCollisions(dt);
    this.updatePickupsBulletsAndMissions(dt);
    this.updateStoryAndPassiveTasks(dt);
    this.updateBirds(dt);
    this.updateRenderCulling(dt);
    this.updateCamera(dt);
    if (this.camShakeTimer > 0) {
      this.camShakeTimer = Math.max(0, this.camShakeTimer - dt);
      const decay = this.camShakeTimer * 3.5;
      this.camera.position.x += (Math.random() - 0.5) * this.camShakeMag * decay;
      this.camera.position.y += (Math.random() - 0.5) * this.camShakeMag * decay;
    }

    const speedRatio = this.currentVehicle
      ? Math.hypot(this.currentVehicle.vx, this.currentVehicle.vz) /
        VEHICLE_SPECS[this.currentVehicle.kind].maxSpeed
      : 0;
    const zoneProf = this.world.zoneProfileAt(this.px, this.pz);
    const nearCoast =
      this.isInCoveWater(this.px, this.pz) ||
      (this.px > -190 && this.px < 310 && this.pz > 165 && this.pz < 390);
    const inForest =
      !nearCoast &&
      Math.hypot(this.px, this.pz) > 360 &&
      zoneProf !== 'megacity' &&
      zoneProf !== 'rich' &&
      zoneProf !== 'port' &&
      zoneProf !== 'village';
    const ambientZone: 'city' | 'coast' | 'forest' | 'village' | 'port' = nearCoast
      ? 'coast'
      : zoneProf === 'port'
      ? 'port'
      : zoneProf === 'village'
      ? 'village'
      : inForest
      ? 'forest'
      : 'city';
    let nearTraffic = 0;
    for (const tv of this.vehicles) {
      if (!tv.active || tv === this.currentVehicle) continue;
      const spd = Math.hypot(tv.vx, tv.vz);
      if (spd < 2.2) continue;
      const d = Math.hypot(tv.x - this.px, tv.z - this.pz);
      if (d < 28) {
        const score = (1 - d / 28) * Math.min(1, spd / 15);
        if (score > nearTraffic) nearTraffic = score;
      }
    }
    this.audio.updateContinuous(
      speedRatio,
      Boolean(this.currentVehicle && !isSkateboardKind(this.currentVehicle.kind)),
      this.wantedLevel,
      dt,
      this.currentVehicle?.kind,
      {
        zone: ambientZone,
        isNight: this.settings.timeOfDay === 'night',
        isRaining: this.settings.weather === 'rain',
        nearTraffic,
      }
    );

    if (this.composer && !this.isSoftwareGl && this.settings.bloom) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.1) {
      this.hudTimer = 0;
      this.emitHudSnapshot();
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  // Exact SAT Oriented Bounding Box (OBB) Car-to-Car Collision Resolver
  // Eliminates bumper/mesh clipping completely and applies realistic mass transfer, spin torque, directional dents & sparks!
  private resolveVehiclePairOBB(a: VehicleEntity, b: VehicleEntity, aIsPlayer: boolean): void {
    const specA = VEHICLE_SPECS[a.kind];
    const specB = VEHICLE_SPECS[b.kind];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const maxBound = (specA.length + specB.length) * 0.58;
    if (Math.abs(dx) > maxBound || Math.abs(dz) > maxBound) return;

    const aFx = Math.sin(a.yaw);
    const aFz = Math.cos(a.yaw);
    const aRx = Math.cos(a.yaw);
    const aRz = -Math.sin(a.yaw);
    const bFx = Math.sin(b.yaw);
    const bFz = Math.cos(b.yaw);
    const bRx = Math.cos(b.yaw);
    const bRz = -Math.sin(b.yaw);

    // True hull half-extents + tiny 0.05m paint cushion so bumpers never z-fight or sink inside each other!
    const aHL = specA.length * 0.5 + 0.05;
    const aHW = specA.width * 0.5 + 0.04;
    const bHL = specB.length * 0.5 + 0.05;
    const bHW = specB.width * 0.5 + 0.04;

    const axesX = [aFx, aRx, bFx, bRx];
    const axesZ = [aFz, aRz, bFz, bRz];

    let minOverlap = Infinity;
    let nx = 1;
    let nz = 0;

    for (let k = 0; k < 4; k++) {
      const ux = axesX[k];
      const uz = axesZ[k];
      const projA = aHL * Math.abs(aFx * ux + aFz * uz) + aHW * Math.abs(aRx * ux + aRz * uz);
      const projB = bHL * Math.abs(bFx * ux + bFz * uz) + bHW * Math.abs(bRx * ux + bRz * uz);
      const centerDist = dx * ux + dz * uz;
      const overlap = projA + projB - Math.abs(centerDist);
      if (overlap <= 0) return; // Cleanly separated!
      if (overlap < minOverlap) {
        minOverlap = overlap;
        const sign = centerDist >= 0 ? 1 : -1;
        nx = ux * sign;
        nz = uz * sign;
      }
    }

    // Separate along exact Minimum Translation Vector weighted by real vehicle mass
    const totalMass = specA.mass + specB.mass;
    const aShare = specB.mass / totalMass;
    const bShare = specA.mass / totalMass;
    const sep = minOverlap * 1.03;
    a.x -= nx * sep * aShare;
    a.z -= nz * sep * aShare;
    b.x += nx * sep * bShare;
    b.z += nz * sep * bShare;

    const relVx = a.vx - b.vx;
    const relVz = a.vz - b.vz;
    const closing = relVx * nx + relVz * nz;
    if (closing > 0.6) {
      // Steel-crumple restitution (0.26 = heavy realistic crash thud, NOT rubber-ball bounce)
      const impulse = closing * 1.26;
      a.vx -= nx * impulse * aShare;
      a.vz -= nz * impulse * aShare;
      b.vx += nx * impulse * bShare;
      b.vz += nz * impulse * bShare;

      // Off-center torque spins T-boned or corner-clipped vehicles realistically!
      const contactX = a.x + nx * (aHL * 0.55);
      const contactZ = a.z + nz * (aHL * 0.55);
      const rAx = contactX - a.x;
      const rAz = contactZ - a.z;
      const rBx = contactX - b.x;
      const rBz = contactZ - b.z;
      const crossA = rAx * (-nz * impulse * aShare) - rAz * (-nx * impulse * aShare);
      const crossB = rBx * (nz * impulse * bShare) - rBz * (nx * impulse * bShare);
      a.angularVel = THREE.MathUtils.clamp(a.angularVel + crossA * 0.045, -4.5, 4.5);
      b.angularVel = THREE.MathUtils.clamp(b.angularVel + crossB * 0.045, -4.5, 4.5);
      b.yaw += crossB * 0.008;

      if (a.isTraffic && closing > 2.2) a.trafficSpeed *= 0.25;
      if (b.isTraffic && closing > 2.2) b.trafficSpeed *= 0.25;

      // Directional bumper/hood/side deformation matching actual impact side!
      if (closing > 5.8) {
        const aDot = aFx * nx + aFz * nz;
        const bDot = bFx * -nx + bFz * -nz;
        const aRightDot = aRx * nx + aRz * nz;
        const bRightDot = bRx * -nx + bRz * -nz;
        const sideA: 'front' | 'rear' | 'left' | 'right' =
          Math.abs(aDot) >= Math.abs(aRightDot)
            ? aDot >= 0
              ? 'front'
              : 'rear'
            : aRightDot >= 0
              ? 'right'
              : 'left';
        const sideB: 'front' | 'rear' | 'left' | 'right' =
          Math.abs(bDot) >= Math.abs(bRightDot)
            ? bDot >= 0
              ? 'front'
              : 'rear'
            : bRightDot >= 0
              ? 'right'
              : 'left';
        if (aIsPlayer) {
          a.damagedByPlayer = true;
          b.damagedByPlayer = true;
        }
        // Speed-scaled car-to-car damage
        const baseDmg = Math.pow(Math.max(0, closing - 4.5) / 6.0, 1.45) * 12;
        this.damageVehicle(a, baseDmg * aShare, sideA);
        this.damageVehicle(b, baseDmg * bShare * 1.15, sideB);
        a.suspVel -= Math.min(4.0, closing * 0.24) * aShare;
        b.suspVel -= Math.min(4.0, closing * 0.24) * bShare;
        // Side T-bone impacts impart realistic rollover torque!
        if (closing > 8.5) {
          if (Math.abs(bDot) < 0.58) {
            const sideSignB = Math.sign(-(nx * bRx + nz * bRz) || 1);
            b.rollVel += sideSignB * Math.min(4.8, (closing - 7) * 0.28 * bShare);
          }
          if (Math.abs(aDot) < 0.58) {
            const sideSignA = Math.sign((nx * aRx + nz * aRz) || 1);
            a.rollVel += sideSignA * Math.min(4.8, (closing - 7) * 0.28 * aShare);
          }
        }

        if (aIsPlayer || Math.hypot(a.x - this.px, a.z - this.pz) < 46) {
          this.audio.playCrash();
          this.spawnSmokePuff(contactX, Math.max(a.y, b.y) + 0.65, contactZ, 0xfb923c, 0.26, 0.24);
          this.spawnSmokePuff(contactX, Math.max(a.y, b.y) + 0.85, contactZ, 0xd4d4d8, 0.42, 0.55);
          if (aIsPlayer) {
            const playerSpd = Math.hypot(a.vx, a.vz);
            this.camShakeTimer = 0.24;
            this.camShakeMag = Math.min(0.42, closing * 0.018);
            if (closing > 12.0) {
              const drvDmg = Math.round(THREE.MathUtils.clamp((closing - 11.0) * 1.35, 3, 24));
              this.takeDamage(drvDmg, false);
            }
            if (b.isPolice && closing > 8.5 && playerSpd > 6.5) {
              this.addCrimeHeat(28 + closing * 2.5, true);
            }
            if (this.activeTaxiOrder?.stage === 'to_dropoff' && closing > 7.5) {
              this.orderCrashCount++;
              this.showToast('Осторожнее на дороге — клиент в салоне!');
            }
            // Realistic frontal-angle windshield ejection (±38° cone, high speed & head-on Δv)
            if (aDot >= 0.788 && closing >= 22.0 && playerSpd >= 18.0) {
              this.ejectPlayerThroughWindshield(a, closing);
            }
          }
        }
      }
    }

    a.rig.root.position.set(a.x, a.y, a.z);
    b.rig.root.position.set(b.x, b.y, b.z);
  }

  private updateRobberyTick(dt: number): void {
    this.robberyCooldowns.forEach((sec, key) => {
      if (sec <= dt) this.robberyCooldowns.delete(key);
      else this.robberyCooldowns.set(key, sec - dt);
    });

    if (
      !this.activeRobbery &&
      !this.currentVehicle &&
      this.isAimingActive() &&
      this.isFirearm(this.weapon) &&
      this.wastedTimer <= 0 &&
      this.bustedTimer <= 0
    ) {
      const tgt = this.getNearbyRobbableTarget();
      if (tgt && tgt.cooldownLeft <= 0) {
        this.startRobbery();
      }
    }

    if (!this.activeRobbery) return;
    if (
      this.currentVehicle ||
      this.wastedTimer > 0 ||
      this.bustedTimer > 0 ||
      Math.hypot(this.px - this.activeRobbery.x, this.pz - this.activeRobbery.z) > 7.5
    ) {
      this.activeRobbery = null;
      this.showToast('Ограбление прервано — вы отошли от кассы!');
      return;
    }

    this.activeRobbery.progress = Math.min(
      1,
      this.activeRobbery.progress + dt / this.activeRobbery.duration
    );

    if (this.activeRobbery.progress >= 0.28 && !this.activeRobbery.alarmTriggered) {
      this.activeRobbery.alarmTriggered = true;
      if (this.wantedLevel < 2) {
        this.addWanted(2 - this.wantedLevel, true);
      } else {
        this.addCrimeHeat(80, true);
      }
      this.audio.playRadioBeep();
      this.showToast('ТРЕВОГА! Продавец вызвал полицию!');
    }

    if (this.activeRobbery.progress >= 1) {
      const reward = 340 + Math.floor(Math.random() * 490);
      this.cash += reward;
      this.robberyCooldowns.set(this.activeRobbery.id, 90);
      const name = this.activeRobbery.name;
      this.activeRobbery = null;
      this.audio.playMissionComplete();
      this.showToast(`Касса ${name} ограблена! +$${reward}`);
    }
  }

  private clearWorldCrime(): void {
    if (!this.worldCrime) return;
    this.scene.remove(this.worldCrime.rig.root);
    this.scene.remove(this.worldCrime.marker);
    this.worldCrime = null;
  }

  private damageWorldCriminal(dmg: number): void {
    const ev = this.worldCrime;
    if (!ev) return;
    ev.hp -= dmg;
    if (ev.hp <= 0) {
      const rx = ev.x;
      const rz = ev.z;
      this.spawnSmokePuff(rx, 0.9, rz, 0xfef08a, 0.35, 0.35);
      this.clearWorldCrime();
      this.cash += 250;
      this.audio.playPickup();
      this.showToast('Преступник обезврежен! Премия +$250');
    }
  }

  private spawnWorldCrimeEvent(): void {
    if (this.worldCrime || this.activeCutscene || this.wastedTimer > 0 || this.bustedTimer > 0) return;

    const kinds: WorldCrimeKind[] = ['carjack', 'robbery', 'cop_attack'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];

    let spawnX = this.px + (Math.random() < 0.5 ? 1 : -1) * (28 + Math.random() * 20);
    let spawnZ = this.pz + (Math.random() < 0.5 ? 1 : -1) * (28 + Math.random() * 20);
    let targetVehicle: VehicleEntity | null = null;
    let targetOfficer: PoliceOfficer | null = null;
    let shopX = 0;
    let shopZ = 0;
    let shopName = 'Магазин';

    if (kind === 'carjack') {
      // Find a nearby active civilian/parked vehicle (not player's car, not a bus/boat)
      let bestDist = 75;
      for (const v of this.vehicles) {
        if (!v.active || v === this.currentVehicle || v.wrecked || v.kind === 'bus' || isBoatKind(v.kind) || isSkateboardKind(v.kind) || v.isPolice) continue;
        const d = Math.hypot(v.x - this.px, v.z - this.pz);
        if (d > 16 && d < bestDist) {
          bestDist = d;
          targetVehicle = v;
        }
      }
      if (!targetVehicle) return;
      spawnX = targetVehicle.x + 12 + (Math.random() - 0.5) * 6;
      spawnZ = targetVehicle.z + 10 + (Math.random() - 0.5) * 6;
    } else if (kind === 'robbery') {
      // Pick the closest shop storefront within 120m
      let bestDist = 120;
      for (const b of this.world.buildings) {
        if (!b.serviceType || b.serviceType === 'dealer') continue;
        const d = Math.hypot(b.centerX - this.px, b.centerZ - this.pz);
        if (d > 14 && d < bestDist) {
          bestDist = d;
          shopX = b.centerX;
          shopZ = b.centerZ;
          shopName = b.name;
        }
      }
      if (bestDist >= 120) return;
      spawnX = shopX + 9 + (Math.random() - 0.5) * 6;
      spawnZ = shopZ + 9 + (Math.random() - 0.5) * 6;
    } else {
      // Find a nearby police officer to assault
      let bestDist = 90;
      for (const off of this.policeOfficers) {
        if (!off.active || off.hp <= 0) continue;
        const d = Math.hypot(off.x - this.px, off.z - this.pz);
        if (d < bestDist) {
          bestDist = d;
          targetOfficer = off;
        }
      }
      if (!targetOfficer) return;
      spawnX = targetOfficer.x + (Math.random() < 0.5 ? 12 : -12);
      spawnZ = targetOfficer.z + (Math.random() < 0.5 ? 12 : -12);
    }

    const safe = this.resolveCircleColliders(spawnX, spawnZ, 0.5, false, this.world.groundHeightAt(spawnX, spawnZ, 0));
    const rig = buildPedestrianMesh(kind === 'robbery' ? 0x18181b : 0x991b1b, 0x09090b);
    rig.root.position.set(safe.x, Math.max(0, this.world.groundHeightAt(safe.x, safe.z)), safe.z);
    this.scene.add(rig.root);

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    marker.position.set(safe.x, rig.root.position.y + 2.45, safe.z);
    this.scene.add(marker);

    this.worldCrime = {
      kind,
      rig,
      marker,
      x: safe.x,
      y: rig.root.position.y,
      z: safe.z,
      vx: 0,
      vz: 0,
      yaw: 0,
      hp: 85,
      timer: 42,
      phase: 'approach',
      phaseTimer: 0,
      fireCooldown: 1.0,
      targetVehicle,
      targetOfficer,
      shopX,
      shopZ,
      shopName,
    };

    if (kind === 'carjack') {
      this.showToast('Сводка: угонщик пытается угнать машину неподалёку!');
    } else if (kind === 'robbery') {
      this.showToast(`Сводка: ограбление — ${shopName}!`);
    } else {
      this.showToast('Сводка: вооружённое нападение на полицию!');
    }
  }

  private updateWorldCrimeEvents(dt: number): void {
    if (!this.worldCrime) {
      if (this.activeCutscene || this.isDancing || this.wastedTimer > 0 || this.bustedTimer > 0) return;
      this.worldCrimeTimer -= dt;
      if (this.worldCrimeTimer <= 0) {
        // Rare ambient world crimes: ~38-68 seconds between events
        this.worldCrimeTimer = 38 + Math.random() * 30;
        this.spawnWorldCrimeEvent();
      }
      return;
    }

    const ev = this.worldCrime;
    ev.timer -= dt;
    if (ev.timer <= 0 || Math.hypot(ev.x - this.px, ev.z - this.pz) > 155) {
      this.clearWorldCrime();
      return;
    }

    let moveX = 0;
    let moveZ = 0;
    let speed = 5.4;

    if (ev.kind === 'carjack') {
      const tv = ev.targetVehicle;
      if (!tv || !tv.active || tv.wrecked || tv === this.currentVehicle) {
        ev.phase = 'flee';
      }
      if (ev.phase === 'approach' && tv) {
        const dx = tv.x - ev.x;
        const dz = tv.z - ev.z;
        const d = Math.hypot(dx, dz);
        if (d < 2.8) {
          ev.phase = 'flee';
          ev.phaseTimer = 0;
          // Criminal hijacks the car and speeds off!
          tv.isTraffic = true;
          tv.obeysTrafficLaws = false;
          tv.trafficCruiseScale = 1.65;
          tv.hasDriver = true;
          this.audio.playHorn();
          this.showToast('Угонщик захватил машину и скрывается!');
          ev.rig.root.visible = false;
        } else {
          moveX = dx / d;
          moveZ = dz / d;
        }
      } else if (ev.phase === 'flee' && tv && !tv.wrecked && tv !== this.currentVehicle) {
        // Follow hijacked car while it speeds away
        ev.x = tv.x;
        ev.y = tv.y;
        ev.z = tv.z;
        ev.marker.position.set(ev.x, ev.y + 2.75, ev.z);
        ev.marker.rotation.y += dt * 4.5;
        return;
      } else {
        const dx = ev.x - this.px;
        const dz = ev.z - this.pz;
        const len = Math.max(0.01, Math.hypot(dx, dz));
        moveX = dx / len;
        moveZ = dz / len;
      }
    } else if (ev.kind === 'robbery') {
      if (ev.phase === 'approach') {
        const dx = ev.shopX - ev.x;
        const dz = ev.shopZ - ev.z;
        const d = Math.hypot(dx, dz);
        if (d < 4.5) {
          ev.phase = 'commit';
          ev.phaseTimer = 5.5;
          this.audio.playHorn();
          this.showToast(`Тревога! Грабитель выносит кассу: ${ev.shopName}`);
        } else {
          moveX = dx / d;
          moveZ = dz / d;
        }
      } else if (ev.phase === 'commit') {
        ev.phaseTimer -= dt;
        speed = 0;
        if (ev.phaseTimer <= 0) {
          ev.phase = 'flee';
          this.showToast('Грабитель выбежал и пытается скрыться!');
        }
      } else {
        const dx = ev.x - ev.shopX;
        const dz = ev.z - ev.shopZ;
        const len = Math.max(0.01, Math.hypot(dx, dz));
        moveX = dx / len;
        moveZ = dz / len;
        speed = 6.2;
      }
    } else {
      // cop_attack: shoots at nearby police officer!
      const off = ev.targetOfficer;
      if (!off || !off.active || off.hp <= 0) {
        this.clearWorldCrime();
        return;
      }
      const dx = off.x - ev.x;
      const dz = off.z - ev.z;
      const d = Math.hypot(dx, dz);
      ev.yaw = Math.atan2(dx, dz);
      if (d > 14) {
        moveX = dx / d;
        moveZ = dz / d;
      } else {
        speed = 0;
        ev.fireCooldown -= dt;
        if (ev.fireCooldown <= 0) {
          ev.fireCooldown = 1.45;
          this.audio.playGunshot('pistol');
          this.spawnSmokePuff(ev.x + Math.sin(ev.yaw) * 0.6, ev.y + 1.35, ev.z + Math.cos(ev.yaw) * 0.6, 0xfef08a, 0.2, 0.2);
          // Police return fire and take down the offender eventually
          off.hp = Math.max(15, off.hp - 12);
          ev.hp -= 16;
          if (ev.hp <= 0) {
            this.clearWorldCrime();
            this.showToast('Полиция обезвредила нападавшего!');
            return;
          }
        }
      }
    }

    if (speed > 0 && (Math.abs(moveX) > 0.01 || Math.abs(moveZ) > 0.01)) {
      const col = this.resolveCircleColliders(ev.x + moveX * speed * dt, ev.z + moveZ * speed * dt, 0.45, false, ev.y);
      ev.x = col.x;
      ev.z = col.z;
      ev.yaw = Math.atan2(moveX, moveZ);
    }
    ev.y = Math.max(0, this.world.groundHeightAt(ev.x, ev.z, ev.y));
    ev.rig.root.position.set(ev.x, ev.y, ev.z);
    ev.rig.root.rotation.y = ev.yaw;
    animateCharacter(ev.rig, speed > 0 ? 0.9 : 0, true, ev.phase === 'commit' ? 0.2 : 0, ev.kind === 'cop_attack' ? 'pistol' : 'fist', this.elapsed, ev.kind === 'cop_attack');
    ev.marker.position.set(ev.x, ev.y + 2.45 + Math.sin(this.elapsed * 6) * 0.14, ev.z);
    ev.marker.rotation.y += dt * 4.2;
  }

  private initGiantBoss(): void {
    const homeX = 66;
    const homeZ = 18;
    const rig = buildGiantBossMesh(this.textures);
    rig.root.position.set(homeX, this.world.groundHeightAt(homeX, homeZ), homeZ);

    // Floating 3D Overhead HP Bar so players see his massive 1200 HP pool!
    const hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x09090b, side: THREE.DoubleSide })
    );
    hpBarBg.position.set(0, 2.38, 0);
    const hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide })
    );
    hpBarFill.position.set(0, 2.38, 0.015);
    rig.root.add(hpBarBg, hpBarFill);
    this.scene.add(rig.root);

    this.boss = {
      rig,
      hpBarBg,
      hpBarFill,
      x: homeX,
      y: this.world.groundHeightAt(homeX, homeZ),
      z: homeZ,
      vx: 0,
      vz: 0,
      yaw: Math.PI,
      hp: 1200,
      maxHp: 1200,
      alive: true,
      aggro: false,
      attackCooldown: 0,
      attackAnimTimer: 0,
      respawnTimer: 0,
      patrolAngle: 0,
      homeX,
      homeZ,
    };
  }

  private hitGiantBoss(dmg: number, kbX = 0, kbZ = 0): void {
    const boss = this.boss;
    if (!boss || !boss.alive) return;
    boss.hp = Math.max(0, boss.hp - dmg);
    boss.aggro = true;
    boss.vx += kbX * 0.22;
    boss.vz += kbZ * 0.22;
    const ratio = boss.hp / boss.maxHp;
    boss.hpBarFill.scale.x = Math.max(0.001, ratio);
    (boss.hpBarFill.material as THREE.MeshBasicMaterial).color.setHex(
      ratio > 0.5 ? 0x4ade80 : ratio > 0.25 ? 0xfacc15 : 0xef4444
    );
    this.spawnSmokePuff(boss.x, boss.y + 1.5, boss.z, 0x84cc16, 0.24, 0.25);

    if (boss.hp <= 0) {
      boss.alive = false;
      boss.aggro = false;
      boss.respawnTimer = 45;
      boss.rig.root.visible = false;
      this.cash += 2500;
      this.audio.playMissionComplete();
      this.showToast('Гигант повержен! Награда: +$2500!');
    }
  }

  private updateGiantBoss(dt: number): void {
    const boss = this.boss;
    if (!boss) return;
    if (!boss.alive) {
      boss.respawnTimer -= dt;
      if (boss.respawnTimer <= 0) {
        boss.hp = boss.maxHp;
        boss.alive = true;
        boss.aggro = false;
        boss.x = boss.homeX;
        boss.z = boss.homeZ;
        boss.vx = 0;
        boss.vz = 0;
        boss.hpBarFill.scale.x = 1;
        (boss.hpBarFill.material as THREE.MeshBasicMaterial).color.setHex(0x4ade80);
        boss.rig.root.visible = true;
      }
      return;
    }

    const dx = this.px - boss.x;
    const dz = this.pz - boss.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 130) {
      boss.rig.root.visible = false;
      return;
    }
    boss.rig.root.visible = true;

    // Face HP bar smoothly toward active camera
    boss.hpBarBg.quaternion.copy(this.camera.quaternion);
    boss.hpBarFill.quaternion.copy(this.camera.quaternion);

    if (dist < 13 && this.wastedTimer <= 0 && this.bustedTimer <= 0) {
      boss.aggro = true;
    }
    if (boss.attackCooldown > 0) boss.attackCooldown -= dt;
    if (boss.attackAnimTimer > 0) boss.attackAnimTimer -= dt;

    let moveSpeed = 0;
    if (boss.aggro && this.wastedTimer <= 0 && this.bustedTimer <= 0 && dist < 55) {
      boss.yaw = Math.atan2(dx, dz);
      if (dist > 2.55) {
        moveSpeed = 5.4;
        const nx = boss.x + (dx / Math.max(0.1, dist)) * moveSpeed * dt;
        const nz = boss.z + (dz / Math.max(0.1, dist)) * moveSpeed * dt;
        const col = this.resolveCircleColliders(nx, nz, 0.85, false, boss.y);
        boss.x = col.x;
        boss.z = col.z;
      } else if (boss.attackCooldown <= 0) {
        boss.attackCooldown = 1.15;
        boss.attackAnimTimer = 0.25;
        this.audio.playCrash();
        const kdx = dx / Math.max(0.1, dist);
        const kdz = dz / Math.max(0.1, dist);
        if (this.currentVehicle) {
          // Massive boss punch shoves cars sideways & damages them heavily!
          this.currentVehicle.vx += kdx * 14;
          this.currentVehicle.vz += kdz * 14;
          this.currentVehicle.suspVel -= 4.2;
          this.damageVehicle(this.currentVehicle, 32, 'all');
          this.takeDamage(22);
        } else {
          // Devastating 48 HP giant slam!
          this.takeDamage(48);
          this.playerKnockbackTimer = 0.45;
          this.playerKbVx = kdx * 11;
          this.playerKbVz = kdz * 11;
        }
        this.camShakeTimer = 0.28;
        this.camShakeMag = 0.45;
        this.showToast('Гигант нанёс сокрушительный удар! (-48)');
      }
    } else {
      boss.aggro = false;
      boss.patrolAngle += dt * 0.45;
      const tx = boss.homeX + Math.cos(boss.patrolAngle) * 7.5;
      const tz = boss.homeZ + Math.sin(boss.patrolAngle) * 7.5;
      const pdx = tx - boss.x;
      const pdz = tz - boss.z;
      const pd = Math.hypot(pdx, pdz);
      if (pd > 0.3) {
        boss.yaw = Math.atan2(pdx, pdz);
        moveSpeed = 2.0;
        boss.x += (pdx / pd) * moveSpeed * dt;
        boss.z += (pdz / pd) * moveSpeed * dt;
      }
    }

    boss.vx *= Math.exp(-6 * dt);
    boss.vz *= Math.exp(-6 * dt);
    boss.x += boss.vx * dt;
    boss.z += boss.vz * dt;
    boss.y = this.world.groundHeightAt(boss.x, boss.z);
    boss.rig.root.position.set(boss.x, boss.y, boss.z);
    boss.rig.root.rotation.y = boss.yaw;
    animateCharacter(boss.rig, moveSpeed / 6, true, boss.attackAnimTimer, 'fist', this.elapsed);
  }

  private initAmbulanceEms(): void {
    const ambRig = buildVehicle('ambulance', 0xf8fafc, this.settings.reflections);
    ambRig.root.visible = false;
    this.scene.add(ambRig.root);
    const ambVeh = this.makeVehicleEntity(98, 'ambulance', ambRig, -40, 120, 0, false, false, { dx: 1, dz: 0 }, 0);
    ambVeh.active = false;
    this.vehicles.push(ambVeh);
    this.ems.vehicle = ambVeh;

    for (let i = 0; i < 2; i++) {
      const mRig = buildParamedicMesh();
      mRig.root.visible = false;
      this.scene.add(mRig.root);
      this.ems.medics.push({ rig: mRig, active: false, x: 0, z: 0, yaw: 0, treatTimer: 0 });
    }
  }

  private dispatchAmbulanceFor(ped: PedEntity): void {
    if (!this.ems.vehicle || this.ems.state !== 'idle' || ped.emsClaimed) return;
    ped.emsClaimed = true;
    const amb = this.ems.vehicle;
    // Spawn ambulance ~55m down the road from the injured person
    const sx = ped.x + (Math.random() < 0.5 ? 52 : -52);
    const sz = ped.z + 10;
    amb.x = sx;
    amb.z = sz;
    amb.y = this.world.groundHeightAt(sx, sz);
    amb.yaw = Math.atan2(ped.x - sx, ped.z - sz);
    amb.vx = 0;
    amb.vz = 0;
    amb.hp = amb.maxHp;
    amb.wrecked = false;
    amb.active = true;
    amb.rig.root.visible = true;
    amb.rig.root.position.set(amb.x, amb.y, amb.z);
    amb.rig.root.rotation.y = amb.yaw;
    this.ems.targetPed = ped;
    this.ems.state = 'enroute';
    this.ems.departTimer = 0;
  }

  private updateAmbulanceEms(dt: number): void {
    const amb = this.ems.vehicle;
    if (!amb || this.ems.state === 'idle') return;

    // Flash red/white roof emergency lightbar while active
    this.ems.sirenPhase += dt * 9.5;
    if (amb.rig.sirenRedMat && amb.rig.sirenBlueMat) {
      const flash = Math.sin(this.ems.sirenPhase) > 0;
      amb.rig.sirenRedMat.emissiveIntensity = flash ? 3.2 : 0.2;
      amb.rig.sirenBlueMat.emissiveIntensity = flash ? 0.2 : 3.2;
    }

    // Free healing for injured player walking up to the active Ambulance!
    if (!this.currentVehicle && this.health < 100 && Math.hypot(this.px - amb.x, this.pz - amb.z) < 5.5) {
      this.health = Math.min(100, this.health + dt * 28);
    }

    if (this.ems.state === 'enroute') {
      const target = this.ems.targetPed;
      if (!target || !target.active || target.traumaState === 'dead') {
        this.ems.state = 'leaving';
        this.ems.departTimer = 8;
        return;
      }
      const dx = target.x - amb.x;
      const dz = target.z - amb.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 7.5) {
        const speed = 13.5;
        amb.vx = (dx / dist) * speed;
        amb.vz = (dz / dist) * speed;
        amb.x += amb.vx * dt;
        amb.z += amb.vz * dt;
        amb.y = this.world.groundHeightAt(amb.x, amb.z);
        amb.yaw = Math.atan2(dx, dz);
        amb.rig.root.position.set(amb.x, amb.y, amb.z);
        amb.rig.root.rotation.y = amb.yaw;
      } else {
        amb.vx = 0;
        amb.vz = 0;
        this.ems.state = 'treating';
        this.ems.medics.forEach((m, idx) => {
          m.active = true;
          m.treatTimer = 3.5;
          m.x = amb.x + (idx === 0 ? -2.1 : 2.1);
          m.z = amb.z;
          m.rig.root.visible = true;
          m.rig.root.position.set(m.x, this.world.groundHeightAt(m.x, m.z), m.z);
        });
      }
    } else if (this.ems.state === 'treating') {
      const target = this.ems.targetPed;
      if (!target || !target.active || target.traumaState === 'dead') {
        this.ems.medics.forEach((m) => {
          m.active = false;
          m.rig.root.visible = false;
        });
        this.ems.state = 'leaving';
        this.ems.departTimer = 7;
        return;
      }
      let treatedDone = false;
      this.ems.medics.forEach((m, idx) => {
        const tx = target.x + (idx === 0 ? -1.1 : 1.1);
        const tz = target.z + (idx === 0 ? -0.4 : 0.4);
        const mdx = tx - m.x;
        const mdz = tz - m.z;
        const md = Math.hypot(mdx, mdz);
        if (md > 0.35) {
          m.x += (mdx / md) * 4.2 * dt;
          m.z += (mdz / md) * 4.2 * dt;
          m.yaw = Math.atan2(mdx, mdz);
          m.rig.root.position.set(m.x, this.world.groundHeightAt(m.x, m.z), m.z);
          m.rig.root.rotation.y = m.yaw;
          animateCharacter(m.rig, 0.72, true, 0, 'fist', this.elapsed);
        } else {
          m.yaw = Math.atan2(target.x - m.x, target.z - m.z);
          m.rig.root.rotation.y = m.yaw;
          m.treatTimer -= dt;
          animateCharacter(m.rig, 0, true, 0, 'fist', this.elapsed);
          m.rig.torso.rotation.x = 0.42; // Kneeling/bending over patient
          if (m.treatTimer <= 0) treatedDone = true;
        }
      });
      if (treatedDone) {
        // Resuscitate civilian back to life and walk away!
        target.traumaState = 'ok';
        target.hp = 68;
        target.downedTimer = 0;
        target.emsClaimed = false;
        target.fleeTimer = 0;
        target.speed = 2.0;
        target.rig.root.rotation.x = 0;
        target.y = this.world.groundHeightAt(target.x, target.z);
        this.showToast('Скорая помощь спасла пострадавшего!');
        this.ems.medics.forEach((m) => {
          m.active = false;
          m.rig.root.visible = false;
        });
        this.ems.state = 'leaving';
        this.ems.departTimer = 8;
        this.ems.targetPed = null;
      }
    } else if (this.ems.state === 'leaving') {
      this.ems.departTimer -= dt;
      const fx = Math.sin(amb.yaw);
      const fz = Math.cos(amb.yaw);
      amb.x += fx * 11.5 * dt;
      amb.z += fz * 11.5 * dt;
      amb.y = this.world.groundHeightAt(amb.x, amb.z);
      amb.rig.root.position.set(amb.x, amb.y, amb.z);
      if (this.ems.departTimer <= 0 || Math.hypot(amb.x - this.px, amb.z - this.pz) > 155) {
        amb.active = false;
        amb.rig.root.visible = false;
        this.ems.state = 'idle';
      }
    }
  }

  // Smart throttled distance culling so mobile/desktop GPUs skip distant draw calls cleanly!
  private updateRenderCulling(dt: number): void {
    this.cullTimer -= dt;
    if (this.cullTimer > 0) return;
    this.cullTimer = 0.2;

    const vehCullSq = this.farCullDistSq * 0.52;
    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (v === this.currentVehicle || !v.active) continue;
      if (v === this.ems.vehicle && this.ems.state !== 'idle') continue;
      const dx = v.x - this.px;
      const dz = v.z - this.pz;
      v.rig.root.visible = dx * dx + dz * dz < vehCullSq;
    }

    // Also hide distant night streetlamp pools so fill-rate stays ultra smooth
    if (this.settings.timeOfDay === 'night') {
      for (let i = 0; i < this.world.lampPosts.length; i++) {
        const lp = this.world.lampPosts[i];
        const dx = lp.x - this.px;
        const dz = lp.z - this.pz;
        if (lp.poolMesh) lp.poolMesh.visible = dx * dx + dz * dz < 110 * 110;
      }
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const target = e.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {
      return;
    }
    this.audio.unlock();
    this.keys[e.code] = true;
    if (e.code === 'KeyF' || e.code === 'KeyE') this.enterOrExitVehicle();
    if (e.code === 'KeyX' && !e.repeat) this.flipCurrentVehicle();
    if (e.code === 'KeyB' && !e.repeat) this.startRobbery();
    if (e.code === 'KeyV' && !e.repeat) {
      if (this.getNearestGasPumpInfo(this.px, this.pz)) {
        this.refuelCurrentVehicle();
      } else {
        this.healAtNearestHospital();
      }
    }
    if (e.code === 'KeyQ') this.cycleWeapon();
    if (e.code === 'KeyC') this.toggleAim();
    if (e.code === 'KeyG') this.toggleDance();
    if (e.code === 'KeyR' && !e.repeat) {
      const rState = this.audio.getRadioState();
      if (!rState.playing) {
        this.audio.startRadio();
        this.showToast(`Радио: ${this.audio.getRadioState().genreName}`);
      } else {
        this.audio.nextRadioStation();
        this.showToast(`Станция: ${this.audio.getRadioState().stationName}`);
      }
      this.emitHudSnapshot();
    }
    if (e.code === 'KeyM') {
      if (this.activeMissionId !== null) this.cancelMission();
      else this.startMission();
    }
    if (e.code === 'KeyH' && !e.repeat) this.setHornHeld(true);
    if (e.code === 'Digit1') this.setWeapon('fist');
    if (e.code === 'Digit2') this.setWeapon('bat');
    if (e.code === 'Digit3') this.setWeapon('pistol');
    if (e.code === 'Digit4') this.setWeapon('smg');
    if (e.code === 'Digit5') this.setWeapon('shotgun');
    if (e.code === 'Digit6') this.setWeapon('rifle');
  };

  private syncPassengerWithVehicle(_dt: number): void {
    const v = this.currentVehicle;
    if (!v || !v.active) {
      this.currentVehicle = null;
      this.passengerMode = 'none';
      this.protagonist.root.visible = true;
      return;
    }
    this.px = v.x;
    this.py = v.y;
    this.pz = v.z;
    this.pyaw = v.yaw;
    this.protagonist.root.visible = false;
  }

  private driveTaxiAlongRoad(
    taxi: VehicleEntity,
    wps: { x: number; z: number }[],
    wpIdx: number,
    dt: number,
    cruiseSpeed: number,
    arriveRadius: number
  ): { wpIdx: number; finished: boolean } {
    if (wps.length === 0) return { wpIdx: 0, finished: true };
    const idx = Math.min(wpIdx, wps.length - 1);
    const curr = wps[idx];
    const prev = idx > 0 ? wps[idx - 1] : { x: taxi.x, z: taxi.z };

    const segDx = curr.x - prev.x;
    const segDz = curr.z - prev.z;
    const segLen = Math.hypot(segDx, segDz);
    const ux = segLen > 0.2 ? segDx / segLen : Math.sin(taxi.yaw);
    const uz = segLen > 0.2 ? segDz / segLen : Math.cos(taxi.yaw);

    // Right-hand lane offset matching 2-way roads in Three.js Y-up
    const laneOffX = -uz * 2.8;
    const laneOffZ = ux * 2.8;
    const prevLaneX = prev.x + laneOffX;
    const prevLaneZ = prev.z + laneOffZ;
    const currLaneX = curr.x + laneOffX;
    const currLaneZ = curr.z + laneOffZ;

    const distToCurr = Math.hypot(currLaneX - taxi.x, currLaneZ - taxi.z);
    const isLast = idx >= wps.length - 1;
    const threshold = isLast ? arriveRadius : 4.6;
    if (distToCurr < threshold) {
      if (!isLast) {
        return { wpIdx: idx + 1, finished: false };
      }
      return { wpIdx: idx, finished: true };
    }

    // Lookahead along current road centerline+lane so car recovers cleanly onto asphalt after turns
    const projAlong = Math.max(0, (taxi.x - prevLaneX) * ux + (taxi.z - prevLaneZ) * uz);
    const aimAlong = Math.min(segLen, projAlong + 9.5);
    const aimX = prevLaneX + ux * aimAlong;
    const aimZ = prevLaneZ + uz * aimAlong;

    const toAimX = aimX - taxi.x;
    const toAimZ = aimZ - taxi.z;
    const toAimLen = Math.max(0.01, Math.hypot(toAimX, toAimZ));
    const dirX = toAimX / toAimLen;
    const dirZ = toAimZ / toAimLen;

    // Smart forward traffic yielding so taxi doesn't ram cars ahead
    let targetSpd = isLast && distToCurr < 18 ? Math.max(4.5, distToCurr * 0.65) : cruiseSpeed;
    const fx = Math.sin(taxi.yaw);
    const fz = Math.cos(taxi.yaw);
    for (const other of this.vehicles) {
      if (!other.active || other === taxi) continue;
      const odx = other.x - taxi.x;
      const odz = other.z - taxi.z;
      const od = Math.hypot(odx, odz);
      if (od > 10.5 || od < 0.2) continue;
      const fwd = odx * fx + odz * fz;
      const lat = Math.abs(odx * -fz + odz * fx);
      if (fwd > 0 && lat < 2.2) {
        if (fwd < 4.6) {
          targetSpd = 0;
          break;
        }
        targetSpd = Math.min(targetSpd, Math.max(2.0, ((fwd - 4.6) / 5.9) * cruiseSpeed));
      }
    }

    const damping = targetSpd < 0.5 ? 11.0 : 7.0;
    taxi.vx = THREE.MathUtils.damp(taxi.vx, dirX * targetSpd, damping, dt);
    taxi.vz = THREE.MathUtils.damp(taxi.vz, dirZ * targetSpd, damping, dt);
    taxi.x += taxi.vx * dt;
    taxi.z += taxi.vz * dt;
    const col = this.resolveCircleColliders(taxi.x, taxi.z, 1.3, true, taxi.y);
    taxi.x = col.x;
    taxi.z = col.z;

    const halfWb = VEHICLE_SPECS.taxi.wheelBase * 0.5;
    const fy = Math.max(0, this.world.groundHeightAt(taxi.x + fx * halfWb, taxi.z + fz * halfWb, taxi.y));
    const ry = Math.max(0, this.world.groundHeightAt(taxi.x - fx * halfWb, taxi.z - fz * halfWb, taxi.y));
    taxi.y = (fy + ry) * 0.5;

    const desiredYaw = Math.atan2(dirX, dirZ);
    let yDiff = desiredYaw - taxi.yaw;
    while (yDiff > Math.PI) yDiff -= Math.PI * 2;
    while (yDiff < -Math.PI) yDiff += Math.PI * 2;
    taxi.yaw += yDiff * Math.min(1, dt * 7.2);
    taxi.pitchAngle = Math.atan2(ry - fy, halfWb * 2);
    taxi.rig.root.rotation.order = 'YXZ';
    taxi.rig.root.position.set(taxi.x, taxi.y, taxi.z);
    taxi.rig.root.rotation.set(taxi.pitchAngle, taxi.yaw, 0);
    const actualSpd = Math.hypot(taxi.vx, taxi.vz);
    taxi.rig.wheels.forEach((w) => (w.rotation.x += (actualSpd / 0.36) * dt));
    taxi.rig.taillightMat.emissiveIntensity = targetSpd < 1.5 ? 2.2 : 0.55;

    return { wpIdx: idx, finished: false };
  }

  private updateTaxiSystems(dt: number): void {
    // Clear rental taxi spawn beacon once player sits inside a taxi
    if (
      this.workTaxiSpawnTarget &&
      this.currentVehicle === this.workTaxiSpawnTarget &&
      this.passengerMode === 'none'
    ) {
      this.workTaxiSpawnTarget = null;
      if (!this.activeTaxiOrder) this.taxiBeacon.visible = false;
    }

    // 1. Client Taxi Ride state machine (road-only approach -> curb pickup -> road-only trip)
    if (this.clientTaxi.stage !== 'idle') {
      const taxi = this.clientTaxi.vehicle;
      if (!taxi || taxi.wrecked) {
        this.cancelTaxiRide(true);
      } else if (this.clientTaxi.stage === 'approaching') {
        this.clientTaxi.waitTimer += dt;
        const distPlayer = Math.hypot(this.px - taxi.x, this.pz - taxi.z);
        if (!this.clientTaxi.arrivedAtCurb) {
          const step = this.driveTaxiAlongRoad(
            taxi,
            this.clientTaxi.approachWaypoints,
            this.clientTaxi.approachWpIdx,
            dt,
            13.8,
            5.0
          );
          this.clientTaxi.approachWpIdx = step.wpIdx;
          if (step.finished || distPlayer < 6.0) {
            this.clientTaxi.arrivedAtCurb = true;
            taxi.vx = 0;
            taxi.vz = 0;
            taxi.rig.taillightMat.emissiveIntensity = 1.8;
            this.audio.playHorn();
            if (!this.currentVehicle && distPlayer < 12.5) {
              this.boardClientTaxi(taxi);
            } else {
              this.taxiBeacon.position.set(taxi.x, taxi.y, taxi.z);
              this.taxiBeaconMat.color.setHex(0xfacc15);
              this.taxiBeacon.visible = true;
              this.showToast('Такси подъехало к ближайшей дороге — подойдите и сядьте [F]!');
            }
          }
        } else {
          taxi.vx = 0;
          taxi.vz = 0;
          this.taxiBeacon.position.set(taxi.x, taxi.y, taxi.z);
          this.taxiBeacon.visible = true;
          this.taxiBeacon.rotation.y += dt * 1.4;
          if (!this.currentVehicle && distPlayer < 7.5) {
            this.boardClientTaxi(taxi);
          }
        }
      } else if (this.clientTaxi.stage === 'riding') {
        const step = this.driveTaxiAlongRoad(
          taxi,
          this.clientTaxi.waypoints,
          this.clientTaxi.wpIdx,
          dt,
          this.clientTaxi.tier === 'vip' ? 17.5 : this.clientTaxi.tier === 'comfort' ? 15.8 : 14.5,
          5.2
        );
        this.clientTaxi.wpIdx = step.wpIdx;
        if (step.finished) {
          taxi.vx = 0;
          taxi.vz = 0;
          const exitAngle = taxi.yaw - Math.PI / 2;
          const ex = this.snapToSafeIslandGround(
            taxi.x + Math.sin(exitAngle) * 2.8,
            taxi.z + Math.cos(exitAngle) * 2.8
          );
          this.px = ex.x;
          this.pz = ex.z;
          this.py = Math.max(0, this.world.groundHeightAt(this.px, this.pz, 0));
          this.pvy = 0;
          this.currentVehicle = null;
          this.passengerMode = 'none';
          this.protagonist.root.visible = true;
          this.protagonist.root.position.set(this.px, this.py, this.pz);
          this.headlightSpot.intensity = 0;
          taxi.isTraffic = true;
          taxi.trafficSpeed = 8;
          const dest = this.clientTaxi.destName;
          this.clientTaxi.stage = 'idle';
          this.clientTaxi.vehicle = null;
          this.audio.playHorn();
          this.audio.playDoor();
          this.speakLine(`Мы приехали в район ${dest}! Спасибо, что выбрали Пальма Go.`);
          this.showToast(`Такси прибыло: ${dest}`);
          this.emitHudSnapshot();
          return;
        }
      }
    }

    // 2. Player Taxi Driver Career Order Progression
    if (this.activeTaxiOrder) {
      const ord = this.activeTaxiOrder;
      ord.timeLeft = Math.max(0, ord.timeLeft - dt);
      if (ord.timeLeft <= 0) {
        this.activeTaxiOrder = null;
        this.taxiStreak = 0;
        this.taxiBeacon.visible = false;
        this.taxiClientPed.root.visible = false;
        this.gpsRouteKey = '';
        this.driverRating = Math.max(3.5, this.driverRating - 0.12);
        this.refreshTaxiOrders();
        this.showToast('Время заказа истекло! Серия доставок сброшена.');
        this.emitHudSnapshot();
        return;
      }
      const tx = ord.stage === 'to_pickup' ? ord.pickupX : ord.dropoffX;
      const tz = ord.stage === 'to_pickup' ? ord.pickupZ : ord.dropoffZ;
      const ty = Math.max(0, this.world.groundHeightAt(tx, tz, 0));
      this.taxiBeacon.position.set(tx, ty, tz);
      this.taxiBeaconMat.color.setHex(ord.isExpress ? 0xfbbf24 : ord.stage === 'to_pickup' ? 0xfacc15 : 0x22c55e);
      this.taxiBeacon.visible = true;
      this.taxiBeacon.rotation.y += dt * 1.4;

      const inTaxi = Boolean(
        this.currentVehicle && this.currentVehicle.kind === 'taxi' && this.passengerMode === 'none'
      );
      const spd = this.currentVehicle ? Math.hypot(this.currentVehicle.vx, this.currentVehicle.vz) : 99;

      if (ord.stage === 'to_pickup') {
        this.taxiClientPed.root.visible = true;
        const pedDist = Math.hypot(this.px - ord.pickupPedX, this.pz - ord.pickupPedZ);
        const curbDist = Math.hypot(this.px - tx, this.pz - tz);
        const nearPickup = Math.min(pedDist, curbDist);
        const pedY = Math.max(0, this.world.groundHeightAt(ord.pickupPedX, ord.pickupPedZ, 0));

        if (inTaxi && nearPickup < 14.0 && spd < 9.5) {
          // Passenger briskly walks from curb toward your cab and gets in!
          ord.pedBoardingTimer += dt;
          const bdx = this.px - ord.pickupPedX;
          const bdz = this.pz - ord.pickupPedZ;
          const blen = Math.max(0.01, Math.hypot(bdx, bdz));
          const walkStep = Math.min(blen, ord.pedBoardingTimer * 5.8);
          const wx = ord.pickupPedX + (bdx / blen) * walkStep;
          const wz = ord.pickupPedZ + (bdz / blen) * walkStep;
          this.taxiClientPed.root.position.set(wx, Math.max(0, this.world.groundHeightAt(wx, wz, 0)), wz);
          this.taxiClientPed.root.rotation.y = Math.atan2(bdx, bdz);
          animateCharacter(this.taxiClientPed, 0.75, true, 0, 'fist', this.elapsed);

          if (Math.hypot(this.px - wx, this.pz - wz) < 3.5 || ord.pedBoardingTimer >= 0.75) {
            ord.stage = 'to_dropoff';
            ord.pedBoardingTimer = 0;
            ord.timeLeft = ord.timeLimit;
            this.gpsRouteKey = '';
            this.taxiClientPed.root.visible = false;
            this.audio.playDoor();
            this.audio.playPickup();
            this.speakLine(`Клиент в салоне! У вас ${ord.timeLimit} секунд до точки ${ord.toName}.`);
            this.showToast(
              ord.isExpress
                ? `СРОЧНО (${ord.timeLimit}с)! Везите в: ${ord.toName}`
                : `Клиент сел (${ord.timeLimit}с)! Везите в: ${ord.toName}`
            );
            this.emitHudSnapshot();
          }
        } else {
          ord.pedBoardingTimer = 0;
          this.taxiClientPed.root.position.set(ord.pickupPedX, pedY, ord.pickupPedZ);
          this.taxiClientPed.root.rotation.y = Math.atan2(this.px - ord.pickupPedX, this.pz - ord.pickupPedZ);
          animateCharacter(this.taxiClientPed, 0, true, 0, 'fist', this.elapsed);
          // Waving hand to hail player's taxi
          this.taxiClientPed.rightArm.rotation.x = -2.4 + Math.sin(this.elapsed * 7.5) * 0.45;
        }
      } else {
        this.taxiClientPed.root.visible = false;
        const curbDist = Math.hypot(this.px - tx, this.pz - tz);
        if (inTaxi && curbDist < 14.5 && spd < 10.0) {
          this.taxiStreak++;
          const mult = this.getTaxiMultiplier();
          const tip = this.orderCrashCount === 0 ? Math.round(ord.fare * 0.25) : 0;
          const speedBonus = ord.isExpress && ord.timeLeft >= ord.timeLimit * 0.3 ? Math.round(ord.fare * 0.4) : 0;
          const total = Math.round((ord.fare + tip + speedBonus) * mult);
          this.cash += total;
          this.driverEarnedToday += total;
          this.driverCompletedTrips++;
          this.driverRating = THREE.MathUtils.clamp(
            this.driverRating + (this.orderCrashCount === 0 ? 0.03 : -0.05),
            3.5,
            5.0
          );
          this.activeTaxiOrder = null;
          this.taxiBeacon.visible = false;
          this.gpsRouteKey = '';
          this.refreshTaxiOrders();
          this.audio.playDoor();
          this.audio.playMissionComplete();
          this.speakLine(`Поездка завершена! Заработано ${total} долларов. Серия ${this.taxiStreak}.`);
          this.showToast(
            `+$${total} (x${mult.toFixed(2)} серия ${this.taxiStreak}${speedBonus > 0 ? ' + бонус за скорость!' : ''})`
          );
          this.emitHudSnapshot();
        }
      }
    } else {
      if (this.taxiClientPed.root.visible) {
        this.taxiClientPed.root.visible = false;
      }
      if (this.workTaxiSpawnTarget) {
        this.taxiBeacon.position.set(
          this.workTaxiSpawnTarget.x,
          this.workTaxiSpawnTarget.y,
          this.workTaxiSpawnTarget.z
        );
        this.taxiBeaconMat.color.setHex(0xfacc15);
        this.taxiBeacon.visible = true;
        this.taxiBeacon.rotation.y += dt * 1.4;
      }
    }
  }

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys[e.code] = false;
    if (e.code === 'KeyH') this.setHornHeld(false);
  };

  private onBlur = (): void => {
    this.keys = {};
    this.input.aim = false;
    this.setHornHeld(false);
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer?.setSize(w, h);
  };

  private onUnlockAudio = (): void => {
    this.audio.unlock();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerdown', this.onUnlockAudio, { passive: true });
    window.addEventListener('touchstart', this.onUnlockAudio, { passive: true });
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('resize', this.onResize);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointerdown', this.onUnlockAudio);
    window.removeEventListener('touchstart', this.onUnlockAudio);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('resize', this.onResize);
    if (this.birdsMesh) {
      this.birdsMesh.geometry.dispose();
      (this.birdsMesh.material as THREE.Material).dispose();
      this.birdsMesh = null;
    }
    this.sharedSmokeGeo.dispose();
    this.sharedGlassGeo.dispose();
    this.sharedGlassMat.dispose();
    this.sharedBulletGeo.dispose();
    this.sharedShellGeo.dispose();
    this.bulletMats.forEach((m) => m.dispose());
    this.audio.dispose();
    this.textures.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
