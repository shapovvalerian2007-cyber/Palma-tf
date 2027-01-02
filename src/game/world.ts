import * as THREE from 'three';
import { createSignTexture, ProceduralTextures } from './textures';
import { ShopType, SurfaceKind } from './types';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  minY?: number;
  maxY?: number;
  kind: 'building' | 'prop' | 'vehicleOnly';
}

export interface InteriorStair {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  zStart: number;
  zEnd: number;
  yStart: number;
  yEnd: number;
}

export interface EnterableBuilding {
  id: number;
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
  serviceType?: ShopType;
  isSkyscraper?: boolean;
  group: THREE.Group;
  gfInterior: THREE.Group;
  upperGroup: THREE.Group;
  skyFloorGroups?: { minY: number; group: THREE.Group }[];
  stairs?: InteriorStair[];
  stairCutout?: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export interface StuntRamp {
  x: number;
  z: number;
  width: number;
  length: number;
  height: number;
  yaw: number;
  baseY: number;
}

export interface LampPost {
  group: THREE.Group;
  poolMesh: THREE.Mesh;
  x: number;
  z: number;
  bulbX: number;
  bulbZ: number;
  knocked: boolean;
  fallProgress: number;
  fallDirX: number;
  fallDirZ: number;
  respawnTimer: number;
}

export interface TrafficSignalMaterials {
  nsRed: THREE.MeshStandardMaterial;
  nsYellow: THREE.MeshStandardMaterial;
  nsGreen: THREE.MeshStandardMaterial;
  ewRed: THREE.MeshStandardMaterial;
  ewYellow: THREE.MeshStandardMaterial;
  ewGreen: THREE.MeshStandardMaterial;
}

export interface WorldPuddle {
  x: number;
  z: number;
  radius: number;
  isMud: boolean;
}

export interface HospitalSite {
  name: string;
  x: number;
  z: number;
  entranceX: number;
  entranceZ: number;
}

export interface GasStationSite {
  name: string;
  x: number;
  z: number;
  kioskX: number;
  kioskZ: number;
  pumps: { x: number; z: number }[];
}

export interface WorldData {
  group: THREE.Group;
  detailGroup: THREE.Group;
  colliders: BoxCollider[];
  buildings: EnterableBuilding[];
  hospitals: HospitalSite[];
  gasStations: GasStationSite[];
  shopBeacons: THREE.Object3D[];
  ramps: StuntRamp[];
  lampPosts: LampPost[];
  roadCoords: number[];
  majorRoadsX: number[];
  majorRoadsZ: number[];
  cityBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  streetLampGlowMat: THREE.MeshStandardMaterial;
  streetLampPoolMat: THREE.MeshBasicMaterial;
  trafficSignalMats: TrafficSignalMaterials;
  oceanMesh: THREE.Mesh;
  oceanNormalTex: THREE.CanvasTexture;
  oceanUniforms: {
    uTime: { value: number };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uSkyHorizon: { value: THREE.Color };
    uSkyTop: { value: THREE.Color };
    uDeepColor: { value: THREE.Color };
    uShallowColor: { value: THREE.Color };
  };
  factorySmokePuffs: { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number }[];
  mountains: { x: number; z: number; r: number; h: number }[];
  roadMats: THREE.MeshStandardMaterial[];
  dirtRoadMat: THREE.MeshStandardMaterial;
  worldPuddles: WorldPuddle[];
  districtAt: (x: number, z: number) => string;
  zoneProfileAt: (x: number, z: number) => ZoneProfile;
  terrainHeightAt: (x: number, z: number) => number;
  groundHeightAt: (x: number, z: number, currentY?: number) => number;
  getSurfaceAt: (x: number, z: number, wetness: number) => { surface: SurfaceKind; puddleDepth: number; onDirt: boolean };
  updateWeatherVisuals: (wetness: number) => void;
  isDeepWater: (x: number, z: number) => boolean;
  getWaterSurfaceY: (x: number, z: number, time: number) => number;
  getStuntRampProgress: (x: number, z: number) => number | null;
  getBridgeSlopePitch: (x: number, z: number, fwdZ: number) => number;
}

export type ZoneProfile = 'megacity' | 'rich' | 'city' | 'poor' | 'village' | 'port';

export type RoadKind = 'highway' | 'avenue' | 'street' | 'dirt' | 'bridge';

export interface RoadSegment {
  axis: 'x' | 'z'; // 'x' = runs East-West at fixed z; 'z' = runs North-South at fixed x
  coord: number;   // fixed z (if axis === 'x') or fixed x (if axis === 'z')
  start: number;   // start x (or z)
  end: number;     // end x (or z)
  width: number;   // asphalt width
  sidewalk: number; // sidewalk extension beyond EACH asphalt edge (0 for dirt/bridge)
  kind: RoadKind;
}

export const ROAD_COORDS = [-120, -40, 40, 120];
export const ALL_ROADS_X = [-880, -560, -320, -215, -120, -40, 40, 120, 185, 240, 320, 560, 880];
export const ALL_ROADS_Z = [-840, -560, -320, -195, -120, -40, 40, 120, 440, 620, 840];
export const ROAD_WIDTH = 14;

// Single Source of Truth for ALL 3D roads, sidewalks, crosswalks, traffic AI, ped AI, minimap & taxi map!
export const ROAD_SEGMENTS: RoadSegment[] = [
  // === OUTER RING 6-LANE EXPRESSWAY (24m wide + concrete median & shoulders) ===
  { axis: 'x', coord: -840, start: -892, end: 892, width: 24, sidewalk: 4, kind: 'highway' },
  { axis: 'x', coord: 840, start: -892, end: 892, width: 24, sidewalk: 4, kind: 'highway' },
  { axis: 'z', coord: -880, start: -852, end: 852, width: 24, sidewalk: 4, kind: 'highway' },
  { axis: 'z', coord: 880, start: -852, end: 852, width: 24, sidewalk: 4, kind: 'highway' },

  // === MAJOR INTERCITY HIGHWAYS (20m wide + medians) ===
  { axis: 'x', coord: -560, start: -880, end: 880, width: 20, sidewalk: 4, kind: 'highway' },
  { axis: 'x', coord: -320, start: -880, end: 880, width: 20, sidewalk: 4, kind: 'highway' },
  { axis: 'z', coord: -320, start: -840, end: 840, width: 20, sidewalk: 4, kind: 'highway' },
  { axis: 'z', coord: 320, start: -840, end: 840, width: 20, sidewalk: 4, kind: 'highway' },
  { axis: 'x', coord: 440, start: -320, end: 880, width: 20, sidewalk: 4, kind: 'highway' }, // South Highway & Port Corridor

  // === CENTRAL BAY HIGHWAY + SUSPENSION BRIDGE (x = 40 runs full island North <-> South!) ===
  { axis: 'z', coord: 40, start: -840, end: 162, width: 16, sidewalk: 4, kind: 'avenue' },
  { axis: 'z', coord: 40, start: 162, end: 398, width: 18, sidewalk: 0, kind: 'bridge' },
  { axis: 'z', coord: 40, start: 398, end: 840, width: 16, sidewalk: 4, kind: 'avenue' },

  // === ARTERIAL AVENUES (16m wide + 4.5m concrete sidewalks) ===
  { axis: 'z', coord: -560, start: -840, end: 840, width: 16, sidewalk: 4.5, kind: 'avenue' },
  { axis: 'z', coord: 560, start: -840, end: 840, width: 16, sidewalk: 4.5, kind: 'avenue' },
  { axis: 'x', coord: -195, start: -880, end: 880, width: 16, sidewalk: 4.5, kind: 'avenue' },
  { axis: 'x', coord: 120, start: -880, end: 880, width: 16, sidewalk: 4.5, kind: 'avenue' },
  { axis: 'x', coord: 620, start: -320, end: 880, width: 16, sidewalk: 4.5, kind: 'avenue' }, // South Quarter Boulevard

  // === DOWNTOWN & CITY STREETS (14m wide + 4m sidewalks) ===
  { axis: 'x', coord: -120, start: -880, end: 880, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'x', coord: -40, start: -880, end: 880, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'x', coord: 40, start: -880, end: 880, width: 14, sidewalk: 4, kind: 'street' },

  { axis: 'z', coord: -120, start: -840, end: 185, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'z', coord: -40, start: -840, end: 185, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'z', coord: 120, start: -840, end: 185, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'z', coord: -215, start: -560, end: 195, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'z', coord: 185, start: -560, end: 205, width: 14, sidewalk: 4, kind: 'street' },

  // === SOUTH QUARTER STREETS (Properly paved, clear blocks — NO buildings on roads!) ===
  { axis: 'z', coord: -40, start: 375, end: 840, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'z', coord: 120, start: 375, end: 840, width: 14, sidewalk: 4, kind: 'street' },
  { axis: 'z', coord: 240, start: 375, end: 840, width: 14, sidewalk: 4, kind: 'street' },

  // === VILLAGE DIRT COUNTRY LANES (West Peninsula: "Тихие Пруды") ===
  { axis: 'x', coord: 440, start: -880, end: -320, width: 12, sidewalk: 0, kind: 'dirt' },
  { axis: 'x', coord: 620, start: -880, end: -320, width: 12, sidewalk: 0, kind: 'dirt' },

  // === OUTER COUNTRYSIDE OFF-ROAD DIRT TRAILS (Deep Forest & Rolling Meadows Loop) ===
  { axis: 'x', coord: -1080, start: -1280, end: 880, width: 11, sidewalk: 0, kind: 'dirt' },
  { axis: 'z', coord: -1280, start: -1080, end: 1120, width: 11, sidewalk: 0, kind: 'dirt' },
  { axis: 'x', coord: 1120, start: -1280, end: 880, width: 11, sidewalk: 0, kind: 'dirt' },
  { axis: 'x', coord: -560, start: -1280, end: -880, width: 10, sidewalk: 0, kind: 'dirt' },
  { axis: 'x', coord: 120, start: -1280, end: -880, width: 10, sidewalk: 0, kind: 'dirt' },
  { axis: 'x', coord: 840, start: -1280, end: -880, width: 10, sidewalk: 0, kind: 'dirt' },
  { axis: 'z', coord: -880, start: -1080, end: -840, width: 11, sidewalk: 0, kind: 'dirt' },
  { axis: 'z', coord: 880, start: -1080, end: -840, width: 11, sidewalk: 0, kind: 'dirt' },
  { axis: 'z', coord: -320, start: 840, end: 1120, width: 11, sidewalk: 0, kind: 'dirt' },
  { axis: 'z', coord: 560, start: 840, end: 1120, width: 11, sidewalk: 0, kind: 'dirt' },
  { axis: 'z', coord: 880, start: 840, end: 1120, width: 11, sidewalk: 0, kind: 'dirt' },

  // === LONG EXPRESSWAY HIGHWAY TO FAR-AWAY FACTORY DISTRICT (East Strait x=880 -> 1860!) ===
  { axis: 'x', coord: -120, start: 880, end: 1820, width: 22, sidewalk: 0, kind: 'highway' },
  { axis: 'z', coord: 1360, start: -280, end: 120, width: 16, sidewalk: 3, kind: 'avenue' },
  { axis: 'z', coord: 1580, start: -280, end: 120, width: 16, sidewalk: 3, kind: 'avenue' },
  { axis: 'z', coord: 1780, start: -280, end: 120, width: 16, sidewalk: 3, kind: 'avenue' },
  { axis: 'x', coord: -280, start: 1360, end: 1780, width: 14, sidewalk: 3, kind: 'street' },
  { axis: 'x', coord: 120, start: 1360, end: 1780, width: 14, sidewalk: 3, kind: 'street' },
];

export const TAXI_DEPOT_POS = { x: -266, z: 0 } as const;

export interface BusWaypoint {
  x: number;
  z: number;
  stopName?: string;
}

export interface BusRouteDef {
  routeNum: number;
  name: string;
  color: string;
  waypoints: BusWaypoint[];
}

export interface BusStopDef {
  name: string;
  x: number;
  z: number;
  routeNums: number[];
}

export const BUS_ROUTES: BusRouteDef[] = [
  {
    routeNum: 1,
    name: 'Центр · Таксопарк · Пляж',
    color: '#0284c7',
    waypoints: [
      { x: -215, z: 0, stopName: 'Таксопарк «Пальма Go»' },
      { x: -215, z: -120 },
      { x: -120, z: -120, stopName: 'Автомойка и Барбершоп' },
      { x: 40, z: -120, stopName: 'Центральная площадь' },
      { x: 120, z: -120 },
      { x: 120, z: 40, stopName: 'Даунтаун · Центр' },
      { x: 120, z: 120, stopName: 'Набережная Пальма-Бич' },
      { x: -40, z: 120, stopName: 'Медицинский центр' },
      { x: -215, z: 120 },
    ],
  },
  {
    routeNum: 2,
    name: 'Большой Мост · Южный берег',
    color: '#16a34a',
    waypoints: [
      { x: 40, z: -195, stopName: 'Северный автовокзал' },
      { x: 40, z: 120, stopName: 'Въезд на Большой Мост' },
      { x: 40, z: 440, stopName: 'Южный мост · Сан-Верде' },
      { x: 40, z: 620 },
      { x: 240, z: 620, stopName: 'Южный квартал' },
      { x: 320, z: 620 },
      { x: 320, z: 440, stopName: 'Морской порт' },
      { x: 320, z: -195, stopName: 'Восточный проспект' },
    ],
  },
  {
    routeNum: 3,
    name: 'Холмы · Нео-Сити · Промзона Ист',
    color: '#ea580c',
    waypoints: [
      { x: -320, z: -320, stopName: 'Беверли-Вудс · Холмы' },
      { x: -320, z: -560 },
      { x: 40, z: -560, stopName: 'Нео-Сити Север' },
      { x: 560, z: -560 },
      { x: 560, z: -120, stopName: 'Восточное шоссе' },
      { x: 1360, z: -120, stopName: 'Промзона Ист · Заводы' },
      { x: 1360, z: 120 },
      { x: 1580, z: 120, stopName: 'Восточный терминал' },
      { x: 1580, z: -120 },
      { x: 320, z: -120 },
      { x: 320, z: -320, stopName: 'Технопарк' },
    ],
  },
];

export const BUS_STOPS: BusStopDef[] = (() => {
  const list: BusStopDef[] = [];
  for (const r of BUS_ROUTES) {
    for (const wp of r.waypoints) {
      if (!wp.stopName) continue;
      const existing = list.find((s) => Math.hypot(s.x - wp.x, s.z - wp.z) < 6);
      if (existing) {
        if (!existing.routeNums.includes(r.routeNum)) existing.routeNums.push(r.routeNum);
      } else {
        list.push({ name: wp.stopName, x: wp.x, z: wp.z, routeNums: [r.routeNum] });
      }
    }
  }
  return list;
})();

export function isPointOnRoadSegment(
  x: number,
  z: number,
  seg: RoadSegment,
  extraPad = 0
): boolean {
  const halfW = seg.width * 0.5 + seg.sidewalk + extraPad;
  if (seg.axis === 'x') {
    return x >= seg.start - extraPad && x <= seg.end + extraPad && Math.abs(z - seg.coord) <= halfW;
  }
  return z >= seg.start - extraPad && z <= seg.end + extraPad && Math.abs(x - seg.coord) <= halfW;
}

export interface RoadSnapResult {
  x: number;
  z: number;
  seg: RoadSegment;
  dist: number;
}

export function projectPointOntoNearestRoad(
  x: number,
  z: number,
  allowDirt = true
): RoadSnapResult {
  let best: RoadSnapResult | null = null;
  for (const seg of ROAD_SEGMENTS) {
    if (!allowDirt && seg.kind === 'dirt') continue;
    const margin = Math.min(8, Math.max(0, (seg.end - seg.start) * 0.15));
    const minAlong = seg.start + margin;
    const maxAlong = seg.end - margin;
    const rawAlong = seg.axis === 'x' ? x : z;
    const clampedAlong = Math.max(minAlong, Math.min(maxAlong, rawAlong));
    const px = seg.axis === 'x' ? clampedAlong : seg.coord;
    const pz = seg.axis === 'x' ? seg.coord : clampedAlong;
    const d = Math.hypot(x - px, z - pz);
    // Slight preference for paved roads over dirt trails unless dirt is significantly closer
    const score = seg.kind === 'dirt' ? d + 14 : d;
    if (!best || score < best.dist) {
      best = { x: px, z: pz, seg, dist: score };
    }
  }
  if (!best) {
    return { x: 40, z: 40, seg: ROAD_SEGMENTS[0], dist: 0 };
  }
  best.dist = Math.hypot(x - best.x, z - best.z);
  return best;
}

interface RoadGraphNode {
  x: number;
  z: number;
}

interface RoadGraphEdge {
  to: number;
  cost: number;
  segKind: RoadKind;
}

let cachedRoadGraph: { nodes: RoadGraphNode[]; adj: RoadGraphEdge[][] } | null = null;

function getRoadGraph(): { nodes: RoadGraphNode[]; adj: RoadGraphEdge[][] } {
  if (cachedRoadGraph) return cachedRoadGraph;
  const nodes: RoadGraphNode[] = [];
  const addUniqueNode = (nx: number, nz: number): number => {
    for (let i = 0; i < nodes.length; i++) {
      if (Math.hypot(nodes[i].x - nx, nodes[i].z - nz) < 2.5) return i;
    }
    nodes.push({ x: nx, z: nz });
    return nodes.length - 1;
  };

  for (const xSeg of ROAD_SEGMENTS) {
    if (xSeg.axis !== 'x') continue;
    for (const zSeg of ROAD_SEGMENTS) {
      if (zSeg.axis !== 'z') continue;
      if (
        zSeg.coord >= xSeg.start - 2.5 &&
        zSeg.coord <= xSeg.end + 2.5 &&
        xSeg.coord >= zSeg.start - 2.5 &&
        xSeg.coord <= zSeg.end + 2.5
      ) {
        addUniqueNode(zSeg.coord, xSeg.coord);
      }
    }
  }
  for (const seg of ROAD_SEGMENTS) {
    if (seg.axis === 'x') {
      addUniqueNode(seg.start, seg.coord);
      addUniqueNode(seg.end, seg.coord);
    } else {
      addUniqueNode(seg.coord, seg.start);
      addUniqueNode(seg.coord, seg.end);
    }
  }

  const adj: RoadGraphEdge[][] = Array.from({ length: nodes.length }, () => []);
  for (const seg of ROAD_SEGMENTS) {
    const onSeg: { id: number; along: number }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const perp = seg.axis === 'x' ? Math.abs(n.z - seg.coord) : Math.abs(n.x - seg.coord);
      const along = seg.axis === 'x' ? n.x : n.z;
      if (perp <= 2.5 && along >= seg.start - 2.5 && along <= seg.end + 2.5) {
        onSeg.push({ id: i, along });
      }
    }
    onSeg.sort((a, b) => a.along - b.along);
    for (let k = 0; k < onSeg.length - 1; k++) {
      const a = onSeg[k];
      const b = onSeg[k + 1];
      const dist = Math.hypot(nodes[b.id].x - nodes[a.id].x, nodes[b.id].z - nodes[a.id].z);
      if (dist < 0.5) continue;
      // Slightly favor highways & avenues over dirt roads for fast realistic routing
      const mult = seg.kind === 'highway' ? 0.86 : seg.kind === 'dirt' ? 1.45 : 1.0;
      adj[a.id].push({ to: b.id, cost: dist * mult, segKind: seg.kind });
      adj[b.id].push({ to: a.id, cost: dist * mult, segKind: seg.kind });
    }
  }

  cachedRoadGraph = { nodes, adj };
  return cachedRoadGraph;
}

export function findRoadRoute(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number
): { x: number; z: number; segKind: RoadKind }[] {
  const startSnap = projectPointOntoNearestRoad(fromX, fromZ, true);
  const endSnap = projectPointOntoNearestRoad(toX, toZ, true);
  const { nodes, adj } = getRoadGraph();
  const baseCount = nodes.length;
  const startId = baseCount;
  const endId = baseCount + 1;
  const totalCount = baseCount + 2;

  const extraNodes: RoadGraphNode[] = [
    ...nodes,
    { x: startSnap.x, z: startSnap.z },
    { x: endSnap.x, z: endSnap.z },
  ];
  const extraAdj: RoadGraphEdge[][] = adj.map((edges) => [...edges]);
  extraAdj.push([], []);

  const connectPointOnSegment = (ptId: number, pt: { x: number; z: number; seg: RoadSegment }) => {
    const seg = pt.seg;
    const ptAlong = seg.axis === 'x' ? pt.x : pt.z;
    let bestBefore: { id: number; along: number } | null = null;
    let bestAfter: { id: number; along: number } | null = null;
    for (let i = 0; i < baseCount; i++) {
      const n = nodes[i];
      const perp = seg.axis === 'x' ? Math.abs(n.z - seg.coord) : Math.abs(n.x - seg.coord);
      const along = seg.axis === 'x' ? n.x : n.z;
      if (perp <= 2.5 && along >= seg.start - 2.5 && along <= seg.end + 2.5) {
        if (along <= ptAlong + 0.5 && (!bestBefore || along > bestBefore.along)) {
          bestBefore = { id: i, along };
        }
        if (along >= ptAlong - 0.5 && (!bestAfter || along < bestAfter.along)) {
          bestAfter = { id: i, along };
        }
      }
    }
    const link = (otherId: number) => {
      const d = Math.hypot(extraNodes[otherId].x - pt.x, extraNodes[otherId].z - pt.z);
      const mult = seg.kind === 'highway' ? 0.86 : seg.kind === 'dirt' ? 1.45 : 1.0;
      extraAdj[ptId].push({ to: otherId, cost: d * mult, segKind: seg.kind });
      extraAdj[otherId].push({ to: ptId, cost: d * mult, segKind: seg.kind });
    };
    if (bestBefore) link(bestBefore.id);
    if (bestAfter && bestAfter.id !== bestBefore?.id) link(bestAfter.id);
  };

  connectPointOnSegment(startId, startSnap);
  connectPointOnSegment(endId, endSnap);
  if (startSnap.seg === endSnap.seg) {
    const d = Math.hypot(endSnap.x - startSnap.x, endSnap.z - startSnap.z);
    extraAdj[startId].push({ to: endId, cost: d, segKind: startSnap.seg.kind });
    extraAdj[endId].push({ to: startId, cost: d, segKind: startSnap.seg.kind });
  }

  // Dijkstra over ~67 nodes
  const dist = new Float64Array(totalCount).fill(Infinity);
  const prev = new Int32Array(totalCount).fill(-1);
  const prevKind: (RoadKind | null)[] = new Array(totalCount).fill(null);
  const visited = new Uint8Array(totalCount);
  dist[startId] = 0;

  for (let step = 0; step < totalCount; step++) {
    let u = -1;
    let bestD = Infinity;
    for (let i = 0; i < totalCount; i++) {
      if (!visited[i] && dist[i] < bestD) {
        bestD = dist[i];
        u = i;
      }
    }
    if (u === -1 || u === endId) break;
    visited[u] = 1;
    for (const edge of extraAdj[u]) {
      const nd = dist[u] + edge.cost;
      if (nd < dist[edge.to]) {
        dist[edge.to] = nd;
        prev[edge.to] = u;
        prevKind[edge.to] = edge.segKind;
      }
    }
  }

  if (prev[endId] === -1 && startId !== endId) {
    return [
      { x: startSnap.x, z: startSnap.z, segKind: startSnap.seg.kind },
      { x: endSnap.x, z: endSnap.z, segKind: endSnap.seg.kind },
    ];
  }

  const raw: { x: number; z: number; segKind: RoadKind }[] = [];
  let cur = endId;
  while (cur !== -1) {
    const kind = prevKind[cur] ?? startSnap.seg.kind;
    raw.push({ x: extraNodes[cur].x, z: extraNodes[cur].z, segKind: kind });
    cur = prev[cur];
  }
  raw.reverse();

  // Deduplicate ultra-close consecutive points (< 2m) while preserving turns
  const cleaned: { x: number; z: number; segKind: RoadKind }[] = [];
  for (const pt of raw) {
    const last = cleaned[cleaned.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.z - last.z) >= 2.0) {
      cleaned.push(pt);
    }
  }
  if (cleaned.length < 2) {
    return [
      { x: startSnap.x, z: startSnap.z, segKind: startSnap.seg.kind },
      { x: endSnap.x, z: endSnap.z, segKind: endSnap.seg.kind },
    ];
  }
  return cleaned;
}

export function buildOpenWorld(textures: ProceduralTextures): WorldData {
  const group = new THREE.Group();
  const detailGroup = new THREE.Group();
  group.add(detailGroup);

  const colliders: BoxCollider[] = [];
  const buildings: EnterableBuilding[] = [];
  const hospitals: HospitalSite[] = [];
  const gasStations: GasStationSite[] = [];
  const shopBeacons: THREE.Object3D[] = [];
  const ramps: StuntRamp[] = [];

  // 1. Realistic Custom GLSL Animated Ocean Shader (Fresnel sky reflections, Gerstner swells, sun sparkle & depth tint!)
  const oceanNormalTex = textures.waterNormal;
  const oceanUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(78, 56, 48).normalize() },
    uSunColor: { value: new THREE.Color(0xfff4d4) },
    uSkyHorizon: { value: new THREE.Color(0x9bd0f5) },
    uSkyTop: { value: new THREE.Color(0x1d6fd6) },
    uDeepColor: { value: new THREE.Color(0x04354d) },
    uShallowColor: { value: new THREE.Color(0x0e8da6) },
  };
  const oceanMat = new THREE.ShaderMaterial({
    uniforms: oceanUniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float w1 = sin(wp.x * 0.042 + uTime * 1.15) * 0.19;
        float w2 = cos(wp.z * 0.055 + uTime * 0.92 + wp.x * 0.02) * 0.16;
        float w3 = sin((wp.x - wp.z) * 0.085 - uTime * 1.45) * 0.09;
        float h = w1 + w2 + w3;
        wp.y += h;
        vWave = h;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSkyTop;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      varying vec3 vWorldPos;
      varying float vWave;

      void main() {
        vec2 p = vWorldPos.xz;
        // Analytical multi-octave ripple normal
        float dx = cos(p.x * 0.042 + uTime * 1.15) * 0.042 * 0.19
                 + cos(p.x * 0.22 + p.y * 0.11 + uTime * 2.1) * 0.075
                 + sin(p.x * 0.45 - p.y * 0.31 - uTime * 2.8) * 0.04;
        float dz = -sin(p.y * 0.055 + uTime * 0.92 + p.x * 0.02) * 0.055 * 0.16
                 + cos(p.y * 0.24 - p.x * 0.13 + uTime * 1.85) * 0.075
                 + sin(p.y * 0.42 + p.x * 0.27 - uTime * 2.5) * 0.04;
        vec3 N = normalize(vec3(-dx * 2.2, 1.0, -dz * 2.2));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.2);
        vec3 R = reflect(-V, N);
        vec3 skyRef = mix(uSkyHorizon, uSkyTop, clamp(R.y * 0.85, 0.0, 1.0));

        // Coastal shallow turquoise near Cove Bay & shoreline bands + subtle surf crest foam
        float coveDist = length((p - vec2(60.0, 275.0)) * vec2(0.45, 1.0));
        float shallowFactor = smoothstep(260.0, 75.0, coveDist) * 0.65;
        vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(shallowFactor + vWave * 0.6, 0.0, 1.0));

        // Subtle animated whitecap foam on wave crests
        float crestFoam = smoothstep(0.26, 0.42, vWave + sin(p.x * 0.19 + p.y * 0.17 + uTime * 1.6) * 0.08);
        waterCol = mix(waterCol, vec3(0.86, 0.94, 0.98), crestFoam * 0.35);

        // Specular sun glitter path across waves
        float spec = pow(max(dot(N, H), 0.0), 190.0) * 1.6;
        float specWide = pow(max(dot(N, H), 0.0), 28.0) * 0.18;

        vec3 col = mix(waterCol, skyRef, clamp(0.14 + fresnel * 0.78, 0.0, 0.9));
        col += uSunColor * (spec + specWide);

        // Clean distance fog blend into horizon
        float dist = length(cameraPosition - vWorldPos);
        float fogAmt = smoothstep(180.0, 680.0, dist);
        col = mix(col, uSkyHorizon, clamp(fogAmt, 0.0, 0.96));

        gl_FragColor = vec4(col, 0.94);
      }
    `,
    transparent: true,
    depthWrite: true,
  });
  const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(9600, 9600, 118, 118), oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(220, -0.5, 0);
  group.add(oceanMesh);
  const factorySmokePuffs: { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number }[] = [];

  // === PRE-BAKED CONTINUOUS UNDULATING TERRAIN HEIGHTMAP ===
  // Combines gentle occasional city elevation with stronger countryside/off-road hills,
  // cross-leveled road corridors & flat building/landmark pads so zero structures ever float!
  const HM_MIN_X = -1560;
  const HM_MAX_X = 1320;
  const HM_MIN_Z = -1480;
  const HM_MAX_Z = 1480;
  const HM_NX = 240;
  const HM_NZ = 240;
  const HM_DX = (HM_MAX_X - HM_MIN_X) / (HM_NX - 1);
  const HM_DZ = (HM_MAX_Z - HM_MIN_Z) / (HM_NZ - 1);
  const heightGrid = new Float32Array(HM_NX * HM_NZ);

  const smoothstep01 = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };

  // Flat hero building & landmark pads (enterable buildings + park + taxi depot + skate park + piers)
  const HERO_PADS: [number, number, number, number][] = [
    [-16, -96, 13, 13], [16, -96, 12, 13], [0, -64, 16, 12], [-96, -96, 13, 12], [-64, -64, 13, 13],
    [96, -96, 13, 13], [64, -64, 12, 13], [-16, -16, 13, 11], [18, -16, 10, 9], [-16, 16, 11, 10],
    [18, 16, 12, 12], [-96, -16, 13, 12], [-64, 16, 12, 11], [64, -14, 9, 8], [96, -14, 10, 9],
    [64, 16, 9, 8], [96, 16, 9, 8], [64, 64, 9, 8], [96, 64, 10, 8], [64, 96, 9, 8], [96, 96, 10, 8],
    [-96, 64, 13, 10], [-64, 64, 11, 9], [-96, 96, 10, 9], [-64, 96, 12, 10],
    [-156, -80, 11, 16], [-156, 0, 11, 15], [-156, 80, 10, 12], [152, -80, 10, 13], [152, 0, 10, 11], [152, 80, 10, 11],
    [-80, -156, 16, 10], [0, -156, 17, 11], [80, -156, 14, 10],
    [-250, -158, 11, 12], [-172, -158, 11, 10], [-250, -82, 10, 9], [-172, -82, 11, 10],
    [224, -158, 11, 10], [152, -158, 11, 11], [224, -82, 10, 9],
    [224, 80, 12, 12], [224, 152, 11, 10], [420, 180, 13, 12], [640, 160, 14, 13],
    [-650, -640, 13, 15], [-440, -640, 14, 15], [-650, -450, 13, 15], [-440, -450, 14, 15],
    [-380, -370, 11, 10], [-650, -370, 11, 9], [-460, -370, 14, 12],
    [410, -630, 14, 13], [490, -630, 14, 13], [640, -630, 15, 13],
    [410, -440, 14, 12], [490, -440, 14, 13], [640, -440, 14, 12], [410, -370, 11, 10], [640, -370, 12, 11], [490, -250, 11, 10],
    [80, 510, 11, 9], [170, 510, 11, 9], [80, 700, 11, 10], [170, 700, 11, 10],
    [400, 510, 11, 9], [490, 510, 11, 9], [400, 700, 11, 9], [490, 700, 10, 9],
    [-650, 500, 10, 9], [-650, 680, 11, 10], [-420, 680, 11, 9], [-380, 495, 10, 9], [-730, 500, 10, 9],
    [-80, -640, 10, 9], [80, -640, 10, 9], [-80, -490, 11, 9], [80, -490, 10, 9],
    [0, 80, 34, 34],       // Central Park & Fountain
    [-80, 162, 27, 23],    // Skate Park
    [-266, 0, 22, 18],     // Taxi Depot
    [-460, 540, 48, 48],   // Village Lake
    [40, 48, 22, 22],      // Spawn Plaza
    // 5 Hospitals
    [-266, 80, 16, 13],
    [252, 0, 16, 13],
    [500, -372, 16, 13],
    [-555, -372, 16, 13],
    [-210, 530, 16, 13],
    // 5 Grocery Stores
    [-16, 160, 10, 9],
    [274, -158, 10, 9],
    [410, -256, 10, 9],
    [-110, 510, 10, 9],
    [-380, -256, 10, 9],
    // 7 Gas Stations
    [-167, 164, 15, 12],
    [-160, 480, 15, 12],
    [280, 520, 15, 12],
    [-380, -157, 15, 12],
    [380, -157, 15, 12],
    [380, -257, 15, 12],
    [-160, -257, 15, 12],
  ];

  // Raw continuous natural elevation field (0 on coastlines/bridges/downtown-core; gentle hills in city; rich hills outside)
  const rawHillBase = (x: number, z: number): number => {
    // Coastal & water anchors must remain near y=0 for seamless water entry, bridge ramps & piers
    const distFromCoastX = x < 0 ? x - (-1460) : 1180 - x;
    const distFromCoastZ = z < 0 ? z - (-1400) : 1400 - z;
    let shoreMask = smoothstep01((Math.min(distFromCoastX, distFromCoastZ) - 18) / 72);
    // Keep Cove Bay shores, piers, bridge approaches & factory causeway approach flat at y=0
    if (x > -240 && x < 340 && z > 115 && z < 430) {
      const dxBay = Math.max(0, Math.abs(x - 60) - 210);
      const dzBay = Math.max(0, Math.abs(z - 275) - 125);
      shoreMask *= smoothstep01(Math.hypot(dxBay, dzBay) / 68);
    }
    if (Math.hypot(x + 460, z - 540) < 92) {
      shoreMask *= smoothstep01((Math.hypot(x + 460, z - 540) - 48) / 44);
    }
    if (x > 840 && Math.abs(z + 120) < 90) {
      shoreMask *= smoothstep01(Math.hypot(Math.max(0, 910 - x), Math.max(0, Math.abs(z + 120) - 24)) / 65);
    }
    if (shoreMask <= 0.001) return 0;

    // Gentle occasional city hills vs more frequent & pronounced countryside/off-road elevation
    const coreDist = Math.hypot(x * 0.92, z * 0.95);
    const cityBlend = smoothstep01((coreDist - 150) / 240); // Flat downtown core, occasional soft hills mid-city
    const outerBlend = smoothstep01((Math.max(Math.abs(x) - 820, Math.abs(z) - 800)) / 240);

    // Occasional broad city undulations (~0..3.6m)
    const cityWaveA = Math.max(0, Math.sin(x * 0.0042 + 0.6) * Math.cos(z * 0.0045 - 0.3));
    const cityWaveB = Math.max(0, Math.sin((x - z) * 0.0036 + 1.4) * Math.sin((x + z) * 0.0029));
    const cityHill = (cityWaveA * 2.8 + cityWaveB * 1.9) * cityBlend;

    // Rural villages (west peninsula & north valley) moderate rolling hills (~0..6.5m)
    const isRuralInner = (x < -340 && z > 360) || (Math.abs(x) < 300 && z < -360);
    const ruralBoost = isRuralInner ? 0.55 : 0;

    // Countryside & outer off-road hills/ridges/valleys (~0..15.5m)
    const offIntensity = Math.max(outerBlend, ruralBoost * 0.55);
    const h1 = (Math.sin(x * 0.0052 + 0.4) * Math.cos(z * 0.0048 - 0.7) + 1) * 0.5;
    const h2 = (Math.sin(x * 0.0115 - z * 0.0085 + 1.1) + 1) * 0.5;
    const h3 = (Math.cos(x * 0.021 + z * 0.018) + 1) * 0.5;
    const offHills = (h1 * 9.5 + h2 * 4.8 + h3 * 1.6) * offIntensity;

    return (cityHill + offHills) * shoreMask;
  };

  // Pre-bake heightGrid with coast/water drop-off, cross-road leveling & flat hero pads
  const islandSignedDist = (x: number, z: number): number => {
    // Underwater inside Southern Cove Bay & Village Lake
    if (x >= -160 && x <= 280 && z >= 200 && z <= 360) {
      const dx = Math.min(x - (-160), 280 - x);
      const dz = Math.min(z - 200, 360 - z);
      return -Math.min(dx, dz);
    }
    const lakeD = Math.hypot(x + 460, z - 540) - 41;
    if (lakeD < 0) return lakeD;

    // Distance inside main island coastline polygon
    let inLand = -999;
    const boxSigned = (x0: number, x1: number, z0: number, z1: number) => {
      if (x >= x0 && x <= x1 && z >= z0 && z <= z1) {
        return Math.min(x - x0, x1 - x, z - z0, z1 - z);
      }
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0;
      const oz = z < z0 ? z0 - z : z > z1 ? z - z1 : 0;
      return -Math.hypot(ox, oz);
    };
    inLand = Math.max(
      boxSigned(-1460, 1180, -1400, 202),
      boxSigned(-1460, -155, 200, 1400),
      boxSigned(278, 1180, 200, 1400),
      boxSigned(-157, 280, 358, 1400)
    );
    return Math.min(inLand, lakeD);
  };

  for (let iz = 0; iz < HM_NZ; iz++) {
    const gz = HM_MIN_Z + iz * HM_DZ;
    for (let ix = 0; ix < HM_NX; ix++) {
      const gx = HM_MIN_X + ix * HM_DX;
      const coastD = islandSignedDist(gx, gz);
      if (coastD <= -22) {
        heightGrid[iz * HM_NX + ix] = -3.8;
        continue;
      }
      let h = rawHillBase(gx, gz);

      // Level cross-slope cleanly across ALL non-bridge ROAD_SEGMENTS while keeping longitudinal road hills!
      let bestRoadWeight = 0;
      let roadTargetH = h;
      for (let ri = 0; ri < ROAD_SEGMENTS.length; ri++) {
        const seg = ROAD_SEGMENTS[ri];
        if (seg.kind === 'bridge' || seg.start > 1200) continue;
        const along = seg.axis === 'x' ? gx : gz;
        if (along < seg.start - 10 || along > seg.end + 10) continue;
        const cross = Math.abs((seg.axis === 'x' ? gz : gx) - seg.coord);
        const flatHalf = seg.width * 0.5 + seg.sidewalk + 3.5;
        const blendHalf = flatHalf + 15;
        if (cross < blendHalf) {
          const w = 1 - smoothstep01((cross - flatHalf) / (blendHalf - flatHalf));
          if (w > bestRoadWeight) {
            bestRoadWeight = w;
            const projX = seg.axis === 'x' ? Math.max(seg.start, Math.min(seg.end, gx)) : seg.coord;
            const projZ = seg.axis === 'x' ? seg.coord : Math.max(seg.start, Math.min(seg.end, gz));
            roadTargetH = rawHillBase(projX, projZ);
          }
        }
      }
      if (bestRoadWeight > 0) {
        h = h * (1 - bestRoadWeight) + roadTargetH * bestRoadWeight;
      }

      // Flatten building pads smoothly so enterable interiors & skatepark sit perfectly level
      for (let pi = 0; pi < HERO_PADS.length; pi++) {
        const [px, pz, rX, rZ] = HERO_PADS[pi];
        const dx = Math.max(0, Math.abs(gx - px) - rX);
        const dz = Math.max(0, Math.abs(gz - pz) - rZ);
        const d = Math.hypot(dx, dz);
        if (d < 16) {
          const w = 1 - smoothstep01(d / 16);
          const padH = rawHillBase(px, pz);
          h = h * (1 - w) + padH * w;
        }
      }

      // Coastal beach & lake shore slope smoothly from 0 down into -3.8m water bed
      if (coastD < 26) {
        const t = smoothstep01((coastD + 20) / 46);
        const coastH = coastD < 0 ? (coastD / 22) * 3.8 : 0.04;
        h = coastD < 0 ? coastH : coastH + (h - coastH) * t;
      }
      heightGrid[iz * HM_NX + ix] = h;
    }
  }

  const terrainHeightAt = (x: number, z: number): number => {
    if (x >= 1220) {
      // Factory Island flat engineered concrete terrace vs ocean bed
      const onFactory = x >= 1260 && x <= 1910 && z >= -370 && z <= 250;
      return onFactory ? 0.0 : -3.8;
    }
    const fx = (x - HM_MIN_X) / HM_DX;
    const fz = (z - HM_MIN_Z) / HM_DZ;
    const ix = Math.max(0, Math.min(HM_NX - 2, Math.floor(fx)));
    const iz = Math.max(0, Math.min(HM_NZ - 2, Math.floor(fz)));
    const tx = Math.max(0, Math.min(1, fx - ix));
    const tz = Math.max(0, Math.min(1, fz - iz));
    const row0 = iz * HM_NX;
    const row1 = (iz + 1) * HM_NX;
    const h00 = heightGrid[row0 + ix];
    const h10 = heightGrid[row0 + ix + 1];
    const h01 = heightGrid[row1 + ix];
    const h11 = heightGrid[row1 + ix + 1];
    return (h00 * (1 - tx) + h10 * tx) * (1 - tz) + (h01 * (1 - tx) + h11 * tx) * tz;
  };

  // === CONTINUOUS DISPLACED VERTEX-COLORED ISLAND TERRAIN MESH ===
  const terrainTex = textures.grass.clone();
  terrainTex.needsUpdate = true;
  terrainTex.repeat.set(68, 68);
  const terrainGeo = new THREE.PlaneGeometry(2900, 3040, 196, 196);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(-140, 0, 0);
  {
    const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cTmp = new THREE.Color();
    const cShore = new THREE.Color(0xd2bd8e);
    const cCity = new THREE.Color(0x90959c);
    const cRichLawn = new THREE.Color(0x6d9c58);
    const cPoor = new THREE.Color(0x8a8379);
    const cMeadow = new THREE.Color(0x659642);
    const cMeadowWarm = new THREE.Color(0x81a545);
    const cForest = new THREE.Color(0x3f6132);
    const cRock = new THREE.Color(0x6d685f);

    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i);
      const wz = pos.getZ(i);
      const wy = terrainHeightAt(wx, wz);
      pos.setY(i, wy);

      // Finite-difference slope for rocky ridges
      const sx = Math.abs(terrainHeightAt(wx + 8, wz) - terrainHeightAt(wx - 8, wz)) / 16;
      const sz = Math.abs(terrainHeightAt(wx, wz + 8) - terrainHeightAt(wx, wz - 8)) / 16;
      const slope = Math.hypot(sx, sz);

      if (wy < 0.12) {
        cTmp.copy(cShore);
      } else if (wx > -290 && wx < 880 && wz > -260 && wz < 200) {
        cTmp.copy(cCity);
      } else if (wx >= 290 && wz < -200 && wz >= -840 && wx <= 880) {
        cTmp.copy(cCity);
      } else if (wx < -290 && wx >= -880 && wz < -260 && wz >= -840) {
        cTmp.copy(cRichLawn);
      } else if (wz > 350 && wx >= -310 && wx <= 880 && wz <= 850) {
        cTmp.copy(cPoor);
      } else {
        // Outer countryside: vibrant meadows + deep mossy forest floor
        const meadowWave = Math.sin(wx * 0.008) * Math.cos(wz * 0.0075);
        if (meadowWave > 0.15) {
          cTmp.copy(cMeadow).lerp(cMeadowWarm, (meadowWave - 0.15) * 0.8);
        } else {
          cTmp.copy(cForest).lerp(cMeadow, Math.max(0, (meadowWave + 0.4) * 1.1));
        }
      }
      if (slope > 0.16 && wy > 1.2) {
        cTmp.lerp(cRock, Math.min(0.75, (slope - 0.16) * 2.4));
      }
      colors[i * 3] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();
  }
  const terrainMat = new THREE.MeshStandardMaterial({
    map: terrainTex,
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Factory Island Coastal Sand + Meadow Base Plate (engineered flat industrial island)
  const sandMat = new THREE.MeshStandardMaterial({ map: textures.sand, roughness: 0.94 });
  const factorySandPlate = new THREE.Mesh(new THREE.BoxGeometry(650, 0.36, 620), sandMat);
  factorySandPlate.position.set(1585, -0.22, -60);
  factorySandPlate.receiveShadow = true;
  group.add(factorySandPlate);

  // Scenic Sculpted Multi-Ridge Mountains with Vertex-Colored Biome Strata & Solid Radial Collision!
  const hillSpecs: { x: number; z: number; r: number; h: number }[] = [
    { x: -640, z: -1255, r: 92, h: 102 },
    { x: 0, z: -1270, r: 108, h: 124 },
    { x: 640, z: -1255, r: 88, h: 94 },
    { x: -1372, z: -260, r: 74, h: 88 },
    { x: -1372, z: 420, r: 72, h: 78 },
    { x: 1080, z: 420, r: 90, h: 92 }, // Clear of Factory Expressway at z=-120
    { x: 1080, z: 960, r: 82, h: 74 },
    { x: -1365, z: 1240, r: 80, h: 82 },
    { x: 1620, z: -490, r: 95, h: 98 }, // Backdrop peak north of Factory District
  ];
  const mtnBiomeMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.04,
  });
  for (let mi = 0; mi < hillSpecs.length; mi++) {
    const h = hillSpecs[mi];
    const baseY = terrainHeightAt(h.x, h.z);
    // High-resolution sculpted cone displaced with ridged trigonometric rock strata
    const geo = new THREE.ConeGeometry(h.r, h.h, 28, 12, false);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cObj = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i);
      const vy = pos.getY(i);
      let vz = pos.getZ(i);
      const t = THREE.MathUtils.clamp((vy + h.h * 0.5) / h.h, 0, 1); // 0 base -> 1 peak
      const angle = Math.atan2(vz, vx);
      const ridge1 = Math.sin(angle * 5 + mi * 1.7 + t * 3.8) * 0.14;
      const ridge2 = Math.cos(angle * 9 - mi * 2.3 + t * 6.5) * 0.07;
      const terrace = Math.sin(t * Math.PI * 6) * 0.035;
      const scaleR = (1 - t * 0.12) * (1 + (ridge1 + ridge2 + terrace) * (1 - t * 0.5));
      vx *= scaleR;
      vz *= scaleR;
      pos.setXYZ(i, vx, vy, vz);

      // Biome elevation bands: pine foothills -> grass/moss -> stratified slate rock -> alpine snow
      if (t > 0.78 && h.h >= 78) cObj.setHex(0xe2e8f0).lerp(new THREE.Color(0xf8fafc), (t - 0.78) * 4);
      else if (t > 0.48) cObj.setHex(0x64748b).lerp(new THREE.Color(0x475569), Math.abs(Math.sin(t * 14)));
      else if (t > 0.24) cObj.setHex(0x3f6212).lerp(new THREE.Color(0x526b42), t);
      else cObj.setHex(0x365314).lerp(new THREE.Color(0x4b5f42), t * 2);
      colors[i * 3] = cObj.r;
      colors[i * 3 + 1] = cObj.g;
      colors[i * 3 + 2] = cObj.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mMesh = new THREE.Mesh(geo, mtnBiomeMat);
    mMesh.position.set(h.x, baseY + h.h * 0.44, h.z);
    mMesh.castShadow = true;
    mMesh.receiveShadow = true;
    group.add(mMesh);

    // Tight outer cliff collider matched to real mountain footprint so NO ONE can walk inside!
    const colR = h.r * 0.94;
    colliders.push({
      minX: h.x - colR,
      maxX: h.x + colR,
      minZ: h.z - colR,
      maxZ: h.z + colR,
      height: baseY + h.h,
      minY: baseY - 4,
      maxY: baseY + h.h,
      kind: 'building',
    });
  }

  // Countryside Village Lake ("Озеро Тихие Пруды" — now SWIMMABLE with matching animated water!)
  const lakeWater = new THREE.Mesh(
    new THREE.CircleGeometry(42, 32),
    oceanMat
  );
  lakeWater.rotation.x = -Math.PI / 2;
  lakeWater.position.set(-460, 0.04, 540);
  group.add(lakeWater);

  // === ELEVATED FACTORY HIGHWAY CAUSEWAY (x=880 -> 1330, z=-120) + DENSE INDUSTRIAL COMPLEX ===
  {
    const deckRoadTex = textures.highway.clone();
    deckRoadTex.needsUpdate = true;
    deckRoadTex.repeat.set(1, 1);
    const deckRoadMat = new THREE.MeshStandardMaterial({
      map: deckRoadTex,
      bumpMap: textures.roadBump,
      bumpScale: 0.035,
      roughness: 0.72,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const darkConcreteMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.68 });
    const trussSteelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.72 });
    const hazardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48 });
    const craneYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.35 });
    const factoryWallMat = new THREE.MeshStandardMaterial({
      map: textures.brickBuilding,
      color: 0x9ca3af,
      roughness: 0.84,
      metalness: 0.22,
    });
    const factorySteelWallMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.68,
      metalness: 0.45,
    });
    const factoryRoofMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.74, metalness: 0.38 });
    const skylightGlassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.32,
      roughness: 0.18,
      metalness: 0.75,
    });
    const pipeOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.45 });
    const pipeBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.45 });
    const pipeSilverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.78 });
    const stackStripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
    const stackWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
    const smokePuffMat = new THREE.MeshBasicMaterial({ color: 0xd4d4d8, transparent: true, opacity: 0.52 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.5 });

    // Causeway deck segments matching groundHeightAt smoothly WITH PROPERLY ORIENTED HIGHWAY LANES!
    const deckSegs = 18;
    const xStart = 898; // Strictly past outer N-S highway (x=868..892 + sidewalk 892..896)!
    const xEnd = 1326;
    const segLen = (xEnd - xStart) / deckSegs;
    const causewayY = (x: number): number => {
      if (x < 898 || x > 1326) return 0.184;
      if (x < 982) return 0.184 + ((x - 898) / 84) * 4.016;
      if (x > 1242) return 0.184 + ((1326 - x) / 84) * 4.016;
      return 4.2;
    };
    for (let i = 0; i < deckSegs; i++) {
      const x0 = xStart + i * segLen;
      const x1 = x0 + segLen;
      const y0 = causewayY(x0);
      const y1 = causewayY(x1);
      const dy = y1 - y0;
      const span = Math.hypot(segLen, dy);
      const slopeAng = Math.atan2(dy, segLen);

      const segGroup = new THREE.Group();
      segGroup.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, -120);
      segGroup.rotation.z = slopeAng;

      // Structural concrete slab (NOT using rotated road texture on top/sides!)
      const deckBase = new THREE.Mesh(new THREE.BoxGeometry(span + 0.4, 0.55, 22), concreteMat);
      deckBase.position.y = -0.28;
      deckBase.receiveShadow = true;
      segGroup.add(deckBase);

      // Properly oriented asphalt road plane (lines run strictly East-West along X!)
      const roadTop = new THREE.Mesh(new THREE.PlaneGeometry(22, span + 0.45), deckRoadMat);
      roadTop.rotation.x = -Math.PI / 2;
      roadTop.rotation.z = Math.PI / 2;
      roadTop.position.y = 0.015;
      roadTop.receiveShadow = true;
      segGroup.add(roadTop);

      // Side concrete jersey guardrails + yellow top strip
      for (const rz of [-10.75, 10.75]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(span + 0.35, 0.95, 0.62), darkConcreteMat);
        rail.position.set(0, 0.48, rz);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(span + 0.35, 0.14, 0.68), hazardMat);
        cap.position.set(0, 0.98, rz);
        segGroup.add(rail, cap);
      }
      group.add(segGroup);

      // Concrete bridge piers over water strait
      if (i % 3 === 1 && (y0 + y1) * 0.5 > 0.7) {
        const py = (y0 + y1) * 0.5;
        for (const pz of [-7.5, 7.5]) {
          const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, py + 4.8, 10), concreteMat);
          pier.position.set((x0 + x1) * 0.5, py * 0.5 - 2.4, -120 + pz);
          const capBeam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 19.5), darkConcreteMat);
          capBeam.position.set((x0 + x1) * 0.5, py - 0.85, -120);
          group.add(pier, capBeam);
        }
      }
    }

    // Solid side jersey guardrail colliders so cars stay cleanly on the elevated bridge deck
    colliders.push({ minX: 898, maxX: 1326, minZ: -131.4, maxZ: -130.1, height: 6.0, kind: 'prop' });
    colliders.push({ minX: 898, maxX: 1326, minZ: -109.9, maxZ: -108.6, height: 6.0, kind: 'prop' });

    // Overhead Highway Entry Arch Signs (well clear of outer ring highway at x=880!)
    for (const ax of [908, 1280]) {
      const ay = causewayY(ax);
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9.5, 0.9), steelMat);
      pL.position.set(ax, ay + 4.75, -131.6);
      const pR = pL.clone();
      pR.position.z = -108.4;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 24.4), hazardMat);
      bar.position.set(ax, ay + 8.8, -120);
      const sTex = createSignTexture(ax < 1000 ? 'АВТОМАГИСТРАЛЬ → ЗАВОДЫ' : 'ПРОМЗОНА ЛОС-ПАЛЬМА', '#18181b', '#facc15');
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.6, 14), new THREE.MeshBasicMaterial({ map: sTex }));
      board.position.set(ax, ay + 8.8, -120);
      group.add(pL, pR, bar, board);
    }

    // Textured Concrete Foundation for Entire East Industrial Island (NO bare dark slab!)
    const fSlabTex = textures.sidewalk.clone();
    fSlabTex.needsUpdate = true;
    fSlabTex.repeat.set(22, 20);
    const fSlab = new THREE.Mesh(
      new THREE.BoxGeometry(580, 0.14, 540),
      new THREE.MeshStandardMaterial({ map: fSlabTex, color: 0x71717a, roughness: 0.92 })
    );
    fSlab.position.set(1585, 0.04, -60);
    fSlab.receiveShadow = true;
    group.add(fSlab);

    // Gatehouse & Security Checkpoints right at the Factory District entry (x=1332, z=-120)
    for (const gz of [-133, -107]) {
      const booth = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.8, 4.2), factorySteelWallMat);
      booth.position.set(1332, 1.9, gz);
      const bRoof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.4, 5.0), hazardMat);
      bRoof.position.set(1332, 3.95, gz);
      const bWin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 4.35), skylightGlassMat);
      bWin.position.set(1332, 2.4, gz);
      group.add(booth, bRoof, bWin);
      colliders.push({ minX: 1329, maxX: 1335, minZ: gz - 2.2, maxZ: gz + 2.2, height: 4.1, kind: 'building' });
    }

    // Helper: Detailed Sawtooth Factory Hall with North-Light Skylights, Loading Docks, Shutters, Vents & Piping
    const addFactoryHall = (
      fx: number,
      fz: number,
      fw: number,
      fd: number,
      fh: number,
      steelClad = false
    ) => {
      const fg = new THREE.Group();
      fg.position.set(fx, 0, fz);

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(fw, fh, fd),
        steelClad ? factorySteelWallMat : factoryWallMat
      );
      body.position.y = fh * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      fg.add(body);

      // Concrete plinth base + upper steel fascia cornice
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.6, 2.2, fd + 0.6), darkConcreteMat);
      plinth.position.y = 1.1;
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.9, 0.85, fd + 0.9), steelMat);
      cornice.position.y = fh;
      fg.add(plinth, cornice);

      // Horizontal yellow safety stripe wrapping the hall
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.35, 0.55, fd + 0.35), hazardMat);
      stripe.position.y = 6.2;
      fg.add(stripe);

      // Vertical steel structural pilasters along both long walls
      const pCount = Math.max(3, Math.floor(fw / 14));
      for (let i = 0; i <= pCount; i++) {
        const px = -fw * 0.5 + (i / pCount) * fw;
        const pilF = new THREE.Mesh(new THREE.BoxGeometry(0.9, fh, 0.7), steelMat);
        pilF.position.set(px, fh * 0.5, fd * 0.5 + 0.2);
        const pilB = pilF.clone();
        pilB.position.z = -fd * 0.5 - 0.2;
        fg.add(pilF, pilB);
      }

      // Sawtooth roof bays with glowing glazed north-light windows
      const bays = Math.max(3, Math.floor(fw / 11));
      const bayW = fw / bays;
      for (let b = 0; b < bays; b++) {
        const bx = -fw * 0.5 + (b + 0.5) * bayW;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(bayW * 0.94, 3.8, fd * 0.98), factoryRoofMat);
        tooth.position.set(bx, fh + 1.4, 0);
        tooth.rotation.z = 0.26;
        fg.add(tooth);
        // Glazed vertical skylight pane on each sawtooth bay
        const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.7, fd * 0.9), skylightGlassMat);
        glassPane.position.set(bx - bayW * 0.42, fh + 1.65, 0);
        fg.add(glassPane);
      }

      // Recessed loading dock bays with yellow bumper frames, dark shutters & canopy hoods
      const docks = Math.max(2, Math.floor(fw / 18));
      for (let d = 0; d < docks; d++) {
        const dx = -fw * 0.36 + (docks === 1 ? 0 : (d / (docks - 1)) * fw * 0.72);
        for (const sideZ of [1, -1]) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.6, 0.45), hazardMat);
          frame.position.set(dx, 2.8, sideZ * (fd * 0.5 + 0.16));
          const shutter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.9, 0.35), shutterMat);
          shutter.position.set(dx, 2.45, sideZ * (fd * 0.5 + 0.28));
          const hood = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 2.6), steelMat);
          hood.position.set(dx, 5.85, sideZ * (fd * 0.5 + 1.25));
          fg.add(frame, shutter, hood);
        }
      }

      // Rooftop HVAC exhaust boxes & side steel ladder pipe
      const hvacCount = Math.max(2, Math.floor(fw / 22));
      for (let h = 0; h < hvacCount; h++) {
        const hvac = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.2), darkConcreteMat);
        hvac.position.set(-fw * 0.3 + h * 18, fh + 2.8, fd * 0.18);
        fg.add(hvac);
      }
      group.add(fg);
      colliders.push({
        minX: fx - fw * 0.5 - 0.5,
        maxX: fx + fw * 0.5 + 0.5,
        minZ: fz - fd * 0.5 - 0.5,
        maxZ: fz + fd * 0.5 + 0.5,
        height: fh + 4,
        kind: 'building',
      });
    };

    // === DENSE MULTI-BLOCK FACTORY LAYOUT (ZERO WASTELAND — EVERY BLOCK PACKED!) ===
    // North Industrial Block (z = -260..-140, clearly visible driving east along causeway!)
    addFactoryHall(1425, -205, 82, 46, 17, false);
    addFactoryHall(1515, -205, 62, 44, 15, true);
    addFactoryHall(1655, -205, 84, 48, 19, false);
    addFactoryHall(1730, -162, 44, 28, 13, true);

    // West Entry Industrial Yard (x = 1300..1345, z = -260..-150 & -90..110 — immediately visible entering district!)
    addFactoryHall(1322, -195, 34, 62, 14, true);
    addFactoryHall(1322, -32, 34, 58, 13, false);
    addFactoryHall(1322, 58, 34, 48, 15, true);

    // South Industrial Block (z = -90..95, flanking BOTH sides of central avenue x=1580!)
    addFactoryHall(1470, 32, 92, 46, 16, false);
    addFactoryHall(1675, 32, 96, 50, 20, true);
    addFactoryHall(1470, -45, 76, 36, 14, true);

    // Outer North & South Warehouses (framing the street grid at z=-320 & z=168)
    addFactoryHall(1465, -316, 110, 34, 12, true);
    addFactoryHall(1680, -316, 108, 34, 13, false);
    addFactoryHall(1465, 166, 106, 36, 13, false);
    addFactoryHall(1685, 166, 112, 36, 14, true);

    // Elevated Multi-Tier Steel Pipe Racks crossing between halls & fuel tanks!
    const addPipeRack = (rx: number, rz: number, rLen: number, alongX: boolean) => {
      const rg = new THREE.Group();
      rg.position.set(rx, 0, rz);
      if (!alongX) rg.rotation.y = Math.PI / 2;
      const bents = Math.max(2, Math.floor(rLen / 18));
      for (let i = 0; i <= bents; i++) {
        const bx = -rLen * 0.5 + (i / bents) * rLen;
        const lPost = new THREE.Mesh(new THREE.BoxGeometry(0.6, 10.5, 0.6), trussSteelMat);
        lPost.position.set(bx, 5.25, -2.2);
        const rPost = lPost.clone();
        rPost.position.z = 2.2;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 5.2), trussSteelMat);
        beam.position.set(bx, 9.5, 0);
        const beamLow = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 5.2), trussSteelMat);
        beamLow.position.set(bx, 7.6, 0);
        rg.add(lPost, rPost, beam, beamLow);
      }
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, rLen, 8), pipeSilverMat);
      p1.rotation.z = Math.PI / 2;
      p1.position.set(0, 10.1, -1.2);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, rLen, 8), pipeOrangeMat);
      p2.rotation.z = Math.PI / 2;
      p2.position.set(0, 10.1, 0.2);
      const p3 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, rLen, 8), pipeBlueMat);
      p3.rotation.z = Math.PI / 2;
      p3.position.set(0, 8.2, 1.3);
      rg.add(p1, p2, p3);
      group.add(rg);
    };
    addPipeRack(1470, -88, 128, true);
    addPipeRack(1685, -88, 128, true);
    addPipeRack(1580, -142, 72, false);
    addPipeRack(1390, -12, 82, false);

    // 2 Towering Yellow Outdoor Gantry Cranes spanning the shipping container depot!
    const addGantryCrane = (gx: number, gz: number) => {
      const cg = new THREE.Group();
      cg.position.set(gx, 0, gz);
      for (const sx of [-12, 12]) {
        for (const sz of [-4.5, 4.5]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(1.1, 21, 1.1), craneYellowMat);
          leg.position.set(sx, 10.5, sz);
          leg.castShadow = true;
          cg.add(leg);
        }
        const railTie = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 11.5), steelMat);
        railTie.position.set(sx, 0.5, 0);
        cg.add(railTie);
      }
      const girder1 = new THREE.Mesh(new THREE.BoxGeometry(30, 1.9, 1.4), craneYellowMat);
      girder1.position.set(0, 21.4, -4.5);
      const girder2 = girder1.clone();
      girder2.position.z = 4.5;
      const trolley = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 9.8), steelMat);
      trolley.position.set(-2.5, 22.8, 0);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 3.0), hazardMat);
      cab.position.set(-2.5, 19.2, 3.8);
      const cable1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 9.5, 0.18), steelMat);
      cable1.position.set(-3.4, 16.5, 0);
      const cable2 = cable1.clone();
      cable2.position.x = -1.6;
      const hookBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 2.2), hazardMat);
      hookBar.position.set(-2.5, 11.8, 0);
      cg.add(girder1, girder2, trolley, cab, cable1, cable2, hookBar);
      group.add(cg);
      colliders.push({ minX: gx - 13, maxX: gx - 11, minZ: gz - 5.5, maxZ: gz + 5.5, height: 22, kind: 'prop' });
      colliders.push({ minX: gx + 11, maxX: gx + 13, minZ: gz - 5.5, maxZ: gz + 5.5, height: 22, kind: 'prop' });
    };
    addGantryCrane(1675, -52);
    addGantryCrane(1505, 86);

    // Dense Shipping Container Depot Stacks right beside the East Factory roads
    const fContColors = [0xdc2626, 0x2563eb, 0x16a34a, 0xea580c, 0xeab308, 0x0891b2];
    const fContGeo = new THREE.BoxGeometry(9.6, 2.6, 3.1);
    const fContList: { x: number; y: number; z: number; ry: number; color: number }[] = [];
    const stackSpots: [number, number, number, number][] = [
      // [x, z, levels, ry]
      [1650, -52, 2, 0], [1661, -52, 3, 0], [1672, -52, 2, 0], [1683, -52, 3, 0], [1694, -52, 1, 0],
      [1650, -47.5, 3, 0], [1661, -47.5, 2, 0], [1672, -47.5, 3, 0], [1683, -47.5, 2, 0],
      [1650, -56.5, 2, 0], [1661, -56.5, 1, 0], [1683, -56.5, 2, 0],
      [1485, 86, 3, 0], [1496, 86, 2, 0], [1507, 86, 3, 0], [1518, 86, 2, 0],
      [1485, 90.5, 2, 0], [1496, 90.5, 3, 0], [1507, 90.5, 1, 0], [1518, 90.5, 2, 0],
      [1392, 76, 2, Math.PI / 2], [1396.5, 76, 3, Math.PI / 2], [1401, 76, 2, Math.PI / 2],
      [1748, -10, 3, Math.PI / 2], [1752.5, -10, 2, Math.PI / 2], [1757, -10, 3, Math.PI / 2],
      [1748, -22, 2, Math.PI / 2], [1752.5, -22, 3, Math.PI / 2],
    ];
    let cSeed = 0;
    for (const [cx, cz, lvls, ry] of stackSpots) {
      for (let lv = 0; lv < lvls; lv++) {
        fContList.push({
          x: cx,
          y: 1.3 + lv * 2.65,
          z: cz,
          ry,
          color: fContColors[cSeed++ % fContColors.length],
        });
      }
      const hw = ry === 0 ? 4.8 : 1.6;
      const hd = ry === 0 ? 1.6 : 4.8;
      colliders.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd, height: lvls * 2.65, kind: 'prop' });
    }
    const fContInst = new THREE.InstancedMesh(
      fContGeo,
      new THREE.MeshStandardMaterial({ roughness: 0.65, metalness: 0.25 }),
      fContList.length
    );
    fContInst.castShadow = true;
    fContInst.receiveShadow = true;
    const fcDummy = new THREE.Object3D();
    const fcCol = new THREE.Color();
    fContList.forEach((it, idx) => {
      fcDummy.position.set(it.x, it.y, it.z);
      fcDummy.rotation.set(0, it.ry, 0);
      fcDummy.scale.setScalar(1);
      fcDummy.updateMatrix();
      fContInst.setMatrixAt(idx, fcDummy.matrix);
      fcCol.setHex(it.color);
      fContInst.setColorAt(idx, fcCol);
    });
    fContInst.computeBoundingSphere();
    group.add(fContInst);

    // 2 Iconic Hyperbolic Cooling Towers (LatheGeometry) + Concrete Base Rings
    const lathePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const r = 13.5 - Math.sin(t * Math.PI * 0.85) * 5.2;
      lathePts.push(new THREE.Vector2(r, t * 42));
    }
    const coolGeo = new THREE.LatheGeometry(lathePts, 20);
    const coolMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88, side: THREE.DoubleSide });
    for (const [cx, cz] of [[1825, -200], [1825, 25]]) {
      const ct = new THREE.Mesh(coolGeo, coolMat);
      ct.position.set(cx, 0, cz);
      ct.castShadow = true;
      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.8, 3.2, 20), darkConcreteMat);
      baseRing.position.set(cx, 1.6, cz);
      const topBand = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.5, 8, 20), stackStripeMat);
      topBand.rotation.x = Math.PI / 2;
      topBand.position.set(cx, 41.2, cz);
      group.add(ct, baseRing, topBand);
      colliders.push({ minX: cx - 13.5, maxX: cx + 13.5, minZ: cz - 13.5, maxZ: cz + 13.5, height: 42, kind: 'building' });
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(5.5 + p * 1.4, 8, 6), smokePuffMat);
        puff.position.set(cx, 45 + p * 9, cz);
        group.add(puff);
        factorySmokePuffs.push({ mesh: puff, baseX: cx, baseY: 43, baseZ: cz, phase: p * 2.1 + cx * 0.01 });
      }
    }

    // 6 Tall Striped Smokestacks + Rising Smoke Plumes
    for (const [sx, sz, sh] of [
      [1420, -245, 48], [1515, -245, 52],
      [1640, -245, 56], [1725, -245, 50],
      [1430, 68, 46], [1710, 72, 54],
    ]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 3.0, sh, 12), stackWhiteMat);
      stack.position.set(sx, sh * 0.5, sz);
      stack.castShadow = true;
      const band1 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.05, 4.5, 12), stackStripeMat);
      band1.position.set(sx, sh - 6, sz);
      const band2 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 4.5, 12), stackStripeMat);
      band2.position.set(sx, sh - 15, sz);
      group.add(stack, band1, band2);
      colliders.push({ minX: sx - 3.2, maxX: sx + 3.2, minZ: sz - 3.2, maxZ: sz + 3.2, height: sh, kind: 'building' });
      for (let p = 0; p < 2; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.4 + p * 1.1, 8, 6), smokePuffMat);
        puff.position.set(sx, sh + 3 + p * 6, sz);
        group.add(puff);
        factorySmokePuffs.push({ mesh: puff, baseX: sx, baseY: sh + 1.5, baseZ: sz, phase: p * 3.1 + sz * 0.03 });
      }
    }

    // Detailed Fuel Tank Farm & Vertical Concrete Silo Battery (domed roofs, steel bands, containment bund wall!)
    const siloTankMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.55 });
    for (let row = 0; row < 2; row++) {
      for (let s = 0; s < 5; s++) {
        const tx = 1405 + s * 19;
        const tz = -164 + row * 18;
        if (Math.abs(tz + 120) < 19.5) continue;
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 15, 18), siloTankMat);
        tank.position.set(tx, 7.5, tz);
        tank.castShadow = true;
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(6.8, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
          factoryRoofMat
        );
        dome.scale.y = 0.42;
        dome.position.set(tx, 15.0, tz);
        const hBand = new THREE.Mesh(new THREE.CylinderGeometry(6.95, 6.95, 0.75, 18), hazardMat);
        hBand.position.set(tx, 12.2, tz);
        group.add(tank, dome, hBand);
        colliders.push({ minX: tx - 7.0, maxX: tx + 7.0, minZ: tz - 7.0, maxZ: tz + 7.0, height: 18, kind: 'building' });
      }
    }
    // Second Silo Battery east of avenue x=1580
    for (let s = 0; s < 4; s++) {
      const tx = 1618 + s * 14;
      const tz = -262;
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 26, 16), concreteMat);
      silo.position.set(tx, 13, tz);
      silo.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(6.0, 4.2, 16), steelMat);
      cap.position.set(tx, 28.1, tz);
      group.add(silo, cap);
      colliders.push({ minX: tx - 5.8, maxX: tx + 5.8, minZ: tz - 5.8, maxZ: tz + 5.8, height: 30, kind: 'building' });
    }
    // Low Concrete Industrial Security Walls along Factory perimeter
    const addIndWall = (wx: number, wz: number, ww: number, wd: number) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 2.8, wd), darkConcreteMat);
      wall.position.set(wx, 1.4, wz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.1, 0.3, wd + 0.1), hazardMat);
      cap.position.set(wx, 2.9, wz);
      group.add(wall, cap);
    };
    addIndWall(1302, -210, 1.2, 140);
    addIndWall(1302, 20, 1.2, 220);
    addIndWall(1580, 198, 560, 1.2);
  }

  // Textured grass material used for park lawns and villa gardens
  const richLawnMat = new THREE.MeshStandardMaterial({ map: textures.grass, color: 0x7aa368, roughness: 0.9 });

  // Port San Marco Concrete Wharf & Deep-Water Pier
  const wharfMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    color: 0x94a3b8,
    roughness: 0.88,
    metalness: 0.06,
  });
  const portWharf = new THREE.Mesh(new THREE.BoxGeometry(124, 0.4, 178), wharfMat);
  portWharf.position.set(196, -0.19, 134);
  portWharf.receiveShadow = true;
  group.add(portWharf);

  const portPier = new THREE.Mesh(new THREE.BoxGeometry(72, 0.6, 52), wharfMat);
  portPier.position.set(202, -0.05, 242);
  portPier.receiveShadow = true;
  group.add(portPier);

  // Wooden Beach Pier (South) & Marina Pier (East Bayside)
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.85 });
  const pier = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 92), pierMat);
  pier.position.set(0, 0.45, 226);
  pier.receiveShadow = true;
  pier.castShadow = true;
  group.add(pier);

  const marinaPier = new THREE.Mesh(new THREE.BoxGeometry(58, 0.5, 11), pierMat);
  marinaPier.position.set(276, 0.45, -100);
  marinaPier.receiveShadow = true;
  marinaPier.castShadow = true;
  group.add(marinaPier);

  // Harbor Lighthouse on Port Pier tip
  const lhMatW = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const lhMatR = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 7, 12), lhMatW);
  lhBase.position.set(170, 3.5, 260);
  const lhMid = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 4.5, 12), lhMatR);
  lhMid.position.set(170, 9.25, 260);
  const lhLantern = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 1.8, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.2 })
  );
  lhLantern.position.set(170, 12.4, 260);
  group.add(lhBase, lhMid, lhLantern);
  colliders.push({ minX: 167.5, maxX: 172.5, minZ: 257.5, maxZ: 262.5, height: 14, kind: 'prop' });

  // Port Gantry Cranes & Colorful Shipping Containers
  const craneRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.4 });
  const craneYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.3 });
  const addPortCrane = (cx: number, cz: number) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    const legOffsets = [
      [-4.2, -3.2],
      [4.2, -3.2],
      [-4.2, 3.2],
      [4.2, 3.2],
    ];
    for (const [lx, lz] of legOffsets) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 17, 0.9), craneRedMat);
      leg.position.set(lx, 8.5, lz);
      leg.castShadow = true;
      cg.add(leg);
    }
    const boom = new THREE.Mesh(new THREE.BoxGeometry(11, 1.4, 24), craneRedMat);
    boom.position.set(0, 17.5, 4);
    boom.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.6), craneYellowMat);
    cabin.position.set(0, 15.8, 3);
    cg.add(boom, cabin);
    group.add(cg);
  };
  addPortCrane(184, 212);
  addPortCrane(222, 212);

  const containerColors = [0x2563eb, 0xdc2626, 0x16a34a, 0xf97316, 0x0284c7];
  const containerCoords: [number, number, number][] = [
    [164, 156, 0],
    [164, 170, 0],
    [176, 156, 1],
    [176, 170, 1],
    [214, 184, 2],
    [226, 184, 3],
    [220, 184, 4], // upper double-stack!
  ];
  containerCoords.forEach(([kx, kz, idx], cIdx) => {
    const isTop = cIdx === 6;
    const cMat = new THREE.MeshStandardMaterial({
      color: containerColors[idx % containerColors.length],
      roughness: 0.6,
      metalness: 0.25,
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.2, 3.4), cMat);
    box.position.set(kx, isTop ? 4.8 : 1.6, kz);
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);
    if (!isTop) {
      colliders.push({
        minX: kx - 4.75,
        maxX: kx + 4.75,
        minZ: kz - 1.7,
        maxZ: kz + 1.7,
        height: 6.4,
        kind: 'prop',
      });
    }
  });

  // Moored Cargo Ship (Freighter) in Port Harbor Water
  const ship = new THREE.Group();
  ship.position.set(258, 0, 210);
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(18, 6.5, 68),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65, metalness: 0.2 })
  );
  hull.position.y = 2.6;
  hull.castShadow = true;
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(17, 0.8, 64),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
  );
  deck.position.y = 6.1;
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(14, 9, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
  );
  bridge.position.set(0, 10.8, -22);
  bridge.castShadow = true;
  const funnel = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.8, 5, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
  );
  funnel.position.set(0, 16.5, -24);
  ship.add(hull, deck, bridge, funnel);
  for (let s = 0; s < 4; s++) {
    const sc = new THREE.Mesh(
      new THREE.BoxGeometry(11, 3.2, 7.5),
      new THREE.MeshStandardMaterial({ color: containerColors[s % containerColors.length], roughness: 0.6 })
    );
    sc.position.set(0, 8.0, -5 + s * 10);
    ship.add(sc);
  }
  group.add(ship);

  // 2. Unified Island-Wide Highway, Avenue, Street, Sidewalk, Crosswalk & Bay Bridge Network
  const dirtRoadMat = new THREE.MeshStandardMaterial({
    color: 0x8c7051,
    roughness: 0.95,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const sidewalkStripMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.9,
    metalness: 0.02,
  });
  const medianConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.85,
    metalness: 0.08,
  });
  const roadMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const getRoadMat = (kind: RoadKind, len: number): THREE.MeshStandardMaterial => {
    if (kind === 'dirt') return dirtRoadMat;
    const isHw = kind === 'highway';
    const tileLen = isHw ? 22 : 16;
    const repY = Math.max(2, Math.round(len / tileLen));
    const key = `${isHw ? 'h' : 'r'}_${repY}`;
    const cached = roadMatCache.get(key);
    if (cached) return cached;
    const baseTex = isHw ? textures.highway : textures.road;
    const tex = baseTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1, repY);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      bumpMap: textures.roadBump,
      bumpScale: 0.035,
      roughness: isHw ? 0.72 : 0.76,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    roadMatCache.set(key, mat);
    return mat;
  };

  for (const seg of ROAD_SEGMENTS) {
    const len = seg.end - seg.start;
    const center = (seg.start + seg.end) * 0.5;
    const horizontal = seg.axis === 'x';
    const cx = horizontal ? center : seg.coord;
    const cz = horizontal ? seg.coord : center;
    const segsAlong = Math.max(4, Math.ceil(len / 12));

    // Raised concrete sidewalk curbs flanking every paved road, conformed to terrain height
    if (seg.sidewalk > 0 && seg.kind !== 'bridge') {
      const swTotalW = seg.width + seg.sidewalk * 2;
      const swGeo = new THREE.BoxGeometry(swTotalW, 0.16, len, 2, 1, segsAlong);
      if (horizontal) swGeo.rotateY(Math.PI / 2);
      swGeo.translate(cx, horizontal ? 0.035 : 0.025, cz);
      const swPos = swGeo.attributes.position as THREE.BufferAttribute;
      for (let vi = 0; vi < swPos.count; vi++) {
        swPos.setY(vi, swPos.getY(vi) + terrainHeightAt(swPos.getX(vi), swPos.getZ(vi)));
      }
      swGeo.computeVertexNormals();
      const swMesh = new THREE.Mesh(swGeo, sidewalkStripMat);
      swMesh.receiveShadow = true;
      group.add(swMesh);
    }

    // Bridge asphalt & concrete structure are built continuously with sloped ramps below
    if (seg.kind === 'bridge') continue;

    // Distinct vertical separation (1.4cm+ steps) + terrain conformation
    const roadY =
      seg.kind === 'highway'
        ? horizontal
          ? 0.184
          : 0.17
        : seg.kind === 'avenue'
        ? horizontal
          ? 0.156
          : 0.142
        : seg.kind === 'dirt'
        ? 0.106
        : horizontal
        ? 0.128
        : 0.115;
    const mat = getRoadMat(seg.kind, len);
    const roadGeo = new THREE.PlaneGeometry(seg.width, len, 2, segsAlong);
    roadGeo.rotateX(-Math.PI / 2);
    if (horizontal) roadGeo.rotateY(Math.PI / 2);
    roadGeo.translate(cx, roadY, cz);
    const rPos = roadGeo.attributes.position as THREE.BufferAttribute;
    for (let vi = 0; vi < rPos.count; vi++) {
      rPos.setY(vi, rPos.getY(vi) + terrainHeightAt(rPos.getX(vi), rPos.getZ(vi)));
    }
    roadGeo.computeVertexNormals();
    const m = new THREE.Mesh(roadGeo, mat);
    m.receiveShadow = true;
    group.add(m);
  }

  // Grand Bay Suspension Bridge: seamless sloped ramps (162..185 & 375..398) + elevated main span (185..375)
  {
    const BRIDGE_DECK_Y = 1.42;
    const ROAD_BASE_Y = 0.142;
    const RISE = BRIDGE_DECK_Y - ROAD_BASE_Y;
    const RAMP_LEN = 23;
    const SLOPE_LEN = Math.hypot(RAMP_LEN, RISE);
    const SLOPE_ANG = Math.atan2(RISE, RAMP_LEN);
    const MID_Y = (BRIDGE_DECK_Y + ROAD_BASE_Y) * 0.5;
    const MAIN_LEN = 190; // z: 185..375
    const DECK_THICK = 0.65;
    const ROAD_W = 16.4;
    const DECK_W = 20.6;

    const bridgeRoadMainMat = getRoadMat('avenue', MAIN_LEN);
    const bridgeRoadRampMat = getRoadMat('avenue', SLOPE_LEN);
    const bridgeWalkMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6, metalness: 0.22 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.72 });
    const railSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.65 });
    const beaconRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const pierMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });

    // Main horizontal center span deck + asphalt + raised pedestrian walkways
    const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(DECK_W, DECK_THICK, MAIN_LEN), medianConcreteMat);
    mainDeck.position.set(40, BRIDGE_DECK_Y - DECK_THICK * 0.5, 280);
    mainDeck.receiveShadow = true;
    mainDeck.castShadow = true;
    group.add(mainDeck);

    const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, MAIN_LEN + 0.1), bridgeRoadMainMat);
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(40, BRIDGE_DECK_Y + 0.025, 280);
    mainRoad.receiveShadow = true;
    group.add(mainRoad);

    // Side concrete curbs/walkways flanking the asphalt on the main span
    for (const sx of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.22, MAIN_LEN), bridgeWalkMat);
      walk.position.set(40 + sx * (ROAD_W * 0.5 + 1.0), BRIDGE_DECK_Y + 0.11, 280);
      walk.receiveShadow = true;
      group.add(walk);

      // Low jersey barrier + steel top rail (clean, airy, never blocks sightlines!)
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, MAIN_LEN), medianConcreteMat);
      curb.position.set(40 + sx * (DECK_W * 0.5 - 0.25), BRIDGE_DECK_Y + 0.31, 280);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, MAIN_LEN), railSteelMat);
      topRail.position.set(40 + sx * (DECK_W * 0.5 - 0.25), BRIDGE_DECK_Y + 1.08, 280);
      group.add(curb, topRail);
    }

    // Sloped North (z: 162..185) and South (z: 375..398) approach ramps flush with the coastal avenue!
    const buildBridgeRamp = (zCenter: number, pitchSign: number) => {
      const rampGroup = new THREE.Group();
      rampGroup.position.set(40, MID_Y, zCenter);
      rampGroup.rotation.x = pitchSign * SLOPE_ANG;

      const rDeck = new THREE.Mesh(new THREE.BoxGeometry(DECK_W, DECK_THICK, SLOPE_LEN + 0.4), medianConcreteMat);
      rDeck.position.y = -DECK_THICK * 0.5;
      rDeck.receiveShadow = true;
      rDeck.castShadow = true;
      rampGroup.add(rDeck);

      const rRoad = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, SLOPE_LEN + 0.5), bridgeRoadRampMat);
      rRoad.rotation.x = -Math.PI / 2;
      rRoad.position.y = 0.025;
      rRoad.receiveShadow = true;
      rampGroup.add(rRoad);

      for (const sx of [-1, 1]) {
        const rWalk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.22, SLOPE_LEN + 0.4), bridgeWalkMat);
        rWalk.position.set(sx * (ROAD_W * 0.5 + 1.0), 0.11, 0);
        rampGroup.add(rWalk);

        const rCurb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, SLOPE_LEN + 0.2), medianConcreteMat);
        rCurb.position.set(sx * (DECK_W * 0.5 - 0.25), 0.3, 0);
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, SLOPE_LEN + 0.2), railSteelMat);
        rRail.position.set(sx * (DECK_W * 0.5 - 0.25), 1.04, 0);
        rampGroup.add(rCurb, rRail);
      }
      group.add(rampGroup);
    };
    buildBridgeRamp(173.5, -1); // North ramp rising toward +Z
    buildBridgeRamp(386.5, 1);  // South ramp descending toward +Z

    // Guardrail colliders kept cleanly OUTSIDE the road lanes along full bridge + ramps
    colliders.push(
      { minX: 29.5, maxX: 30.35, minZ: 162, maxZ: 398, height: 2.8, kind: 'building' },
      { minX: 49.65, maxX: 50.5, minZ: 162, maxZ: 398, height: 2.8, kind: 'building' }
    );

    // Bridge water piers supporting the elevated deck over Southern Cove
    const pierGeo = new THREE.CylinderGeometry(1.3, 1.55, 6.2, 8);
    for (const pz of [205, 250, 310, 355]) {
      for (const px of [33.5, 46.5]) {
        const pier = new THREE.Mesh(pierGeo, pierMat);
        pier.position.set(px, -1.9, pz);
        group.add(pier);
      }
    }

    // Iconic Twin Suspension Pylons + Crossbeams + Beacon Lights (cleanly outside curbs)
    for (const pz of [222, 338]) {
      const pL = new THREE.Mesh(new THREE.BoxGeometry(2.0, 32, 2.2), pylonMat);
      pL.position.set(29.0, 14.5, pz);
      pL.castShadow = true;
      const pR = pL.clone();
      pR.position.x = 51.0;
      const beamTop = new THREE.Mesh(new THREE.BoxGeometry(24.0, 1.8, 2.0), pylonMat);
      beamTop.position.set(40, 28.5, pz);
      const beamMid = new THREE.Mesh(new THREE.BoxGeometry(24.0, 1.4, 1.6), pylonMat);
      beamMid.position.set(40, 17.5, pz);
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 5), beaconRed);
      b1.position.set(29.0, 31.1, pz);
      const b2 = b1.clone();
      b2.position.x = 51.0;
      group.add(pL, pR, beamTop, beamMid, b1, b2);
    }

    // Catenary Suspension Cables + Vertical Suspender Ropes
    const cablePtsCenter: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const z = 222 + t * 116;
      const sag = Math.pow(t * 2 - 1, 2) * 18 + 9.5;
      cablePtsCenter.push(new THREE.Vector3(0, sag, z));
    }
    const suspGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 4);
    for (const cx of [29.4, 50.6]) {
      // Main span sagging catenary
      const curve = new THREE.CatmullRomCurve3(
        cablePtsCenter.map((p) => new THREE.Vector3(cx, p.y, p.z))
      );
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.2, 6, false), cableMat));

      // Backstay anchor cables down to north/south ramps
      for (const [z1, y1, z2, y2] of [
        [222, 27.5, 166, 1.2],
        [338, 27.5, 394, 1.2],
      ]) {
        const backCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cx, y1, z1),
          new THREE.Vector3(cx, (y1 + y2) * 0.5 - 2.6, (z1 + z2) * 0.5),
          new THREE.Vector3(cx, y2, z2),
        ]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(backCurve, 10, 0.16, 5, false), cableMat));
      }

      // Vertical suspender cables every 14m along main span
      for (let i = 1; i < 12; i++) {
        const p = cablePtsCenter[i];
        const h = p.y - BRIDGE_DECK_Y;
        if (h > 0.8) {
          const sMesh = new THREE.Mesh(suspGeo, railSteelMat);
          sMesh.scale.set(1, h, 1);
          sMesh.position.set(cx, BRIDGE_DECK_Y + h * 0.5, p.z);
          group.add(sMesh);
        }
      }

      // Steel fence posts along deck & ramps
      const postGeo = new THREE.BoxGeometry(0.18, 1.05, 0.18);
      for (let z = 188; z <= 372; z += 14) {
        const post = new THREE.Mesh(postGeo, railSteelMat);
        post.position.set(cx === 29.4 ? 29.95 : 50.05, BRIDGE_DECK_Y + 0.55, z);
        group.add(post);
      }
    }
  }

  // Intersection dark asphalt patches + Instanced Zebra Crosswalks with polygonOffset against z-fighting!
  const interMat = new THREE.MeshStandardMaterial({
    color: 0x1e2229,
    roughness: 0.84,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.7,
    polygonOffset: true,
    polygonOffsetFactor: -5,
    polygonOffsetUnits: -5,
  });
  const interDummy = new THREE.Object3D();
  const interRects: { x: number; z: number; w: number; d: number; y: number }[] = [];
  const zebraPositions: { x: number; z: number; rotY: number }[] = [];

  for (const sx of ROAD_SEGMENTS) {
    if (sx.axis !== 'x' || sx.kind === 'dirt') continue;
    for (const sz of ROAD_SEGMENTS) {
      if (sz.axis !== 'z' || sz.kind === 'dirt' || sz.kind === 'bridge') continue;
      if (sz.coord >= sx.start && sz.coord <= sx.end && sx.coord >= sz.start && sx.coord <= sz.end) {
        const y = 0.198;
        interRects.push({ x: sz.coord, z: sx.coord, w: sz.width + 0.5, d: sx.width + 0.5, y });
        // Add crisp zebra crosswalks on non-highway street intersections
        if (sx.kind !== 'highway' || sz.kind !== 'highway') {
          const hwX = sx.width * 0.5;
          const hwZ = sz.width * 0.5;
          for (let off = -hwZ + 1.8; off <= hwZ - 1.8; off += 2.2) {
            zebraPositions.push({ x: sz.coord + off, z: sx.coord + hwX + 1.8, rotY: 0 });
            zebraPositions.push({ x: sz.coord + off, z: sx.coord - hwX - 1.8, rotY: 0 });
          }
          for (let off = -hwX + 1.8; off <= hwX - 1.8; off += 2.2) {
            zebraPositions.push({ x: sz.coord + hwZ + 1.8, z: sx.coord + off, rotY: Math.PI / 2 });
            zebraPositions.push({ x: sz.coord - hwZ - 1.8, z: sx.coord + off, rotY: Math.PI / 2 });
          }
        }
      }
    }
  }
  let interInst: THREE.InstancedMesh | null = null;
  if (interRects.length > 0) {
    interInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), interMat, interRects.length);
    interInst.receiveShadow = true;
    interRects.forEach((ir, i) => {
      const th = terrainHeightAt(ir.x, ir.z);
      const slopeX = (terrainHeightAt(ir.x + 4, ir.z) - terrainHeightAt(ir.x - 4, ir.z)) / 8;
      const slopeZ = (terrainHeightAt(ir.x, ir.z + 4) - terrainHeightAt(ir.x, ir.z - 4)) / 8;
      interDummy.position.set(ir.x, th + ir.y, ir.z);
      interDummy.rotation.set(Math.atan(slopeZ), 0, -Math.atan(slopeX));
      interDummy.scale.set(ir.w, 1, ir.d);
      interDummy.updateMatrix();
      interInst!.setMatrixAt(i, interDummy.matrix);
    });
    interInst.computeBoundingSphere();
    group.add(interInst);
  }
  if (zebraPositions.length > 0) {
    const zebraGeo = new THREE.PlaneGeometry(0.85, 2.5).rotateX(-Math.PI / 2);
    const zebraInst = new THREE.InstancedMesh(zebraGeo, stripeMat, zebraPositions.length);
    zebraPositions.forEach((zp, idx) => {
      const th = terrainHeightAt(zp.x, zp.z);
      interDummy.position.set(zp.x, th + 0.214, zp.z);
      interDummy.rotation.set(0, zp.rotY, 0);
      interDummy.scale.set(1, 1, 1);
      interDummy.updateMatrix();
      zebraInst.setMatrixAt(idx, interDummy.matrix);
    });
    zebraInst.computeBoundingSphere();
    detailGroup.add(zebraInst);
  }

  // Highway Overhead Green Gantry Sign Arches along the Expressways!
  const gantrySteelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.35 });
  const gantrySignMat = new THREE.MeshStandardMaterial({
    map: createSignTexture('ЛОС-ПАЛЬМА · МАГИСТРАЛЬ', '#15803d', '#f8fafc'),
    roughness: 0.45,
  });
  const addHighwayGantry = (gx: number, gz: number, span: number, axis: 'x' | 'z') => {
    const gg = new THREE.Group();
    gg.position.set(gx, terrainHeightAt(gx, gz), gz);
    if (axis === 'x') gg.rotation.y = Math.PI / 2;
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9.2, 0.7), gantrySteelMat);
    p1.position.set(-span * 0.5, 4.6, 0);
    const p2 = p1.clone();
    p2.position.x = span * 0.5;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(span + 0.8, 0.65, 0.65), gantrySteelMat);
    bar.position.set(0, 8.6, 0);
    const board = new THREE.Mesh(new THREE.BoxGeometry(Math.min(11, span * 0.52), 2.3, 0.25), gantrySignMat);
    board.position.set(0, 8.2, 0.42);
    const boardB = board.clone();
    boardB.position.z = -0.42;
    boardB.rotation.y = Math.PI;
    gg.add(p1, p2, bar, board, boardB);
    detailGroup.add(gg);
  };
  addHighwayGantry(-320, -440, 23, 'z');
  addHighwayGantry(320, -440, 23, 'z');
  addHighwayGantry(-320, 440, 23, 'z');
  addHighwayGantry(320, 440, 23, 'z');
  addHighwayGantry(0, -560, 23, 'x');
  addHighwayGantry(0, -320, 23, 'x');
  addHighwayGantry(0, -840, 27, 'x');
  addHighwayGantry(0, 840, 27, 'x');
  addHighwayGantry(-880, 0, 27, 'z');
  addHighwayGantry(880, 0, 27, 'z');
  addHighwayGantry(440, 440, 23, 'x');

  // 3. Central City Park Block & High-Polygon 28-Seg Fountain + Coastal Yachts
  const parkBaseY = terrainHeightAt(0, 80);
  const parkMat = new THREE.MeshStandardMaterial({ map: textures.grass, roughness: 0.92 });
  const park = new THREE.Mesh(new THREE.BoxGeometry(62, 0.14, 62), parkMat);
  park.position.set(0, parkBaseY + 0.05, 80);
  park.receiveShadow = true;
  group.add(park);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.75 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.25 });
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, parkBaseY + 0.12, 80);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 1.0, 28), stoneMat);
  basin.position.y = 0.5;
  basin.castShadow = true;
  basin.receiveShadow = true;
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.26, 10, 28), stoneMat);
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 1.0;
  const fWater = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 0.75, 28), waterMat);
  fWater.position.y = 0.55;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 2.8, 18), stoneMat);
  spire.position.y = 1.6;
  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 0.8, 0.6, 24), stoneMat);
  topBowl.position.y = 2.9;
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 14), waterMat);
  plume.position.y = 3.7;
  fountainGroup.add(basin, rimRing, fWater, spire, topBowl, plume);
  group.add(fountainGroup);
  colliders.push({ minX: -5.8, maxX: 5.8, minZ: 74.2, maxZ: 85.8, height: parkBaseY + 3.2, minY: parkBaseY - 1, maxY: parkBaseY + 3.2, kind: 'prop' });

  // Luxury Moored Yachts in Cove & Bayside (higher-poly nautical detail!)
  const addYacht = (yx: number, yz: number, yaw: number) => {
    const yg = new THREE.Group();
    yg.position.set(yx, 0, yz);
    yg.rotation.y = yaw;
    const yHull = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.2, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    yHull.rotation.x = Math.PI / 2;
    yHull.scale.set(1.4, 1, 0.65);
    yHull.position.y = 0.6;
    const yDeck = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.4, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 })
    );
    yDeck.position.set(0, 1.8, -0.5);
    const yMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 7, 10), stoneMat);
    yMast.position.set(0, 5.2, 0);
    yg.add(yHull, yDeck, yMast);
    detailGroup.add(yg);
  };
  addYacht(298, -122, Math.PI * 0.15);
  addYacht(115, 290, -Math.PI * 0.4);
  addYacht(-95, 285, Math.PI * 0.35);

  // 4. ALL-ENTERABLE Composite Buildings + Rich Interiors & Multi-Floor Skyscraper Apartments
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.6 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0x9a4a36, roughness: 0.8 });
  const interiorWallMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.85 });
  const aptWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.82 });
  const interiorFloorMat = new THREE.MeshStandardMaterial({
    map: textures.interiorFloor,
    roughness: 0.65,
    metalness: 0.05,
  });
  const woodFloorMat = new THREE.MeshStandardMaterial({ color: 0x926239, roughness: 0.72 });
  const counterMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 });
  const redSofaMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
  const bedSheetMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.8 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.92 });
  const rugWarmMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.92 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.25 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.35 });
  const tvScreenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.8,
  });
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.9,
  });
  const plantLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
  const plantPotMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 });
  const feltMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
  const glassPaneMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.38,
    roughness: 0.15,
    metalness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    metalness: 0.85,
  });
  const stairMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.3 });
  const elevatorMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.75,
    roughness: 0.25,
  });
  const artMat1 = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
  const artMat2 = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.5 });
  const doorGlowMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.75,
  });

  // Shared furniture geometries (low draw overhead!)
  const sofaBaseGeo = new THREE.BoxGeometry(2.4, 0.42, 0.95);
  const sofaBackGeo = new THREE.BoxGeometry(2.4, 0.55, 0.22);
  const tableTopGeo = new THREE.BoxGeometry(1.4, 0.1, 0.85);
  const tableLegGeo = new THREE.BoxGeometry(0.1, 0.5, 0.7);
  const chairGeo = new THREE.BoxGeometry(0.48, 0.52, 0.48);
  const bedBaseGeo = new THREE.BoxGeometry(1.85, 0.45, 2.2);
  const pillowGeo = new THREE.BoxGeometry(0.65, 0.14, 0.36);
  const wardrobeGeo = new THREE.BoxGeometry(1.4, 2.05, 0.62);
  const fridgeGeo = new THREE.BoxGeometry(0.75, 1.85, 0.72);
  const kitchenGeo = new THREE.BoxGeometry(2.1, 0.92, 0.72);
  const tvCabGeo = new THREE.BoxGeometry(1.6, 0.55, 0.45);
  const tvGeo = new THREE.BoxGeometry(1.35, 0.78, 0.08);
  const lampPostGeoF = new THREE.CylinderGeometry(0.05, 0.08, 1.55, 6);
  const lampShadeGeo = new THREE.CylinderGeometry(0.2, 0.3, 0.35, 8);
  const plantPotGeo = new THREE.CylinderGeometry(0.26, 0.2, 0.45, 7);
  const plantTopGeo = new THREE.ConeGeometry(0.46, 0.95, 7);
  const rugGeo = new THREE.BoxGeometry(2.8, 0.03, 2.0);
  const artGeo = new THREE.BoxGeometry(1.2, 0.85, 0.08);

  const addSofa = (g: THREE.Group, x: number, y: number, z: number, rotY = 0, useRed = false) => {
    const sg = new THREE.Group();
    sg.position.set(x, y, z);
    sg.rotation.y = rotY;
    const mat = useRed ? redSofaMat : sofaMat;
    const base = new THREE.Mesh(sofaBaseGeo, mat);
    base.position.y = 0.24;
    const back = new THREE.Mesh(sofaBackGeo, mat);
    back.position.set(0, 0.6, -0.36);
    sg.add(base, back);
    g.add(sg);
  };

  const addTableAndChairs = (g: THREE.Group, x: number, y: number, z: number, rotY = 0) => {
    const tg = new THREE.Group();
    tg.position.set(x, y, z);
    tg.rotation.y = rotY;
    const top = new THREE.Mesh(tableTopGeo, counterMat);
    top.position.y = 0.72;
    const leg1 = new THREE.Mesh(tableLegGeo, darkWoodMat);
    leg1.position.set(-0.55, 0.42, 0);
    const leg2 = leg1.clone();
    leg2.position.x = 0.55;
    const ch1 = new THREE.Mesh(chairGeo, darkWoodMat);
    ch1.position.set(-0.35, 0.26, 0.65);
    const ch2 = new THREE.Mesh(chairGeo, darkWoodMat);
    ch2.position.set(0.35, 0.26, -0.65);
    tg.add(top, leg1, leg2, ch1, ch2);
    g.add(tg);
  };

  const addTvUnit = (g: THREE.Group, x: number, y: number, z: number, rotY = 0) => {
    const vg = new THREE.Group();
    vg.position.set(x, y, z);
    vg.rotation.y = rotY;
    const cab = new THREE.Mesh(tvCabGeo, darkWoodMat);
    cab.position.y = 0.28;
    const tv = new THREE.Mesh(tvGeo, blackMat);
    tv.position.set(0, 0.96, 0);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.66, 0.03), tvScreenMat);
    screen.position.set(0, 0.96, 0.04);
    vg.add(cab, tv, screen);
    g.add(vg);
  };

  const addBed = (g: THREE.Group, x: number, y: number, z: number, rotY = 0) => {
    const bg = new THREE.Group();
    bg.position.set(x, y, z);
    bg.rotation.y = rotY;
    const frame = new THREE.Mesh(bedBaseGeo, darkWoodMat);
    frame.position.y = 0.23;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.95), bedSheetMat);
    sheet.position.set(0, 0.5, 0.08);
    const p1 = new THREE.Mesh(pillowGeo, pillowMat);
    p1.position.set(-0.42, 0.62, -0.78);
    const p2 = p1.clone();
    p2.position.x = 0.42;
    bg.add(frame, sheet, p1, p2);
    g.add(bg);
  };

  const addFloorLamp = (g: THREE.Group, x: number, y: number, z: number) => {
    const post = new THREE.Mesh(lampPostGeoF, chromeMat);
    post.position.set(x, y + 0.78, z);
    const shade = new THREE.Mesh(lampShadeGeo, lampShadeMat);
    shade.position.set(x, y + 1.56, z);
    g.add(post, shade);
  };

  const addPottedPlant = (g: THREE.Group, x: number, y: number, z: number) => {
    const pot = new THREE.Mesh(plantPotGeo, plantPotMat);
    pot.position.set(x, y + 0.23, z);
    const leaf = new THREE.Mesh(plantTopGeo, plantLeafMat);
    leaf.position.set(x, y + 0.85, z);
    g.add(pot, leaf);
  };

  const addApartmentFurnishing = (
    g: THREE.Group,
    cx: number,
    yBase: number,
    cz: number,
    aptW: number,
    aptD: number,
    flipZ: boolean
  ) => {
    const zSign = flipZ ? -1 : 1;
    // Living zone
    const rug = new THREE.Mesh(rugGeo, flipZ ? rugWarmMat : rugMat);
    rug.position.set(cx - aptW * 0.16, yBase + 0.02, cz);
    g.add(rug);
    addSofa(g, cx - aptW * 0.16, yBase, cz - zSign * 1.15, flipZ ? 0 : Math.PI, flipZ);
    addTvUnit(g, cx - aptW * 0.16, yBase, cz + zSign * 1.35, flipZ ? Math.PI : 0);
    addFloorLamp(g, cx - aptW * 0.36, yBase, cz - zSign * 1.25);

    // Kitchen & dining corner
    const kit = new THREE.Mesh(kitchenGeo, chromeMat);
    kit.position.set(cx + aptW * 0.22, yBase + 0.46, cz - zSign * (aptD * 0.34));
    const fridge = new THREE.Mesh(fridgeGeo, pillowMat);
    fridge.position.set(cx + aptW * 0.39, yBase + 0.93, cz - zSign * (aptD * 0.34));
    g.add(kit, fridge);
    addTableAndChairs(g, cx + aptW * 0.22, yBase, cz + zSign * 0.15, 0);

    // Sleeping corner
    if (aptW >= 9.5) {
      addBed(g, cx + aptW * 0.25, yBase, cz + zSign * (aptD * 0.3), flipZ ? Math.PI : 0);
      const ward = new THREE.Mesh(wardrobeGeo, darkWoodMat);
      ward.position.set(cx - aptW * 0.36, yBase + 1.03, cz + zSign * (aptD * 0.32));
      g.add(ward);
    } else {
      addBed(g, cx - aptW * 0.2, yBase, cz + zSign * (aptD * 0.25), flipZ ? Math.PI : 0);
    }
    addPottedPlant(g, cx + aptW * 0.4, yBase, cz);
  };

  const skyMat = new THREE.MeshStandardMaterial({
    map: textures.skyscraper,
    roughness: 0.2,
    metalness: 0.62,
    envMapIntensity: 1.55,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickBuilding,
    bumpMap: textures.brickBump,
    bumpScale: 0.075,
    roughness: 0.78,
    metalness: 0.06,
  });
  const stuccoMat = new THREE.MeshStandardMaterial({
    map: textures.stuccoHouse,
    bumpMap: textures.stuccoBump,
    bumpScale: 0.04,
    roughness: 0.84,
    metalness: 0.02,
  });

  const indoorGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const sharedDoorMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.5 });

  let buildingCounter = 0;

  const addEnterableBuilding = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    style: 'skyscraper' | 'commercial' | 'house',
    label: string,
    accentColor?: number,
    serviceType?: ShopType
  ) => {
    const id = buildingCounter++;
    const baseY = terrainHeightAt(x, z);
    const bGroup = new THREE.Group();
    bGroup.position.set(x, baseY, z);
    bGroup.matrixAutoUpdate = false;
    bGroup.updateMatrix();

    // Subtle stone foundation skirt extending 1.4m downward so building walls sit flush on any slope
    const plinthSkirt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 1.6, d + 0.35), trimMat);
    plinthSkirt.position.y = -0.78;
    bGroup.add(plinthSkirt);

    const bodyMat =
      style === 'skyscraper' ? skyMat : style === 'commercial' ? brickMat : stuccoMat;

    const gfH = 4.0; // Ground floor height (uniform 4.0m per floor for skyscraper stairs!)
    const wallT = 0.6;
    const doorW = 3.4;
    const sideFrontW = (w - doorW) / 2;

    // Ground Floor Shell (shortened side walls butt cleanly between back & front walls — ZERO corner z-fighting!)
    const sideWallD = Math.max(0.5, d - wallT * 2);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, gfH, wallT), [
      bodyMat,
      bodyMat,
      bodyMat,
      bodyMat,
      interiorWallMat,
      bodyMat,
    ]);
    backWall.position.set(0, gfH / 2, -d / 2 + wallT / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, gfH, sideWallD), [
      interiorWallMat,
      bodyMat,
      bodyMat,
      bodyMat,
      bodyMat,
      bodyMat,
    ]);
    leftWall.position.set(-w / 2 + wallT / 2, gfH / 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, gfH, sideWallD), [
      bodyMat,
      interiorWallMat,
      bodyMat,
      bodyMat,
      bodyMat,
      bodyMat,
    ]);
    rightWall.position.set(w / 2 - wallT / 2, gfH / 2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;

    const frontL = new THREE.Mesh(new THREE.BoxGeometry(sideFrontW, gfH, wallT), bodyMat);
    frontL.position.set(-w / 2 + sideFrontW / 2, gfH / 2, d / 2 - wallT / 2);
    frontL.castShadow = true;
    frontL.receiveShadow = true;

    const frontR = new THREE.Mesh(new THREE.BoxGeometry(sideFrontW, gfH, wallT), bodyMat);
    frontR.position.set(w / 2 - sideFrontW / 2, gfH / 2, d / 2 - wallT / 2);
    frontR.castShadow = true;
    frontR.receiveShadow = true;

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.85, wallT), trimMat);
    lintel.position.set(0, gfH - 0.425, d / 2 - wallT / 2);

    // Door Frame & Glowing Welcome Threshold Strip
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.7), sharedDoorMat);
    postL.position.set(-doorW / 2, 1.6, d / 2 - wallT / 2);
    const postR = postL.clone();
    postR.position.x = doorW / 2;

    const threshold = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.2, 0.06, 1.1), doorGlowMat);
    threshold.position.set(0, 0.07, d / 2 + 0.35);

    // Interior Ground Floor Surface
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(w - wallT * 2, d - wallT * 2),
      interiorFloorMat
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.09;
    floor.receiveShadow = true;

    // Ground Floor Interior Group (culled when player is > 34m away!)
    const gfInterior = new THREE.Group();
    gfInterior.visible = false;
    const indoorGlow = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.35, 0.08, d * 0.35),
      indoorGlowMat
    );
    indoorGlow.position.set(0, gfH - 0.12, 0);
    gfInterior.add(indoorGlow);

    // Wall Art Prints
    const art1 = new THREE.Mesh(artGeo, artMat1);
    art1.position.set(-w * 0.22, 2.2, -d / 2 + wallT + 0.05);
    const art2 = new THREE.Mesh(artGeo, artMat2);
    art2.position.set(w * 0.22, 2.2, -d / 2 + wallT + 0.05);
    gfInterior.add(art1, art2);

    if (serviceType === 'barber') {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 1.5, 10),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.4 })
      );
      pole.position.set(doorW / 2 + 0.7, 1.75, d / 2 + 0.35);
      const stripeW = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.19, 0.45, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 0.3 })
      );
      stripeW.position.copy(pole.position);
      const stripeB = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.19, 0.4, 10),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x3b82f6, emissiveIntensity: 0.45 })
      );
      stripeB.position.set(pole.position.x, pole.position.y - 0.5, pole.position.z);

      const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.55, 1.85, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.9, roughness: 0.08 })
      );
      mirror.position.set(0, 2.0, -d / 2 + 0.75);
      const barberCounter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.95, 0.75), counterMat);
      barberCounter.position.set(0, 0.48, -d / 2 + 1.35);

      // 2 Styling chairs + waiting sofa
      for (const sx of [-2.2, 2.2]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.8), blackMat);
        seat.position.set(sx, 0.45, -d / 2 + 2.6);
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.4, 8), chromeMat);
        stand.position.set(sx, 0.2, -d / 2 + 2.6);
        gfInterior.add(seat, stand);
      }
      addSofa(gfInterior, -w * 0.28, 0.09, d * 0.15, Math.PI / 2, true);
      addPottedPlant(gfInterior, w * 0.34, 0.09, -d * 0.28);

      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.12, 0.6);
      gfInterior.add(pole, stripeW, stripeB, mirror, barberCounter, shopRing);
    } else if (serviceType === 'clothing') {
      const rackColors = [0xdc2626, 0x16a34a, 0x2563eb, 0xfacc15, 0xc084fc];
      rackColors.forEach((rc, rIdx) => {
        const rackBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.4), chromeMat);
        rackBar.position.set(-w * 0.3 + rIdx * 1.8, 1.75, -d * 0.15);
        const hanger = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 1.25, 0.38),
          new THREE.MeshStandardMaterial({ color: rc, roughness: 0.7 })
        );
        hanger.position.set(-w * 0.3 + rIdx * 1.8, 1.05, -d * 0.15);
        gfInterior.add(rackBar, hanger);
      });
      const checkout = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.02, 0.9), counterMat);
      checkout.position.set(w * 0.24, 0.51, -d * 0.34);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 2.4), glassPaneMat);
      mirror.position.set(-w / 2 + 0.75, 1.15, 0);
      addSofa(gfInterior, -w * 0.28, 0.09, d * 0.24, Math.PI / 2, false);
      addPottedPlant(gfInterior, w * 0.38, 0.09, d * 0.28);

      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.12, 0.6);
      gfInterior.add(checkout, mirror, shopRing);
    } else if (serviceType === 'weapons') {
      const rackMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.7, roughness: 0.35 });
      const crateMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 });
      const rack = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 2.1, 0.35), rackMat);
      rack.position.set(0, 1.15, -d / 2 + 0.85);
      const glassCounter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.98, 0.95), rackMat);
      glassCounter.position.set(0, 0.49, -d * 0.18);
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.12, 0.95), glassPaneMat);
      counterTop.position.set(0, 1.04, -d * 0.18);
      for (let c = 0; c < 3; c++) {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.85), crateMat);
        crate.position.set(-w * 0.3 + c * 1.35, 0.42, -d * 0.32);
        gfInterior.add(crate);
      }
      const armorSafe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 1.0), goldMat);
      armorSafe.position.set(w * 0.32, 0.75, -d * 0.28);

      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.12, 0.6);
      gfInterior.add(rack, glassCounter, counterTop, armorSafe, shopRing);
    } else if (serviceType === 'food') {
      const counter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 1.0, 0.95), counterMat);
      counter.position.set(0, 0.5, -d * 0.24);
      const menuBoard = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.5, 1.35, 0.14),
        new THREE.MeshBasicMaterial({ map: createSignTexture('МЕНЮ • БУРГЕРЫ • КОФЕ', '#14532d', '#4ade80') })
      );
      menuBoard.position.set(0, 2.35, -d / 2 + 0.78);
      addTableAndChairs(gfInterior, -w * 0.26, 0.09, d * 0.18, 0);
      addTableAndChairs(gfInterior, w * 0.26, 0.09, d * 0.18, 0);
      addPottedPlant(gfInterior, w * 0.36, 0.09, -d * 0.28);

      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.12, 0.6);
      gfInterior.add(counter, menuBoard, shopRing);
    } else if (serviceType === 'pharmacy') {
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      const redCrossMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xe11d48, emissiveIntensity: 0.65 });
      const counter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 1.0, 0.85), whiteMat);
      counter.position.set(0, 0.5, -d * 0.24);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 0.15), redCrossMat);
      crossV.position.set(0, 2.3, -d / 2 + 0.78);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.45, 0.15), redCrossMat);
      crossH.position.set(0, 2.3, -d / 2 + 0.78);
      for (let s = -1; s <= 1; s += 2) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, d * 0.42), whiteMat);
        shelf.position.set(s * w * 0.35, 1.05, -d * 0.06);
        gfInterior.add(shelf);
      }

      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.12, 0.6);
      gfInterior.add(counter, crossV, crossH, shopRing);
    } else if (serviceType === 'dealer') {
      const podiumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.25 });
      const neonBlueMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const podium = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.18, 24), podiumMat);
      podium.position.set(-w * 0.15, 0.14, -d * 0.08);
      const podiumRim = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.06, 8, 28), neonBlueMat);
      podiumRim.rotation.x = Math.PI / 2;
      podiumRim.position.set(-w * 0.15, 0.22, -d * 0.08);
      const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 0.9), counterMat);
      desk.position.set(w * 0.26, 0.5, -d * 0.28);
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.54, 1.2, 0.14),
        new THREE.MeshBasicMaterial({ map: createSignTexture('АВТОСАЛОН • ТЮНИНГ', '#0c4a6e', '#38bdf8') })
      );
      banner.position.set(0, 2.6, -d / 2 + 0.78);

      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.12, 0.6);
      gfInterior.add(podium, podiumRim, desk, banner, shopRing);
    } else if (serviceType === 'gym') {
      const rubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 });
      const padMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
      const matFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, 0.06, d - 1.2), rubberMat);
      matFloor.position.set(0, 0.08, 0);
      // Weight bench & barbell
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 1.8), padMat);
      bench.position.set(-w * 0.24, 0.32, -d * 0.14);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), steelMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(-w * 0.24, 1.05, -d * 0.18);
      const plateL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 12), rubberMat);
      plateL.rotation.z = Math.PI / 2;
      plateL.position.set(-w * 0.24 - 0.95, 1.05, -d * 0.18);
      const plateR = plateL.clone();
      plateR.position.x = -w * 0.24 + 0.95;
      // Heavy punching bag
      const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 1.4, 12), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 }));
      bag.position.set(w * 0.26, 1.65, -d * 0.12);
      // Treadmill silhouette
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 2.1), steelMat);
      tread.position.set(w * 0.22, 0.2, d * 0.12);
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.54, 1.2, 0.14),
        new THREE.MeshBasicMaterial({ map: createSignTexture('КАЧАЛКА • СИЛА & БЕГ', '#78350f', '#fbbf24') })
      );
      banner.position.set(0, 2.6, -d / 2 + 0.78);
      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.14, 0.6);
      gfInterior.add(matFloor, bench, bar, plateL, plateR, bag, tread, banner, shopRing);
    } else if (serviceType === 'grocery') {
      // Detailed Supermarket / Продуктовый 24/7 Interior: Checkouts, Gondola Aisles, Chilled Coolers & Produce!
      const shelfBodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
      const coolerFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 });
      const coolerGlowMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
      const prodColors = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xa855f7, 0xeab308];

      // Chilled Drink & Dairy Coolers along back wall
      for (const cx of [-w * 0.25, 0, w * 0.25]) {
        const cooler = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, 2.25, 0.72), coolerFrameMat);
        cooler.position.set(cx, 1.15, -d / 2 + 1.0);
        const coolerGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.19, 1.65, 0.08), coolerGlowMat);
        coolerGlass.position.set(cx, 1.22, -d / 2 + 1.38);
        gfInterior.add(cooler, coolerGlass);
      }

      // Two stocked center gondola product aisles
      for (const ax of [-w * 0.2, w * 0.18]) {
        const aisle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, d * 0.34), shelfBodyMat);
        aisle.position.set(ax, 0.85, -d * 0.04);
        gfInterior.add(aisle);
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 3; col++) {
            const box = new THREE.Mesh(
              new THREE.BoxGeometry(1.06, 0.22, 0.32),
              new THREE.MeshStandardMaterial({ color: prodColors[(row * 3 + col) % prodColors.length], roughness: 0.55 })
            );
            box.position.set(ax, 0.45 + row * 0.48, -d * 0.14 + col * 0.65);
            gfInterior.add(box);
          }
        }
      }

      // Fresh fruit & vegetable produce crates near front left
      for (let p = 0; p < 3; p++) {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.75), darkWoodMat);
        crate.position.set(-w * 0.32, 0.36, d * 0.18 - p * 0.95);
        const fruit = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 0.16, 0.58),
          new THREE.MeshStandardMaterial({ color: p === 0 ? 0xdc2626 : p === 1 ? 0x16a34a : 0xf97316, roughness: 0.6 })
        );
        fruit.position.set(-w * 0.32, 0.74, d * 0.18 - p * 0.95);
        gfInterior.add(crate, fruit);
      }

      // Checkout counter + conveyor + cash register + cashier clerk!
      const checkout = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 0.92), counterMat);
      checkout.position.set(w * 0.22, 0.5, d * 0.22);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.54), blackMat);
      belt.position.set(w * 0.16, 1.02, d * 0.22);
      const register = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.42), coolerFrameMat);
      register.position.set(w * 0.31, 1.18, d * 0.22);
      const clerkBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.7, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.7 })
      );
      clerkBody.position.set(w * 0.24, 1.08, d * 0.32);
      const clerkHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xd6a48a, roughness: 0.7 })
      );
      clerkHead.position.set(w * 0.24, 1.62, d * 0.32);

      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.56, 1.0, 0.14),
        new THREE.MeshBasicMaterial({ map: createSignTexture('ПРОДУКТЫ • КАССА 24/7', '#065f46', '#6ee7b7') })
      );
      banner.position.set(0, 2.75, -d / 2 + 0.78);

      const shopRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
      );
      shopRing.rotation.x = -Math.PI / 2;
      shopRing.position.set(0, 0.12, 0.85);
      gfInterior.add(checkout, belt, register, clerkBody, clerkHead, banner, shopRing);
    } else if (style === 'house') {
      // Cozy Residential Home: Living area, Dining/Kitchen, Bedroom & Rugs
      const rug = new THREE.Mesh(rugGeo, rugMat);
      rug.position.set(-w * 0.22, 0.11, 0.4);
      gfInterior.add(rug);
      addSofa(gfInterior, -w * 0.24, 0.09, -0.7, 0, false);
      addTvUnit(gfInterior, -w * 0.24, 0.09, 2.2, Math.PI);
      addFloorLamp(gfInterior, -w * 0.38, 0.09, -0.8);
      addBed(gfInterior, w * 0.24, 0.09, -d * 0.24, 0);
      const ward = new THREE.Mesh(wardrobeGeo, darkWoodMat);
      ward.position.set(w * 0.38, 1.12, 0.6);
      const kit = new THREE.Mesh(kitchenGeo, chromeMat);
      kit.position.set(-w * 0.15, 0.55, -d * 0.36);
      const fridge = new THREE.Mesh(fridgeGeo, pillowMat);
      fridge.position.set(-w * 0.36, 1.02, -d * 0.36);
      addTableAndChairs(gfInterior, w * 0.22, 0.09, d * 0.2, 0);
      addPottedPlant(gfInterior, w * 0.38, 0.09, d * 0.34);
      gfInterior.add(ward, kit, fridge);
    } else if (style === 'commercial') {
      const lower = label.toLowerCase();
      if (lower.includes('банк')) {
        const tellerBase = new THREE.Mesh(new THREE.BoxGeometry(w * 0.64, 1.1, 0.9), counterMat);
        tellerBase.position.set(0, 0.55, -d * 0.18);
        const tellerGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 1.05, 0.12), glassPaneMat);
        tellerGlass.position.set(0, 1.62, -d * 0.18);
        const vault = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.45, 16), chromeMat);
        vault.rotation.x = Math.PI / 2;
        vault.position.set(0, 1.65, -d / 2 + 0.85);
        const goldStack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.7, 0.9), goldMat);
        goldStack.position.set(w * 0.28, 0.42, -d * 0.32);
        addSofa(gfInterior, -w * 0.3, 0.09, d * 0.22, Math.PI / 2, false);
        addPottedPlant(gfInterior, w * 0.34, 0.09, d * 0.26);
        gfInterior.add(tellerBase, tellerGlass, vault, goldStack);
      } else if (lower.includes('казино') || lower.includes('клуб')) {
        const mainTable = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.86, 1.8), feltMat);
        mainTable.position.set(-w * 0.16, 0.45, -d * 0.12);
        const secondTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.86, 1.6), feltMat);
        secondTable.position.set(w * 0.22, 0.45, -d * 0.12);
        for (let sl = -2; sl <= 2; sl++) {
          const slot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.7, 0.75), blackMat);
          slot.position.set(sl * 1.45, 0.92, -d / 2 + 1.1);
          const screen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.06), lampShadeMat);
          screen.position.set(sl * 1.45, 1.25, -d / 2 + 1.49);
          gfInterior.add(slot, screen);
        }
        addSofa(gfInterior, -w * 0.28, 0.09, d * 0.25, Math.PI / 2, true);
        addSofa(gfInterior, w * 0.28, 0.09, d * 0.25, -Math.PI / 2, true);
        gfInterior.add(mainTable, secondTable);
      } else if (lower.includes('склад') || lower.includes('порт') || lower.includes('мастерская') || lower.includes('автосалон')) {
        for (let sx = -1; sx <= 1; sx += 2) {
          const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.5, d * 0.52), chromeMat);
          shelf.position.set(sx * (w * 0.34), 1.3, -d * 0.08);
          gfInterior.add(shelf);
        }
        const desk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.98, 1.0), counterMat);
        desk.position.set(0, 0.52, -d * 0.28);
        const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), counterMat);
        crate1.position.set(-w * 0.16, 0.6, d * 0.12);
        const crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), goldMat);
        crate2.position.set(w * 0.18, 0.5, d * 0.16);
        gfInterior.add(desk, crate1, crate2);
      } else {
        // Cafe / Diner / Motel / Plaza
        const barCounter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 1.05, 0.95), counterMat);
        barCounter.position.set(0, 0.55, -d * 0.26);
        addTableAndChairs(gfInterior, -w * 0.26, 0.09, d * 0.15, 0);
        addTableAndChairs(gfInterior, w * 0.26, 0.09, d * 0.15, 0);
        addSofa(gfInterior, -w * 0.32, 0.09, -d * 0.06, Math.PI / 2, true);
        addTvUnit(gfInterior, w * 0.32, 0.09, -d * 0.2, -Math.PI / 2);
        addPottedPlant(gfInterior, w * 0.38, 0.09, d * 0.32);
        gfInterior.add(barCounter);
      }
    } else {
      // Skyscraper Ground Floor Lobby (keep center & left stair path open!)
      const reception = new THREE.Mesh(new THREE.BoxGeometry(Math.min(5.0, w * 0.24), 1.05, 1.15), counterMat);
      reception.position.set(w * 0.15, 0.55, -d * 0.22);
      const rug = new THREE.Mesh(rugGeo, rugWarmMat);
      rug.scale.set(1.6, 1, 1.4);
      rug.position.set(w * 0.14, 0.11, d * 0.1);
      addSofa(gfInterior, w * 0.34, 0.09, d * 0.1, -Math.PI / 2, false);
      addPottedPlant(gfInterior, w * 0.38, 0.09, -d * 0.34);
      addPottedPlant(gfInterior, -w * 0.05, 0.09, -d * 0.34);
      const elev = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.75, 0.24), elevatorMat);
      elev.position.set(w * 0.15, 1.4, -d / 2 + wallT + 0.12);
      gfInterior.add(reception, rug, elev);
    }

    bGroup.add(
      backWall,
      leftWall,
      rightWall,
      frontL,
      frontR,
      lintel,
      postL,
      postR,
      threshold,
      floor,
      gfInterior
    );

    // Storefront Signboard over the entrance (bright, category-coded for interactive shops!)
    const SHOP_VISUALS: Record<ShopType, { hex: number; bg: string; fg: string; prefix: string }> = {
      weapons: { hex: 0xf97316, bg: '#ea580c', fg: '#ffffff', prefix: 'ОРУЖИЕ' },
      clothing: { hex: 0xa855f7, bg: '#7e22ce', fg: '#ffffff', prefix: 'ОДЕЖДА' },
      barber: { hex: 0x06b6d4, bg: '#0e7490', fg: '#ffffff', prefix: 'БАРБЕР' },
      food: { hex: 0x22c55e, bg: '#15803d', fg: '#ffffff', prefix: 'ЕДА 24/7' },
      pharmacy: { hex: 0xf43f5e, bg: '#be123c', fg: '#ffffff', prefix: 'АПТЕКА +' },
      dealer: { hex: 0x38bdf8, bg: '#0369a1', fg: '#ffffff', prefix: 'АВТОСАЛОН' },
      gym: { hex: 0xf59e0b, bg: '#b45309', fg: '#fef3c7', prefix: 'КАЧАЛКА' },
      grocery: { hex: 0x10b981, bg: '#047857', fg: '#ffffff', prefix: 'ПРОДУКТЫ' },
    };
    const sv = serviceType ? SHOP_VISUALS[serviceType] : null;
    const signText = sv ? `${sv.prefix} • ${label.toUpperCase()}` : label.toUpperCase();
    const signTex = createSignTexture(
      signText,
      sv ? sv.bg : style === 'skyscraper' ? '#0f172a' : style === 'commercial' ? '#18181b' : '#451a03',
      sv ? sv.fg : style === 'skyscraper' ? '#38bdf8' : '#fbbf24'
    );
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(w * 0.85, sv ? 11.2 : 8.5), sv ? 1.85 : 1.4, 0.3),
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: 0xffffff,
        emissiveMap: signTex,
        emissiveIntensity: sv ? 0.72 : 0.45,
      })
    );
    signMesh.position.set(0, gfH + (sv ? 1.15 : 0.8), d / 2 + 0.25);

    // Unmistakable Exterior Shop Pad, Vertical Side Blade Sign & Rooftop Rotating Beacon
    if (sv) {
      const extRingOuter = new THREE.Mesh(
        new THREE.RingGeometry(1.4, 1.85, 24),
        new THREE.MeshBasicMaterial({ color: sv.hex, side: THREE.DoubleSide })
      );
      extRingOuter.rotation.x = -Math.PI / 2;
      extRingOuter.position.set(0, 0.14, d / 2 + 1.85);

      const extRingInner = new THREE.Mesh(
        new THREE.CircleGeometry(1.4, 24),
        new THREE.MeshBasicMaterial({ color: sv.hex, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
      );
      extRingInner.rotation.x = -Math.PI / 2;
      extRingInner.position.set(0, 0.13, d / 2 + 1.85);

      const doorBeacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshBasicMaterial({ color: sv.hex })
      );
      doorBeacon.position.set(0, 2.35, d / 2 + 1.85);
      shopBeacons.push(doorBeacon);

      const sideSignTex = createSignTexture(sv.prefix, sv.bg, sv.fg);
      const bladeSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.45, 3.8),
        new THREE.MeshBasicMaterial({ map: sideSignTex })
      );
      bladeSign.position.set(w / 2 + 0.35, gfH + 1.3, d / 2 + 1.45);
      const bladeSignL = bladeSign.clone();
      bladeSignL.position.x = -w / 2 - 0.35;

      const mastH = 6.5;
      const roofMast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, mastH, 8),
        new THREE.MeshBasicMaterial({ color: sv.hex })
      );
      roofMast.position.set(0, h + mastH / 2 + 0.6, 0);

      const roofDiamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.35, 0),
        new THREE.MeshBasicMaterial({ color: sv.hex })
      );
      roofDiamond.position.set(0, h + mastH + 1.9, 0);
      shopBeacons.push(roofDiamond);

      const roofRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.16, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      roofRing.position.set(0, h + mastH + 1.9, 0);
      shopBeacons.push(roofRing);

      bGroup.add(extRingOuter, extRingInner, doorBeacon, bladeSign, bladeSignL, roofMast, roofDiamond, roofRing);
    }

    // Upper Storey Group (hides cleanly when player walks inside!)
    const upperGroup = new THREE.Group();
    const skyFloorGroups: { minY: number; group: THREE.Group }[] = [];
    const stairs: InteriorStair[] = [];
    let stairCutout: { minX: number; maxX: number; minZ: number; maxZ: number } | undefined;

    if (style === 'skyscraper') {
      // Multi-Story Walkable Interior Floors (Floor 2 at y=4.0, Floor 3 at y=8.0) + Staircases & Furnished Apartments!
      const innerLeft = -w / 2 + wallT;
      const stair1MinLx = innerLeft + 0.3;
      const stair1MaxLx = innerLeft + 2.5;
      const stair2MinLx = innerLeft + 2.8;
      const stair2MaxLx = innerLeft + 5.0;
      const stairZSouth = 3.6;
      const stairZNorth = -3.6;

      stairCutout = {
        minX: x + innerLeft + 0.1,
        maxX: x + stair2MaxLx + 0.2,
        minZ: z + stairZNorth - 0.1,
        maxZ: z + stairZSouth + 0.1,
      };

      // World-space stair ramp data shifted to building elevation baseY
      stairs.push(
        {
          minX: x + stair1MinLx - 0.25,
          maxX: x + stair1MaxLx + 0.25,
          minZ: z + stairZNorth - 0.2,
          maxZ: z + stairZSouth + 0.2,
          zStart: z + stairZSouth,
          zEnd: z + stairZNorth,
          yStart: baseY,
          yEnd: baseY + 4.0,
        },
        {
          minX: x + stair2MinLx - 0.25,
          maxX: x + stair2MaxLx + 0.25,
          minZ: z + stairZNorth - 0.2,
          maxZ: z + stairZSouth + 0.2,
          zStart: z + stairZNorth,
          zEnd: z + stairZSouth,
          yStart: baseY + 4.0,
          yEnd: baseY + 8.0,
        }
      );

      // Build stepped visual staircase 1->2 inside Ground Floor
      const steps = 12;
      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps;
        const stepMesh = new THREE.Mesh(
          new THREE.BoxGeometry(stair1MaxLx - stair1MinLx, 0.35, 7.2 / steps + 0.12),
          stairMat
        );
        stepMesh.position.set(
          (stair1MinLx + stair1MaxLx) / 2,
          t * 4.0 - 0.16,
          stairZSouth + (stairZNorth - stairZSouth) * t
        );
        gfInterior.add(stepMesh);
      }

      // Build Upper Skyscraper Floors (Floor 2 at y=4.0, Floor 3 at y=8.0)
      const hallDividerLx = innerLeft + 5.7;
      const aptCenterLx = (hallDividerLx + (w / 2 - wallT)) * 0.5;
      const aptW = w / 2 - wallT - hallDividerLx - 0.4;
      const aptD = (d - wallT * 2 - 0.5) * 0.5;

      const buildUpperFloor = (floorY: number, floorNum: 2 | 3) => {
        const fg = new THREE.Group();

        // Floor Slab split around Stairwell Cutout so stairs pass cleanly without clipping!
        const rightSlabXStart = stair2MaxLx + 0.2;
        const rightSlabW = w / 2 - wallT - rightSlabXStart;
        const rightSlab = new THREE.Mesh(
          new THREE.BoxGeometry(rightSlabW, 0.24, d - wallT * 2),
          woodFloorMat
        );
        rightSlab.position.set((rightSlabXStart + (w / 2 - wallT)) / 2, floorY - 0.12, 0);
        rightSlab.receiveShadow = true;

        const northLandingD = (d / 2 - wallT) - (-stairZNorth);
        const northLanding = new THREE.Mesh(
          new THREE.BoxGeometry(rightSlabXStart - innerLeft, 0.24, Math.max(0.6, northLandingD)),
          interiorFloorMat
        );
        northLanding.position.set(
          (innerLeft + rightSlabXStart) / 2,
          floorY - 0.12,
          (-d / 2 + wallT + stairZNorth) / 2
        );

        const southLandingD = (d / 2 - wallT) - stairZSouth;
        const southLanding = new THREE.Mesh(
          new THREE.BoxGeometry(rightSlabXStart - innerLeft, 0.24, Math.max(0.6, southLandingD)),
          interiorFloorMat
        );
        southLanding.position.set(
          (innerLeft + rightSlabXStart) / 2,
          floorY - 0.12,
          (d / 2 - wallT + stairZSouth) / 2
        );
        fg.add(rightSlab, northLanding, southLanding);

        // Floor Outer Perimeter Walls (shortened side walls avoid coplanar corner flickering!)
        const fWallH = 3.85;
        const fSideD = Math.max(0.5, d - wallT * 2);
        const fBack = new THREE.Mesh(new THREE.BoxGeometry(w, fWallH, wallT), interiorWallMat);
        fBack.position.set(0, floorY + fWallH / 2, -d / 2 + wallT / 2);
        const fLeft = new THREE.Mesh(new THREE.BoxGeometry(wallT, fWallH, fSideD), interiorWallMat);
        fLeft.position.set(-w / 2 + wallT / 2, floorY + fWallH / 2, 0);
        const fRight = new THREE.Mesh(new THREE.BoxGeometry(wallT, fWallH, fSideD), interiorWallMat);
        fRight.position.set(w / 2 - wallT / 2, floorY + fWallH / 2, 0);
        const fFront = new THREE.Mesh(new THREE.BoxGeometry(w, fWallH, wallT), glassPaneMat);
        fFront.position.set(0, floorY + fWallH / 2, d / 2 - wallT / 2);
        fg.add(fBack, fLeft, fRight, fFront);

        // Stairwell safety railings along right edge of stair 2->3 cutout
        const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 7.2), railMat);
        railBar.position.set(stair2MaxLx + 0.15, floorY + 0.5, 0);
        fg.add(railBar);

        // On Floor 2, also build Stair 2->3 treads going up to Floor 3!
        if (floorNum === 2) {
          for (let s = 0; s < steps; s++) {
            const t = (s + 0.5) / steps;
            const stepMesh = new THREE.Mesh(
              new THREE.BoxGeometry(stair2MaxLx - stair2MinLx, 0.35, 7.2 / steps + 0.12),
              stairMat
            );
            stepMesh.position.set(
              (stair2MinLx + stair2MaxLx) / 2,
              floorY + t * 4.0 - 0.16,
              stairZNorth + (stairZSouth - stairZNorth) * t
            );
            fg.add(stepMesh);
          }
        }

        // Partition Wall between Apartment A (North, -Z) and Apartment B (South, +Z)
        const midPartition = new THREE.Mesh(new THREE.BoxGeometry(aptW, 3.2, 0.28), aptWallMat);
        midPartition.position.set(aptCenterLx, floorY + 1.6, 0);
        fg.add(midPartition);

        // Hallway partition segments along hallDividerLx (leaving 2 wide 3.0m doorways!)
        const doorCenterN = -d * 0.24;
        const doorCenterS = d * 0.24;
        const midHallSegment = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 3.2, Math.max(1.2, doorCenterS - doorCenterN - 3.0)),
          aptWallMat
        );
        midHallSegment.position.set(hallDividerLx, floorY + 1.6, 0);
        fg.add(midHallSegment);

        // Register colliders strictly for this floor height!
        const cMinY = baseY + floorY - 0.1;
        const cMaxY = baseY + floorY + 3.9;
        colliders.push(
          {
            minX: x + stair2MaxLx + 0.05,
            maxX: x + stair2MaxLx + 0.28,
            minZ: z + stairZNorth,
            maxZ: z + stairZSouth,
            height: cMaxY,
            minY: cMinY,
            maxY: cMaxY,
            kind: 'building',
          },
          {
            minX: x + hallDividerLx - 0.2,
            maxX: x + w / 2 - wallT,
            minZ: z - 0.2,
            maxZ: z + 0.2,
            height: cMaxY,
            minY: cMinY,
            maxY: cMaxY,
            kind: 'building',
          },
          {
            minX: x + hallDividerLx - 0.18,
            maxX: x + hallDividerLx + 0.18,
            minZ: z + doorCenterN + 1.5,
            maxZ: z + doorCenterS - 1.5,
            height: cMaxY,
            minY: cMinY,
            maxY: cMaxY,
            kind: 'building',
          }
        );

        // Furnish Apartment A (North) and Apartment B (South)
        addApartmentFurnishing(fg, aptCenterLx, floorY, -aptD * 0.52, aptW, aptD, false);
        addApartmentFurnishing(fg, aptCenterLx, floorY, aptD * 0.52, aptW, aptD, true);

        // Apartment Doorways glow strips & Floor Badge
        const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 2.2), doorGlowMat);
        d1.position.set(hallDividerLx, floorY + 0.04, doorCenterN);
        const d2 = d1.clone();
        d2.position.z = doorCenterS;
        fg.add(d1, d2);

        fg.visible = false;
        bGroup.add(fg);
        skyFloorGroups.push({ minY: baseY + floorY - 1.0, group: fg });
      };

      buildUpperFloor(4.0, 2);
      buildUpperFloor(8.0, 3);

      // Exterior Skyscraper Tower Shell (shown when outside; 0.04m seam gap prevents coplanar z-fighting)
      const upperH = Math.max(4.0, h - gfH - 0.04);
      const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), bodyMat);
      upperBody.position.y = gfH + 0.04 + upperH / 2;
      upperBody.castShadow = true;
      upperBody.receiveShadow = true;
      upperGroup.add(upperBody);

      const crownH = 3.2;
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, crownH, d * 0.72), trimMat);
      crown.position.y = h + crownH / 2 - 0.08;
      crown.castShadow = true;
      upperGroup.add(crown);

      const spireMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 6, 8), trimMat);
      spireMesh.position.y = h + crownH + 2.9;
      upperGroup.add(spireMesh);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.45, 2.6), trimMat);
      canopy.position.set(0, gfH + 0.1, d / 2 + 1.25);
      upperGroup.add(canopy);
      upperGroup.add(signMesh);
    } else if (style === 'commercial') {
      const upperH = Math.max(2.0, h - gfH - 0.04);
      const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), bodyMat);
      upperBody.position.y = gfH + 0.04 + upperH / 2;
      upperBody.castShadow = true;
      upperBody.receiveShadow = true;
      upperGroup.add(upperBody);

      const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.65, 1.0, d + 0.65), roofMat);
      parapet.position.y = h + 0.36;
      upperGroup.add(parapet);

      const awningMat = new THREE.MeshStandardMaterial({
        color: accentColor ?? 0xf59e0b,
        roughness: 0.45,
        emissive: accentColor ?? 0xf59e0b,
        emissiveIntensity: 0.35,
      });
      const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.5, 2.2), awningMat);
      awning.position.set(0, gfH - 0.1, d / 2 + 1.12);
      upperGroup.add(awning);
      upperGroup.add(signMesh);
    } else {
      const upperH = Math.max(2.0, h - gfH - 0.04);
      const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), bodyMat);
      upperBody.position.y = gfH + 0.04 + upperH / 2;
      upperBody.castShadow = true;
      upperGroup.add(upperBody);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(w, d) * 0.76, 3.4, 4),
        terracottaMat
      );
      roof.position.y = h + 1.7;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      upperGroup.add(roof);
      upperGroup.add(signMesh);
    }

    bGroup.add(upperGroup);
    group.add(bGroup);

    // Register 5 physical outer wall colliders + ground-floor vehicle blocker + upper-floor front glass collider
    colliders.push(
      { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z - d / 2 + wallT, height: baseY + h, minY: baseY - 1.5, maxY: baseY + h, kind: 'building' },
      { minX: x - w / 2, maxX: x - w / 2 + wallT, minZ: z - d / 2, maxZ: z + d / 2, height: baseY + h, minY: baseY - 1.5, maxY: baseY + h, kind: 'building' },
      { minX: x + w / 2 - wallT, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, height: baseY + h, minY: baseY - 1.5, maxY: baseY + h, kind: 'building' },
      { minX: x - w / 2, maxX: x - doorW / 2, minZ: z + d / 2 - wallT, maxZ: z + d / 2, height: baseY + h, minY: baseY - 1.5, maxY: baseY + h, kind: 'building' },
      { minX: x + doorW / 2, maxX: x + w / 2, minZ: z + d / 2 - wallT, maxZ: z + d / 2, height: baseY + h, minY: baseY - 1.5, maxY: baseY + h, kind: 'building' },
      { minX: x - doorW / 2, maxX: x + doorW / 2, minZ: z + d / 2 - wallT, maxZ: z + d / 2, height: baseY + gfH, minY: baseY - 1.0, maxY: baseY + gfH, kind: 'vehicleOnly' }
    );
    if (style === 'skyscraper') {
      colliders.push({
        minX: x - doorW / 2,
        maxX: x + doorW / 2,
        minZ: z + d / 2 - wallT,
        maxZ: z + d / 2,
        height: baseY + h,
        minY: baseY + gfH,
        maxY: baseY + h,
        kind: 'building',
      });
    }

    buildings.push({
      id,
      name: label,
      minX: x - w / 2 + 0.3,
      maxX: x + w / 2 - 0.3,
      minZ: z - d / 2 + 0.3,
      maxZ: z + d / 2 - 0.2,
      centerX: x,
      centerZ: z,
      serviceType,
      isSkyscraper: style === 'skyscraper',
      group: bGroup,
      gfInterior,
      upperGroup,
      skyFloorGroups: style === 'skyscraper' ? skyFloorGroups : undefined,
      stairs: style === 'skyscraper' ? stairs : undefined,
      stairCutout,
    });
  };

  // Downtown Skyscrapers
  addEnterableBuilding(-16, -96, 22, 22, 46, 'skyscraper', 'Башня Лос-Пальма');
  addEnterableBuilding(16, -96, 20, 22, 54, 'skyscraper', 'Офис-Центр');
  addEnterableBuilding(0, -64, 28, 20, 38, 'skyscraper', 'Корпорация Альфа');
  addEnterableBuilding(-96, -96, 22, 20, 32, 'skyscraper', 'Небоскрёб Запад');
  addEnterableBuilding(-64, -64, 22, 22, 26, 'commercial', 'ТЦ Плаза', 0xa855f7, 'clothing');
  addEnterableBuilding(96, -96, 22, 22, 28, 'skyscraper', 'Бизнес Холл');
  addEnterableBuilding(64, -64, 20, 22, 18, 'commercial', 'Автосалон', 0x0ea5e9, 'dealer');

  // Mid-city Commercial Strip (incl. Clothing Stores, Barber Shops & Ammu-Nation!)
  addEnterableBuilding(-16, -16, 22, 18, 20, 'commercial', 'Центральный Банк', 0xf59e0b);
  addEnterableBuilding(18, -16, 16, 14, 9.5, 'commercial', 'Барбершоп Old Reece', 0x06b6d4, 'barber');
  addEnterableBuilding(-16, 16, 18, 16, 10.5, 'commercial', 'Одежда Binco', 0xa855f7, 'clothing');
  addEnterableBuilding(18, 16, 20, 20, 28, 'skyscraper', 'Отель Пальма');
  addEnterableBuilding(-96, -16, 22, 20, 14, 'commercial', 'Качалка Titan', 0xf59e0b, 'gym');
  addEnterableBuilding(-64, 16, 20, 18, 11, 'commercial', 'Амуниция Центр', 0xf97316, 'weapons');

  // Grove Heights Residential
  addEnterableBuilding(64, -14, 14, 12, 6.2, 'house', 'Дом Гроув №1');
  addEnterableBuilding(96, -14, 15, 13, 6.5, 'house', 'Дом Гроув №2');
  addEnterableBuilding(64, 16, 14, 12, 6.0, 'house', 'База Гроув-Хайтс');
  addEnterableBuilding(96, 16, 14, 12, 6.8, 'house', 'Вилла Восток');
  addEnterableBuilding(64, 64, 14, 12, 6.2, 'house', 'Дом Парковый');
  addEnterableBuilding(96, 64, 15, 12, 6.5, 'house', 'Коттедж №6');
  addEnterableBuilding(64, 96, 14, 12, 6.0, 'house', 'Дом у Пляжа');
  addEnterableBuilding(96, 96, 15, 12, 7.0, 'house', 'Убежище');

  // West Boulevard Commercial + Barber & Boutique
  addEnterableBuilding(-96, 64, 22, 16, 10, 'commercial', 'Мотель Солнце', 0xeab308);
  addEnterableBuilding(-64, 64, 18, 14, 10.5, 'commercial', 'Бутик SubUrban', 0xc084fc, 'clothing');
  addEnterableBuilding(-96, 96, 16, 14, 9.5, 'commercial', 'Парикмахерская Стиль', 0x22d3ee, 'barber');
  addEnterableBuilding(-64, 96, 20, 16, 9, 'commercial', 'Закусочная 24/7', 0x22c55e, 'food');

  // Outer perimeter blocks of Central City
  addEnterableBuilding(-156, -80, 18, 28, 16, 'commercial', 'Склад Запад', 0xef4444);
  addEnterableBuilding(-156, 0, 18, 26, 12, 'commercial', 'Автомойка Марка', 0x06b6d4);
  // Iconic neon sign on Mark's Car Wash so players spot it easily from downtown streets
  const washSignMat = new THREE.MeshBasicMaterial({ map: createSignTexture('АВТОМОЙКА', '#06b6d4', '#083344') });
  const washSign = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.2, 0.45), washSignMat);
  washSign.position.set(-147, terrainHeightAt(-156, 0) + 13.4, 0);
  washSign.rotation.y = Math.PI / 2;
  group.add(washSign);
  addEnterableBuilding(-156, 80, 16, 20, 7.5, 'house', 'Бунгало Запад');
  addEnterableBuilding(152, -80, 16, 22, 14, 'commercial', 'Аптека Восток', 0xf43f5e, 'pharmacy');
  addEnterableBuilding(152, 0, 15, 18, 6.5, 'house', 'Дом Восток №1');
  addEnterableBuilding(152, 80, 15, 18, 6.5, 'house', 'Дом Восток №2');
  addEnterableBuilding(-80, -156, 28, 16, 24, 'skyscraper', 'Северный Холл');
  addEnterableBuilding(0, -156, 30, 18, 34, 'skyscraper', 'Особняк Мэрии');
  addEnterableBuilding(80, -156, 24, 16, 15, 'commercial', 'Казино Роял', 0x22c55e);

  // City 2: San Verde (Northwest Coastal City)
  addEnterableBuilding(-250, -158, 18, 20, 20, 'commercial', 'Казино Сан-Верде', 0x22c55e);
  addEnterableBuilding(-172, -158, 18, 16, 11, 'commercial', 'Оружейный Арсенал', 0xf97316, 'weapons');
  addEnterableBuilding(-250, -82, 16, 14, 9.5, 'commercial', 'Барбершоп Верде', 0x06b6d4, 'barber');
  addEnterableBuilding(-172, -82, 18, 16, 15, 'commercial', 'Мотель Верде', 0xf59e0b);

  // City 3: Bayside Marina Town (Northeast Seaside)
  addEnterableBuilding(224, -158, 18, 16, 11, 'commercial', 'Бутик Бэйсайд', 0xa855f7, 'clothing');
  addEnterableBuilding(152, -158, 18, 18, 14, 'commercial', 'Яхт-клуб Марина', 0x3b82f6);
  addEnterableBuilding(224, -82, 16, 14, 7.2, 'house', 'Вилла Бэйсайд');

  // City 4 / Port San Marco (Southeast Cargo Harbor)
  addEnterableBuilding(224, 80, 20, 20, 13, 'commercial', 'Склад Порта №1', 0xef4444);
  addEnterableBuilding(224, 152, 18, 16, 10, 'commercial', 'Диспетчерская Порта', 0x06b6d4);
  addEnterableBuilding(420, 180, 22, 20, 14, 'commercial', 'Логистика Порта', 0x3b82f6);
  addEnterableBuilding(640, 160, 24, 22, 15, 'commercial', 'Таможенный Склад', 0xef4444);

  // Region 5: Beverly Woods (Wealthy White Villa Suburb & Luxury Estates, NW Highlands)
  const addPool = (px: number, pz: number) => {
    const py = terrainHeightAt(px, pz);
    const pRim = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 6), pillowMat);
    pRim.position.set(px, py + 0.08, pz);
    const pWat = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 5.2), waterMat);
    pWat.position.set(px, py + 0.09, pz);
    group.add(pRim, pWat);
  };
  addEnterableBuilding(-650, -640, 20, 16, 8.5, 'house', 'Белая Вилла №1');
  addPool(-650, -622);
  addEnterableBuilding(-440, -640, 22, 16, 9.0, 'house', 'Поместье Вудс');
  addPool(-440, -622);
  addEnterableBuilding(-650, -450, 20, 16, 8.5, 'house', 'Белая Вилла №2');
  addPool(-650, -432);
  addEnterableBuilding(-440, -450, 22, 16, 9.2, 'house', 'Вилла Хиллс');
  addPool(-440, -432);
  addEnterableBuilding(-380, -370, 18, 16, 11, 'commercial', 'Бутик Rodeo Elite', 0xa855f7, 'clothing');
  addEnterableBuilding(-650, -370, 18, 14, 10, 'commercial', 'Салон Люкс', 0x22d3ee, 'barber');
  addEnterableBuilding(-460, -370, 24, 20, 34, 'skyscraper', 'Башня Беверли');

  // Region 6: Neo-City East (Second Wealthy Megapolis & High-Rise Downtown, NE)
  addEnterableBuilding(410, -630, 24, 22, 58, 'skyscraper', 'Небоскрёб Алмаз');
  addEnterableBuilding(490, -630, 24, 22, 66, 'skyscraper', 'Башня Миллениум');
  addEnterableBuilding(640, -630, 26, 22, 52, 'skyscraper', 'Корпорация Зенит');
  addEnterableBuilding(410, -440, 24, 20, 46, 'skyscraper', 'Гранд Отель Ист');
  addEnterableBuilding(490, -440, 24, 22, 42, 'skyscraper', 'Бизнес-Сити Ист');
  addEnterableBuilding(640, -440, 24, 20, 24, 'commercial', 'Казино Империал', 0xfacc15);
  addEnterableBuilding(410, -370, 18, 16, 11, 'commercial', 'Бутик Нео-Люкс', 0xc084fc, 'clothing');
  addEnterableBuilding(640, -370, 20, 18, 12, 'commercial', 'Амуниция Ист', 0xf97316, 'weapons');
  addEnterableBuilding(490, -250, 18, 16, 10, 'commercial', 'Барбер Ист-Сити', 0x06b6d4, 'barber');

  // Region 7: South Quarter / Ghetto (Low-Income Old Blocks & Workshops — cleanly inside street blocks!)
  addEnterableBuilding(80, 510, 18, 14, 11, 'commercial', 'Общежитие Юг', 0xef4444);
  addEnterableBuilding(170, 510, 18, 14, 10, 'commercial', 'Ломбард Гетто', 0xf59e0b);
  addEnterableBuilding(80, 700, 18, 16, 9.5, 'commercial', 'Авторазборка', 0x0ea5e9, 'dealer');
  addEnterableBuilding(170, 700, 18, 16, 10, 'commercial', 'Тир Подполье', 0xf97316, 'weapons');
  addEnterableBuilding(400, 510, 18, 14, 8.5, 'house', 'Барак Юг №1');
  addEnterableBuilding(490, 510, 18, 14, 10, 'commercial', 'Закусочная Депо', 0x22c55e, 'food');
  addEnterableBuilding(400, 700, 18, 14, 8.5, 'house', 'Старый Дом Юг');
  addEnterableBuilding(490, 700, 16, 14, 9, 'commercial', 'Стрижка Эконом', 0x22d3ee, 'barber');

  // Region 8: Villages "Тихие Пруды" (SW) & "Ольховка" (North Valley) with Barns & Hay Bales
  addEnterableBuilding(-650, 500, 15, 13, 6.2, 'house', 'Деревня: Дом Фермера');
  addEnterableBuilding(-650, 680, 18, 15, 9.5, 'commercial', 'Фермерский Амбар', 0xd97706);
  addEnterableBuilding(-420, 680, 18, 14, 8.5, 'commercial', 'Сельмаг Тихие Пруды', 0x22c55e, 'food');
  addEnterableBuilding(-380, 495, 15, 13, 6.4, 'house', 'Хутор у Озера');
  addEnterableBuilding(-730, 500, 16, 14, 8.5, 'commercial', 'Одежда Сельпо', 0xa855f7, 'clothing');
  addEnterableBuilding(-80, -640, 15, 13, 6.4, 'house', 'Ольховка: Изба №1');
  addEnterableBuilding(80, -640, 15, 13, 6.4, 'house', 'Ольховка: Изба №2');
  addEnterableBuilding(-80, -490, 17, 14, 8.8, 'commercial', 'Деревенская Лавка', 0x22c55e, 'food');
  addEnterableBuilding(80, -490, 16, 13, 8.5, 'commercial', 'Сельская Цирюльня', 0x06b6d4, 'barber');

  // Detailed Grocery Stores («Продуктовые магазины 24/7» across all major island districts!)
  addEnterableBuilding(-16, 160, 14, 12, 8.2, 'commercial', 'Пальма Фреш 24/7', 0x10b981, 'grocery');
  addEnterableBuilding(274, -158, 16, 14, 8.5, 'commercial', 'Маркет Бэйсайд', 0x10b981, 'grocery');
  addEnterableBuilding(410, -256, 16, 12, 9.0, 'commercial', 'Супермаркет Нео', 0x10b981, 'grocery');
  addEnterableBuilding(-110, 510, 16, 14, 8.2, 'commercial', 'Гастроном Юг', 0x10b981, 'grocery');
  addEnterableBuilding(-380, -256, 16, 12, 8.8, 'commercial', 'Эко-Маркет Верде', 0x10b981, 'grocery');

  // Hay Bales around Village Farms
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.92 });
  const hayGeo = new THREE.CylinderGeometry(0.9, 0.9, 1.4, 12);
  hayGeo.rotateZ(Math.PI / 2);
  for (const [hx, hz] of [
    [-625, 675], [-622, 678], [-628, 678],
    [-105, -635], [-102, -638], [104, -635],
  ]) {
    const bale = new THREE.Mesh(hayGeo, hayMat);
    bale.position.set(hx, 0.9, hz);
    bale.castShadow = true;
    detailGroup.add(bale);
  }

  // 5. Stunt Ramps
  const rampMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55, metalness: 0.15 });
  const rampSideMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 });
  const addRamp = (x: number, z: number, width: number, length: number, height: number, yaw: number) => {
    const baseY = terrainHeightAt(x, z);
    const rGroup = new THREE.Group();
    rGroup.position.set(x, baseY, z);
    rGroup.rotation.y = yaw;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, height);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    geo.translate(-length / 2, 0, -width / 2);
    const rampMesh = new THREE.Mesh(geo, [rampMat, rampSideMat]);
    rampMesh.rotation.y = -Math.PI / 2;
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    rGroup.add(rampMesh);
    group.add(rGroup);

    ramps.push({ x, z, width, length, height, yaw, baseY });
  };

  // Beachfront promenade stunt ramp + countryside dirt stunt jumps!
  addRamp(18, 146, 7.5, 12, 3.0, Math.PI / 2);
  addRamp(-1280, -320, 8.0, 13, 2.8, 0);
  addRamp(-420, 1120, 8.0, 13, 2.8, Math.PI / 2);

  // === Beachfront Skate Park «Скейт-парк Санта-Пальма» (x: -104..-56, z: 142..182, zero road overlap!) ===
  {
    const spX = -80;
    const spZ = 162;
    const spBaseY = terrainHeightAt(spX, spZ);
    const spGroup = new THREE.Group();
    spGroup.position.set(0, spBaseY, 0);
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.78, metalness: 0.04 });
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.55, metalness: 0.12 });
    const copingMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.5 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.25, metalness: 0.8 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const deckWoodMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.65 });

    // Main concrete slab
    const slab = new THREE.Mesh(new THREE.BoxGeometry(48, 0.22, 40), concreteMat);
    slab.position.set(spX, 0.08, spZ);
    slab.receiveShadow = true;
    spGroup.add(slab);

    // Colorful perimeter curb stripe
    const northStripe = new THREE.Mesh(new THREE.BoxGeometry(48, 0.26, 0.65), apronMat);
    northStripe.position.set(spX, 0.1, spZ - 19.7);
    const southStripe = new THREE.Mesh(new THREE.BoxGeometry(48, 0.26, 0.65), apronMat);
    southStripe.position.set(spX, 0.1, spZ + 19.7);
    const westStripe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.26, 40), apronMat);
    westStripe.position.set(spX - 23.7, 0.1, spZ);
    const eastStripe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.26, 40), apronMat);
    eastStripe.position.set(spX + 23.7, 0.1, spZ);
    spGroup.add(northStripe, southStripe, westStripe, eastStripe);

    // Center painted skate court ring
    const courtLine = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.1, 32), apronMat);
    courtLine.rotation.x = -Math.PI / 2;
    courtLine.position.set(spX, 0.205, spZ + 11.5);
    spGroup.add(courtLine);

    // Entrance Arch Sign facing boulevard z=120
    const archPillarGeo = new THREE.BoxGeometry(0.7, 5.2, 0.7);
    const leftP = new THREE.Mesh(archPillarGeo, wallMat);
    leftP.position.set(spX - 5.2, 2.6, spZ - 19.2);
    leftP.castShadow = true;
    const rightP = new THREE.Mesh(archPillarGeo, wallMat);
    rightP.position.set(spX + 5.2, 2.6, spZ - 19.2);
    rightP.castShadow = true;
    const signTex = createSignTexture('СКЕЙТ-ПАРК · СКЕЙТЫ', '#0284c7', '#fef08a');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 1.45, 0.48),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    signBoard.position.set(spX, 5.15, spZ - 19.2);
    spGroup.add(leftP, rightP, signBoard);
    colliders.push(
      { minX: spX - 5.55, maxX: spX - 4.85, minZ: spZ - 19.55, maxZ: spZ - 18.85, height: spBaseY + 5.2, minY: spBaseY, maxY: spBaseY + 5.2, kind: 'prop' },
      { minX: spX + 4.85, maxX: spX + 5.55, minZ: spZ - 19.55, maxZ: spZ - 18.85, height: spBaseY + 5.2, minY: spBaseY, maxY: spBaseY + 5.2, kind: 'prop' }
    );

    // Graffiti accent corner walls
    const artA = createSignTexture('LOS PALMA SKATE', '#be185d', '#fde047');
    const artB = createSignTexture('OLLIE · GRIND', '#0f766e', '#f8fafc');
    const wallW = new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.8, 0.55), new THREE.MeshBasicMaterial({ map: artA }));
    wallW.position.set(spX - 18.6, 1.4, spZ - 19.3);
    const wallE = new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.8, 0.55), new THREE.MeshBasicMaterial({ map: artB }));
    wallE.position.set(spX + 18.6, 1.4, spZ - 19.3);
    spGroup.add(wallW, wallE);
    colliders.push(
      { minX: spX - 23.35, maxX: spX - 13.85, minZ: spZ - 19.6, maxZ: spZ - 19.0, height: spBaseY + 2.8, minY: spBaseY, maxY: spBaseY + 2.8, kind: 'prop' },
      { minX: spX + 13.85, maxX: spX + 23.35, minZ: spZ - 19.6, maxZ: spZ - 19.0, height: spBaseY + 2.8, minY: spBaseY, maxY: spBaseY + 2.8, kind: 'prop' }
    );

    // West & East Facing Quarter-Pipes / Launch Ramps (rideable!)
    addRamp(-96, 162, 10, 9, 2.4, Math.PI / 2); // facing East +X
    addRamp(-64, 162, 10, 9, 2.4, -Math.PI / 2); // facing West -X
    // Coping decks behind quarter-pipes
    const qDeckW = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.4, 10.1), deckWoodMat);
    qDeckW.position.set(-101.9, 1.2, 162);
    qDeckW.castShadow = true;
    const qDeckE = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.4, 10.1), deckWoodMat);
    qDeckE.position.set(-58.1, 1.2, 162);
    qDeckE.castShadow = true;
    const copingW = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 10.2, 8), copingMat);
    copingW.rotation.x = Math.PI / 2;
    copingW.position.set(-91.5, 2.4, 162);
    const copingE = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 10.2, 8), copingMat);
    copingE.rotation.x = Math.PI / 2;
    copingE.position.set(-68.5, 2.4, 162);
    spGroup.add(qDeckW, qDeckE, copingW, copingE);

    // Center Funbox (up-ramp -> flat tabletop -> down-ramp)
    addRamp(-80, 152, 8.5, 6.0, 1.5, 0); // rises toward +Z
    addRamp(-80, 164, 8.5, 6.0, 1.5, Math.PI); // rises toward -Z
    const funboxTop = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.5, 6.0), deckWoodMat);
    funboxTop.position.set(-80, 0.75, 158);
    funboxTop.castShadow = true;
    funboxTop.receiveShadow = true;
    spGroup.add(funboxTop);
    const funTrim = new THREE.Mesh(new THREE.BoxGeometry(8.62, 0.16, 6.12), copingMat);
    funTrim.position.set(-80, 1.44, 158);
    spGroup.add(funTrim);

    // South Bank Ramp
    addRamp(-72, 174, 8.0, 6.5, 1.8, Math.PI);

    // Tubular Grind Rails (low rails skaters can pop over/alongside)
    const addGrindRail = (rx: number, rz: number, len: number, rotY = 0) => {
      const rg = new THREE.Group();
      rg.position.set(rx, 0.18, rz);
      rg.rotation.y = rotY;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, len, 10), railMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.y = 0.62;
      bar.castShadow = true;
      const legGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.62, 8);
      const l1 = new THREE.Mesh(legGeo, wallMat);
      l1.position.set(-len * 0.4, 0.31, 0);
      const l2 = new THREE.Mesh(legGeo, wallMat);
      l2.position.set(len * 0.4, 0.31, 0);
      rg.add(bar, l1, l2);
      spGroup.add(rg);
    };
    addGrindRail(-80, 158, 7.6, Math.PI / 2); // rail along funbox deck
    addGrindRail(-90, 174, 6.8, 0);
    addGrindRail(-80, 146.2, 6.2, 0);

    // Skate Park Bench seating on the ocean edge
    for (const bx of [-95, -65]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.48, 0.85), wallMat);
      bench.position.set(bx, 0.42, 179.4);
      bench.castShadow = true;
      spGroup.add(bench);
      colliders.push({ minX: bx - 2.1, maxX: bx + 2.1, minZ: 178.95, maxZ: 179.85, height: 0.9, kind: 'prop' });
    }

    // Bright floodlight poles at corners
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    for (const [lx, lz] of [[-102, 144], [-58, 144], [-102, 180], [-58, 180]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 7.2, 8), poleMat);
      pole.position.set(lx, 3.6, lz);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.6), lampMat);
      lamp.position.set(lx, 7.25, lz);
      spGroup.add(pole, lamp);
    }

    group.add(spGroup);
  }

  // 6. Multi-tier Instanced Palm Trees + Countryside Pine/Oak Trees across the 10x Island
  const palmLocations: [number, number][] = [];
  for (let x = -140; x <= 140; x += 28) {
    palmLocations.push([x, 134]);
  }
  for (const rz of [-130, -50, 30, 110]) {
    for (const rx of [-108, -28, 52, 132]) {
      palmLocations.push([rx, rz]);
    }
  }
  palmLocations.push([-20, 62], [20, 62], [-20, 98], [20, 98]);
  // Rich Beverly Woods & Neo-City East palms
  for (const x of [-620, -500, -400, 380, 470, 610]) {
    palmLocations.push([x, -580], [x, -410], [x, -340]);
  }

  const palmCount = palmLocations.length;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.44, 8.6, 10);
  trunkGeo.translate(0, 4.3, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78563c, roughness: 0.92 });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, palmCount);
  trunkInst.castShadow = true;

  const crownMat = new THREE.MeshStandardMaterial({ color: 0x3f8f3d, roughness: 0.76 });
  const crownGeo1 = new THREE.ConeGeometry(3.6, 1.4, 12);
  crownGeo1.translate(0, 8.7, 0);
  const crownInst1 = new THREE.InstancedMesh(crownGeo1, crownMat, palmCount);
  crownInst1.castShadow = true;

  const crownGeo2 = new THREE.ConeGeometry(2.6, 1.4, 12);
  crownGeo2.translate(0, 9.4, 0);
  const crownInst2 = new THREE.InstancedMesh(crownGeo2, crownMat, palmCount);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  palmLocations.forEach(([px, pz], idx) => {
    const scale = 0.85 + ((idx * 37) % 30) / 100;
    const ty = terrainHeightAt(px, pz) - 0.12;
    dummy.position.set(px, ty, pz);
    dummy.rotation.set(0, (idx * 1.1) % (Math.PI * 2), ((idx % 3) - 1) * 0.04);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    crownInst1.setMatrixAt(idx, dummy.matrix);
    dummy.rotation.y += 0.45;
    dummy.updateMatrix();
    crownInst2.setMatrixAt(idx, dummy.matrix);

    color.setHSL(0.3 + ((idx % 5) - 2) * 0.015, 0.48, 0.36);
    crownInst1.setColorAt(idx, color);
    crownInst2.setColorAt(idx, color);

    colliders.push({
      minX: px - 0.5,
      maxX: px + 0.5,
      minZ: pz - 0.5,
      maxZ: pz + 0.5,
      height: ty + 8,
      minY: ty - 1,
      maxY: ty + 8,
      kind: 'prop',
    });
  });
  trunkInst.computeBoundingSphere();
  crownInst1.computeBoundingSphere();
  crownInst2.computeBoundingSphere();
  group.add(trunkInst, crownInst1);
  detailGroup.add(crownInst2);

  // Countryside Pine Trees in Villages & Valley
  const pineCoords: [number, number][] = [
    [-690, 470], [-610, 470], [-710, 620], [-500, 635], [-360, 560], [-420, 470],
    [-160, -670], [-140, -520], [150, -660], [140, -510], [-210, -430], [210, -430],
    [-690, -520], [-690, -690], [690, -520],
  ];
  const pineTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.26, 0.38, 4.5, 8).translate(0, 2.25, 0),
    trunkMat,
    pineCoords.length
  );
  const pineTopInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(2.4, 7.2, 10).translate(0, 6.4, 0),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 }),
    pineCoords.length
  );
  pineCoords.forEach(([px, pz], idx) => {
    const ty = terrainHeightAt(px, pz) - 0.12;
    dummy.position.set(px, ty, pz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.setScalar(0.95 + (idx % 3) * 0.15);
    dummy.updateMatrix();
    pineTrunkInst.setMatrixAt(idx, dummy.matrix);
    pineTopInst.setMatrixAt(idx, dummy.matrix);
    colliders.push({ minX: px - 0.5, maxX: px + 0.5, minZ: pz - 0.5, maxZ: pz + 0.5, height: ty + 8, minY: ty - 1, maxY: ty + 8, kind: 'prop' });
  });
  pineTrunkInst.computeBoundingSphere();
  pineTopInst.computeBoundingSphere();
  group.add(pineTrunkInst, pineTopInst);

  // 7. Knockable Street Lamps with Overhang Arms & Glowing Ground Light Pools across all cities & highways
  const lampSpecs: { x: number; z: number; armDirX: number; armDirZ: number }[] = [];
  for (const rx of ROAD_COORDS) {
    for (let z = -150; z <= 110; z += 40) {
      if (!ROAD_COORDS.includes(z)) {
        lampSpecs.push({ x: rx - 9.2, z, armDirX: 1, armDirZ: 0 });
        lampSpecs.push({ x: rx + 9.2, z, armDirX: -1, armDirZ: 0 });
      }
    }
  }
  // Outer city avenues & South Quarter & Highway street lamps
  for (const rx of [-880, -560, -320, -215, 40, 120, 185, 240, 320, 560, 880]) {
    const isHw = rx === -880 || rx === -320 || rx === 320 || rx === 880;
    const off = isHw ? 12.2 : 9.6;
    for (let z = -760; z <= 760; z += isHw ? 95 : 110) {
      if (rx === 40 && z > 180 && z < 380) {
        lampSpecs.push({ x: 31.2, z, armDirX: 1, armDirZ: 0 });
        continue;
      }
      if (z > 192 && z < 370 && rx > -165 && rx < 285) continue;
      if (ALL_ROADS_Z.some((rz) => Math.abs(z - rz) < 16)) continue;
      lampSpecs.push({ x: rx - off, z, armDirX: 1, armDirZ: 0 });
    }
  }

  const poleGeo = new THREE.CylinderGeometry(0.1, 0.16, 6.2, 6);
  poleGeo.translate(0, 3.1, 0);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.45, metalness: 0.7 });
  const armGeo = new THREE.BoxGeometry(1.5, 0.14, 0.16);
  const hoodGeo = new THREE.BoxGeometry(0.75, 0.18, 0.42);
  const bulbGeo = new THREE.SphereGeometry(0.26, 8, 6);

  const streetLampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.25,
    roughness: 0.3,
  });

  // Soft Radial Ground Light Pool Texture (illuminates road & sidewalk around every intact lamp at night!)
  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = 128;
  poolCanvas.height = 128;
  const pCtx = poolCanvas.getContext('2d')!;
  const pGrad = pCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  pGrad.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
  pGrad.addColorStop(0.45, 'rgba(251, 191, 36, 0.42)');
  pGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 128, 128);
  const poolTex = new THREE.CanvasTexture(poolCanvas);
  poolTex.colorSpace = THREE.SRGBColorSpace;
  const streetLampPoolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const poolGeo = new THREE.PlaneGeometry(16, 16);

  const lampPosts: LampPost[] = [];
  lampSpecs.forEach(({ x: lx, z: lz, armDirX, armDirZ }) => {
    const lGroup = new THREE.Group();
    const ly = terrainHeightAt(lx, lz);
    lGroup.position.set(lx, ly, lz);
    const poleMesh = new THREE.Mesh(poleGeo, poleMat);

    const arm = new THREE.Mesh(armGeo, poleMat);
    arm.position.set(armDirX * 0.72, 6.1, armDirZ * 0.72);
    if (armDirZ !== 0) arm.rotation.y = Math.PI / 2;

    const hood = new THREE.Mesh(hoodGeo, poleMat);
    hood.position.set(armDirX * 1.35, 6.08, armDirZ * 1.35);

    const bulbMesh = new THREE.Mesh(bulbGeo, streetLampGlowMat);
    bulbMesh.position.set(armDirX * 1.35, 5.9, armDirZ * 1.35);

    lGroup.add(poleMesh, arm, hood, bulbMesh);
    group.add(lGroup);

    const bulbX = lx + armDirX * 1.35;
    const bulbZ = lz + armDirZ * 1.35;

    const poolMesh = new THREE.Mesh(poolGeo, streetLampPoolMat);
    poolMesh.rotation.x = -Math.PI / 2;
    poolMesh.position.set(bulbX, terrainHeightAt(bulbX, bulbZ) + 0.11, bulbZ);
    poolMesh.visible = false;
    group.add(poolMesh);

    lampPosts.push({
      group: lGroup,
      poolMesh,
      x: lx,
      z: lz,
      bulbX,
      bulbZ,
      knocked: false,
      fallProgress: 0,
      fallDirX: 0,
      fallDirZ: 1,
      respawnTimer: 0,
    });
  });

  // 8. Traffic Lights at all 16 Intersections (shared NS / EW signal materials)
  const makeSignalMat = (color: number) =>
    new THREE.MeshStandardMaterial({
      color: 0x18181b,
      emissive: color,
      emissiveIntensity: 0.05,
      roughness: 0.3,
    });
  const trafficSignalMats: TrafficSignalMaterials = {
    nsRed: makeSignalMat(0xef4444),
    nsYellow: makeSignalMat(0xfacc15),
    nsGreen: makeSignalMat(0x22c55e),
    ewRed: makeSignalMat(0xef4444),
    ewYellow: makeSignalMat(0xfacc15),
    ewGreen: makeSignalMat(0x22c55e),
  };

  const signalPostGeo = new THREE.CylinderGeometry(0.11, 0.14, 5.2, 6);
  signalPostGeo.translate(0, 2.6, 0);
  const signalArmGeo = new THREE.BoxGeometry(0.16, 0.16, 3.4);
  const signalBoxGeo = new THREE.BoxGeometry(0.46, 1.32, 0.38);
  const signalLensGeo = new THREE.SphereGeometry(0.14, 8, 6);

  const buildSignalCorner = (
    cx: number,
    cz: number,
    axis: 'ns' | 'ew',
    armDirX: number,
    armDirZ: number
  ) => {
    const sy = terrainHeightAt(cx, cz);
    const sg = new THREE.Group();
    sg.position.set(cx, sy, cz);
    const post = new THREE.Mesh(signalPostGeo, poleMat);
    sg.add(post);

    const arm = new THREE.Mesh(signalArmGeo, poleMat);
    arm.position.set(armDirX * 1.6, 5.05, armDirZ * 1.6);
    if (armDirX !== 0) arm.rotation.y = Math.PI / 2;
    sg.add(arm);

    const head = new THREE.Group();
    head.position.set(armDirX * 2.8, 4.45, armDirZ * 2.8);
    if (axis === 'ew') head.rotation.y = Math.PI / 2;

    const housing = new THREE.Mesh(signalBoxGeo, poleMat);
    head.add(housing);

    const redMat = axis === 'ns' ? trafficSignalMats.nsRed : trafficSignalMats.ewRed;
    const yellowMat = axis === 'ns' ? trafficSignalMats.nsYellow : trafficSignalMats.ewYellow;
    const greenMat = axis === 'ns' ? trafficSignalMats.nsGreen : trafficSignalMats.ewGreen;

    const addLenses = (y: number, mat: THREE.MeshStandardMaterial) => {
      const front = new THREE.Mesh(signalLensGeo, mat);
      front.position.set(0, y, 0.18);
      const back = new THREE.Mesh(signalLensGeo, mat);
      back.position.set(0, y, -0.18);
      head.add(front, back);
    };
    addLenses(0.4, redMat);
    addLenses(0, yellowMat);
    addLenses(-0.4, greenMat);

    sg.add(head);
    group.add(sg);
    colliders.push({ minX: cx - 0.35, maxX: cx + 0.35, minZ: cz - 0.35, maxZ: cz + 0.35, height: sy + 5.2, minY: sy, maxY: sy + 5.2, kind: 'prop' });
  };

  for (const rx of ROAD_COORDS) {
    for (const rz of ROAD_COORDS) {
      // NE corner controls N-S lanes; SW corner controls E-W lanes
      buildSignalCorner(rx + 9.2, rz - 9.2, 'ns', -1, 0);
      buildSignalCorner(rx - 9.2, rz + 9.2, 'ew', 0, -1);
    }
  }
  // Additional Traffic Lights across South Quarter, Neo-City East, Beverly Woods, Outer Ring Highway, Port & Factory District!
  for (const [rx, rz] of [
    [-40, 440], [40, 440], [120, 440], [240, 440],
    [-40, 620], [40, 620], [120, 620], [240, 620],
    [560, -320], [560, -560], [-560, -320], [-560, -560],
    [560, 120], [560, 440], [-560, 40], [-560, -120],
    // Outer Ring Highway & Beverly Woods / Neo-City / Factory Highway approaches!
    [-880, -560], [-880, -320], [-880, 120],
    [880, -560], [880, -320], [880, -120], [880, 120], [880, 440],
    [-560, -840], [-320, -840], [40, -840], [320, -840], [560, -840],
    [-320, 840], [40, 840], [320, 840], [560, 840],
    // Factory District East
    [1360, -120], [1580, -120], [1780, -120],
    // Bridge Approaches
    [40, 120],
  ]) {
    buildSignalCorner(rx + 11.2, rz - 11.2, 'ns', -1, 0);
    buildSignalCorner(rx - 11.2, rz + 11.2, 'ew', 0, -1);
  }

  // 8b. Procedural Road Signs, Speed Limits, STOP Signs, Yellow Corner Chevrons & Overhead Highway Gantries!
  {
    const makeSignTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      draw(c.getContext('2d')!);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };

    const stopMat = new THREE.MeshStandardMaterial({
      map: makeSignTex(128, 128, (ctx) => {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          const x = 64 + Math.cos(a) * 58;
          const y = 64 + Math.sin(a) * 58;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('STOP', 64, 66);
      }),
      roughness: 0.4,
      side: THREE.DoubleSide,
    });

    const makeSpeedMat = (limit: string) =>
      new THREE.MeshStandardMaterial({
        map: makeSignTex(128, 128, (ctx) => {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(64, 64, 58, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 14;
          ctx.stroke();
          ctx.fillStyle = '#09090b';
          ctx.font = 'bold 54px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(limit, 64, 68);
        }),
        roughness: 0.4,
        side: THREE.DoubleSide,
      });
    const speed60Mat = makeSpeedMat('60');
    const speed90Mat = makeSpeedMat('90');

    const crossSignMat = new THREE.MeshStandardMaterial({
      map: makeSignTex(128, 128, (ctx) => {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(4, 4, 120, 120);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, 112, 112);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(64, 22);
        ctx.lineTo(106, 98);
        ctx.lineTo(22, 98);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#09090b';
        ctx.fillRect(59, 44, 10, 26);
        ctx.fillRect(52, 70, 8, 22);
        ctx.fillRect(68, 70, 8, 22);
        ctx.beginPath();
        ctx.arc(64, 37, 6, 0, Math.PI * 2);
        ctx.fill();
      }),
      roughness: 0.4,
      side: THREE.DoubleSide,
    });

    const chevronMat = new THREE.MeshStandardMaterial({
      map: makeSignTex(128, 64, (ctx) => {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(0, 0, 128, 64);
        ctx.fillStyle = '#09090b';
        for (let i = -1; i < 3; i++) {
          const ox = i * 48;
          ctx.beginPath();
          ctx.moveTo(ox, 0);
          ctx.lineTo(ox + 24, 0);
          ctx.lineTo(ox + 48, 32);
          ctx.lineTo(ox + 24, 64);
          ctx.lineTo(ox, 64);
          ctx.lineTo(ox + 24, 32);
          ctx.closePath();
          ctx.fill();
        }
      }),
      roughness: 0.35,
      emissive: 0x422006,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    });

    const signPoleGeo = new THREE.CylinderGeometry(0.06, 0.07, 3.0, 6);
    signPoleGeo.translate(0, 1.5, 0);
    const signBoardGeo = new THREE.PlaneGeometry(0.88, 0.88);
    const chevronGeo = new THREE.BoxGeometry(2.6, 1.0, 0.14);

    const placeSign = (x: number, z: number, rotY: number, mat: THREE.Material) => {
      const sy = terrainHeightAt(x, z);
      const p = new THREE.Mesh(signPoleGeo, poleMat);
      p.position.set(x, sy, z);
      const b = new THREE.Mesh(signBoardGeo, mat);
      b.position.set(x, sy + 3.1, z);
      b.rotation.y = rotY;
      group.add(p, b);
    };

    // Place STOP, Speed Limit & Pedestrian Crossing signs across major roads & districts
    const speedSpots: [number, number, number, boolean][] = [
      [-862, -790, 0, true], [-830, -822, Math.PI / 2, true],
      [862, -790, Math.PI, true], [830, -822, -Math.PI / 2, true],
      [-560, -790, 0, true], [560, -790, Math.PI, true],
      [25, -530, 0, true], [55, -240, 0, false],
      [55, 130, 0, false], [55, 420, 0, false],
      [-28, 30, 0, false], [108, -60, Math.PI, false],
      [-132, -60, 0, false], [-302, -520, Math.PI / 2, true],
      [302, -520, -Math.PI / 2, true], [920, -104, Math.PI / 2, true],
      [1340, -104, Math.PI / 2, true], [-542, 425, 0, false],
      [-300, 425, Math.PI / 2, true], [250, 425, Math.PI / 2, true],
    ];
    for (const [sx, sz, ry, isHw] of speedSpots) {
      placeSign(sx, sz, ry, isHw ? speed90Mat : speed60Mat);
    }

    const stopSpots: [number, number, number][] = [
      [-895, -818, 0], [-858, -856, Math.PI / 2],
      [895, -818, 0], [858, -856, -Math.PI / 2],
      [-895, 818, Math.PI], [-858, 856, Math.PI / 2],
      [895, 818, Math.PI], [858, 856, -Math.PI / 2],
      [-110, 108, Math.PI], [130, 108, Math.PI],
      [-110, -132, 0], [130, -132, 0],
      [-550, -334, 0], [570, -334, 0],
      [-50, 428, 0], [130, 428, 0],
    ];
    for (const [sx, sz, ry] of stopSpots) {
      placeSign(sx, sz, ry, stopMat);
    }

    const crossSpots: [number, number, number][] = [
      [-52, 52, 0], [52, 52, 0], [-52, -52, Math.PI], [52, -52, Math.PI],
      [-132, 28, Math.PI / 2], [132, -28, -Math.PI / 2],
      [28, 160, 0], [52, 400, Math.PI],
      [-548, 45, 0], [548, -110, Math.PI],
    ];
    for (const [sx, sz, ry] of crossSpots) {
      placeSign(sx, sz, ry, crossSignMat);
    }

    // Outer Ring Highway 90° Corners: Bright Yellow/Black Chevron Curve Warning Boards & Steel Guardrails!
    const cornerGuardMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.65 });
    for (const [cx, cz, ang] of [
      [-896, -856, Math.PI / 4],
      [896, -856, -Math.PI / 4],
      [-896, 856, (Math.PI * 3) / 4],
      [896, 856, (-Math.PI * 3) / 4],
    ]) {
      const cy = terrainHeightAt(cx, cz);
      const sign = new THREE.Mesh(chevronGeo, chevronMat);
      sign.position.set(cx, cy + 2.2, cz);
      sign.rotation.y = ang;
      const post = new THREE.Mesh(signPoleGeo, poleMat);
      post.scale.set(1.2, 0.85, 1.2);
      post.position.set(cx, cy, cz);
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(12, 0.9, 0.45), cornerGuardMat);
      barrier.position.set(cx * 1.001, cy + 0.65, cz * 1.001);
      barrier.rotation.y = ang;
      group.add(sign, post, barrier);
      colliders.push({ minX: cx - 3.5, maxX: cx + 3.5, minZ: cz - 3.5, maxZ: cz + 3.5, height: cy + 2.0, minY: cy - 1, maxY: cy + 2.0, kind: 'building' });
    }

    // Overhead Green Highway Direction Gantries pointing to key Los Palma districts!
    const makeGantry = (gx: number, gz: number, rotY: number, text: string) => {
      const g = new THREE.Group();
      g.position.set(gx, terrainHeightAt(gx, gz), gz);
      g.rotation.y = rotY;
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 8.2, 0.6), poleMat);
      pL.position.set(-13.5, 4.1, 0);
      const pR = pL.clone();
      pR.position.x = 13.5;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(27.8, 0.6, 0.6), poleMat);
      beam.position.set(0, 7.8, 0);
      const signTex = makeSignTex(512, 96, (ctx) => {
        ctx.fillStyle = '#14532d';
        ctx.fillRect(0, 0, 512, 96);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, 500, 84);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 256, 50);
      });
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(11.5, 2.2, 0.3),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
      );
      board.position.set(0, 7.8, 0.35);
      g.add(pL, pR, beam, board);
      group.add(g);
    };
    makeGantry(-680, -840, Math.PI / 2, '← БЕВЕРЛИ-ВУДС | ЦЕНТР →');
    makeGantry(0, -840, Math.PI / 2, 'НЕО-СИТИ → | ОЛЬХОВКА ↓');
    makeGantry(40, -240, 0, '↑ ЦЕНТР | ↓ ПЛЯЖ И МОСТ');
    makeGantry(40, 420, Math.PI, '↑ МОСТ | ↓ ЮЖНЫЙ КВАРТАЛ');
    makeGantry(-320, -40, Math.PI / 2, '← САН-ВЕРДЕ | ЦЕНТР →');
    makeGantry(560, 440, 0, '↑ НЕО-СИТИ | → ПОРТ');
    makeGantry(880, -200, 0, 'ЗАВОДЫ 1 КМ →');
  }

  // Deep water is now SWIMMABLE and navigable by boats! (No invisible blocking box colliders across Cove Bay or Lake!)
  const isDeepWater = (x: number, z: number): boolean => {
    // Wooden Beach Pier, Port Pier & Grand Bay Bridge stay dry!
    if (Math.abs(x - 40) < 11.4 && z >= 162 && z <= 398) return false;
    if (Math.abs(x) < 7.5 && z >= 180 && z <= 274) return false;
    if (x > 165 && x < 238 && z > 214 && z < 270) return false;
    if (x > 134 && x < 258 && z > 45 && z < 224) return false;
    // Elevated Factory Highway Causeway stays dry!
    if (x >= 896 && x <= 1330 && Math.abs(z + 120) < 12.2) return false;
    // Southern Cove Bay
    if (x > -160 && x < 280 && z > 201 && z < 358) return true;
    // Village Lake ("Озеро Тихие Пруды") — keep wooden fishing pier dry!
    if (x >= -437 && x <= -418 && Math.abs(z - 540) < 2.4) return false;
    if (Math.hypot(x + 460, z - 540) < 39) return true;
    // Far Ocean surrounding expanded main island & East Factory island
    const onMainNorth = x >= -1458 && x <= 1178 && z >= -1398 && z <= 202;
    const onWestPen = x >= -1458 && x <= -155 && z >= 200 && z <= 1398;
    const onEastPen = x >= 278 && x <= 1178 && z >= 200 && z <= 1398;
    const onSouthShore = x >= -157 && x <= 280 && z >= 358 && z <= 1398;
    const onFactoryIsland = x >= 1260 && x <= 1910 && z >= -370 && z <= 250;
    return !(onMainNorth || onWestPen || onEastPen || onSouthShore || onFactoryIsland);
  };

  const getWaterSurfaceY = (x: number, z: number, time: number): number => {
    const w1 = Math.sin(x * 0.042 + time * 1.15) * 0.19;
    const w2 = Math.cos(z * 0.055 + time * 0.92 + x * 0.02) * 0.16;
    const w3 = Math.sin((x - z) * 0.085 - time * 1.45) * 0.09;
    return -0.5 + w1 + w2 + w3;
  };

  const zoneProfileAt = (x: number, z: number): ZoneProfile => {
    if (x > 1250) return 'port'; // Far Industrial Factory District
    if (x < -290 && z < -280) return 'rich'; // Beverly Woods white villa estates
    if (x > 290 && z < -220) return 'megacity'; // Neo-City East rich megapolis
    if ((x < -310 && z > 300) || (x >= -260 && x <= 260 && z < -340)) return 'village'; // Villages
    if (x > 280 && z >= 20 && z <= 350) return 'port'; // Port San Marco & Industrial East
    if (z > 350 && x >= -310 && x <= 880) return 'poor'; // South Quarter & South Industrial
    if (x >= -155 && x <= 155 && z >= -260 && z <= 30) return 'megacity'; // Downtown Los Palma
    return 'city';
  };

  const districtAt = (x: number, z: number): string => {
    if (x > 1260) return 'Промзона «Заводы»';
    if (x >= 880 && x <= 1260 && Math.abs(z + 120) < 35) return 'Восточная автомагистраль';
    if (Math.abs(x - 40) < 12 && z >= 185 && z <= 375) return 'Мост через бухту Санта-Пальма';
    if (x < -1180 || z < -990 || z > 1020) return 'Бездорожье и глухие леса';
    if (x < -898 && z < -390 && z > -820) return 'Западная ферма «Урожай»';
    if (x < -898 && z >= -390) return 'Лесной массив «Кедровый бор и луга»';
    if (x < -290 && z < -280) return 'Беверли-Вудс (Богатые виллы)';
    if (x > 290 && z < -220) return 'Мегаполис Нео-Сити Ист';
    if (z < -858 && x > -900 && x < 900) return 'Северный бор и луга';
    if (z > 858 && x > -900 && x < 900) return 'Южные леса и луга';
    if (x > 898 && z > 200) return 'Восточный бор и луга';
    if (x < -570 && z > 430 && z < 835) return 'Ферма «Солнечный луг»';
    if (x < -310 && z > 300) return 'Деревня Тихие Пруды';
    if (x >= -305 && x <= -130 && z < -575 && z > -830) return 'Северная ферма «Ольховка»';
    if (x >= 130 && x <= 305 && z < -575 && z > -830) return 'Поля и сады «Ольховка»';
    if (x >= -260 && x <= 260 && z < -340) return 'Деревня Ольховка';
    if (z > 350 && x >= -310 && x <= 560) return 'Южный квартал (Бедный район)';
    if (z > 350 && x > 560) return 'Промзона Юг-Восток';
    if (x > 280 && z >= 20 && z <= 350) return 'Промзона и Порт Восток';
    if (x > 135 && z > 45) return 'Порт Сан-Марко';
    if (x < -260 && z >= -260 && z <= 280) return 'Сан-Верде Уэст';
    if (x < -140 && z < -45) return 'Город Сан-Верде';
    if (x > 140 && z < -45) return 'Городок Бэйсайд';
    if (x >= -106 && x <= -54 && z >= 140 && z <= 185) return 'Скейт-парк Санта-Пальма';
    if (z > 125 && z <= 360) return 'Бухта Санта-Пальма';
    if (Math.abs(x) > 840 || Math.abs(z) > 810) return 'Кольцевая магистраль';
    if (x >= -38 && x <= 38 && z >= 42 && z <= 122) return 'Центральный Парк';
    if (x > 38 && z > -42) return 'Гроув-Хайтс';
    if (x < -38) return 'Бульвар Солнца';
    if (z < -18) return 'Мегаполис Лос-Пальма';
    return 'Центр Лос-Пальма';
  };

  const spBaseY = terrainHeightAt(-80, 162);

  const groundHeightAt = (x: number, z: number, currentY = 0): number => {
    for (const r of ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const cos = Math.cos(-r.yaw);
      const sin = Math.sin(-r.yaw);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= r.width * 0.5 && Math.abs(lz) <= r.length * 0.5) {
        const t = (lz + r.length * 0.5) / r.length;
        return r.baseY + Math.max(0, t * r.height);
      }
    }
    // Skate Park center funbox tabletop deck
    if (x >= -84.25 && x <= -75.75 && z >= 155 && z <= 161) return spBaseY + 1.5;
    // Skate Park concrete deck slab
    if (x >= -104 && x <= -56 && z >= 142 && z <= 182) return spBaseY + 0.19;

    // Walkable Skyscraper Interior Stairs & Apartment Floors (Floor 1 = by, Floor 2 = by+4.0, Floor 3 = by+8.0)
    for (const b of buildings) {
      if (!b.isSkyscraper) continue;
      if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
        const by = b.group.position.y;
        if (b.stairs) {
          for (const st of b.stairs) {
            if (x >= st.minX && x <= st.maxX && z >= st.minZ && z <= st.maxZ) {
              if (currentY >= st.yStart - 1.2 && currentY <= st.yEnd + 1.4) {
                const denom = st.zEnd - st.zStart;
                const t = THREE.MathUtils.clamp((z - st.zStart) / (denom || 1), 0, 1);
                return st.yStart + t * (st.yEnd - st.yStart);
              }
            }
          }
        }
        const inCutout =
          b.stairCutout &&
          x >= b.stairCutout.minX &&
          x <= b.stairCutout.maxX &&
          z >= b.stairCutout.minZ &&
          z <= b.stairCutout.maxZ;
        if (!inCutout) {
          if (currentY >= by + 6.9) return by + 8.0;
          if (currentY >= by + 2.9) return by + 4.0;
        }
        return by;
      }
    }

    if (z > 195 && z < 274 && Math.abs(x) < 7) return 0.7;
    if (x >= -437 && x <= -418 && Math.abs(z - 540) < 2.4) return terrainHeightAt(-422, 540) + 0.55;
    if (x > 246 && x < 304 && Math.abs(z + 100) < 5.5) return 0.7;
    // Grand Bay Highway Bridge at x = 40 (seamless sloped ramps at z=162..185 and z=375..398 matching rendered bridge!)
    if (Math.abs(x - 40) < 11.0 && z >= 162 && z <= 398) {
      if (z < 185) return 0.142 + ((z - 162) / 23) * (1.42 - 0.142);
      if (z > 375) return 0.142 + ((398 - z) / 23) * (1.42 - 0.142);
      return 1.42;
    }
    // Long Elevated Factory Expressway Causeway (z=-120, x=898..1326, clears outer highway x=868..892!)
    if (Math.abs(z + 120) < 12 && x >= 898 && x <= 1326) {
      if (x < 982) return 0.184 + ((x - 898) / 84) * 4.016;
      if (x > 1242) return 0.184 + ((1326 - x) / 84) * 4.016;
      return 4.2;
    }
    if (x > 165 && x < 238 && z > 216 && z < 268) return 0.25;

    const baseH = terrainHeightAt(x, z);
    // Exact road/highway/avenue/street/sidewalk surface elevation above terrainHeightAt!
    let bestY = 0;
    for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
      const seg = ROAD_SEGMENTS[i];
      if (seg.kind === 'bridge') continue;
      const hw = seg.width * 0.5;
      const totalHw = hw + seg.sidewalk;
      const isHoriz = seg.axis === 'x';
      const along = isHoriz ? x : z;
      if (along < seg.start - 1 || along > seg.end + 1) continue;
      const cross = Math.abs((isHoriz ? z : x) - seg.coord);
      if (cross <= hw) {
        const roadY =
          seg.kind === 'highway'
            ? isHoriz ? 0.184 : 0.17
            : seg.kind === 'avenue'
            ? isHoriz ? 0.156 : 0.142
            : seg.kind === 'dirt'
            ? 0.106
            : isHoriz ? 0.128 : 0.115;
        if (roadY > bestY) bestY = roadY;
      } else if (seg.sidewalk > 0 && cross <= totalHw) {
        const swY = isHoriz ? 0.095 : 0.085;
        if (swY > bestY) bestY = swY;
      }
    }
    return baseH + bestY;
  };

  // True stunt ramp detector so bridges/piers NEVER falsely launch cars into the sky!
  const getStuntRampProgress = (x: number, z: number): number | null => {
    for (const r of ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const cos = Math.cos(-r.yaw);
      const sin = Math.sin(-r.yaw);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= r.width * 0.5 && Math.abs(lz) <= r.length * 0.5) {
        return THREE.MathUtils.clamp((lz + r.length * 0.5) / r.length, 0, 1);
      }
    }
    return null;
  };

  // Smooth bridge ramp pitch matching the exact Grand Bay Bridge approach slope (1.278m over 23m ≈ 0.0555 rad)
  const getBridgeSlopePitch = (x: number, z: number, fwdZ: number): number => {
    if (Math.abs(x - 40) < 11) {
      if (z >= 162 && z < 185) return -0.0555 * fwdZ; // rising toward +Z
      if (z > 375 && z <= 398) return 0.0555 * fwdZ;  // descending toward +Z
    }
    return 0;
  };

  // 9. Dense, Lively, Street-Aligned City Block Generator & Full Infrastructure
  // Strictly checked against EVERY RoadSegment in ROAD_SEGMENTS so ZERO buildings ever touch a road or sidewalk!
  {
    let seed = 482711;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

    const placedRects: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
    for (const b of buildings) {
      placedRects.push({ minX: b.minX - 4.0, maxX: b.maxX + 4.0, minZ: b.minZ - 4.0, maxZ: b.maxZ + 4.0 });
    }
    // Reserve Park, Cove Bay, Spawn Plaza, Village Lake & Piers
    placedRects.push(
      { minX: -36, maxX: 36, minZ: 44, maxZ: 116 },
      { minX: -168, maxX: 286, minZ: 192, maxZ: 368 },
      { minX: 22, maxX: 58, minZ: 30, maxZ: 62 },
      { minX: -512, maxX: -408, minZ: 488, maxZ: 592 },
      // Reserve prime working farmstead & village clearings so random cottages don't overlap hero barns, greenhouses & crop fields
      { minX: -852, maxX: -582, minZ: 456, maxZ: 604 }, // Ферма «Солнечный луг» (North Farmstead)
      { minX: -852, maxX: -582, minZ: 636, maxZ: 814 }, // Ферма «Солнечный луг» (South Crop Fields & Orchard)
      { minX: -300, maxX: -136, minZ: -816, maxZ: -584 }, // Северная ферма «Ольховка»
      { minX: 136, maxX: 300, minZ: -816, maxZ: -584 }, // Поля и сады «Ольховка»
      { minX: -538, maxX: -344, minZ: 638, maxZ: 812 } // Деревенские огороды и ярмарка
    );

    const mountainZones: [number, number, number][] = hillSpecs.map((h) => [h.x, h.z, h.r + 6]);

    const isClear = (cx: number, cz: number, hw: number, hd: number, pad = 1.6): boolean => {
      const minX = cx - hw - pad;
      const maxX = cx + hw + pad;
      const minZ = cz - hd - pad;
      const maxZ = cz + hd + pad;

      if (minX < -990 || maxX > 990 || minZ < -960 || maxZ > 960) return false;
      for (const [mx, mz, mr] of mountainZones) {
        if (Math.hypot(cx - mx, cz - mz) < mr + Math.max(hw, hd)) return false;
      }
      // Strictly reject ANY overlap with ANY RoadSegment + its sidewalk + safety margin!
      const testRadiusX = hw + pad + 1.2;
      const testRadiusZ = hd + pad + 1.2;
      for (const seg of ROAD_SEGMENTS) {
        if (seg.axis === 'x') {
          if (
            maxX >= seg.start &&
            minX <= seg.end &&
            Math.abs(cz - seg.coord) < seg.width * 0.5 + seg.sidewalk + testRadiusZ
          ) {
            return false;
          }
        } else {
          if (
            maxZ >= seg.start &&
            minZ <= seg.end &&
            Math.abs(cx - seg.coord) < seg.width * 0.5 + seg.sidewalk + testRadiusX
          ) {
            return false;
          }
        }
      }
      for (const c of colliders) {
        if (c.kind === 'prop' && c.maxX - c.minX < 2.2) continue;
        if (minX < c.maxX + 1.0 && maxX > c.minX - 1.0 && minZ < c.maxZ + 1.0 && maxZ > c.minZ - 1.0) {
          return false;
        }
      }
      for (const r of placedRects) {
        if (minX < r.maxX && maxX > r.minX && minZ < r.maxZ && maxZ > r.minZ) return false;
      }
      return true;
    };

    const reserve = (cx: number, cz: number, hw: number, hd: number, h: number, solid = true, baseY = 0) => {
      placedRects.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });
      if (solid) {
        colliders.push({
          minX: cx - hw,
          maxX: cx + hw,
          minZ: cz - hd,
          maxZ: cz + hd,
          height: baseY + h,
          minY: baseY - 2.0,
          maxY: baseY + h,
          kind: 'building',
        });
      }
    };

    // === Full City Infrastructure Landmarks (Hospitals, Detailed Gas Stations, Courts, Bus Stops) ===

    const asphaltLotMat = new THREE.MeshStandardMaterial({ color: 0x262a31, roughness: 0.88 });
    const courtFloorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const courtLineMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const shelterGlassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45, roughness: 0.15 });
    const woodBenchMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });

    const hospWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
    const hospTrimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
    const hospRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.55 });
    const hospGlassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.65, transparent: true, opacity: 0.72 });

    const addHospital = (hx: number, hz: number, name: string) => {
      if (!isClear(hx, hz, 14, 11, 0.8)) return;
      const baseY = terrainHeightAt(hx, hz);
      const hg = new THREE.Group();
      hg.position.set(hx, baseY, hz);

      const plaza = new THREE.Mesh(new THREE.BoxGeometry(26, 0.36, 20), asphaltLotMat);
      plaza.position.y = -0.14;
      plaza.receiveShadow = true;

      const mainWing = new THREE.Mesh(new THREE.BoxGeometry(22, 9.6, 12), hospWallMat);
      mainWing.position.set(0, 4.8, -1.5);
      mainWing.castShadow = true;
      mainWing.receiveShadow = true;

      const topBelt = new THREE.Mesh(new THREE.BoxGeometry(22.3, 0.8, 12.3), hospTrimMat);
      topBelt.position.set(0, 9.1, -1.5);

      const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.6, 0.4), hospGlassMat);
      lobbyGlass.position.set(0, 1.85, 4.6);

      const erCanopy = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.5, 5.2), hospWallMat);
      erCanopy.position.set(0, 4.1, 6.8);
      erCanopy.castShadow = true;
      const erStripe = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.35, 5.4), hospRedMat);
      erStripe.position.set(0, 4.35, 6.8);
      for (const px of [-4.6, 4.6]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.1, 8), hospWallMat);
        pillar.position.set(px, 2.05, 8.9);
        hg.add(pillar);
      }

      // Glowing Medical Crosses on Front Facade & Canopy
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.2, 0.25), hospRedMat);
      crossV.position.set(0, 6.9, 4.62);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 0.25), hospRedMat);
      crossH.position.set(0, 6.9, 4.62);

      const signTex = createSignTexture(`ГОСПИТАЛЬ · ${name.toUpperCase()}`, '#991b1b', '#ffffff');
      const hospSign = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.2, 0.25), new THREE.MeshBasicMaterial({ map: signTex }));
      hospSign.position.set(0, 4.95, 9.45);

      // Rooftop Helipad "H"
      const heliPad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.14, 20), asphaltLotMat);
      heliPad.position.set(0, 9.68, -1.5);
      const hBarL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 2.8), hospRedMat);
      hBarL.position.set(-0.9, 9.7, -1.5);
      const hBarR = hBarL.clone();
      hBarR.position.x = 0.9;
      const hMid = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 0.45), hospRedMat);
      hMid.position.set(0, 9.7, -1.5);

      // Glowing healing pad in front of ER entrance
      const healRing = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 1.45, 24),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide })
      );
      healRing.rotation.x = -Math.PI / 2;
      healRing.position.set(0, 0.12, 7.2);

      hg.add(plaza, mainWing, topBelt, lobbyGlass, erCanopy, erStripe, crossV, crossH, hospSign, heliPad, hBarL, hBarR, hMid, healRing);
      group.add(hg);
      reserve(hx, hz - 1.5, 11.2, 6.2, 9.6, true, baseY);
      placedRects.push({ minX: hx - 13, maxX: hx + 13, minZ: hz - 10, maxZ: hz + 10 });
      hospitals.push({
        name,
        x: hx,
        z: hz,
        entranceX: hx,
        entranceZ: hz + 10.5,
      });
    };

    addHospital(-266, 80, 'Центральный Госпиталь');
    addHospital(252, 0, 'Клиника Сан-Марко');
    addHospital(500, -372, 'Медцентр Нео-Сити');
    addHospital(-555, -372, 'Клиника Беверли');
    addHospital(-210, 530, 'Южный Госпиталь');

    const gasCanopyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const gasTrimRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 });
    const gasTrimBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38 });
    const gasAccentYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const gasScreenMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.65 });
    const gasCanopyLightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

    const addGasStation = (gx: number, gz: number, name: string, blue = false) => {
      if (!isClear(gx, gz, 13, 10, 0.8)) return;
      const baseY = terrainHeightAt(gx, gz);
      const trimMat = blue ? gasTrimBlue : gasTrimRed;
      const g = new THREE.Group();
      g.position.set(gx, baseY, gz);

      // Concrete/asphalt forecourt + painted fuel lanes
      const pad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.7, 18), asphaltLotMat);
      pad.position.y = -0.23;
      pad.receiveShadow = true;
      g.add(pad);

      for (const lx of [-5.8, 0, 5.8]) {
        const island = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 4.4), gasCanopyMat);
        island.position.set(lx, 0.12, 1.8);
        g.add(island);
      }

      // Canopy Roof + Illuminated Branded Fascia + Ceiling LED Strips
      const roof = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.65, 9.6), gasCanopyMat);
      roof.position.set(0, 5.15, 1.8);
      roof.castShadow = true;
      const band = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.88, 9.9), trimMat);
      band.position.set(0, 5.28, 1.8);
      const brandTex = createSignTexture(
        blue ? 'ЕВРОТОПЛИВО • АИ-95/98' : 'ПАЛЬМА ОЙЛ • АЗС 24/7',
        blue ? '#0369a1' : '#b91c1c',
        '#fef08a'
      );
      const canopySignF = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.82, 0.12), new THREE.MeshBasicMaterial({ map: brandTex }));
      canopySignF.position.set(0, 5.28, 6.78);
      g.add(roof, band, canopySignF);

      const pumpPositions: { x: number; z: number }[] = [];
      for (const px of [-5.8, 0, 5.8]) {
        // Canopy column + ceiling light strip
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.1, 8), gasCanopyMat);
        col.position.set(px, 2.55, 2.8);
        const led = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.9), gasCanopyLightMat);
        led.position.set(px, 4.8, 1.8);

        // Detailed Fuel Dispenser Unit (Body + Header + Digital Screen + Hose Loop + Protective Yellow Bollards)
        const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.68), gasCanopyMat);
        pumpBody.position.set(px, 0.92, 0.9);
        pumpBody.castShadow = true;
        const pumpCap = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.34, 0.74), trimMat);
        pumpCap.position.set(px, 1.84, 0.9);
        const dispScreen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.72), gasScreenMat);
        dispScreen.position.set(px, 1.38, 0.9);
        const hoseL = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 12, Math.PI), gantrySteelMat);
        hoseL.position.set(px - 0.5, 1.15, 0.9);
        hoseL.rotation.z = Math.PI * 0.5;
        const hoseR = hoseL.clone();
        hoseR.position.x = px + 0.5;
        hoseR.rotation.z = -Math.PI * 0.5;

        const bollardF = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 8), gasAccentYellow);
        bollardF.position.set(px - 0.78, 0.55, 2.35);
        const bollardB = bollardF.clone();
        bollardB.position.set(px + 0.78, 0.55, 0.05);

        // Illuminated Refuel Zone Ring on Forecourt
        const fuelPad = new THREE.Mesh(
          new THREE.RingGeometry(0.85, 1.05, 18),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
        );
        fuelPad.rotation.x = -Math.PI / 2;
        fuelPad.position.set(px, 0.15, 2.65);

        g.add(col, led, pumpBody, pumpCap, dispScreen, hoseL, hoseR, bollardF, bollardB, fuelPad);
        pumpPositions.push({ x: gx + px, z: gz + 2.4 });
      }

      // Tall Price Totem Pylon on Forecourt Corner
      const totemPole = new THREE.Mesh(new THREE.BoxGeometry(1.45, 5.2, 0.38), trimMat);
      totemPole.position.set(-10.4, 2.6, 5.8);
      const priceTex = createSignTexture('95: $1.8  98: $2.2', '#0f172a', '#4ade80');
      const priceFace = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.42), new THREE.MeshBasicMaterial({ map: priceTex }));
      priceFace.position.set(-10.4, 3.6, 5.8);
      g.add(totemPole, priceFace);

      // Detailed Convenience Kiosk («МАГАЗИН АЗС») with Glass Front, Cashier Counter & Drink Coolers
      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(12.2, 3.9, 6.2), gasCanopyMat);
      kiosk.position.set(0, 1.95, -5.4);
      kiosk.castShadow = true;
      const kioskTrim = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.55, 6.5), trimMat);
      kioskTrim.position.set(0, 3.95, -5.4);
      const kioskGlass = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.2, 0.16), shelterGlassMat);
      kioskGlass.position.set(0, 1.65, -2.26);
      const kioskSignTex = createSignTexture('МАГАЗИН АЗС · КАССА 24/7', '#0f172a', '#fbbf24');
      const kioskSign = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.85, 0.18), new THREE.MeshBasicMaterial({ map: kioskSignTex }));
      kioskSign.position.set(0, 3.35, -2.22);
      const clerkDesk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.7), trimMat);
      clerkDesk.position.set(0, 0.55, -2.8);
      const clerk = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.9, 0.35),
        new THREE.MeshStandardMaterial({ color: blue ? 0x0284c7 : 0xdc2626, roughness: 0.7 })
      );
      clerk.position.set(0, 1.35, -3.15);
      const robPad = new THREE.Mesh(
        new THREE.RingGeometry(0.85, 1.12, 20),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      robPad.rotation.x = -Math.PI / 2;
      robPad.position.set(0, 0.15, -1.65);

      g.add(kiosk, kioskTrim, kioskGlass, kioskSign, clerkDesk, clerk, robPad);
      group.add(g);
      reserve(gx, gz - 5.4, 6.2, 3.2, 4.1, true, baseY);
      placedRects.push({ minX: gx - 12.5, maxX: gx + 12.5, minZ: gz - 9.2, maxZ: gz + 9.2 });
      gasStations.push({
        name,
        x: gx,
        z: gz,
        kioskX: gx,
        kioskZ: gz - 1.65,
        pumps: pumpPositions,
      });
    };
    addGasStation(-167, 164, 'АЗС Пальма-Бич', false);
    addGasStation(-160, 480, 'АЗС Пальма Юг', false);
    addGasStation(280, 520, 'АЗС Порт-Топливо', true);
    addGasStation(-380, -157, 'АЗС Сан-Верде', false);
    addGasStation(380, -157, 'АЗС Восточное Шоссе', true);
    addGasStation(380, -257, 'АЗС Нео-Сити', false);
    addGasStation(-160, -257, 'АЗС Северная', true);

    const addCourtOrPlaza = (cx: number, cz: number, isPark = false) => {
      if (!isClear(cx, cz, 11, 8, 1.2)) return;
      const baseY = terrainHeightAt(cx, cz);
      const g = new THREE.Group();
      g.position.set(cx, baseY, cz);
      if (isPark) {
        const lawn = new THREE.Mesh(new THREE.BoxGeometry(20, 0.7, 15), richLawnMat);
        lawn.position.y = -0.2;
        lawn.receiveShadow = true;
        g.add(lawn);
      } else {
        const floor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.14, 13), courtFloorMat);
        floor.position.y = 0.08;
        floor.receiveShadow = true;
        const border = new THREE.Mesh(new THREE.BoxGeometry(18, 0.16, 11), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 }));
        border.position.y = 0.095;
        const midLine = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 10.6).rotateX(-Math.PI / 2), courtLineMat);
        midLine.position.y = 0.21;
        const hoop1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 0.3), gantrySteelMat);
        hoop1.position.set(-9.2, 1.8, 0);
        const hoop2 = hoop1.clone();
        hoop2.position.x = 9.2;
        const bb1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 1.6), courtLineMat);
        bb1.position.set(-8.9, 3.3, 0);
        const bb2 = bb1.clone();
        bb2.position.x = 8.9;
        g.add(floor, border, midLine, hoop1, hoop2, bb1, bb2);
      }
      group.add(g);
      placedRects.push({ minX: cx - 11, maxX: cx + 11, minZ: cz - 8, maxZ: cz + 8 });
    };
    addCourtOrPlaza(80, 560, false);
    addCourtOrPlaza(180, 560, true);
    addCourtOrPlaza(-80, 520, false);
    addCourtOrPlaza(-80, 710, true);
    addCourtOrPlaza(440, 570, false);
    addCourtOrPlaza(-440, -80, true);
    addCourtOrPlaza(440, -80, true);

    // === ТАКСОПАРК «ПАЛЬМА GO» (x: -286..-246, z: -16..16) ===
    {
      const tx = TAXI_DEPOT_POS.x;
      const tz = TAXI_DEPOT_POS.z;
      const depotBaseY = terrainHeightAt(tx, tz);
      const depotGroup = new THREE.Group();
      depotGroup.position.set(tx, depotBaseY, tz);

      const yellowPaintMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
      const blackSteelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.35 });
      const officeWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });

      // Main asphalt apron
      const apron = new THREE.Mesh(new THREE.BoxGeometry(38, 0.14, 30), asphaltLotMat);
      apron.position.y = 0.07;
      apron.receiveShadow = true;
      depotGroup.add(apron);

      // Yellow perimeter curb & 4 marked taxi parking bays
      const curbN = new THREE.Mesh(new THREE.BoxGeometry(38, 0.25, 0.45), yellowPaintMat);
      curbN.position.set(0, 0.13, -14.8);
      const curbS = curbN.clone();
      curbS.position.z = 14.8;
      const curbW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 30), yellowPaintMat);
      curbW.position.set(-18.8, 0.13, 0);
      depotGroup.add(curbN, curbS, curbW);

      for (const [bx, bz] of [[10, -9], [10, 9], [-10, -9], [-10, 9]] as [number, number][]) {
        const stripeL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.03, 0.18), yellowPaintMat);
        stripeL.position.set(bx, 0.16, bz - 1.8);
        const stripeR = stripeL.clone();
        stripeR.position.z = bz + 1.8;
        depotGroup.add(stripeL, stripeR);
      }

      // Dispatch Office building on West side
      const office = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.2, 8.2), officeWallMat);
      office.position.set(-12.5, 2.1, 0);
      office.castShadow = true;
      office.receiveShadow = true;
      const officeBand = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.85, 8.5), yellowPaintMat);
      officeBand.position.set(-12.5, 3.85, 0);
      const officeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.1, 5.4), shelterGlassMat);
      officeGlass.position.set(-7.7, 1.5, 0);
      depotGroup.add(office, officeBand, officeGlass);

      // Service Canopy & Illuminated Taxi Arch facing East street (x = -215)
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.48, 12), blackSteelMat);
      canopy.position.set(0.5, 4.5, 0);
      canopy.castShadow = true;
      const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.3, 12.2), yellowPaintMat);
      canopyTrim.position.set(0.5, 4.82, 0);
      depotGroup.add(canopy, canopyTrim);
      for (const [px, pz] of [[-3.8, -5.2], [-3.8, 5.2], [4.8, -5.2], [4.8, 5.2]] as [number, number][]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 4.5, 8), blackSteelMat);
        post.position.set(px, 2.25, pz);
        depotGroup.add(post);
      }

      // Entrance Arch Sign facing East
      const archPillarN = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.2, 0.7), blackSteelMat);
      archPillarN.position.set(17.8, 2.6, -5.8);
      const archPillarS = archPillarN.clone();
      archPillarS.position.z = 5.8;
      const archHeader = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 12.6), yellowPaintMat);
      archHeader.position.set(17.8, 5.4, 0);
      const signTex = createSignTexture('ТАКСОПАРК · ПАЛЬМА GO', '#facc15', '#18181b');
      const archSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 1.15, 11.4),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      archSign.position.set(18.25, 5.4, 0);
      depotGroup.add(archPillarN, archPillarS, archHeader, archSign);

      group.add(depotGroup);
      const depotBaseY2 = terrainHeightAt(tx, tz);
      reserve(tx - 12.5, tz, 4.9, 4.2, 4.2, true, depotBaseY2);
      for (const [px, pz] of [[-3.8, -5.2], [-3.8, 5.2], [4.8, -5.2], [4.8, 5.2], [17.8, -5.8], [17.8, 5.8]] as [number, number][]) {
        colliders.push({ minX: tx + px - 0.35, maxX: tx + px + 0.35, minZ: tz + pz - 0.35, maxZ: tz + pz + 0.35, height: depotBaseY2 + 5.0, minY: depotBaseY2, maxY: depotBaseY2 + 5.0, kind: 'prop' });
      }
      placedRects.push({ minX: tx - 20, maxX: tx + 20, minZ: tz - 16, maxZ: tz + 16 });
    }

    // Sidewalk Bus Shelters along major avenues (ALWAYS visible across all quality presets!)
    const busPositions: [number, number, number][] = [
      [40 + 10.6, 56, -Math.PI / 2], [40 - 10.6, 26, Math.PI / 2],
      [-120 + 10.2, 0, Math.PI / 2], [40 + 11.2, -80, Math.PI / 2],
      [120 - 10.2, -80, Math.PI / 2], [-40 + 10.2, 80, Math.PI / 2],
      [40 - 11.2, 500, Math.PI / 2], [120 + 10.2, 520, Math.PI / 2],
      [-560 + 11.2, -40, Math.PI / 2], [560 - 11.2, -420, Math.PI / 2],
      [0, -195 + 11.2, 0], [0, 120 - 11.2, 0],
    ];
    const busStopRoofAccentMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.25 });
    const busBadgeTex = createSignTexture('А · АВТОБУС', '#0284c7', '#ffffff');
    const busBadgeMat = new THREE.MeshBasicMaterial({ map: busBadgeTex });
    for (const [bx, bz, ry] of busPositions) {
      const bg = new THREE.Group();
      bg.position.set(bx, terrainHeightAt(bx, bz), bz);
      bg.rotation.y = ry;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 2.0), gantrySteelMat);
      roof.position.set(0, 2.65, 0);
      const roofStrip = new THREE.Mesh(new THREE.BoxGeometry(4.86, 0.14, 0.22), busStopRoofAccentMat);
      roofStrip.position.set(0, 2.65, 0.94);
      const back = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.25, 0.14), shelterGlassMat);
      back.position.set(0, 1.35, -0.84);
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.65, 0.14), gantrySteelMat);
      postL.position.set(-2.2, 1.32, -0.82);
      const postR = postL.clone();
      postR.position.x = 2.2;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.46, 0.56), woodBenchMat);
      bench.position.set(0, 0.34, -0.32);
      const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.25, 6), busStopRoofAccentMat);
      signPole.position.set(2.55, 1.62, 0.65);
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.12), busBadgeMat);
      signBoard.position.set(2.55, 3.05, 0.65);
      bg.add(roof, roofStrip, back, postL, postR, bench, signPole, signBoard);
      group.add(bg);
    }

    // Route Bus Stop Pole Signs ("А" Transit Markers on sidewalks near BUS_STOPS — ALWAYS visible!)
    {
      const stopPoleMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38, metalness: 0.35 });
      const stopCapMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.15 });
      const stopSignTex = createSignTexture('А · ОСТАНОВКА', '#0284c7', '#ffffff');
      const stopSignFaceMat = new THREE.MeshBasicMaterial({ map: stopSignTex });
      for (const st of BUS_STOPS) {
        const offX = st.x + 11.8;
        const offZ = st.z + 11.8;
        const poleGrp = new THREE.Group();
        poleGrp.position.set(offX, terrainHeightAt(offX, offZ), offZ);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 3.4, 8), stopPoleMat);
        pole.position.y = 1.7;
        const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.78, 0.14), stopSignFaceMat);
        plaque.position.y = 3.25;
        const routeCap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.18, 0.16), stopCapMat);
        routeCap.position.y = 3.72;
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.46, 0.56), woodBenchMat);
        bench.position.set(0, 0.25, 0.85);
        poleGrp.add(pole, plaque, routeCap, bench);
        group.add(poleGrp);
      }
    }

    // === DENSE INSTANCED CITY BLOCK BUILDER (650–900+ varied street-aligned buildings!) ===
    interface BoxItem { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry?: number; color: number; }
    const towerBodies: BoxItem[] = [];
    const aptBodies: BoxItem[] = [];
    const houseBodies: BoxItem[] = [];
    const solidStructBoxes: BoxItem[] = [];
    const trimBoxes: BoxItem[] = [];
    const gableRoofs: BoxItem[] = [];
    const waterTowers: { x: number; y: number; z: number }[] = [];
    const antennas: { x: number; y: number; z: number; h: number }[] = [];
    const hedges: BoxItem[] = [];
    const canopyTrees: { x: number; z: number; s: number; color: number }[] = [];
    const billboards: BoxItem[] = [];
    const glowSigns: BoxItem[] = [];
    const fuelSilos: { x: number; z: number; r: number; h: number }[] = [];
    const rotundaTowers: { x: number; z: number; r: number; h: number; color: number }[] = [];
    const rotundaRings: { x: number; y: number; z: number; r: number }[] = [];
    const hvacUnits: BoxItem[] = [];

    const towerColors = [0x93c5fd, 0x64748b, 0x475569, 0x99f6e4, 0xcbd5e1, 0x60a5fa, 0x334155, 0xbae6fd, 0x7dd3fc];
    const aptColors = [0xfef3c7, 0xfed7aa, 0xe2e8f0, 0xd6d3d1, 0xfde68a, 0xc7d2fe, 0xfecaca, 0xa7f3d0, 0xdbeafe, 0xe7e5e4, 0xf3e8ff];
    const poorColors = [0xb45309, 0x92400e, 0x9a3412, 0x78716c, 0xa8a29e, 0x7f1d1d, 0x57534e, 0x6b5b4e];
    const villaColors = [0xf8fafc, 0xfefce8, 0xf1f5f9, 0xfff7ed];
    const cottageColors = [0xd97706, 0x92400e, 0xfef3c7, 0xa3e635, 0xfde68a, 0xb45309, 0xcbd5e1];
    const roofColors = [0x9a3412, 0xb91c1c, 0x334155, 0x475569, 0x7c2d12, 0x1e3a8a, 0x15803d];
    const awningColors = [0xdc2626, 0x0284c7, 0x16a34a, 0xd97706, 0x7c3aed, 0xe11d48, 0x0d9488];
    const containerColors = [0xdc2626, 0x2563eb, 0x16a34a, 0xea580c, 0xeab308, 0x0891b2];
    const neonColors = [0x38bdf8, 0xf472b6, 0xfbbf24, 0x4ade80, 0xf97316, 0xa78bfa];

    const roadXs = ALL_ROADS_X;
    const roadZs = ALL_ROADS_Z;

    for (let ix = 0; ix < roadXs.length - 1; ix++) {
      for (let iz = 0; iz < roadZs.length - 1; iz++) {
        const bx0 = roadXs[ix] + 15;
        const bx1 = roadXs[ix + 1] - 15;
        const bz0 = roadZs[iz] + 15;
        const bz1 = roadZs[iz + 1] - 15;
        const bw = bx1 - bx0;
        const bd = bz1 - bz0;
        if (bw < 18 || bd < 18) continue;

        const blockCx = (bx0 + bx1) * 0.5;
        const blockCz = (bz0 + bz1) * 0.5;
        const zone = zoneProfileAt(blockCx, blockCz);

        // Tight urban block packing so city looks dense & real, NEVER empty!
        const step =
          zone === 'megacity' ? 27 : zone === 'city' ? 25 : zone === 'poor' ? 24 : zone === 'rich' ? 38 : zone === 'port' ? 34 : 38;
        const cols = Math.max(1, Math.min(8, Math.floor(bw / step)));
        const rows = Math.max(1, Math.min(8, Math.floor(bd / step)));
        const cellW = bw / cols;
        const cellD = bd / rows;

        for (let cx = 0; cx < cols; cx++) {
          for (let cz = 0; cz < rows; cz++) {
            // Keep outer ring edges neat & slightly jitter inner courtyards
            const isEdge = cx === 0 || cx === cols - 1 || cz === 0 || cz === rows - 1;
            const jitterX = (rand() - 0.5) * (isEdge ? 2.5 : Math.min(5, cellW * 0.18));
            const jitterZ = (rand() - 0.5) * (isEdge ? 2.5 : Math.min(5, cellD * 0.18));
            const px = bx0 + (cx + 0.5) * cellW + jitterX;
            const pz = bz0 + (cz + 0.5) * cellD + jitterZ;

            const baseY = terrainHeightAt(px, pz);
            const roll = rand();
            if (zone === 'village' && roll < 0.36) {
              if (isClear(px, pz, 2.5, 2.5, 0.8)) {
                canopyTrees.push({
                  x: px,
                  z: pz,
                  s: 0.9 + rand() * 0.5,
                  color: pick([0x15803d, 0x166534, 0x4d7c0f, 0x65a30d]),
                });
              }
              continue;
            }
            if (!isEdge && roll < (zone === 'megacity' ? 0.12 : zone === 'city' ? 0.16 : 0.22)) {
              if (isClear(px, pz, 3.0, 3.0, 0.8)) {
                canopyTrees.push({
                  x: px,
                  z: pz,
                  s: 0.85 + rand() * 0.45,
                  color: pick([0x16a34a, 0x15803d, 0x22c55e, 0x4d7c0f]),
                });
                hedges.push({ x: px + 2.8, y: terrainHeightAt(px + 2.8, pz) + 0.6, z: pz, sx: 1.6, sy: 1.2, sz: 4.2, color: 0x15803d });
              }
              continue;
            }

            if (zone === 'megacity') {
              const w = Math.min(cellW - 3.5, 13 + rand() * 11);
              const d = Math.min(cellD - 3.5, 13 + rand() * 11);
              if (w < 9 || d < 9 || !isClear(px, pz, w * 0.5, d * 0.5, 1.5)) continue;
              const h = 24 + rand() * 54;
              const col = pick(towerColors);
              const arch = Math.floor(rand() * 4);
              if (arch === 1) {
                // Twin-wing tower: reserve lot without blocking the open gap between wings!
                reserve(px, pz, w * 0.5, d * 0.5, h, false, baseY);
                const wingW = w * 0.36;
                colliders.push(
                  { minX: px - w * 0.28 - wingW * 0.5, maxX: px - w * 0.28 + wingW * 0.5, minZ: pz - d * 0.5, maxZ: pz + d * 0.5, height: baseY + h, minY: baseY - 2, maxY: baseY + h, kind: 'building' },
                  { minX: px + w * 0.28 - wingW * 0.5, maxX: px + w * 0.28 + wingW * 0.5, minZ: pz - d * 0.5, maxZ: pz + d * 0.5, height: baseY + h * 0.88, minY: baseY - 2, maxY: baseY + h * 0.88, kind: 'building' }
                );
              } else {
                reserve(px, pz, w * 0.5, d * 0.5, h, true, baseY);
              }

              if (arch === 0) {
                // Art Deco 3-tier stepped tower with gold cornice bands
                towerBodies.push({ x: px, y: baseY + h * 0.34 - 0.45, z: pz, sx: w, sy: h * 0.68 + 0.9, sz: d, color: col });
                trimBoxes.push({ x: px, y: baseY + h * 0.68, z: pz, sx: w + 0.8, sy: 0.9, sz: d + 0.8, color: 0xf59e0b });
                towerBodies.push({ x: px, y: baseY + h * 0.82, z: pz, sx: w * 0.72, sy: h * 0.28, sz: d * 0.72, color: col });
                trimBoxes.push({ x: px, y: baseY + h * 0.96, z: pz, sx: w * 0.78, sy: 0.8, sz: d * 0.78, color: 0xf59e0b });
                towerBodies.push({ x: px, y: baseY + h * 1.07, z: pz, sx: w * 0.42, sy: h * 0.22, sz: d * 0.42, color: col });
                antennas.push({ x: px, y: baseY + h * 1.18, z: pz, h: 10 + rand() * 12 });
              } else if (arch === 1) {
                // Modern twin-wing tower with skybridge
                const wingW = w * 0.36;
                towerBodies.push({ x: px - w * 0.28, y: baseY + h * 0.5 - 0.45, z: pz, sx: wingW, sy: h + 0.9, sz: d, color: col });
                towerBodies.push({ x: px + w * 0.28, y: baseY + h * 0.44 - 0.45, z: pz, sx: wingW, sy: h * 0.88 + 0.9, sz: d, color: col });
                trimBoxes.push({ x: px, y: baseY + h * 0.56, z: pz, sx: w * 0.34, sy: 3.4, sz: d * 0.48, color: 0x0ea5e9 });
                trimBoxes.push({ x: px - w * 0.28, y: baseY + h + 0.4, z: pz, sx: wingW + 0.6, sy: 0.8, sz: d + 0.6, color: 0x1e293b });
              } else if (arch === 2) {
                // Detailed cylindrical glass curtain-wall skyscraper (with mechanical rings, podium & crown spire!)
                const rad = Math.min(w, d) * 0.46;
                const towerH = h * 0.96;
                rotundaTowers.push({ x: px, z: pz, r: rad, h: towerH, color: col });
                rotundaRings.push({ x: px, y: baseY + towerH * 0.34, z: pz, r: rad + 0.38 });
                rotundaRings.push({ x: px, y: baseY + towerH * 0.68, z: pz, r: rad + 0.38 });
                rotundaRings.push({ x: px, y: baseY + towerH - 1.2, z: pz, r: rad + 0.55 });
                solidStructBoxes.push({ x: px, y: baseY + 4.5 - 0.45, z: pz, sx: w, sy: 9.9, sz: d, color: 0x334155 });
                trimBoxes.push({ x: px, y: baseY + 9.15, z: pz, sx: w + 0.8, sy: 0.78, sz: d + 0.8, color: 0x94a3b8 });
                trimBoxes.push({ x: px, y: baseY + 3.6, z: pz + d * 0.5 + 1.25, sx: w * 0.68, sy: 0.42, sz: 2.4, color: 0x0ea5e9 });
                antennas.push({ x: px, y: baseY + towerH, z: pz, h: 10 + rand() * 12 });
              } else {
                // Classic setback glass skyscraper with mechanical penthouse & illuminated billboard
                towerBodies.push({ x: px, y: baseY + h * 0.5 - 0.45, z: pz, sx: w, sy: h + 0.9, sz: d, color: col });
                const tierW = w * (0.58 + rand() * 0.22);
                const tierD = d * (0.58 + rand() * 0.22);
                const tierH = 5 + rand() * 12;
                towerBodies.push({ x: px, y: baseY + h + tierH * 0.5 - 0.12, z: pz, sx: tierW, sy: tierH + 0.24, sz: tierD, color: col });
                trimBoxes.push({ x: px, y: baseY + h * 0.5, z: pz, sx: w + 0.48, sy: 1.4, sz: d + 0.48, color: 0x1e293b });
                trimBoxes.push({ x: px, y: baseY + h + 0.22, z: pz, sx: w + 0.65, sy: 0.78, sz: d + 0.65, color: 0x1e293b });
                hvacUnits.push({ x: px + tierW * 0.22, y: baseY + h + tierH + 0.75, z: pz, sx: 2.4, sy: 1.6, sz: 2.2, color: 0x94a3b8 });
                antennas.push({ x: px + (rand() - 0.5) * 2, y: baseY + h + tierH, z: pz + (rand() - 0.5) * 2, h: 6 + rand() * 12 });
              }
              if (rand() < 0.58) {
                const side = rand() < 0.5 ? 1 : -1;
                trimBoxes.push({ x: px, y: baseY + 3.4, z: pz + side * (d * 0.5 + 1.05), sx: w * 0.78, sy: 0.35, sz: 2.0, color: pick(awningColors) });
              }
              if (rand() < 0.45) {
                const side = rand() < 0.5 ? 1 : -1;
                billboards.push({ x: px, y: baseY + h * 0.62 + 3, z: pz + side * (d * 0.5 + 0.42), sx: Math.min(w * 0.7, 10), sy: 3.4, sz: 0.35, color: 0x0f172a });
                glowSigns.push({ x: px, y: baseY + h * 0.62 + 3, z: pz + side * (d * 0.5 + 0.7), sx: Math.min(w * 0.6, 8.8), sy: 2.3, sz: 0.16, color: pick(neonColors) });
              }
            } else if (zone === 'city') {
              const w = Math.min(cellW - 3.0, 11 + rand() * 10);
              const d = Math.min(cellD - 3.0, 11 + rand() * 10);
              if (w < 8.5 || d < 8.5 || !isClear(px, pz, w * 0.5, d * 0.5, 1.4)) continue;
              const h = 10 + rand() * 20;
              (rand() < 0.58 ? aptBodies : houseBodies).push({ x: px, y: baseY + h * 0.5 - 0.45, z: pz, sx: w, sy: h + 0.9, sz: d, color: pick(aptColors) });
              reserve(px, pz, w * 0.5, d * 0.5, h, true, baseY);
              trimBoxes.push({ x: px, y: baseY + h + 0.22, z: pz, sx: w + 0.65, sy: 0.78, sz: d + 0.65, color: 0x334155 });
              trimBoxes.push({ x: px, y: baseY + 3.8, z: pz, sx: w + 0.36, sy: 0.4, sz: d + 0.36, color: 0x475569 });
              hvacUnits.push({ x: px + (rand() - 0.5) * w * 0.35, y: baseY + h + 1.15, z: pz + (rand() - 0.5) * d * 0.35, sx: 2.4, sy: 1.5, sz: 1.9, color: 0x94a3b8 });
              hvacUnits.push({ x: px - w * 0.22, y: baseY + h + 0.9, z: pz + d * 0.18, sx: 1.6, sy: 1.1, sz: 1.6, color: 0x64748b });
              if (rand() < 0.66) {
                const side = rand() < 0.5 ? 1 : -1;
                trimBoxes.push({ x: px, y: baseY + 3.1, z: pz + side * (d * 0.5 + 0.95), sx: w * 0.72, sy: 0.38, sz: 1.8, color: pick(awningColors) });
              }
              if (rand() < 0.35) {
                glowSigns.push({ x: px, y: baseY + 4.3, z: pz + d * 0.5 + 0.28, sx: Math.min(w * 0.55, 5.2), sy: 1.0, sz: 0.15, color: pick(neonColors) });
              }
              if (rand() < 0.28) waterTowers.push({ x: px + w * 0.22, y: baseY + h + 0.6, z: pz - d * 0.2 });
            } else if (zone === 'poor') {
              const w = Math.min(cellW - 3.0, 10 + rand() * 9);
              const d = Math.min(cellD - 3.0, 10 + rand() * 9);
              if (w < 8 || d < 8 || !isClear(px, pz, w * 0.5, d * 0.5, 1.4)) continue;
              const h = 6 + rand() * 13;
              aptBodies.push({ x: px, y: baseY + h * 0.5 - 0.45, z: pz, sx: w, sy: h + 0.9, sz: d, color: pick(poorColors) });
              reserve(px, pz, w * 0.5, d * 0.5, h, true, baseY);
              trimBoxes.push({ x: px, y: baseY + h + 0.18, z: pz, sx: w + 0.45, sy: 0.68, sz: d + 0.45, color: 0x292524 });
              if (rand() < 0.4) waterTowers.push({ x: px - w * 0.2, y: baseY + h + 0.5, z: pz + d * 0.2 });
              if (rand() < 0.45) {
                trimBoxes.push({ x: px, y: baseY + 2.9, z: pz + d * 0.5 + 0.85, sx: w * 0.62, sy: 0.32, sz: 1.5, color: pick([0x78350f, 0x3f3f46, 0x9a3412, 0x365314]) });
              }
            } else if (zone === 'rich') {
              const w = 13 + rand() * 7;
              const d = 11 + rand() * 6;
              if (!isClear(px, pz, w * 0.5 + 2.5, d * 0.5 + 2.5, 1.8)) continue;
              const h = 6.2 + rand() * 4.0;
              houseBodies.push({ x: px, y: baseY + h * 0.5 - 0.45, z: pz, sx: w, sy: h + 0.9, sz: d, color: pick(villaColors) });
              reserve(px, pz, w * 0.5, d * 0.5, h, true, baseY);
              gableRoofs.push({ x: px, y: baseY + h + 1.4, z: pz, sx: w + 1.6, sy: 2.8, sz: d + 1.6, color: pick([0x9a3412, 0x7c2d12, 0x334155]) });
              trimBoxes.push({ x: px, y: baseY + 0.09, z: pz + d * 0.5 + 3.0, sx: 6.2, sy: 0.18, sz: 3.6, color: 0x06b6d4 });
              hedges.push({ x: px, y: baseY + 0.65, z: pz - d * 0.5 - 1.8, sx: w + 4, sy: 1.3, sz: 1.0, color: 0x166534 });
              canopyTrees.push({ x: px + w * 0.5 + 2.6, z: pz, s: 1.0 + rand() * 0.35, color: 0x16a34a });
            } else if (zone === 'port') {
              const pr = rand();
              if (pr < 0.45) {
                const w = 16 + rand() * 10;
                const d = 12 + rand() * 8;
                if (!isClear(px, pz, w * 0.5, d * 0.5, 1.8)) continue;
                const h = 8 + rand() * 5;
                houseBodies.push({ x: px, y: baseY + h * 0.5 - 0.45, z: pz, sx: w, sy: h + 0.9, sz: d, color: pick([0x64748b, 0x78716c, 0x94a3b8, 0x475569]) });
                reserve(px, pz, w * 0.5, d * 0.5, h, true, baseY);
                trimBoxes.push({ x: px, y: baseY + h + 0.35, z: pz, sx: w + 0.5, sy: 0.7, sz: d + 0.5, color: 0x1e293b });
              } else if (pr < 0.78) {
                const cw = 9.5;
                const cd = 3.2;
                if (!isClear(px, pz, cw * 0.5 + 1, cd + 1.2, 1.4)) continue;
                const levels = 1 + Math.floor(rand() * 3);
                for (let lv = 0; lv < levels; lv++) {
                  solidStructBoxes.push({ x: px, y: baseY + 1.3 + lv * 2.65, z: pz, sx: cw, sy: 2.6, sz: cd, color: pick(containerColors) });
                }
                reserve(px, pz, cw * 0.5, cd * 0.5, levels * 2.65, true, baseY);
              } else {
                // Industrial Fuel Silo Tanks
                if (!isClear(px, pz, 5.2, 5.2, 1.5)) continue;
                const rad = 3.8 + rand() * 1.4;
                const h = 9 + rand() * 6;
                fuelSilos.push({ x: px, z: pz, r: rad, h });
                reserve(px, pz, rad, rad, h, true, baseY);
              }
            } else {
              const w = 8.5 + rand() * 5.5;
              const d = 7.5 + rand() * 5;
              if (!isClear(px, pz, w * 0.5 + 1.4, d * 0.5 + 1.4, 1.6)) continue;
              const h = 4.2 + rand() * 2.4;
              houseBodies.push({ x: px, y: baseY + h * 0.5 - 0.45, z: pz, sx: w, sy: h + 0.9, sz: d, color: pick(cottageColors) });
              reserve(px, pz, w * 0.5, d * 0.5, h, true, baseY);
              gableRoofs.push({ x: px, y: baseY + h + 1.3, z: pz, sx: w + 1.3, sy: 2.6, sz: d + 1.3, color: pick(roofColors) });
              canopyTrees.push({
                x: px + (rand() < 0.5 ? 1 : -1) * (w * 0.5 + 3.0),
                z: pz + (rand() - 0.5) * 4,
                s: 0.95 + rand() * 0.4,
                color: pick([0x15803d, 0x166534, 0x4d7c0f]),
              });
            }
          }
        }
      }
    }

    const spawnInstanced = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      items: BoxItem[],
      castShadow: boolean,
      receiveShadow: boolean,
      parent: THREE.Group = group
    ) => {
      if (items.length === 0) return;
      const inst = new THREE.InstancedMesh(geo, mat, items.length);
      inst.castShadow = castShadow;
      inst.receiveShadow = receiveShadow;
      const dObj = new THREE.Object3D();
      const cObj = new THREE.Color();
      items.forEach((it, idx) => {
        dObj.position.set(it.x, it.y, it.z);
        dObj.rotation.set(0, it.ry ?? 0, 0);
        dObj.scale.set(it.sx, it.sy, it.sz);
        dObj.updateMatrix();
        inst.setMatrixAt(idx, dObj.matrix);
        cObj.setHex(it.color);
        inst.setColorAt(idx, cObj);
      });
      inst.computeBoundingSphere();
      parent.add(inst);
    };

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const towerMat = new THREE.MeshStandardMaterial({ map: textures.skyscraper, roughness: 0.35, metalness: 0.45 });
    const aptMat = new THREE.MeshStandardMaterial({ map: textures.brickBuilding, roughness: 0.78, metalness: 0.08 });
    const houseFillMat = new THREE.MeshStandardMaterial({ map: textures.stuccoHouse, roughness: 0.85, metalness: 0.04 });
    const fillTrimMat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.14 });
    const roofPyrGeo = new THREE.ConeGeometry(0.72, 1, 4);
    roofPyrGeo.rotateY(Math.PI / 4);
    const neonSignMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    spawnInstanced(unitBox, towerMat, towerBodies, true, true);
    spawnInstanced(unitBox, aptMat, aptBodies, true, true);
    spawnInstanced(unitBox, houseFillMat, houseBodies, true, true);
    spawnInstanced(unitBox, fillTrimMat, solidStructBoxes, true, true);
    spawnInstanced(unitBox, fillTrimMat, trimBoxes, false, true, detailGroup);
    spawnInstanced(roofPyrGeo, fillTrimMat, gableRoofs, true, true);
    spawnInstanced(unitBox, fillTrimMat, billboards, false, false, detailGroup);
    spawnInstanced(unitBox, neonSignMat, glowSigns, false, false, detailGroup);
    spawnInstanced(unitBox, new THREE.MeshStandardMaterial({ roughness: 0.9 }), hedges, false, true, detailGroup);
    spawnInstanced(unitBox, new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.58, metalness: 0.45 }), hvacUnits, false, true, detailGroup);

    // High-detail Cylindrical Glass Curtain-Wall Skyscrapers (replacing bare grey tubes!)
    if (rotundaTowers.length > 0) {
      const rotTex = textures.skyscraper.clone();
      rotTex.needsUpdate = true;
      rotTex.repeat.set(3, 3);
      const rotGeo = new THREE.CylinderGeometry(1, 1, 1, 18).translate(0, 0.5, 0);
      const rotMat = new THREE.MeshStandardMaterial({ map: rotTex, roughness: 0.26, metalness: 0.58 });
      const rotInst = new THREE.InstancedMesh(rotGeo, rotMat, rotundaTowers.length);
      rotInst.castShadow = true;
      rotInst.receiveShadow = true;
      const dObj = new THREE.Object3D();
      const cObj = new THREE.Color();
      rotundaTowers.forEach((rt, i) => {
        dObj.position.set(rt.x, terrainHeightAt(rt.x, rt.z) - 0.4, rt.z);
        dObj.rotation.set(0, 0, 0);
        dObj.scale.set(rt.r, rt.h + 0.4, rt.r);
        dObj.updateMatrix();
        rotInst.setMatrixAt(i, dObj.matrix);
        cObj.setHex(rt.color);
        rotInst.setColorAt(i, cObj);
      });
      rotInst.computeBoundingSphere();
      group.add(rotInst);

      const ringGeo = new THREE.CylinderGeometry(1, 1, 1.45, 18);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
      const ringInst = new THREE.InstancedMesh(ringGeo, ringMat, rotundaRings.length);
      rotundaRings.forEach((rr, i) => {
        dObj.position.set(rr.x, rr.y, rr.z);
        dObj.rotation.set(0, 0, 0);
        dObj.scale.set(rr.r, 1, rr.r);
        dObj.updateMatrix();
        ringInst.setMatrixAt(i, dObj.matrix);
      });
      ringInst.computeBoundingSphere();
      detailGroup.add(ringInst);
    }

    // Real Port/Industrial Fuel Silos with Conical Roof Caps & Hazard Bands
    if (fuelSilos.length > 0) {
      const siloGeo = new THREE.CylinderGeometry(1, 1, 1, 16).translate(0, 0.5, 0);
      const domeGeo = new THREE.ConeGeometry(1.04, 0.28, 16).translate(0, 1.12, 0);
      const bandGeo = new THREE.CylinderGeometry(1.02, 1.02, 0.08, 16).translate(0, 0.82, 0);
      const siloInst = new THREE.InstancedMesh(siloGeo, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.55 }), fuelSilos.length);
      const domeInst = new THREE.InstancedMesh(domeGeo, new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.5 }), fuelSilos.length);
      const bandInst = new THREE.InstancedMesh(bandGeo, new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }), fuelSilos.length);
      const dObj = new THREE.Object3D();
      fuelSilos.forEach((s, i) => {
        dObj.position.set(s.x, terrainHeightAt(s.x, s.z), s.z);
        dObj.rotation.set(0, 0, 0);
        dObj.scale.set(s.r, s.h, s.r);
        dObj.updateMatrix();
        siloInst.setMatrixAt(i, dObj.matrix);
        domeInst.setMatrixAt(i, dObj.matrix);
        bandInst.setMatrixAt(i, dObj.matrix);
      });
      siloInst.computeBoundingSphere();
      domeInst.computeBoundingSphere();
      bandInst.computeBoundingSphere();
      group.add(siloInst, domeInst, bandInst);
    }

    // === CITY-WIDE SIDEWALK STREET FURNITURE (Benches, Trash Bins, Shrub Planters, Corner Bollards) ===
    const benchList: { x: number; z: number; ry: number }[] = [];
    const binList: { x: number; z: number }[] = [];
    const planterList: { x: number; z: number }[] = [];
    for (const seg of ROAD_SEGMENTS) {
      if (seg.kind === 'dirt' || seg.kind === 'bridge' || seg.kind === 'highway') continue;
      if (seg.sidewalk < 3.5) continue;
      const offset = seg.width * 0.5 + 2.2;
      for (let pos = Math.max(-520, seg.start + 18); pos <= Math.min(520, seg.end - 18); pos += 36) {
        // Keep street furniture well away from road intersections!
        let nearCross = false;
        const crosses = seg.axis === 'x' ? ALL_ROADS_X : ALL_ROADS_Z;
        for (const c of crosses) {
          if (Math.abs(pos - c) < 16) {
            nearCross = true;
            break;
          }
        }
        if (nearCross) continue;
        const side = ((Math.round(pos) + Math.round(seg.coord)) & 1) === 0 ? 1 : -1;
        const fx = seg.axis === 'x' ? pos : seg.coord + side * offset;
        const fz = seg.axis === 'x' ? seg.coord + side * offset : pos;
        if (Math.hypot(fx - 40, fz - 16) < 25) continue;
        if (fx > 1250) continue; // Keep industrial roads clear for heavy trucks
        benchList.push({ x: fx, z: fz, ry: seg.axis === 'x' ? 0 : Math.PI / 2 });
        binList.push({
          x: seg.axis === 'x' ? fx + 2.2 : fx,
          z: seg.axis === 'x' ? fz : fz + 2.2,
        });
        planterList.push({
          x: seg.axis === 'x' ? fx - 2.3 : fx,
          z: seg.axis === 'x' ? fz : fz - 2.3,
        });
      }
    }
    if (benchList.length > 0) {
      const benchGeo = new THREE.BoxGeometry(2.1, 0.52, 0.62);
      const benchInst = new THREE.InstancedMesh(benchGeo, woodBenchMat, benchList.length);
      const binGeo = new THREE.CylinderGeometry(0.28, 0.24, 0.85, 8);
      const binInst = new THREE.InstancedMesh(binGeo, gantrySteelMat, binList.length);
      const potGeo = new THREE.BoxGeometry(1.15, 0.55, 1.15);
      const potInst = new THREE.InstancedMesh(potGeo, new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88 }), planterList.length);
      const shrubGeo = new THREE.DodecahedronGeometry(0.62, 0);
      const shrubInst = new THREE.InstancedMesh(shrubGeo, new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.86 }), planterList.length);
      const dObj = new THREE.Object3D();
      benchList.forEach((b, i) => {
        dObj.position.set(b.x, terrainHeightAt(b.x, b.z) + 0.36, b.z);
        dObj.rotation.set(0, b.ry, 0);
        dObj.scale.setScalar(1);
        dObj.updateMatrix();
        benchInst.setMatrixAt(i, dObj.matrix);
      });
      binList.forEach((b, i) => {
        dObj.position.set(b.x, terrainHeightAt(b.x, b.z) + 0.52, b.z);
        dObj.rotation.set(0, 0, 0);
        dObj.scale.setScalar(1);
        dObj.updateMatrix();
        binInst.setMatrixAt(i, dObj.matrix);
      });
      planterList.forEach((p, i) => {
        const py = terrainHeightAt(p.x, p.z);
        dObj.position.set(p.x, py + 0.36, p.z);
        dObj.rotation.set(0, i * 0.3, 0);
        dObj.scale.setScalar(1);
        dObj.updateMatrix();
        potInst.setMatrixAt(i, dObj.matrix);
        dObj.position.set(p.x, py + 0.92, p.z);
        dObj.updateMatrix();
        shrubInst.setMatrixAt(i, dObj.matrix);
      });
      benchInst.computeBoundingSphere();
      binInst.computeBoundingSphere();
      potInst.computeBoundingSphere();
      shrubInst.computeBoundingSphere();
      detailGroup.add(benchInst, binInst, potInst, shrubInst);
    }

    if (waterTowers.length > 0) {
      const tankGeo = new THREE.CylinderGeometry(1.1, 1.1, 2.2, 8).translate(0, 2.4, 0);
      const wtLegGeo = new THREE.CylinderGeometry(0.9, 1.05, 1.4, 4).translate(0, 0.7, 0);
      const wtInst = new THREE.InstancedMesh(tankGeo, new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 }), waterTowers.length);
      const wtLegInst = new THREE.InstancedMesh(wtLegGeo, new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.65, metalness: 0.5 }), waterTowers.length);
      const dObj = new THREE.Object3D();
      waterTowers.forEach((wt, i) => {
        dObj.position.set(wt.x, wt.y, wt.z);
        dObj.rotation.set(0, i * 0.4, 0);
        dObj.scale.setScalar(1);
        dObj.updateMatrix();
        wtInst.setMatrixAt(i, dObj.matrix);
        wtLegInst.setMatrixAt(i, dObj.matrix);
      });
      wtInst.computeBoundingSphere();
      wtLegInst.computeBoundingSphere();
      detailGroup.add(wtInst, wtLegInst);
    }

    if (antennas.length > 0) {
      const spireGeo = new THREE.CylinderGeometry(0.08, 0.24, 1, 6).translate(0, 0.5, 0);
      const beaconGeo = new THREE.SphereGeometry(0.32, 6, 5);
      const spireInst = new THREE.InstancedMesh(spireGeo, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 }), antennas.length);
      const beaconInst = new THREE.InstancedMesh(beaconGeo, new THREE.MeshBasicMaterial({ color: 0xef4444 }), antennas.length);
      const dObj = new THREE.Object3D();
      antennas.forEach((an, i) => {
        dObj.position.set(an.x, an.y, an.z);
        dObj.rotation.set(0, 0, 0);
        dObj.scale.set(1, an.h, 1);
        dObj.updateMatrix();
        spireInst.setMatrixAt(i, dObj.matrix);

        dObj.position.set(an.x, an.y + an.h, an.z);
        dObj.scale.setScalar(1);
        dObj.updateMatrix();
        beaconInst.setMatrixAt(i, dObj.matrix);
      });
      spireInst.computeBoundingSphere();
      beaconInst.computeBoundingSphere();
      detailGroup.add(spireInst, beaconInst);
    }

    if (canopyTrees.length > 0) {
      const tGeo = new THREE.CylinderGeometry(0.24, 0.36, 3.6, 7).translate(0, 1.8, 0);
      const cGeo = new THREE.DodecahedronGeometry(2.35, 0).translate(0, 4.9, 0);
      const tInst = new THREE.InstancedMesh(tGeo, trunkMat, canopyTrees.length);
      const cInst = new THREE.InstancedMesh(cGeo, new THREE.MeshStandardMaterial({ roughness: 0.86 }), canopyTrees.length);
      const dObj = new THREE.Object3D();
      const cObj = new THREE.Color();
      canopyTrees.forEach((tr, i) => {
        dObj.position.set(tr.x, terrainHeightAt(tr.x, tr.z) - 0.15, tr.z);
        dObj.rotation.set(0, i * 1.13, 0);
        dObj.scale.setScalar(tr.s);
        dObj.updateMatrix();
        tInst.setMatrixAt(i, dObj.matrix);
        cInst.setMatrixAt(i, dObj.matrix);
        cObj.setHex(tr.color);
        cInst.setColorAt(i, cObj);
      });
      tInst.computeBoundingSphere();
      cInst.computeBoundingSphere();
      group.add(tInst, cInst);
    }
  }

  // === 10. VAST LAYERED FORESTS, WORKING FARMS & DENSE RURAL VILLAGES ===
  // Real-world inspired rural architecture: red board-and-batten barns, corrugated silos,
  // arched greenhouses, tilled crop fields, orchards, tractors, windmills, hay bales, split-rail fences,
  // lakeside pier with reeds & moored boat, plus 1,100+ multi-species instanced forest trees & undergrowth!
  {
    let rSeed = 918273;
    const rRand = () => {
      rSeed = (rSeed * 1664525 + 1013904223) >>> 0;
      return rSeed / 4294967296;
    };
    const rPick = <T,>(arr: T[]): T => arr[Math.floor(rRand() * arr.length)];

    // Dedicated shared rural materials
    const barnRedMat = new THREE.MeshStandardMaterial({ color: 0x9b1c1c, roughness: 0.86 });
    const barnTrimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
    const barnRoofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.76, metalness: 0.2 });
    const siloMetalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.62 });
    const siloDarkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.55 });
    const greenGlassMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.62,
    });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.96 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.9 });
    const fenceWoodMat = new THREE.MeshStandardMaterial({ color: 0x8d6340, roughness: 0.92 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 });
    const warmWinMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0x78350f, emissiveIntensity: 0.55, roughness: 0.35 });
    const hayGoldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.94 });
    const cropWheatMat = new THREE.MeshStandardMaterial({ color: 0xd9a726, roughness: 0.9 });
    const cropCornMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
    const cropCabbageMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.86 });
    const cropFlowerHeadMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.8 });
    const waterTroughMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.18, metalness: 0.2 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const cabSteelMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.55, metalness: 0.55 });
    const birchBarkMat = new THREE.MeshStandardMaterial({ color: 0xe5e5e4, roughness: 0.82 });
    const pineNeedleMat = new THREE.MeshStandardMaterial({ roughness: 0.88 });
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 });
    const cattailMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.92 });
    const mossRockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.94 });

    const ruralRects: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
    const fencePosts: { x: number; z: number; h: number }[] = [];
    const fenceRails: { x: number; y: number; z: number; len: number; ry: number }[] = [];
    const hayRounds: { x: number; y: number; z: number; ry: number }[] = [];
    const haySquares: { x: number; y: number; z: number; ry: number }[] = [];
    const pineList: { x: number; z: number; s: number; color: number }[] = [];
    const oakList: { x: number; z: number; s: number; color: number }[] = [];
    const birchList: { x: number; z: number; s: number; color: number }[] = [];
    const bushList: { x: number; z: number; sx: number; sy: number; sz: number; color: number }[] = [];
    const boulderList: { x: number; z: number; sx: number; sy: number; sz: number; ry: number }[] = [];
    const fallenLogList: { x: number; z: number; len: number; ry: number }[] = [];
    const orchardTrees: { x: number; z: number; s: number; fruitColor: number }[] = [];

    const onLandSafe = (x: number, z: number, margin = 20): boolean => {
      const m = margin;
      const inMainNorth = x >= -1440 + m && x <= 1160 - m && z >= -1380 + m && z <= 198 - m;
      const inWestPen = x >= -1440 + m && x <= -155 - m && z >= 202 && z <= 1380 - m;
      const inEastPen = x >= 282 + m && x <= 1160 - m && z >= 202 && z <= 1380 - m;
      const inSouthShore = x >= -155 + m && x <= 280 - m && z >= 362 + m && z <= 1380 - m;
      const inFactoryBack = x >= 1270 + m && x <= 1895 - m && z >= -360 + m && z <= -296;
      return inMainNorth || inWestPen || inEastPen || inSouthShore || inFactoryBack;
    };

    const hitsRoad = (x: number, z: number, pad: number): boolean => {
      for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
        const seg = ROAD_SEGMENTS[i];
        if (isPointOnRoadSegment(x, z, seg, pad)) return true;
      }
      return false;
    };

    const hitsMountain = (x: number, z: number, pad: number): boolean => {
      for (let i = 0; i < hillSpecs.length; i++) {
        const h = hillSpecs[i];
        if (Math.hypot(x - h.x, z - h.z) < h.r + pad) return true;
      }
      return false;
    };

    const isRuralFree = (x: number, z: number, hw: number, hd: number, checkRural = true): boolean => {
      const r = Math.max(hw, hd);
      if (!onLandSafe(x, z, r + 14)) return false;
      if (isDeepWater(x, z)) return false;
      if (Math.hypot(x + 460, z - 540) < 46 + r) return false; // Village lake + shore margin
      if (hitsMountain(x, z, r + 5)) return false;
      if (hitsRoad(x, z, r + 2.8)) return false;
      const minX = x - hw - 1.2;
      const maxX = x + hw + 1.2;
      const minZ = z - hd - 1.2;
      const maxZ = z + hd + 1.2;
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (c.kind === 'prop' && c.maxX - c.minX < 2.2) continue;
        if (minX < c.maxX + 1.5 && maxX > c.minX - 1.5 && minZ < c.maxZ + 1.5 && maxZ > c.minZ - 1.5) return false;
      }
      if (checkRural) {
        for (let i = 0; i < ruralRects.length; i++) {
          const rr = ruralRects[i];
          if (minX < rr.maxX && maxX > rr.minX && minZ < rr.maxZ && maxZ > rr.minZ) return false;
        }
      }
      return true;
    };

    const reserveRural = (x: number, z: number, hw: number, hd: number, h = 0, solid = false, baseY = 0) => {
      ruralRects.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
      if (solid) {
        colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, height: baseY + h, minY: baseY - 2, maxY: baseY + h, kind: 'building' });
      }
    };

    // Classic red board-and-batten barn with gambrel roof, white X-doors & hayloft overhang
    const addRedBarn = (x: number, z: number, ry = 0) => {
      const hw = Math.abs(Math.sin(ry)) > 0.5 ? 5.8 : 7.8;
      const hd = Math.abs(Math.sin(ry)) > 0.5 ? 7.8 : 5.8;
      if (!isRuralFree(x, z, hw, hd)) return;
      const baseY = terrainHeightAt(x, z);
      const bg = new THREE.Group();
      bg.position.set(x, baseY, z);
      bg.rotation.y = ry;
      // Stone foundation plinth + crimson body
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.35, 10.6), stoneMat);
      plinth.position.y = -0.13;
      const body = new THREE.Mesh(new THREE.BoxGeometry(14.2, 6.2, 10.2), barnRedMat);
      body.position.y = 3.6;
      body.castShadow = true;
      body.receiveShadow = true;
      bg.add(plinth, body);
      // Gambrel 2-slope roof (lower steep deck + upper shallow ridge)
      const lowRoof = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.35, 6.4), barnRoofMat);
      lowRoof.position.set(0, 7.6, 3.0);
      lowRoof.rotation.x = 0.58;
      const lowRoof2 = lowRoof.clone();
      lowRoof2.position.z = -3.0;
      lowRoof2.rotation.x = -0.58;
      const topRoof = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.35, 3.9), barnRoofMat);
      topRoof.position.set(0, 9.65, 1.35);
      topRoof.rotation.x = 0.26;
      const topRoof2 = topRoof.clone();
      topRoof2.position.z = -1.35;
      topRoof2.rotation.x = -0.26;
      const gable = new THREE.Mesh(new THREE.BoxGeometry(14.0, 2.8, 6.6), barnRedMat);
      gable.position.y = 8.0;
      const cupola = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), barnRedMat);
      cupola.position.y = 10.7;
      const cupCap = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.2, 4).rotateY(Math.PI / 4), barnRoofMat);
      cupCap.position.y = 12.1;
      bg.add(lowRoof, lowRoof2, topRoof, topRoof2, gable, cupola, cupCap);
      // White corner trims
      for (const sx of [-7.12, 7.12]) {
        for (const sz of [-5.12, 5.12]) {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.4, 0.32), barnTrimMat);
          trim.position.set(sx, 3.55, sz);
          bg.add(trim);
        }
      }
      // White X-braced sliding barn doors on front & back
      for (const sz of [5.14, -5.14]) {
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.1, 0.16), barnTrimMat);
        doorFrame.position.set(0, 2.5, sz);
        const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.7, 0.18), barnRedMat);
        doorPanel.position.set(0, 2.5, sz);
        const x1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 0.22), barnTrimMat);
        x1.position.set(0, 2.5, sz);
        x1.rotation.z = 0.72;
        const x2 = x1.clone();
        x2.rotation.z = -0.72;
        const hayDoor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.0, 0.18), barnTrimMat);
        hayDoor.position.set(0, 7.8, sz * 0.66);
        const hoistBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 1.8), barnTrimMat);
        hoistBeam.position.set(0, 9.35, sz * 0.76);
        bg.add(doorFrame, doorPanel, x1, x2, hayDoor, hoistBeam);
      }
      // Small lit side windows
      for (const sx of [-4.4, 4.4]) {
        for (const sz of [5.15, -5.15]) {
          const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.14), warmWinMat);
          w.position.set(sx, 4.3, sz);
          bg.add(w);
        }
      }
      group.add(bg);
      reserveRural(x, z, hw, hd, 10.5, true, baseY);
    };

    // Corrugated galvanized steel grain silo with conical roof & side chute
    const addGrainSilo = (x: number, z: number, r = 3.2, h = 13.5) => {
      if (!isRuralFree(x, z, r + 0.8, r + 0.8)) return;
      const baseY = terrainHeightAt(x, z);
      const sg = new THREE.Group();
      sg.position.set(x, baseY, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.28, r + 0.35, 1.4, 16), stoneMat);
      base.position.y = 0.0;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18), siloMetalMat);
      shaft.position.y = h * 0.5 + 0.6;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r + 0.25, 2.7, 18), siloDarkMat);
      cap.position.y = h + 1.9;
      const chute = new THREE.Mesh(new THREE.BoxGeometry(0.85, h - 1.2, 0.9), siloDarkMat);
      chute.position.set(r + 0.15, h * 0.5 + 0.5, 0);
      sg.add(base, shaft, cap, chute);
      for (let bi = 1; bi <= 4; bi++) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.08, r + 0.08, 0.18, 18), siloDarkMat);
        ring.position.y = 0.8 + (bi / 5) * h;
        sg.add(ring);
      }
      group.add(sg);
      reserveRural(x, z, r + 0.4, r + 0.4, h + 2, true, baseY);
    };

    // Arched translucent polycarbonate greenhouse / hoophouse with raised beds inside
    const addGreenhouse = (x: number, z: number, ry = 0, len = 14) => {
      const hw = Math.abs(Math.sin(ry)) > 0.5 ? len * 0.5 + 0.6 : 3.2;
      const hd = Math.abs(Math.sin(ry)) > 0.5 ? 3.2 : len * 0.5 + 0.6;
      if (!isRuralFree(x, z, hw, hd)) return;
      const baseY = terrainHeightAt(x, z);
      const gg = new THREE.Group();
      gg.position.set(x, baseY, z);
      gg.rotation.y = ry;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.64, len), soilMat);
      pad.position.y = -0.18;
      pad.receiveShadow = true;
      gg.add(pad);
      // Raised green crop beds visible inside the tunnel
      for (const bx of [-1.45, 1.45]) {
        const bed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, len - 1.8), cropCornMat);
        bed.position.set(bx, 0.35, 0);
        gg.add(bed);
      }
      const tunnelGeo = new THREE.CylinderGeometry(2.75, 2.75, len, 14, 1, false, 0, Math.PI);
      tunnelGeo.rotateZ(Math.PI / 2);
      tunnelGeo.rotateY(Math.PI / 2);
      const tunnel = new THREE.Mesh(tunnelGeo, greenGlassMat);
      tunnel.position.y = 0.12;
      gg.add(tunnel);
      // Curved steel ribs along the greenhouse length
      const ribCount = 6;
      const ribGeo = new THREE.TorusGeometry(2.78, 0.08, 6, 14, Math.PI);
      for (let ri = 0; ri < ribCount; ri++) {
        const rib = new THREE.Mesh(ribGeo, siloDarkMat);
        rib.position.set(0, 0.12, -len * 0.5 + (ri / (ribCount - 1)) * len);
        gg.add(rib);
      }
      for (const ez of [-len * 0.5, len * 0.5]) {
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.2), timberMat);
        doorFrame.position.set(0, 1.15, ez);
        gg.add(doorFrame);
      }
      group.add(gg);
      reserveRural(x, z, hw, hd, 3.1, true, baseY);
    };

    // Rustic village farmhouse / log cabin with stone chimney, covered porch & firewood
    const addFarmhouse = (x: number, z: number, ry = 0, wallHex = 0xfef3c7, roofHex = 0x7c2d12) => {
      const hw = 5.4;
      const hd = 5.4;
      if (!isRuralFree(x, z, hw, hd)) return;
      const baseY = terrainHeightAt(x, z);
      const hg = new THREE.Group();
      hg.position.set(x, baseY, z);
      hg.rotation.y = ry;
      const wMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.88 });
      const rMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.82 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.3, 7.6), stoneMat);
      base.position.y = -0.15;
      const body = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.1, 7.2), wMat);
      body.position.y = 2.55;
      body.castShadow = true;
      body.receiveShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 3.0, 4).rotateY(Math.PI / 4), rMat);
      roof.scale.set(1.05, 1, 0.88);
      roof.position.y = 6.05;
      roof.castShadow = true;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.2, 1.0), stoneMat);
      chimney.position.set(2.8, 6.2, -1.6);
      // Covered wooden front porch
      const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.36, 2.3), timberMat);
      deck.position.set(0, 0.32, 4.65);
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.22, 2.6), rMat);
      porchRoof.position.set(0, 3.1, 4.75);
      porchRoof.rotation.x = 0.16;
      for (const px of [-3.3, 0, 3.3]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.65, 0.22), barnTrimMat);
        post.position.set(px, 1.72, 5.65);
        hg.add(post);
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.3, 0.18), timberMat);
      door.position.set(0, 1.62, 3.62);
      for (const wx of [-2.7, 2.7]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.25, 0.14), warmWinMat);
        win.position.set(wx, 2.5, 3.62);
        const winBack = win.clone();
        winBack.position.z = -3.62;
        hg.add(win, winBack);
      }
      const logStack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 0.9), timberMat);
      logStack.position.set(-4.95, 0.5, 0);
      hg.add(base, body, roof, chimney, deck, porchRoof, door, logStack);
      group.add(hg);
      reserveRural(x, z, hw, hd, 6.6, true, baseY);
    };

    // Detailed farm tractor (big rear treaded wheels, small front wheels, exhaust stack, open cab)
    const addTractor = (x: number, z: number, ry = 0, bodyHex = 0xdc2626) => {
      if (!isRuralFree(x, z, 2.6, 2.6)) return;
      const baseY = terrainHeightAt(x, z);
      const tg = new THREE.Group();
      tg.position.set(x, baseY, z);
      tg.rotation.y = ry;
      const bMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.45, metalness: 0.25 });
      const rearWheelGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.55, 12).rotateZ(Math.PI / 2);
      const frontWheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.35, 10).rotateZ(Math.PI / 2);
      const rw1 = new THREE.Mesh(rearWheelGeo, tireMat);
      rw1.position.set(-1.12, 0.95, -0.95);
      const rw2 = rw1.clone();
      rw2.position.x = 1.12;
      const fw1 = new THREE.Mesh(frontWheelGeo, tireMat);
      fw1.position.set(-0.88, 0.5, 1.35);
      const fw2 = fw1.clone();
      fw2.position.x = 0.88;
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 3.1), cabSteelMat);
      chassis.position.set(0, 0.88, 0.15);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.95, 2.0), bMat);
      hood.position.set(0, 1.48, 0.85);
      hood.castShadow = true;
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 1.45), bMat);
      cabRoof.position.set(0, 2.85, -0.82);
      for (const px of [-0.72, 0.72]) {
        for (const pz of [-1.45, -0.18]) {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.65, 0.09), cabSteelMat);
          p.position.set(px, 2.0, pz);
          tg.add(p);
        }
      }
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.35, 6), cabSteelMat);
      exhaust.position.set(0.45, 2.25, 1.25);
      tg.add(rw1, rw2, fw1, fw2, chassis, hood, cabRoof, exhaust);
      detailGroup.add(tg);
      reserveRural(x, z, 2.1, 2.4, 2.9, true, baseY);
    };

    // Classic steel A-frame farm windmill with multi-blade rotor
    const addWindmill = (x: number, z: number) => {
      if (!isRuralFree(x, z, 2.6, 2.6)) return;
      const baseY = terrainHeightAt(x, z);
      const wg = new THREE.Group();
      wg.position.set(x, baseY, z);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 12.6, 0.22), siloDarkMat);
          leg.position.set(sx * 1.15, 6.1, sz * 1.15);
          leg.rotation.z = sx * 0.09;
          leg.rotation.x = -sz * 0.09;
          wg.add(leg);
        }
      }
      for (let h = 3; h <= 9.5; h += 3.2) {
        const s = 2.3 - h * 0.14;
        const brace = new THREE.Mesh(new THREE.BoxGeometry(s, 0.16, s), siloDarkMat);
        brace.position.y = h;
        wg.add(brace);
      }
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 1.4), barnRedMat);
      hub.position.set(0, 12.6, 0);
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.18, 10).rotateX(Math.PI / 2), siloMetalMat);
      rotor.position.set(0, 12.6, 0.85);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 2.3), barnRedMat);
      tail.position.set(0, 12.6, -1.9);
      wg.add(hub, rotor, tail);
      group.add(wg);
      reserveRural(x, z, 2.0, 2.0, 13, true, baseY);
    };

    // Plowed dark-soil crop plots with lush rows of wheat, corn, cabbage or sunflowers
    const addCropField = (x: number, z: number, w: number, d: number, kind: 'wheat' | 'corn' | 'cabbage' | 'sunflower') => {
      if (!onLandSafe(x, z, Math.max(w, d) * 0.5 + 10)) return;
      if (hitsRoad(x, z, Math.max(w, d) * 0.5 - 2)) return;
      const baseY = terrainHeightAt(x, z);
      const fg = new THREE.Group();
      fg.position.set(x, baseY, z);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, d), soilMat);
      soil.position.y = -0.24;
      soil.receiveShadow = true;
      fg.add(soil);
      // Timber border rails around the plowed plot
      for (const sz of [-d * 0.5, d * 0.5]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.28, 0.26), fenceWoodMat);
        b.position.set(0, 0.16, sz);
        fg.add(b);
      }
      const rowMat =
        kind === 'wheat' ? cropWheatMat : kind === 'corn' ? cropCornMat : kind === 'cabbage' ? cropCabbageMat : cropCornMat;
      const rowH = kind === 'wheat' ? 0.92 : kind === 'corn' ? 1.65 : kind === 'cabbage' ? 0.45 : 1.35;
      const rowSpacing = kind === 'cabbage' ? 2.1 : 2.3;
      const rows = Math.max(2, Math.floor((d - 2.4) / rowSpacing));
      for (let ri = 0; ri < rows; ri++) {
        const rz = -d * 0.5 + 1.5 + (ri / Math.max(1, rows - 1)) * (d - 3.0);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(w - 2.2, rowH, 0.95), rowMat);
        strip.position.set(0, rowH * 0.5 + 0.08, rz);
        fg.add(strip);
        if (kind === 'sunflower') {
          const cap = new THREE.Mesh(new THREE.BoxGeometry(w - 2.4, 0.35, 1.05), cropFlowerHeadMat);
          cap.position.set(0, rowH + 0.18, rz);
          fg.add(cap);
        }
      }
      group.add(fg);
      reserveRural(x, z, w * 0.5 + 1.2, d * 0.5 + 1.2, 0.5, false, baseY);
    };

    // Instanced wooden split-rail fence runs framing pastures, paddocks & lanes
    const addFenceRun = (x1: number, z1: number, x2: number, z2: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const dist = Math.hypot(dx, dz);
      if (dist < 4) return;
      const steps = Math.max(1, Math.round(dist / 4.2));
      const ry = Math.atan2(dx, dz);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x1 + dx * t;
        const pz = z1 + dz * t;
        if (!onLandSafe(px, pz, 8) || isDeepWater(px, pz) || hitsRoad(px, pz, 1.2)) continue;
        fencePosts.push({ x: px, z: pz, h: 1.35 });
        if (i < steps) {
          const nx = x1 + dx * ((i + 1) / steps);
          const nz = z1 + dz * ((i + 1) / steps);
          if (!hitsRoad((px + nx) * 0.5, (pz + nz) * 0.5, 1.2)) {
            const segLen = Math.hypot(nx - px, nz - pz);
            const railY = terrainHeightAt((px + nx) * 0.5, (pz + nz) * 0.5);
            fenceRails.push({ x: (px + nx) * 0.5, y: railY + 0.98, z: (pz + nz) * 0.5, len: segLen + 0.12, ry });
            fenceRails.push({ x: (px + nx) * 0.5, y: railY + 0.54, z: (pz + nz) * 0.5, len: segLen + 0.12, ry });
          }
        }
      }
    };

    const addHayCluster = (x: number, z: number, count = 4, square = false) => {
      if (!onLandSafe(x, z, 10) || hitsRoad(x, z, 3)) return;
      for (let i = 0; i < count; i++) {
        const ox = (rRand() - 0.5) * 6.5;
        const oz = (rRand() - 0.5) * 6.5;
        const hy = terrainHeightAt(x + ox, z + oz);
        if (square) {
          haySquares.push({ x: x + ox, y: hy + 0.55, z: z + oz, ry: rRand() * Math.PI });
          if (i % 2 === 0) haySquares.push({ x: x + ox, y: hy + 1.55, z: z + oz, ry: rRand() * Math.PI });
        } else {
          hayRounds.push({ x: x + ox, y: hy + 0.86, z: z + oz, ry: rRand() * Math.PI });
        }
      }
      reserveRural(x, z, 4.2, 4.2, 1.8, false);
    };

    const addOrchard = (x: number, z: number, cols: number, rows: number, spacing: number, fruitHex: number) => {
      const hw = cols * spacing * 0.5;
      const hd = rows * spacing * 0.5;
      if (!isRuralFree(x, z, hw, hd)) return;
      for (let ix = 0; ix < cols; ix++) {
        for (let iz = 0; iz < rows; iz++) {
          const tx = x - hw + (ix + 0.5) * spacing;
          const tz = z - hd + (iz + 0.5) * spacing;
          if (!hitsRoad(tx, tz, 2.5) && !isDeepWater(tx, tz)) {
            orchardTrees.push({ x: tx, z: tz, s: 0.88 + rRand() * 0.28, fruitColor: fruitHex });
          }
        }
      }
      reserveRural(x, z, hw + 1.2, hd + 1.2, 4.5, false);
    };

    const addVillageWell = (x: number, z: number) => {
      if (!isRuralFree(x, z, 2.4, 2.4)) return;
      const baseY = terrainHeightAt(x, z);
      const wg = new THREE.Group();
      wg.position.set(x, baseY, z);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 1.05, 10), stoneMat);
      ring.position.y = 0.52;
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.92, 10).rotateX(-Math.PI / 2), waterTroughMat);
      water.position.y = 0.96;
      for (const px of [-0.95, 0.95]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.18), timberMat);
        post.position.set(px, 1.7, 0);
        wg.add(post);
      }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.1, 4).rotateY(Math.PI / 4), barnRoofMat);
      roof.position.y = 3.25;
      wg.add(ring, water, roof);
      detailGroup.add(wg);
      reserveRural(x, z, 1.5, 1.5, 2.2, true, baseY);
    };

    const addFarmStand = (x: number, z: number, ry = 0) => {
      if (!isRuralFree(x, z, 3.4, 2.6)) return;
      const baseY = terrainHeightAt(x, z);
      const sg = new THREE.Group();
      sg.position.set(x, baseY, z);
      sg.rotation.y = ry;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 1.4), timberMat);
      counter.position.y = 0.52;
      for (const px of [-2.0, 2.0]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.18), timberMat);
        post.position.set(px, 1.38, -0.5);
        sg.add(post);
      }
      const awning = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.2, 2.2), barnRedMat);
      awning.position.set(0, 2.78, 0.25);
      awning.rotation.x = 0.22;
      const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.72), cropFlowerHeadMat);
      crate1.position.set(-1.1, 1.24, 0);
      const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.72), cropCabbageMat);
      crate2.position.set(0, 1.24, 0);
      const crate3 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.72), barnRedMat);
      crate3.position.set(1.1, 1.24, 0);
      sg.add(counter, awning, crate1, crate2, crate3);
      detailGroup.add(sg);
      reserveRural(x, z, 2.7, 1.5, 2.6, true, baseY);
    };

    const addWaterTrough = (x: number, z: number, ry = 0) => {
      if (!isRuralFree(x, z, 2.0, 1.4)) return;
      const baseY = terrainHeightAt(x, z);
      const tg = new THREE.Group();
      tg.position.set(x, baseY, z);
      tg.rotation.y = ry;
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 1.15), timberMat);
      box.position.y = 0.32;
      const water = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 0.88), waterTroughMat);
      water.position.y = 0.64;
      tg.add(box, water);
      detailGroup.add(tg);
      reserveRural(x, z, 1.5, 0.8, 0.7, false, baseY);
    };

    // --- HERO FARMSTEAD 1: «Ферма Солнечный луг» (West Peninsula, near Mission #6) ---
    addRedBarn(-785, 535, 0);
    addGrainSilo(-762, 535, 3.2, 14.5);
    addGrainSilo(-754, 535, 2.6, 11.5);
    addWindmill(-720, 560);
    addGreenhouse(-695, 520, Math.PI / 2, 15);
    addGreenhouse(-695, 534, Math.PI / 2, 15);
    addTractor(-742, 558, 0.4, 0xdc2626);
    addTractor(-618, 535, -1.1, 0x16a34a);
    addFarmhouse(-824, 505, 0.15, 0xfef3c7, 0x7c2d12);
    addFarmhouse(-610, 500, -0.1, 0xfde68a, 0x334155);
    addWaterTrough(-778, 552, 0);
    addFarmStand(-648, 466, 0);
    addHayCluster(-790, 578, 6, false);
    addHayCluster(-615, 574, 5, true);
    addCropField(-710, 580, 44, 24, 'wheat');
    addCropField(-815, 576, 36, 22, 'sunflower');
    // South huge agricultural zone of «Солнечный луг» (z=636..814)
    addCropField(-785, 680, 56, 36, 'wheat');
    addCropField(-785, 742, 56, 36, 'corn');
    addCropField(-705, 742, 52, 34, 'sunflower');
    addCropField(-625, 748, 46, 30, 'cabbage');
    addOrchard(-705, 678, 5, 3, 9.5, 0xdc2626);
    addGreenhouse(-602, 680, 0, 18);
    addRedBarn(-792, 790, 0);
    addGrainSilo(-772, 790, 2.9, 12.5);
    addTractor(-748, 708, 1.5, 0x16a34a);
    addHayCluster(-752, 786, 6, true);
    addHayCluster(-668, 792, 5, false);
    addFenceRun(-848, 462, -586, 462);
    addFenceRun(-848, 602, -586, 602);
    addFenceRun(-848, 638, -586, 638);
    addFenceRun(-848, 810, -586, 810);
    addFenceRun(-848, 638, -848, 810);
    addFenceRun(-586, 638, -586, 810);

    // --- LAKESIDE VILLAGE «Тихие Пруды» (Fishing Pier, Cattail Reeds, Rowboat & Gardens) ---
    {
      const pier = new THREE.Group();
      pier.position.set(-422, 0.45, 540);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.28, 4.2), timberMat);
      deck.position.set(-6, 0, 0);
      deck.castShadow = true;
      pier.add(deck);
      for (const px of [-13.2, -9, -4.5, 0]) {
        for (const pz of [-1.85, 1.85]) {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8), timberMat);
          piling.position.set(px, -0.35, pz);
          pier.add(piling);
        }
      }
      // Moored wooden rowboat beside the pier end
      const boatHull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 1.65), barnRedMat);
      boatHull.position.set(-14.5, -0.22, 3.1);
      const boatSeat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 1.5), timberMat);
      boatSeat.position.set(-14.5, 0.08, 3.1);
      pier.add(boatHull, boatSeat);
      group.add(pier);

      // Ring of cattail reeds around the lake shore
      for (let i = 0; i < 42; i++) {
        const ang = (i / 42) * Math.PI * 2 + rRand() * 0.08;
        if (Math.abs(ang) < 0.25 || Math.abs(ang - Math.PI * 2) < 0.25) continue; // Keep pier clear
        const rad = 40.5 + rRand() * 2.5;
        const rx = -460 + Math.cos(ang) * rad;
        const rz = 540 + Math.sin(ang) * rad;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.6 + rRand() * 0.6, 5), reedMat);
        stalk.position.set(rx, 0.72, rz);
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 5), cattailMat);
        head.position.set(rx, 1.48, rz);
        detailGroup.add(stalk, head);
      }
    }
    // Village fairgrounds & gardens south of the lake (z=638..812)
    addVillageWell(-460, 680);
    addFarmStand(-492, 668, 0.1);
    addFarmhouse(-504, 722, 0.2, 0xfefce8, 0x9a3412);
    addFarmhouse(-402, 742, -0.3, 0xf1f5f9, 0x15803d);
    addOrchard(-494, 778, 4, 3, 9.0, 0xf97316);
    addCropField(-395, 678, 36, 22, 'cabbage');
    addCropField(-402, 782, 42, 22, 'sunflower');
    addHayCluster(-456, 750, 4, false);
    addFenceRun(-534, 642, -348, 642);
    addFenceRun(-534, 808, -348, 808);

    // --- HERO FARMSTEAD 2: «Северная ферма Ольховка» (Mission #18: around -180, -760) ---
    addRedBarn(-242, -738, Math.PI / 2);
    addGrainSilo(-242, -714, 3.1, 14.0);
    addGrainSilo(-242, -706, 2.5, 11.2);
    addWindmill(-172, -712);
    addGreenhouse(-220, -645, 0, 15);
    addGreenhouse(-205, -645, 0, 15);
    addFarmhouse(-162, -622, 0.1, 0xfef3c7, 0x7c2d12);
    addFarmhouse(-256, -618, -0.1, 0xe2e8f0, 0x334155);
    addVillageWell(-180, -662);
    addTractor(-195, -728, 0.8, 0xdc2626);
    addWaterTrough(-226, -735, Math.PI / 2);
    addCropField(-182, -776, 48, 28, 'wheat');
    addCropField(-254, -778, 36, 26, 'corn');
    addCropField(-166, -688, 34, 22, 'cabbage');
    addHayCluster(-222, -756, 5, true);
    addHayCluster(-152, -748, 4, false);
    addFenceRun(-296, -812, -142, -812);
    addFenceRun(-296, -590, -142, -590);
    addFenceRun(-296, -812, -296, -590);

    // East fields & orchards of «Ольховка» (x=136..300, z=-816..-584)
    addRedBarn(254, -752, 0);
    addGrainSilo(272, -752, 2.8, 12.2);
    addTractor(230, -732, -0.5, 0x16a34a);
    addFarmhouse(172, -624, 0, 0xfde68a, 0x9a3412);
    addOrchard(182, -764, 5, 4, 9.5, 0xe11d48);
    addCropField(182, -684, 48, 30, 'sunflower');
    addCropField(256, -684, 42, 30, 'wheat');
    addGreenhouse(256, -626, Math.PI / 2, 16);
    addHayCluster(250, -790, 5, false);
    addFenceRun(142, -812, 296, -812);
    addFenceRun(142, -590, 296, -590);

    // --- HERO FARMSTEAD 3: «Западная ферма Урожай» (Outer West Highlands: x=-1085..-910, z=-760..-420) ---
    addRedBarn(-995, -560, Math.PI / 2);
    addGrainSilo(-995, -536, 3.0, 13.8);
    addWindmill(-962, -518);
    addFarmhouse(-1032, -616, 0.4, 0xfef3c7, 0x7c2d12);
    addGreenhouse(-958, -608, 0, 15);
    addTractor(-972, -552, 1.1, 0xdc2626);
    addFarmStand(-932, -558, Math.PI / 2);
    addCropField(-998, -688, 62, 38, 'wheat');
    addCropField(-998, -468, 58, 34, 'corn');
    addOrchard(-1052, -528, 3, 4, 9.5, 0xdc2626);
    addHayCluster(-962, -650, 5, true);
    addHayCluster(-948, -482, 4, false);
    addFenceRun(-1078, -730, -914, -730);
    addFenceRun(-1078, -432, -914, -432);
    addFenceRun(-1078, -730, -1078, -432);

    // --- SUNLIT OPEN WILDFLOWER MEADOWS + MASSIVE DENSE OUTER FORESTS (2,300+ trees!) ---
    const meadowZones: { x: number; z: number; rx: number; rz: number }[] = [
      { x: -1085, z: -120, rx: 110, rz: 95 },  // West outer valley meadow
      { x: -1120, z: 720, rx: 115, rz: 105 },  // Southwest cedar glade meadow
      { x: -450, z: -1200, rx: 150, rz: 85 },  // North-West alpine meadow
      { x: 460, z: -1190, rx: 145, rz: 90 },   // North-East rolling meadow
      { x: 350, z: 1210, rx: 165, rz: 95 },    // South meadow glade
      { x: -780, z: 1190, rx: 145, rz: 90 },   // Southwest shore meadow
    ];
    const inMeadow = (x: number, z: number): boolean => {
      for (const m of meadowZones) {
        const dx = (x - m.x) / m.rx;
        const dz = (z - m.z) / m.rz;
        if (dx * dx + dz * dz < 1.0) return true;
      }
      return false;
    };

    const forestZones: { x0: number; x1: number; z0: number; z1: number; attempts: number; pineBias: number }[] = [
      // Huge West Outer Deep Forest «Кедровый бор» & far outer wilderness (-1425..-904)
      { x0: -1425, x1: -904, z0: -380, z1: 1330, attempts: 720, pineBias: 0.64 },
      { x0: -1425, x1: -1110, z0: -1330, z1: -380, attempts: 420, pineBias: 0.66 },
      // West Peninsula inner wild woodland around «Тихие Пруды» & «Солнечный луг»
      { x0: -1120, x1: -340, z0: 215, z1: 432, attempts: 240, pineBias: 0.48 },
      { x0: -1120, x1: -340, z0: 858, z1: 1330, attempts: 440, pineBias: 0.54 },
      // Huge North Foothills & Deep Outer Pine/Birch Forest (-1350..-862 Z)
      { x0: -1380, x1: 1135, z0: -1350, z1: -862, attempts: 860, pineBias: 0.65 },
      // South Outer Deep Forest (862..1350 Z)
      { x0: -320, x1: 1135, z0: 862, z1: 1350, attempts: 560, pineBias: 0.48 },
      // East & Southeast Coastal Woods
      { x0: 904, x1: 1145, z0: 215, z1: 1280, attempts: 380, pineBias: 0.55 },
      // North Valley green belts around «Ольховка»
      { x0: -310, x1: 310, z0: -830, z1: -340, attempts: 150, pineBias: 0.32 },
      // Factory Island northern green buffer belt
      { x0: 1295, x1: 1875, z0: -352, z1: -298, attempts: 65, pineBias: 0.68 },
    ];

    const pinePalette = [0x14532d, 0x166534, 0x0f5132, 0x1a4731, 0x064e3b];
    const oakPalette = [0x15803d, 0x16a34a, 0x4d7c0f, 0x3f6212, 0x65a30d, 0xca8a04, 0xd97706];
    const birchPalette = [0x4ade80, 0x84cc16, 0x65a30d, 0xa3e635, 0xfacc15];
    const bushPalette = [0x15803d, 0x166534, 0x3f6212, 0x4d7c0f];

    for (const zDef of forestZones) {
      for (let i = 0; i < zDef.attempts; i++) {
        const tx = zDef.x0 + rRand() * (zDef.x1 - zDef.x0);
        const tz = zDef.z0 + rRand() * (zDef.z1 - zDef.z0);
        if (inMeadow(tx, tz)) continue; // Leave sunny open wildflower meadows treeless!
        const s = 0.85 + rRand() * 0.7;
        if (!isRuralFree(tx, tz, 2.0 * s, 2.0 * s, true)) continue;
        // Soft natural spacing against already placed farm/forest trees so canopies interlock naturally without stacking
        const roll = rRand();
        if (roll < zDef.pineBias) {
          pineList.push({ x: tx, z: tz, s, color: rPick(pinePalette) });
        } else if (roll < zDef.pineBias + (1 - zDef.pineBias) * 0.62) {
          oakList.push({ x: tx, z: tz, s: s * 0.96, color: rPick(oakPalette) });
        } else {
          birchList.push({ x: tx, z: tz, s: s * 0.92, color: rPick(birchPalette) });
        }
        // Layered understory shrubs & ferns near forest trees
        if (rRand() < 0.72) {
          const ang = rRand() * Math.PI * 2;
          const dist = 2.0 + rRand() * 3.0;
          bushList.push({
            x: tx + Math.cos(ang) * dist,
            z: tz + Math.sin(ang) * dist,
            sx: 1.0 + rRand() * 1.1,
            sy: 0.7 + rRand() * 0.65,
            sz: 1.0 + rRand() * 1.1,
            color: rPick(bushPalette),
          });
        }
        // Occasional mossy boulders & fallen logs on the forest floor
        if (rRand() < 0.14) {
          boulderList.push({
            x: tx + (rRand() - 0.5) * 6,
            z: tz + (rRand() - 0.5) * 6,
            sx: 0.9 + rRand() * 1.6,
            sy: 0.6 + rRand() * 0.85,
            sz: 0.8 + rRand() * 1.4,
            ry: rRand() * Math.PI,
          });
        } else if (rRand() < 0.08) {
          fallenLogList.push({
            x: tx + (rRand() - 0.5) * 6,
            z: tz + (rRand() - 0.5) * 6,
            len: 3.0 + rRand() * 2.5,
            ry: rRand() * Math.PI,
          });
        }
      }
    }

    // --- INSTANCED MESH FLUSH (Ultra-low draw calls for silky mobile FPS!) ---
    const dummy = new THREE.Object3D();
    const colObj = new THREE.Color();

    if (pineList.length > 0) {
      const pTrunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 4.2, 6).translate(0, 2.1, 0);
      const cone1Geo = new THREE.ConeGeometry(2.7, 4.6, 7).translate(0, 5.2, 0);
      const cone2Geo = new THREE.ConeGeometry(2.1, 4.1, 7).translate(0, 7.6, 0);
      const cone3Geo = new THREE.ConeGeometry(1.4, 3.2, 7).translate(0, 9.7, 0);
      const tI = new THREE.InstancedMesh(pTrunkGeo, trunkMat, pineList.length);
      const c1I = new THREE.InstancedMesh(cone1Geo, pineNeedleMat, pineList.length);
      const c2I = new THREE.InstancedMesh(cone2Geo, pineNeedleMat, pineList.length);
      const c3I = new THREE.InstancedMesh(cone3Geo, pineNeedleMat, pineList.length);
      pineList.forEach((p, i) => {
        dummy.position.set(p.x, terrainHeightAt(p.x, p.z) - 0.15, p.z);
        dummy.rotation.set(0, i * 0.9, 0);
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        tI.setMatrixAt(i, dummy.matrix);
        c1I.setMatrixAt(i, dummy.matrix);
        c2I.setMatrixAt(i, dummy.matrix);
        c3I.setMatrixAt(i, dummy.matrix);
        colObj.setHex(p.color);
        c1I.setColorAt(i, colObj);
        colObj.multiplyScalar(1.08);
        c2I.setColorAt(i, colObj);
        colObj.multiplyScalar(1.08);
        c3I.setColorAt(i, colObj);
      });
      tI.computeBoundingSphere();
      c1I.computeBoundingSphere();
      c2I.computeBoundingSphere();
      c3I.computeBoundingSphere();
      group.add(tI, c1I, c2I, c3I);
    }

    if (oakList.length > 0) {
      const oTrunkGeo = new THREE.CylinderGeometry(0.28, 0.44, 4.0, 7).translate(0, 2.0, 0);
      const oCrown1 = new THREE.DodecahedronGeometry(2.75, 0).translate(0, 5.4, 0);
      const oCrown2 = new THREE.DodecahedronGeometry(1.9, 0).translate(1.4, 4.9, 0.9);
      const tI = new THREE.InstancedMesh(oTrunkGeo, trunkMat, oakList.length);
      const c1I = new THREE.InstancedMesh(oCrown1, pineNeedleMat, oakList.length);
      const c2I = new THREE.InstancedMesh(oCrown2, pineNeedleMat, oakList.length);
      oakList.forEach((o, i) => {
        dummy.position.set(o.x, terrainHeightAt(o.x, o.z) - 0.15, o.z);
        dummy.rotation.set(0, i * 1.37, 0);
        dummy.scale.setScalar(o.s);
        dummy.updateMatrix();
        tI.setMatrixAt(i, dummy.matrix);
        c1I.setMatrixAt(i, dummy.matrix);
        c2I.setMatrixAt(i, dummy.matrix);
        colObj.setHex(o.color);
        c1I.setColorAt(i, colObj);
        c2I.setColorAt(i, colObj);
      });
      tI.computeBoundingSphere();
      c1I.computeBoundingSphere();
      c2I.computeBoundingSphere();
      group.add(tI, c1I, c2I);
    }

    if (birchList.length > 0) {
      const bTrunkGeo = new THREE.CylinderGeometry(0.16, 0.26, 5.8, 6).translate(0, 2.9, 0);
      const bCrownGeo = new THREE.DodecahedronGeometry(2.15, 0).translate(0, 6.2, 0);
      const tI = new THREE.InstancedMesh(bTrunkGeo, birchBarkMat, birchList.length);
      const cI = new THREE.InstancedMesh(bCrownGeo, pineNeedleMat, birchList.length);
      birchList.forEach((b, i) => {
        dummy.position.set(b.x, terrainHeightAt(b.x, b.z) - 0.15, b.z);
        dummy.rotation.set(0, i * 1.71, 0);
        dummy.scale.setScalar(b.s);
        dummy.updateMatrix();
        tI.setMatrixAt(i, dummy.matrix);
        cI.setMatrixAt(i, dummy.matrix);
        colObj.setHex(b.color);
        cI.setColorAt(i, colObj);
      });
      tI.computeBoundingSphere();
      cI.computeBoundingSphere();
      group.add(tI, cI);
    }

    if (orchardTrees.length > 0) {
      const otGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.3, 6).translate(0, 1.15, 0);
      const ocGeo = new THREE.DodecahedronGeometry(1.85, 0).translate(0, 3.25, 0);
      const soilRingGeo = new THREE.CylinderGeometry(1.1, 1.15, 0.08, 8).translate(0, 0.04, 0);
      const fGeo = new THREE.SphereGeometry(0.24, 5, 4).translate(1.25, 3.35, 0.8);
      const otI = new THREE.InstancedMesh(otGeo, trunkMat, orchardTrees.length);
      const ocI = new THREE.InstancedMesh(ocGeo, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 }), orchardTrees.length);
      const srI = new THREE.InstancedMesh(soilRingGeo, soilMat, orchardTrees.length);
      const fI = new THREE.InstancedMesh(fGeo, new THREE.MeshStandardMaterial({ roughness: 0.6 }), orchardTrees.length);
      orchardTrees.forEach((t, i) => {
        dummy.position.set(t.x, terrainHeightAt(t.x, t.z) - 0.08, t.z);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.scale.setScalar(t.s);
        dummy.updateMatrix();
        otI.setMatrixAt(i, dummy.matrix);
        ocI.setMatrixAt(i, dummy.matrix);
        srI.setMatrixAt(i, dummy.matrix);
        fI.setMatrixAt(i, dummy.matrix);
        colObj.setHex(t.fruitColor);
        fI.setColorAt(i, colObj);
      });
      otI.computeBoundingSphere();
      ocI.computeBoundingSphere();
      srI.computeBoundingSphere();
      fI.computeBoundingSphere();
      group.add(otI, ocI, srI, fI);
    }

    if (bushList.length > 0) {
      const bushGeo = new THREE.DodecahedronGeometry(1.0, 0);
      const bI = new THREE.InstancedMesh(bushGeo, pineNeedleMat, bushList.length);
      bushList.forEach((b, i) => {
        dummy.position.set(b.x, terrainHeightAt(b.x, b.z) + b.sy * 0.4, b.z);
        dummy.rotation.set(0, i * 0.77, 0);
        dummy.scale.set(b.sx, b.sy, b.sz);
        dummy.updateMatrix();
        bI.setMatrixAt(i, dummy.matrix);
        colObj.setHex(b.color);
        bI.setColorAt(i, colObj);
      });
      bI.computeBoundingSphere();
      detailGroup.add(bI);
    }

    if (boulderList.length > 0) {
      const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
      const rI = new THREE.InstancedMesh(rockGeo, mossRockMat, boulderList.length);
      boulderList.forEach((r, i) => {
        dummy.position.set(r.x, terrainHeightAt(r.x, r.z) + r.sy * 0.32, r.z);
        dummy.rotation.set(0.2, r.ry, 0.15);
        dummy.scale.set(r.sx, r.sy, r.sz);
        dummy.updateMatrix();
        rI.setMatrixAt(i, dummy.matrix);
      });
      rI.computeBoundingSphere();
      detailGroup.add(rI);
    }

    if (fallenLogList.length > 0) {
      const logGeo = new THREE.CylinderGeometry(0.32, 0.36, 1, 7).rotateZ(Math.PI / 2);
      const lI = new THREE.InstancedMesh(logGeo, trunkMat, fallenLogList.length);
      fallenLogList.forEach((l, i) => {
        dummy.position.set(l.x, terrainHeightAt(l.x, l.z) + 0.25, l.z);
        dummy.rotation.set(0, l.ry, 0);
        dummy.scale.set(l.len, 1, 1);
        dummy.updateMatrix();
        lI.setMatrixAt(i, dummy.matrix);
      });
      lI.computeBoundingSphere();
      detailGroup.add(lI);
    }

    if (fencePosts.length > 0) {
      const fpGeo = new THREE.BoxGeometry(0.22, 1.35, 0.22).translate(0, 0.67, 0);
      const fpI = new THREE.InstancedMesh(fpGeo, fenceWoodMat, fencePosts.length);
      fencePosts.forEach((p, i) => {
        dummy.position.set(p.x, terrainHeightAt(p.x, p.z) - 0.1, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, p.h / 1.35, 1);
        dummy.updateMatrix();
        fpI.setMatrixAt(i, dummy.matrix);
      });
      fpI.computeBoundingSphere();
      detailGroup.add(fpI);
    }

    if (fenceRails.length > 0) {
      const frGeo = new THREE.BoxGeometry(0.12, 0.14, 1);
      const frI = new THREE.InstancedMesh(frGeo, fenceWoodMat, fenceRails.length);
      fenceRails.forEach((r, i) => {
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0, r.ry, 0);
        dummy.scale.set(1, 1, r.len);
        dummy.updateMatrix();
        frI.setMatrixAt(i, dummy.matrix);
      });
      frI.computeBoundingSphere();
      detailGroup.add(frI);
    }

    if (hayRounds.length > 0) {
      const hrGeo = new THREE.CylinderGeometry(0.86, 0.86, 1.5, 10).rotateZ(Math.PI / 2);
      const hrI = new THREE.InstancedMesh(hrGeo, hayGoldMat, hayRounds.length);
      hayRounds.forEach((h, i) => {
        dummy.position.set(h.x, h.y, h.z);
        dummy.rotation.set(0, h.ry, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        hrI.setMatrixAt(i, dummy.matrix);
      });
      hrI.computeBoundingSphere();
      detailGroup.add(hrI);
    }

    if (haySquares.length > 0) {
      const hsGeo = new THREE.BoxGeometry(1.85, 0.96, 1.15);
      const hsI = new THREE.InstancedMesh(hsGeo, hayGoldMat, haySquares.length);
      haySquares.forEach((h, i) => {
        dummy.position.set(h.x, h.y, h.z);
        dummy.rotation.set(0, h.ry, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        hsI.setMatrixAt(i, dummy.matrix);
      });
      hsI.computeBoundingSphere();
      detailGroup.add(hsI);
    }

    // --- SUNLIT WILDFLOWER MEADOW TUFTS & BLOOMS ---
    const grassTuftItems: { x: number; z: number; s: number; color: number }[] = [];
    const wildFlowerItems: { x: number; z: number; s: number; color: number }[] = [];
    const grassColors = [0x4d7c0f, 0x65a30d, 0x84cc16, 0x16a34a, 0x22c55e];
    const flowerColors = [0xfef08a, 0xfacc15, 0xf472b6, 0xc084fc, 0xf8fafc, 0xfb923c];
    for (const mz of meadowZones) {
      for (let gi = 0; gi < 240; gi++) {
        const ang = rRand() * Math.PI * 2;
        const rad = Math.sqrt(rRand());
        const gx = mz.x + Math.cos(ang) * mz.rx * 0.92 * rad;
        const gz = mz.z + Math.sin(ang) * mz.rz * 0.92 * rad;
        if (!onLandSafe(gx, gz, 18) || isDeepWater(gx, gz) || hitsRoad(gx, gz, 2.2) || hitsMountain(gx, gz, 4)) continue;
        grassTuftItems.push({ x: gx, z: gz, s: 0.7 + rRand() * 0.85, color: rPick(grassColors) });
        if (rRand() < 0.52) {
          wildFlowerItems.push({ x: gx + (rRand() - 0.5) * 0.9, z: gz + (rRand() - 0.5) * 0.9, s: 0.75 + rRand() * 0.65, color: rPick(flowerColors) });
        }
      }
    }
    if (grassTuftItems.length > 0) {
      const tuftGeo = new THREE.ConeGeometry(0.45, 0.85, 5).translate(0, 0.4, 0);
      const tuftMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
      const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, grassTuftItems.length);
      grassTuftItems.forEach((g, i) => {
        dummy.position.set(g.x, terrainHeightAt(g.x, g.z) - 0.06, g.z);
        dummy.rotation.set(0, i * 0.61, 0);
        dummy.scale.set(g.s, g.s * 0.95, g.s);
        dummy.updateMatrix();
        tuftInst.setMatrixAt(i, dummy.matrix);
        colObj.setHex(g.color);
        tuftInst.setColorAt(i, colObj);
      });
      tuftInst.computeBoundingSphere();
      detailGroup.add(tuftInst);
    }
    if (wildFlowerItems.length > 0) {
      const flGeo = new THREE.DodecahedronGeometry(0.22, 0).translate(0, 0.65, 0);
      const flMat = new THREE.MeshStandardMaterial({ roughness: 0.65 });
      const flInst = new THREE.InstancedMesh(flGeo, flMat, wildFlowerItems.length);
      wildFlowerItems.forEach((f, i) => {
        dummy.position.set(f.x, terrainHeightAt(f.x, f.z) - 0.04, f.z);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.scale.setScalar(f.s);
        dummy.updateMatrix();
        flInst.setMatrixAt(i, dummy.matrix);
        colObj.setHex(f.color);
        flInst.setColorAt(i, colObj);
      });
      flInst.computeBoundingSphere();
      detailGroup.add(flInst);
    }
  }

  // === 11. DYNAMIC RAIN PUDDLES, WASHED-OUT OFF-ROAD MUD POOLS & WEATHER GRIP ===
  const worldPuddles: WorldPuddle[] = [];
  const rainPuddleEntries: { x: number; y: number; z: number; r: number; rx: number; rz: number }[] = [];
  const mudWashEntries: { x: number; y: number; z: number; r: number; rx: number; rz: number }[] = [];

  {
    let pSeed = 613579;
    const pRand = () => {
      pSeed = (pSeed * 1664525 + 1013904223) >>> 0;
      return pSeed / 4294967296;
    };

    for (const seg of ROAD_SEGMENTS) {
      if (seg.kind === 'bridge' || seg.start > 1180) continue;
      if (seg.kind === 'dirt') {
        // Frequent mud washout pools along countryside dirt tracks
        const step = 48;
        for (let pos = seg.start + 24; pos <= seg.end - 24; pos += step) {
          if (pRand() > 0.72) continue;
          const jitter = (pRand() - 0.5) * 14;
          const lat = (pRand() - 0.5) * (seg.width * 0.58);
          const px = seg.axis === 'x' ? pos + jitter : seg.coord + lat;
          const pz = seg.axis === 'x' ? seg.coord + lat : pos + jitter;
          if (isDeepWater(px, pz)) continue;
          const rad = 2.8 + pRand() * 2.6;
          const gy = groundHeightAt(px, pz, 0) + 0.032;
          const sx = (groundHeightAt(px + 2, pz, 0) - groundHeightAt(px - 2, pz, 0)) / 4;
          const sz = (groundHeightAt(px, pz + 2, 0) - groundHeightAt(px, pz - 2, 0)) / 4;
          worldPuddles.push({ x: px, z: pz, radius: rad, isMud: true });
          mudWashEntries.push({ x: px, y: gy, z: pz, r: rad, rx: Math.atan(sz), rz: -Math.atan(sx) });
        }
      } else {
        // City/highway asphalt rainwater puddles
        const step = seg.kind === 'highway' ? 76 : 64;
        for (let pos = seg.start + 22; pos <= seg.end - 22; pos += step) {
          if (pRand() > 0.42) continue;
          const jitter = (pRand() - 0.5) * 16;
          const lat = (pRand() - 0.5) * Math.max(2, seg.width - 3.6);
          const px = seg.axis === 'x' ? pos + jitter : seg.coord + lat;
          const pz = seg.axis === 'x' ? seg.coord + lat : pos + jitter;
          if (isDeepWater(px, pz)) continue;
          if (Math.abs(px - 40) < 15 && pz > 158 && pz < 402) continue;
          const rad = 2.1 + pRand() * 1.9;
          const gy = groundHeightAt(px, pz, 0) + 0.028;
          const sx = (groundHeightAt(px + 2, pz, 0) - groundHeightAt(px - 2, pz, 0)) / 4;
          const sz = (groundHeightAt(px, pz + 2, 0) - groundHeightAt(px, pz - 2, 0)) / 4;
          worldPuddles.push({ x: px, z: pz, radius: rad, isMud: false });
          rainPuddleEntries.push({ x: px, y: gy, z: pz, r: rad, rx: Math.atan(sz), rz: -Math.atan(sx) });
        }
      }
    }
  }

  const puddleGeo = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2);
  const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.05,
    metalness: 0.72,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -6,
    polygonOffsetUnits: -6,
  });
  const puddleInst = new THREE.InstancedMesh(puddleGeo, puddleMat, Math.max(1, rainPuddleEntries.length));
  puddleInst.visible = false;
  puddleInst.receiveShadow = true;

  const mudPoolMat = new THREE.MeshStandardMaterial({
    color: 0x422a17,
    roughness: 0.16,
    metalness: 0.35,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -6,
    polygonOffsetUnits: -6,
  });
  const mudPoolInst = new THREE.InstancedMesh(puddleGeo, mudPoolMat, Math.max(1, mudWashEntries.length));
  mudPoolInst.visible = false;
  mudPoolInst.receiveShadow = true;

  group.add(puddleInst, mudPoolInst);

  const puddleDummy = new THREE.Object3D();
  const syncPuddleMatrices = (wetScale: number) => {
    for (let i = 0; i < rainPuddleEntries.length; i++) {
      const p = rainPuddleEntries[i];
      puddleDummy.position.set(p.x, p.y, p.z);
      puddleDummy.rotation.set(p.rx, 0, p.rz);
      puddleDummy.scale.set(p.r * wetScale, 1, p.r * wetScale * 0.86);
      puddleDummy.updateMatrix();
      puddleInst.setMatrixAt(i, puddleDummy.matrix);
    }
    puddleInst.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < mudWashEntries.length; i++) {
      const p = mudWashEntries[i];
      puddleDummy.position.set(p.x, p.y, p.z);
      puddleDummy.rotation.set(p.rx, 0, p.rz);
      puddleDummy.scale.set(p.r * (0.45 + 0.55 * wetScale), 1, p.r * (0.45 + 0.55 * wetScale) * 0.88);
      puddleDummy.updateMatrix();
      mudPoolInst.setMatrixAt(i, puddleDummy.matrix);
    }
    mudPoolInst.instanceMatrix.needsUpdate = true;
  };
  syncPuddleMatrices(0.01);

  const allRoadMats = Array.from(roadMatCache.values());
  const dryRoadColor = new THREE.Color(0xffffff);
  const wetRoadColor = new THREE.Color(0x9ca3af);
  const dryInterColor = new THREE.Color(0x1e2229);
  const wetInterColor = new THREE.Color(0x101318);
  const dryDirtColor = new THREE.Color(0x8c7051);
  const mudDirtColor = new THREE.Color(0x4b3019);
  let lastAppliedWetness = -1;

  const updateWeatherVisuals = (wetness: number) => {
    const w = THREE.MathUtils.clamp(wetness, 0, 1);
    if (Math.abs(w - lastAppliedWetness) < 0.015) return;
    lastAppliedWetness = w;

    for (let i = 0; i < allRoadMats.length; i++) {
      const rm = allRoadMats[i];
      rm.roughness = 0.74 - w * 0.52;
      rm.metalness = 0.08 + w * 0.24;
      rm.color.copy(dryRoadColor).lerp(wetRoadColor, w * 0.75);
    }
    interMat.roughness = 0.84 - w * 0.56;
    interMat.metalness = w * 0.28;
    interMat.color.copy(dryInterColor).lerp(wetInterColor, w);

    // Countryside dirt roads wash out into dark glossy liquid mud when wet!
    dirtRoadMat.roughness = 0.95 - w * 0.72;
    dirtRoadMat.metalness = w * 0.22;
    dirtRoadMat.color.copy(dryDirtColor).lerp(mudDirtColor, w);

    const showPuddles = w > 0.08;
    puddleInst.visible = showPuddles;
    mudPoolInst.visible = w > 0.05;
    if (showPuddles || w > 0.05) {
      const wetScale = Math.min(1.05, 0.25 + w * 0.8);
      puddleMat.opacity = THREE.MathUtils.clamp((w - 0.08) * 0.78, 0, 0.72);
      mudPoolMat.opacity = THREE.MathUtils.clamp((w - 0.05) * 0.92, 0, 0.86);
      syncPuddleMatrices(wetScale);
    }
  };

  const getSurfaceAt = (x: number, z: number, wetness: number): { surface: SurfaceKind; puddleDepth: number; onDirt: boolean } => {
    const w = THREE.MathUtils.clamp(wetness, 0, 1);
    let onDirtRoad = false;
    let onPavedRoad = false;
    for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
      const seg = ROAD_SEGMENTS[i];
      const hw = seg.width * 0.5;
      if (isPointOnRoadSegment(x, z, seg, 0.5)) {
        if (seg.kind === 'dirt') onDirtRoad = true;
        else onPavedRoad = true;
      } else if (seg.sidewalk > 0 && isPointOnRoadSegment(x, z, seg, seg.sidewalk)) {
        onPavedRoad = true;
      }
      void hw;
    }

    // Check puddles & mud washout pools
    if (w > 0.14) {
      const activeScale = 0.25 + w * 0.8;
      for (let i = 0; i < worldPuddles.length; i++) {
        const p = worldPuddles[i];
        const effR = p.radius * activeScale;
        const dist = Math.hypot(x - p.x, z - p.z);
        if (dist < effR) {
          const depth = w * (1 - dist / effR);
          if (p.isMud) {
            return { surface: 'mud', puddleDepth: depth, onDirt: true };
          }
          return { surface: 'puddle', puddleDepth: depth, onDirt: false };
        }
      }
    }

    // Off-road countryside terrain or dirt road turns into liquid mud when soaked!
    const inOffRoadTerrain = !onPavedRoad && !isDeepWater(x, z) && x < 1220;
    if (onDirtRoad) {
      if (w >= 0.32) return { surface: 'mud', puddleDepth: w * 0.65, onDirt: true };
      return { surface: 'dirt', puddleDepth: 0, onDirt: true };
    }
    if (inOffRoadTerrain && (Math.abs(x) > 840 || Math.abs(z) > 810 || x < -310 && z > 320 || Math.abs(x) < 300 && z < -340)) {
      if (w >= 0.42) return { surface: 'mud', puddleDepth: w * 0.5, onDirt: true };
      return { surface: 'dirt', puddleDepth: 0, onDirt: true };
    }
    if (w >= 0.22) {
      return { surface: 'wet', puddleDepth: 0, onDirt: false };
    }
    return { surface: 'dry', puddleDepth: 0, onDirt: false };
  };

  return {
    group,
    detailGroup,
    colliders,
    buildings,
    hospitals,
    gasStations,
    shopBeacons,
    ramps,
    lampPosts,
    roadCoords: ROAD_COORDS,
    majorRoadsX: ALL_ROADS_X,
    majorRoadsZ: ALL_ROADS_Z,
    cityBounds: { minX: -1430, maxX: 1920, minZ: -1380, maxZ: 1380 },
    streetLampGlowMat,
    streetLampPoolMat,
    trafficSignalMats,
    oceanMesh,
    oceanNormalTex,
    oceanUniforms,
    factorySmokePuffs,
    mountains: hillSpecs,
    roadMats: allRoadMats,
    dirtRoadMat,
    worldPuddles,
    districtAt,
    zoneProfileAt,
    terrainHeightAt,
    groundHeightAt,
    getSurfaceAt,
    updateWeatherVisuals,
    isDeepWater,
    getWaterSurfaceY,
    getStuntRampProgress,
    getBridgeSlopePitch,
  };
}

