export type PhoneAppId =
  | 'phone'
  | 'taxi'
  | 'maps'
  | 'browser'
  | 'messenger'
  | 'store'
  | 'camera'
  | 'player'
  | 'calculator'
  | 'clock'
  | 'calendar'
  | 'tiktok'
  | 'notes'
  | 'weather'
  | 'crypto'
  | 'snake'
  | 'game2048'
  | 'minesweeper'
  | 'clicker'
  | 'racing2d'
  | 'spaceshooter';

export type AppCategory = 'system' | 'tools' | 'media' | 'games';

export interface PhoneAppMeta {
  id: PhoneAppId;
  name: string;
  shortName: string;
  category: AppCategory;
  categoryLabel: string;
  isSystem: boolean; // core OS apps cannot be deleted
  defaultInstalled: boolean;
  sizeMb: number;
  rating: string;
  downloads: string;
  developer: string;
  description: string;
  gradient: string;
  accentHex: string;
}

export const PHONE_APPS_CATALOG: PhoneAppMeta[] = [
  {
    id: 'phone',
    name: 'Телефон',
    shortName: 'Телефон',
    category: 'system',
    categoryLabel: 'Связь',
    isSystem: true,
    defaultInstalled: true,
    sizeMb: 28,
    rating: '4.9',
    downloads: '10M+',
    developer: 'PalmaOS',
    description: 'Звонки контактам города, вызов экстренных служб, механика, адвоката и набор номера.',
    gradient: 'from-emerald-500 to-green-700',
    accentHex: '#10b981',
  },
  {
    id: 'taxi',
    name: 'Пальма Go · Такси',
    shortName: 'Такси',
    category: 'system',
    categoryLabel: 'Транспорт',
    isSystem: true,
    defaultInstalled: true,
    sizeMb: 42,
    rating: '4.9',
    downloads: '8M+',
    developer: 'Пальма Go',
    description: 'Заказ такси с подачей машины, работа водителем на линии, Таксопарк и маршруты автобусов.',
    gradient: 'from-amber-400 to-orange-600',
    accentHex: '#f59e0b',
  },
  {
    id: 'maps',
    name: 'Карты Лос-Пальма',
    shortName: 'Карта',
    category: 'system',
    categoryLabel: 'Навигация',
    isSystem: true,
    defaultInstalled: true,
    sizeMb: 64,
    rating: '4.9',
    downloads: '8M+',
    developer: 'PalmaGeo',
    description: 'Полная интерактивная спутниковая карта всех районов, деревень, мегаполисов и магазинов.',
    gradient: 'from-sky-500 to-blue-700',
    accentHex: '#0ea5e9',
  },
  {
    id: 'browser',
    name: 'PalmaNet Браузер',
    shortName: 'Интернет',
    category: 'system',
    categoryLabel: 'Интернет',
    isSystem: true,
    defaultInstalled: true,
    sizeMb: 54,
    rating: '4.7',
    downloads: '12M+',
    developer: 'PalmaWeb Foundation',
    description: 'Быстрый доступ к 200 сайтам острова и мира: новости, авто, недвижимость, форумы и игры.',
    gradient: 'from-cyan-500 to-indigo-700',
    accentHex: '#06b6d4',
  },
  {
    id: 'messenger',
    name: 'PalmaGram',
    shortName: 'Чаты',
    category: 'system',
    categoryLabel: 'Общение',
    isSystem: true,
    defaultInstalled: true,
    sizeMb: 38,
    rating: '4.9',
    downloads: '9M+',
    developer: 'PalmaGram Team',
    description: 'Мгновенные сообщения с жителями Лос-Пальма, отправка геолокации, стикеры и новости.',
    gradient: 'from-blue-500 to-sky-700',
    accentHex: '#3b82f6',
  },
  {
    id: 'store',
    name: 'PalmaPlay Маркет',
    shortName: 'PalmaPlay',
    category: 'system',
    categoryLabel: 'Магазин',
    isSystem: true,
    defaultInstalled: true,
    sizeMb: 31,
    rating: '4.8',
    downloads: '15M+',
    developer: 'PalmaOS Store',
    description: 'Скачивайте и удаляйте приложения, полезные утилиты и мини-игры для вашего смартфона.',
    gradient: 'from-teal-500 to-emerald-700',
    accentHex: '#14b8a6',
  },
  {
    id: 'camera',
    name: 'Камера и Фото',
    shortName: 'Камера',
    category: 'media',
    categoryLabel: 'Фото и видео',
    isSystem: false,
    defaultInstalled: true,
    sizeMb: 45,
    rating: '4.7',
    downloads: '4.2M',
    developer: 'OpticPalma',
    description: 'Снимает реальные фото игрового мира Лос-Пальма с фильтрами, зумом и встроенной галереей.',
    gradient: 'from-zinc-700 to-zinc-900',
    accentHex: '#e4e4e7',
  },
  {
    id: 'player',
    name: 'Радио FM',
    shortName: 'Радио FM',
    category: 'media',
    categoryLabel: 'Радио',
    isSystem: false,
    defaultInstalled: true,
    sizeMb: 29,
    rating: '4.9',
    downloads: '6.4M',
    developer: 'WorldWave Radio',
    description: 'Живые интернет-радиостанции разных жанров: Русское, Хип-Хоп, Рок, Электро, Поп, 80-е и Джаз.',
    gradient: 'from-rose-500 to-red-700',
    accentHex: '#f43f5e',
  },
  {
    id: 'calculator',
    name: 'Калькулятор Pro',
    shortName: 'Калькулятор',
    category: 'tools',
    categoryLabel: 'Инструменты',
    isSystem: false,
    defaultInstalled: true,
    sizeMb: 8,
    rating: '4.6',
    downloads: '6.1M',
    developer: 'NumLogic',
    description: 'Точный инженерный и бытовой калькулятор с процентами, квадратным корнем и историей расчётов.',
    gradient: 'from-amber-600 to-zinc-800',
    accentHex: '#d97706',
  },
  {
    id: 'clock',
    name: 'Время и Будильник',
    shortName: 'Часы',
    category: 'tools',
    categoryLabel: 'Инструменты',
    isSystem: false,
    defaultInstalled: true,
    sizeMb: 12,
    rating: '4.8',
    downloads: '5.5M',
    developer: 'ChronoLab',
    description: 'Мировое время, рабочие будильники с сигналом, секундомер с кругами и таймер обратного отсчёта.',
    gradient: 'from-slate-700 to-slate-950',
    accentHex: '#38bdf8',
  },
  {
    id: 'calendar',
    name: 'Календарь дел',
    shortName: 'Календарь',
    category: 'tools',
    categoryLabel: 'Продуктивность',
    isSystem: false,
    defaultInstalled: true,
    sizeMb: 14,
    rating: '4.7',
    downloads: '4.0M',
    developer: 'PlanIt',
    description: 'Интерактивный календарь по месяцам с возможностью создавать и удалять напоминания и встречи.',
    gradient: 'from-red-500 to-rose-700',
    accentHex: '#ef4444',
  },
  {
    id: 'tiktok',
    name: 'PalmaTok',
    shortName: 'PalmaTok',
    category: 'media',
    categoryLabel: 'Видео лента',
    isSystem: false,
    defaultInstalled: true,
    sizeMb: 78,
    rating: '4.9',
    downloads: '11M+',
    developer: 'ShortWave Corp',
    description: 'Вертикальная лента коротких клипов из жизни Лос-Пальма: лайки, комментарии, тренды и музыка.',
    gradient: 'from-zinc-900 via-rose-600 to-cyan-500',
    accentHex: '#ec4899',
  },
  {
    id: 'notes',
    name: 'Заметки и Списки',
    shortName: 'Заметки',
    category: 'tools',
    categoryLabel: 'Продуктивность',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 9,
    rating: '4.6',
    downloads: '2.3M',
    developer: 'PaperLeaf',
    description: 'Быстрые цветные заметки, списки покупок и кодов от тайников Лос-Пальма.',
    gradient: 'from-yellow-400 to-amber-600',
    accentHex: '#eab308',
  },
  {
    id: 'weather',
    name: 'Погода Острова',
    shortName: 'Погода',
    category: 'tools',
    categoryLabel: 'Инструменты',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 16,
    rating: '4.5',
    downloads: '1.9M',
    developer: 'MeteoPalma',
    description: 'Живой прогноз погоды по всем районам острова, ветер в бухте, температура воды и закаты.',
    gradient: 'from-sky-400 to-blue-600',
    accentHex: '#38bdf8',
  },
  {
    id: 'crypto',
    name: 'PalmaCoin Биржа',
    shortName: 'Крипта',
    category: 'tools',
    categoryLabel: 'Финансы',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 24,
    rating: '4.4',
    downloads: '1.2M',
    developer: 'IslandFinTech',
    description: 'Торговля виртуальными монетами PLM, BTC-P и NeoGold по меняющемуся биржевому курсу.',
    gradient: 'from-emerald-600 to-teal-900',
    accentHex: '#10b981',
  },
  {
    id: 'snake',
    name: 'Змейка Неон',
    shortName: 'Змейка',
    category: 'games',
    categoryLabel: 'Аркада',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 11,
    rating: '4.9',
    downloads: '3.4M',
    developer: 'RetroBit Games',
    description: 'Классическая змейка с сенсорным управлением и таблицей рекордов.',
    gradient: 'from-lime-500 to-emerald-700',
    accentHex: '#84cc16',
  },
  {
    id: 'game2048',
    name: '2048 Классик',
    shortName: '2048',
    category: 'games',
    categoryLabel: 'Головоломка',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 10,
    rating: '4.8',
    downloads: '4.7M',
    developer: 'PuzzleForge',
    description: 'Соединяйте плитки чисел, соберите 2048 и установите личный рекорд.',
    gradient: 'from-orange-500 to-amber-700',
    accentHex: '#f97316',
  },
  {
    id: 'minesweeper',
    name: 'Сапёр Про',
    shortName: 'Сапёр',
    category: 'games',
    categoryLabel: 'Логика',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 7,
    rating: '4.7',
    downloads: '2.1M',
    developer: 'LogicGrid',
    description: 'Легендарный сапёр с режимом флажков и счётчиком мин.',
    gradient: 'from-slate-600 to-zinc-800',
    accentHex: '#94a3b8',
  },
  {
    id: 'clicker',
    name: 'Магнат Лос-Пальма',
    shortName: 'Магнат',
    category: 'games',
    categoryLabel: 'Кликер',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 19,
    rating: '4.6',
    downloads: '1.6M',
    developer: 'TapRich Studio',
    description: 'Развивайте бизнес-империю, покупайте автопарки и выводите бонусы в наличку.',
    gradient: 'from-amber-500 to-yellow-700',
    accentHex: '#fbbf24',
  },
  {
    id: 'racing2d',
    name: 'Турбо Трафик',
    shortName: 'Гонки 2D',
    category: 'games',
    categoryLabel: 'Гонки',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 27,
    rating: '4.8',
    downloads: '2.9M',
    developer: 'NitroMobile',
    description: 'Динамичный объезд потока машин по ночному шоссе на высокой скорости.',
    gradient: 'from-red-600 to-orange-700',
    accentHex: '#ef4444',
  },
  {
    id: 'spaceshooter',
    name: 'Звёздный Рейдер',
    shortName: 'Космос',
    category: 'games',
    categoryLabel: 'Экшен',
    isSystem: false,
    defaultInstalled: false,
    sizeMb: 32,
    rating: '4.7',
    downloads: '1.8M',
    developer: 'OrbitGames',
    description: 'Космический аркадный шутер против волн метеоритов и дронов.',
    gradient: 'from-indigo-600 to-slate-900',
    accentHex: '#6366f1',
  },
];

export const PHONE_APP_MAP: Record<PhoneAppId, PhoneAppMeta> = PHONE_APPS_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PhoneAppId, PhoneAppMeta>
);

const INSTALLED_STORAGE_KEY = 'lospalma_phone_installed_v1';

export function loadInstalledApps(): PhoneAppId[] {
  const defaults = PHONE_APPS_CATALOG.filter((a) => a.defaultInstalled).map((a) => a.id);
  try {
    const raw = localStorage.getItem(INSTALLED_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as PhoneAppId[];
    if (!Array.isArray(parsed)) return defaults;
    const systemIds = PHONE_APPS_CATALOG.filter((a) => a.isSystem).map((a) => a.id);
    const valid = parsed.filter((id) => Boolean(PHONE_APP_MAP[id]));
    const merged = Array.from(new Set<PhoneAppId>([...systemIds, ...valid]));
    return merged;
  } catch {
    return defaults;
  }
}

export function saveInstalledApps(ids: PhoneAppId[]): void {
  try {
    localStorage.setItem(INSTALLED_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export interface AlarmItem {
  id: string;
  time: string; // HH:MM
  label: string;
  enabled: boolean;
  mode: 'real' | 'game';
}

export const ALARMS_STORAGE_KEY = 'lospalma_phone_alarms_v1';

export function loadAlarms(): AlarmItem[] {
  try {
    const raw = localStorage.getItem(ALARMS_STORAGE_KEY);
    if (!raw) {
      return [
        { id: 'a1', time: '08:00', label: 'Подъём на дело', enabled: false, mode: 'game' },
        { id: 'a2', time: '22:30', label: 'Ночной заезд', enabled: false, mode: 'game' },
      ];
    }
    const parsed = JSON.parse(raw) as AlarmItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAlarms(items: AlarmItem[]): void {
  try {
    localStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}
