export type GraphicsPreset = 'low' | 'medium' | 'high' | 'ultra';
export type ShadowQuality = 'off' | 'low' | 'medium' | 'high';
export type DrawDistance = 'near' | 'medium' | 'far';
export type TrafficDensity = 'low' | 'medium' | 'high';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type WeatherMode = 'clear' | 'foggy' | 'rain';
export type DetailQuality = 'low' | 'medium' | 'high';
export type DriveControlStyle = 'buttons' | 'joystick';
export type WeaponId = 'fist' | 'bat' | 'pistol' | 'smg' | 'shotgun' | 'rifle';
export type VehicleKind =
  | 'sedan'
  | 'muscle'
  | 'sports'
  | 'suv'
  | 'taxi'
  | 'bus'
  | 'police'
  | 'omon_van'
  | 'army_truck'
  | 'army_tank'
  | 'speedboat'
  | 'motorboat'
  | 'jetski'
  | 'ambulance'
  | 'skateboard';

export interface GraphicsSettings {
  preset: GraphicsPreset;
  resolutionScale: number; // 0.5 to 1.5
  shadows: ShadowQuality;
  drawDistance: DrawDistance;
  reflections: boolean;
  bloom: boolean;
  detailQuality: DetailQuality;
  weather: WeatherMode;
  antialias: boolean;
  trafficDensity: TrafficDensity;
  timeOfDay: TimeOfDay;
  showFps: boolean;
  driveControlStyle: DriveControlStyle;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  vehicleVolume: number; // 0..1
  ambientVolume: number; // 0..1
  sfxVolume: number; // 0..1
  radioVolume: number; // 0..1
}

export const GRAPHICS_PRESETS: Record<
  GraphicsPreset,
  Omit<
    GraphicsSettings,
    | 'showFps'
    | 'driveControlStyle'
    | 'soundEnabled'
    | 'voiceEnabled'
    | 'timeOfDay'
    | 'weather'
    | 'vehicleVolume'
    | 'ambientVolume'
    | 'sfxVolume'
    | 'radioVolume'
  >
> = {
  low: {
    preset: 'low',
    resolutionScale: 0.55,
    shadows: 'off',
    drawDistance: 'near',
    reflections: false,
    bloom: false,
    detailQuality: 'low',
    antialias: false,
    trafficDensity: 'low',
  },
  medium: {
    preset: 'medium',
    resolutionScale: 0.8,
    shadows: 'low',
    drawDistance: 'medium',
    reflections: false,
    bloom: false,
    detailQuality: 'medium',
    antialias: false,
    trafficDensity: 'medium',
  },
  high: {
    preset: 'high',
    resolutionScale: 1.0,
    shadows: 'medium',
    drawDistance: 'far',
    reflections: true,
    bloom: true,
    detailQuality: 'high',
    antialias: true,
    trafficDensity: 'high',
  },
  ultra: {
    preset: 'ultra',
    resolutionScale: 1.35,
    shadows: 'high',
    drawDistance: 'far',
    reflections: true,
    bloom: true,
    detailQuality: 'high',
    antialias: true,
    trafficDensity: 'high',
  },
};

export const DEFAULT_GRAPHICS_SETTINGS: GraphicsSettings = {
  ...GRAPHICS_PRESETS.high,
  timeOfDay: 'day',
  weather: 'clear',
  showFps: false,
  driveControlStyle: 'buttons',
  soundEnabled: true,
  voiceEnabled: true,
  vehicleVolume: 0.78,
  ambientVolume: 0.75,
  sfxVolume: 0.85,
  radioVolume: 0.72,
};

const STORAGE_KEY = 'lospalma_graphics_v3';

export function loadGraphicsSettings(): GraphicsSettings {
  const isMobileDefault =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || window.matchMedia?.('(pointer: coarse)').matches);
  const fallbackBase = isMobileDefault ? GRAPHICS_PRESETS.medium : GRAPHICS_PRESETS.high;
  const fallback: GraphicsSettings = {
    ...DEFAULT_GRAPHICS_SETTINGS,
    ...fallbackBase,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GraphicsSettings>;
    return {
      ...fallback,
      ...parsed,
    };
  } catch {
    return fallback;
  }
}

export function saveGraphicsSettings(settings: GraphicsSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export interface InputState {
  moveX: number; // -1..1
  moveY: number; // -1..1
  sprint: boolean;
  jump: boolean;
  attack: boolean;
  aim: boolean;
  throttle: number; // 0..1
  brake: number; // 0..1
  steer: number; // -1..1 (-1 left, +1 right)
  handbrake: boolean;
  nitro: boolean;
  horn: boolean;
  dive: boolean;
}

export type ShopType = 'clothing' | 'barber' | 'weapons' | 'food' | 'pharmacy' | 'dealer' | 'gym' | 'grocery';

export interface MinimapBlip {
  x: number;
  z: number;
  type:
    | 'vehicle'
    | 'police'
    | 'omon'
    | 'army'
    | 'pickup'
    | 'mission'
    | 'enemy'
    | 'witness'
    | 'clothing'
    | 'barber'
    | 'weapons'
    | 'food'
    | 'pharmacy'
    | 'dealer'
    | 'gym'
    | 'grocery'
    | 'gas'
    | 'hospital'
    | 'waypoint'
    | 'boat'
    | 'story'
    | 'passive'
    | 'ambulance'
    | 'boss'
    | 'taxi'
    | 'taxiDepot'
    | 'taxiOrder'
    | 'bus'
    | 'busStop';
}

export type OutfitId = 'default' | 'grove' | 'suit' | 'tracksuit' | 'hawaii' | 'jacket';
export type HairstyleId = 'classic' | 'buzz' | 'fade' | 'pompadour' | 'mohawk' | 'afro';
export type HairColorId = 'silver' | 'black' | 'brown' | 'blonde' | 'red';

export interface OutfitItem {
  id: OutfitId;
  name: string;
  desc: string;
  price: number;
  swatch: string;
}

export interface HairstyleItem {
  id: HairstyleId;
  name: string;
  desc: string;
  price: number;
}

export interface HairColorItem {
  id: HairColorId;
  name: string;
  hex: number;
  css: string;
  price: number;
}

export type WeaponShopItemId = 'bat' | 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'armor' | 'ammo_pack';

export interface WeaponShopItem {
  id: WeaponShopItemId;
  name: string;
  desc: string;
  price: number;
  ammoGrant?: number;
}

export const WEAPON_SHOP_CATALOG: WeaponShopItem[] = [
  { id: 'bat', name: 'Бейсбольная бита', desc: 'Мощный удар в ближнем бою', price: 60 },
  { id: 'pistol', name: 'Пистолет 9мм', desc: 'Компактный ствол +30 патронов', price: 150, ammoGrant: 30 },
  { id: 'smg', name: 'Пистолет-пулемёт (ПП)', desc: 'Высокая скорострельность +90 патр.', price: 320, ammoGrant: 90 },
  { id: 'shotgun', name: 'Боевой дробовик', desc: '5 дробин за выстрел +24 патрона', price: 420, ammoGrant: 24 },
  { id: 'rifle', name: 'Автомат АК-47', desc: 'Высокая дальность и урон +90 патр.', price: 680, ammoGrant: 90 },
  { id: 'armor', name: 'Бронежилет (100%)', desc: 'Полностью восстанавливает броню', price: 200 },
  { id: 'ammo_pack', name: 'Ящик патронов', desc: 'Пополняет боезапас всего оружия', price: 120 },
];

export type FoodShopItemId = 'coffee' | 'burger' | 'pizza' | 'combo' | 'energy';

export interface FoodShopItem {
  id: FoodShopItemId;
  name: string;
  desc: string;
  price: number;
  heal: number;
  armorGain?: number;
}

export const FOOD_SHOP_CATALOG: FoodShopItem[] = [
  { id: 'coffee', name: 'Кофе американо', desc: '+15 здоровья, бодрость на весь день', price: 15, heal: 15 },
  { id: 'burger', name: 'Классический бургер', desc: '+35 здоровья', price: 35, heal: 35 },
  { id: 'pizza', name: 'Горячая пицца', desc: '+55 здоровья', price: 55, heal: 55 },
  { id: 'energy', name: 'Энергетик Пальма', desc: '+25 здоровья и +15 брони', price: 45, heal: 25, armorGain: 15 },
  { id: 'combo', name: 'Комбо-обед XXL', desc: 'Полное здоровье (100%)', price: 90, heal: 100 },
];

export type PharmacyShopItemId = 'bandage' | 'medkit' | 'painkiller' | 'firstaid_pro';

export interface PharmacyShopItem {
  id: PharmacyShopItemId;
  name: string;
  desc: string;
  price: number;
  heal: number;
  armorGain: number;
}

export const PHARMACY_SHOP_CATALOG: PharmacyShopItem[] = [
  { id: 'bandage', name: 'Бинты и антисептик', desc: '+35 здоровья', price: 40, heal: 35, armorGain: 0 },
  { id: 'medkit', name: 'Аптечка стандарт', desc: '+75 здоровья', price: 85, heal: 75, armorGain: 0 },
  { id: 'painkiller', name: 'Стимулятор защиты', desc: '+40 здоровья и +40 брони', price: 140, heal: 40, armorGain: 40 },
  { id: 'firstaid_pro', name: 'Полный мед-набор', desc: '100% здоровья и 100% брони', price: 240, heal: 100, armorGain: 100 },
];

export type GroceryShopItemId = 'water' | 'sandwich' | 'chocolate' | 'hot_lunch' | 'fuel_can' | 'tire_kit';

export interface GroceryShopItem {
  id: GroceryShopItemId;
  name: string;
  desc: string;
  price: number;
  heal: number;
  fuelAdd?: number;
  repairTire?: boolean;
}

export const GROCERY_SHOP_CATALOG: GroceryShopItem[] = [
  { id: 'water', name: 'Минеральная вода', desc: '+15 здоровья и свежесть', price: 12, heal: 15 },
  { id: 'sandwich', name: 'Свежий сэндвич', desc: '+35 здоровья', price: 28, heal: 35 },
  { id: 'chocolate', name: 'Энерго-батончик', desc: '+25 здоровья и бодрость', price: 22, heal: 25 },
  { id: 'hot_lunch', name: 'Набор продуктов', desc: '+75 здоровья', price: 65, heal: 75 },
  { id: 'fuel_can', name: 'Канистра АИ-95 (25л)', desc: 'Заправляет ближайшую машину', price: 55, heal: 0, fuelAdd: 25 },
  { id: 'tire_kit', name: 'Ремкомплект шин', desc: 'Латает пробитые колёса и бак', price: 75, heal: 0, repairTire: true },
];

export type DealerShopItemId = 'sedan' | 'muscle' | 'sports' | 'suv' | 'repair_all';

export interface DealerShopItem {
  id: DealerShopItemId;
  name: string;
  desc: string;
  price: number;
  kind?: 'sedan' | 'muscle' | 'sports' | 'suv';
}

export const DEALER_SHOP_CATALOG: DealerShopItem[] = [
  { id: 'sedan', name: 'Городской седан', desc: 'Надёжное авто у входа в салон', price: 350, kind: 'sedan' },
  { id: 'muscle', name: 'Маслкар V8', desc: 'Мощный разгон и рев мотора', price: 650, kind: 'muscle' },
  { id: 'suv', name: 'Внедорожник SUV', desc: 'Тяжёлый и крепкий кузов', price: 780, kind: 'suv' },
  { id: 'sports', name: 'Спорткар GT', desc: 'Максимальная скорость на шоссе', price: 1200, kind: 'sports' },
  { id: 'repair_all', name: 'Экспресс-ремонт', desc: 'Починить ближайшую вашу машину', price: 120 },
];

export type GymItemId = 'stamina_jog' | 'stamina_cardio' | 'strength_barbell' | 'strength_heavy' | 'combo_pro';

export interface GymItem {
  id: GymItemId;
  name: string;
  desc: string;
  price: number;
  staminaXp: number;
  strengthXp: number;
}

export const GYM_CATALOG: GymItem[] = [
  { id: 'stamina_jog', name: 'Беговая дорожка', desc: '+45 опыта к выносливости', price: 45, staminaXp: 45, strengthXp: 0 },
  { id: 'stamina_cardio', name: 'Интенсив-кардио', desc: '+100 опыта к выносливости', price: 95, staminaXp: 100, strengthXp: 0 },
  { id: 'strength_barbell', name: 'Жим штанги', desc: '+45 опыта к силе и урону', price: 55, staminaXp: 0, strengthXp: 45 },
  { id: 'strength_heavy', name: 'Тяжёлый пауэрлифтинг', desc: '+100 опыта к силе и урону', price: 115, staminaXp: 0, strengthXp: 100 },
  { id: 'combo_pro', name: 'Кроссфит с тренером', desc: '+75 выносливости и +75 силы', price: 150, staminaXp: 75, strengthXp: 75 },
];

export interface PlayerStatsState {
  staminaLevel: number; // 1..10
  staminaXp: number;
  strengthLevel: number; // 1..10
  strengthXp: number;
  oxygenLevel: number; // 1..10
  oxygenXp: number;
}

const STATS_STORAGE_KEY = 'lospalma_stats_v1';

export const DEFAULT_PLAYER_STATS: PlayerStatsState = {
  staminaLevel: 1,
  staminaXp: 0,
  strengthLevel: 1,
  strengthXp: 0,
  oxygenLevel: 1,
  oxygenXp: 0,
};

export function loadPlayerStats(): PlayerStatsState {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return DEFAULT_PLAYER_STATS;
    const p = JSON.parse(raw) as Partial<PlayerStatsState>;
    return {
      staminaLevel: Math.max(1, Math.min(10, Math.floor(p.staminaLevel ?? 1))),
      staminaXp: Math.max(0, Number(p.staminaXp ?? 0)),
      strengthLevel: Math.max(1, Math.min(10, Math.floor(p.strengthLevel ?? 1))),
      strengthXp: Math.max(0, Number(p.strengthXp ?? 0)),
      oxygenLevel: Math.max(1, Math.min(10, Math.floor(p.oxygenLevel ?? 1))),
      oxygenXp: Math.max(0, Number(p.oxygenXp ?? 0)),
    };
  } catch {
    return DEFAULT_PLAYER_STATS;
  }
}

export function savePlayerStats(stats: PlayerStatsState): void {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}

export const OUTFIT_CATALOG: OutfitItem[] = [
  { id: 'default', name: 'Классика (Фото)', desc: 'Тёмно-синий пуловер с нашивкой США', price: 0, swatch: '#0f172a' },
  { id: 'grove', name: 'Стиль Гроув', desc: 'Зелёное худи и белые кроссовки', price: 180, swatch: '#15803d' },
  { id: 'suit', name: 'Деловой костюм', desc: 'Чёрный пиджак, белая рубашка и галстук', price: 450, swatch: '#18181b' },
  { id: 'tracksuit', name: 'Спорт-костюм', desc: 'Красный костюм с белыми лампасами', price: 240, swatch: '#dc2626' },
  { id: 'hawaii', name: 'Гавайка Пляж', desc: 'Яркая курортная рубашка и бежевые шорты', price: 160, swatch: '#0ea5e9' },
  { id: 'jacket', name: 'Косуха байкера', desc: 'Кожаная куртка и тёмный деним', price: 360, swatch: '#3f3f46' },
];

export const HAIRSTYLE_CATALOG: HairstyleItem[] = [
  { id: 'classic', name: 'Зачёс назад', desc: 'Фирменная укладка', price: 0 },
  { id: 'buzz', name: 'Ёжик', desc: 'Короткая армейская стрижка', price: 80 },
  { id: 'fade', name: 'Фейд площадка', desc: 'Чёткие виски и ровный верх', price: 140 },
  { id: 'pompadour', name: 'Помпадур', desc: 'Высокая объёмная чёлка', price: 190 },
  { id: 'mohawk', name: 'Ирокез', desc: 'Дерзкий уличный гребень', price: 250 },
  { id: 'afro', name: 'Афро ретро', desc: 'Пышная классика 90-х', price: 220 },
];

export const HAIR_COLOR_CATALOG: HairColorItem[] = [
  { id: 'silver', name: 'Седой', hex: 0xb4b8bf, css: '#b4b8bf', price: 0 },
  { id: 'black', name: 'Чёрный', hex: 0x111827, css: '#111827', price: 50 },
  { id: 'brown', name: 'Каштан', hex: 0x5c3a21, css: '#5c3a21', price: 50 },
  { id: 'blonde', name: 'Блонд', hex: 0xeab308, css: '#eab308', price: 70 },
  { id: 'red', name: 'Красный', hex: 0xb91c1c, css: '#b91c1c', price: 90 },
];

export interface PlayerStyleState {
  equippedOutfit: OutfitId;
  ownedOutfits: OutfitId[];
  equippedHairstyle: HairstyleId;
  equippedHairColor: HairColorId;
  ownedHairstyles: HairstyleId[];
  ownedHairColors: HairColorId[];
}

const STYLE_STORAGE_KEY = 'lospalma_style_v1';

export const DEFAULT_PLAYER_STYLE: PlayerStyleState = {
  equippedOutfit: 'default',
  ownedOutfits: ['default'],
  equippedHairstyle: 'classic',
  equippedHairColor: 'silver',
  ownedHairstyles: ['classic'],
  ownedHairColors: ['silver'],
};

export function loadPlayerStyle(): PlayerStyleState {
  try {
    const raw = localStorage.getItem(STYLE_STORAGE_KEY);
    if (!raw) return DEFAULT_PLAYER_STYLE;
    const parsed = JSON.parse(raw) as Partial<PlayerStyleState>;
    return {
      ...DEFAULT_PLAYER_STYLE,
      ...parsed,
      ownedOutfits: Array.isArray(parsed.ownedOutfits) && parsed.ownedOutfits.length
        ? parsed.ownedOutfits
        : ['default'],
      ownedHairstyles: Array.isArray(parsed.ownedHairstyles) && parsed.ownedHairstyles.length
        ? parsed.ownedHairstyles
        : ['classic'],
      ownedHairColors: Array.isArray(parsed.ownedHairColors) && parsed.ownedHairColors.length
        ? parsed.ownedHairColors
        : ['silver'],
    };
  } catch {
    return DEFAULT_PLAYER_STYLE;
  }
}

export function savePlayerStyle(style: PlayerStyleState): void {
  try {
    localStorage.setItem(STYLE_STORAGE_KEY, JSON.stringify(style));
  } catch {
    // ignore storage errors
  }
}

export interface MissionSnapshot {
  active: boolean;
  missionNumber: number; // 1..10
  title: string;
  objectiveText: string;
  targetX: number;
  targetZ: number;
  distance: number;
  reward: number;
  timeLeft: number | null;
  stepIndex: number;
  totalSteps: number;
}

export type SurfaceKind = 'dry' | 'wet' | 'puddle' | 'mud' | 'dirt';

export interface HudSnapshot {
  health: number;
  armor: number;
  cash: number;
  wantedLevel: number; // 0..5
  weapon: WeaponId;
  ammo: Record<WeaponId, number>;
  inVehicle: boolean;
  vehicleName: string;
  vehicleHp: number;
  speedKmh: number;
  nearVehicle: boolean;
  nearVehicleName: string;
  district: string;
  insideBuildingName: string | null;
  activeShopType: ShopType | null;
  activeShopName: string | null;
  playerStyle: PlayerStyleState;
  gameTimeStr: string;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  fps: number;
  wasted: boolean;
  busted: boolean;
  arrestProgress: number; // 0..1
  witnessCallProgress: number; // 0..1 (0 if no witness calling)
  aiming: boolean;
  aimTargetHostile: boolean;
  isDancing: boolean;
  isSwimming?: boolean;
  isUnderwater?: boolean;
  isSprinting?: boolean;
  stamina?: number; // 0..100
  staminaExhausted?: boolean;
  oxygen?: number; // 0..100
  playerStats?: PlayerStatsState;
  vehicleSinking?: boolean;
  isVehicleFlipped?: boolean;
  vehicleSurface?: SurfaceKind;
  fuelPct?: number; // 0..100
  fuelLiters?: number;
  fuelMaxLiters?: number;
  fuelLeaking?: boolean;
  engineStalled?: boolean;
  flatTires?: [boolean, boolean, boolean, boolean]; // FL, FR, RL, RR (true = intact, false = punctured)
  nearGasPump?: { stationName: string; fillCost: number; needsPatch: boolean } | null;
  robbableTarget?: { name: string; active: boolean; progress: number; rewardEstimate: number; cooldownLeft: number } | null;
  nearHospital?: { name: string; healCost: number } | null;
  waypoint?: { x: number; z: number; label: string } | null;
  gpsRoute?: { x: number; z: number }[];
  gpsTarget?: { x: number; z: number; distance: number; color: string; label: string } | null;
  mission: MissionSnapshot | null;
  completedMissions: number[];
  voiceSubtitle: string | null;
  toastText: string | null;
  blips: MinimapBlip[];
  passengerMode?: 'none' | 'taxi' | 'bus';
  busInfo?: {
    routeNum: number;
    routeName: string;
    currentStop: string;
    nextStop: string;
    atStop: boolean;
    stopWaitSec: number;
  } | null;
  nearBus?: {
    routeNum: number;
    routeName: string;
    nextStop: string;
  } | null;
  taxiState?: {
    clientRideStage: 'idle' | 'approaching' | 'riding';
    clientDestName: string;
    clientDistM: number;
    driverOnShift: boolean;
    inTaxiVehicle: boolean;
    driverEarnedToday: number;
    driverCompletedTrips: number;
    driverRating: number;
    streak: number;
    multiplier: number;
    activeOrder: {
      id: string;
      passengerName: string;
      tierLabel: string;
      fromName: string;
      toName: string;
      pickupX: number;
      pickupZ: number;
      dropoffX: number;
      dropoffZ: number;
      fare: number;
      stage: 'to_pickup' | 'to_dropoff';
      distM: number;
      timeLeft: number;
      timeLimit: number;
      isExpress: boolean;
    } | null;
    availableOrders: Array<{
      id: string;
      passengerName: string;
      tierLabel: string;
      fromName: string;
      toName: string;
      pickupX: number;
      pickupZ: number;
      dropoffX: number;
      dropoffZ: number;
      fare: number;
      distToPickupM: number;
      tripDistM: number;
      isExpress: boolean;
      timeLimit: number;
    }>;
  };
  radio?: import('./radioService').RadioStateSnapshot;
  story?: import('./story').StoryHudSnapshot;
  activeCutscene?: import('./story').ActiveCutsceneSnapshot | null;
}
