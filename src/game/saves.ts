import { StoryState } from './story';
import { PlayerStyleState, TimeOfDay, WeatherMode, WeaponId } from './types';

export type SaveSlotId = 'autosave' | 'slot_1' | 'slot_2' | 'slot_3';

export interface GameSaveSnapshot {
  slotId: SaveSlotId;
  label: string;
  isAutosave: boolean;
  savedAt: number;
  cash: number;
  health: number;
  armor: number;
  weapon: WeaponId;
  ammo: Record<WeaponId, number>;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  district: string;
  completedMissions: number[];
  playerStyle: PlayerStyleState;
  storyState: StoryState;
  storyLabel: string;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
}

const SAVES_STORAGE_KEY = 'lospalma_saves_v1';

export const SAVE_SLOT_IDS: SaveSlotId[] = ['autosave', 'slot_1', 'slot_2', 'slot_3'];

export const SAVE_SLOT_LABELS: Record<SaveSlotId, string> = {
  autosave: 'Автосохранение',
  slot_1: 'Слот 1',
  slot_2: 'Слот 2',
  slot_3: 'Слот 3',
};

export function loadAllSaves(): Record<SaveSlotId, GameSaveSnapshot | null> {
  const empty: Record<SaveSlotId, GameSaveSnapshot | null> = {
    autosave: null,
    slot_1: null,
    slot_2: null,
    slot_3: null,
  };
  try {
    const raw = localStorage.getItem(SAVES_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Record<SaveSlotId, GameSaveSnapshot | null>>;
    for (const id of SAVE_SLOT_IDS) {
      if (parsed[id] && typeof parsed[id] === 'object') {
        empty[id] = parsed[id] ?? null;
      }
    }
    return empty;
  } catch {
    return empty;
  }
}

export function writeSaveSlot(snapshot: GameSaveSnapshot): void {
  try {
    const all = loadAllSaves();
    all[snapshot.slotId] = snapshot;
    localStorage.setItem(SAVES_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function deleteSaveSlot(slotId: SaveSlotId): void {
  try {
    const all = loadAllSaves();
    all[slotId] = null;
    localStorage.setItem(SAVES_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function getLatestSave(): GameSaveSnapshot | null {
  const all = loadAllSaves();
  let best: GameSaveSnapshot | null = null;
  for (const id of SAVE_SLOT_IDS) {
    const s = all[id];
    if (!s) continue;
    if (!best || s.savedAt > best.savedAt) {
      best = s;
    }
  }
  return best;
}

export function formatSaveDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
