import { Banknote, Bus, Car, Clapperboard, Crosshair, DoorOpen, Dumbbell, Flag, Fuel, HeartPulse, Maximize2, Menu, Music, Pause, Play, Radio, Scissors, Settings, Shirt, ShoppingBasket, SkipBack, SkipForward, Smartphone, Star, Utensils, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MISSIONS } from './game/missions';
import { CutsceneOverlay } from './components/CutsceneOverlay';
import { DanceRhythmGame } from './components/DanceRhythmGame';
import { GraphicsSettingsModal } from './components/GraphicsSettingsModal';
import { LoadingScreen } from './components/LoadingScreen';
import { MainMenu } from './components/MainMenu';
import { Minimap } from './components/Minimap';
import { MissionsModal } from './components/MissionsModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SmartphoneModal } from './components/phone/SmartphoneModal';
import { ShopModal } from './components/ShopModal';
import { StoryJournalModal } from './components/StoryJournalModal';
import { TouchControls } from './components/TouchControls';
import { GameEngine } from './game/engine';
import { RADIO_GENRES } from './game/radioService';
import { GameSaveSnapshot } from './game/saves';
import {
  GraphicsSettings,
  HudSnapshot,
  loadGraphicsSettings,
  loadPlayerStyle,
  saveGraphicsSettings,
  WeaponId,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  health: 100,
  armor: 50,
  cash: 1500,
  wantedLevel: 0,
  weapon: 'fist',
  ammo: {
    fist: 999,
    bat: 999,
    pistol: 60,
    smg: 150,
    shotgun: 36,
    rifle: 120,
  },
  inVehicle: false,
  vehicleName: '',
  vehicleHp: 100,
  speedKmh: 0,
  nearVehicle: false,
  nearVehicleName: '',
  district: 'Центр города',
  insideBuildingName: null,
  activeShopType: null,
  activeShopName: null,
  playerStyle: loadPlayerStyle(),
  gameTimeStr: '16:45',
  playerX: 40,
  playerZ: 46,
  playerYaw: 0,
  fps: 60,
  wasted: false,
  busted: false,
  arrestProgress: 0,
  witnessCallProgress: 0,
  aiming: false,
  aimTargetHostile: false,
  isDancing: false,
  mission: null,
  completedMissions: [],
  voiceSubtitle: null,
  toastText: null,
  blips: [],
};

const WEAPONS: { id: WeaponId; label: string }[] = [
  { id: 'fist', label: 'Кулак' },
  { id: 'bat', label: 'Бита' },
  { id: 'pistol', label: '9мм' },
  { id: 'smg', label: 'ПП' },
  { id: 'shotgun', label: 'Дроб' },
  { id: 'rifle', label: 'АК' },
];

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [settings, setSettings] = useState<GraphicsSettings>(() => loadGraphicsSettings());
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneInitialApp, setPhoneInitialApp] = useState<'maps' | null>(null);
  const [pauseMenuOpen, setPauseMenuOpen] = useState(false);
  const [hudMenuOpen, setHudMenuOpen] = useState(false);
  const [weaponBarOpen, setWeaponBarOpen] = useState(false);
  const [radioExpanded, setRadioExpanded] = useState(false);
  const [portraitImgError, setPortraitImgError] = useState(false);
  const [appScreen, setAppScreen] = useState<'menu' | 'loading' | 'playing'>('menu');
  const [loadingModeLabel, setLoadingModeLabel] = useState('НОВАЯ ИГРА');
  const pendingActionRef = useRef<{ kind: 'new' } | { kind: 'load'; save: GameSaveSnapshot } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'KeyP') {
        setPhoneInitialApp(null);
        setPhoneOpen((open) => {
          const next = !open;
          if (next) {
            engineRef.current?.setAiming(false);
            engineRef.current?.setInput({ moveX: 0, moveY: 0, attack: false, sprint: false });
          }
          return next;
        });
      } else if (e.code === 'KeyM') {
        engineRef.current?.setAiming(false);
        engineRef.current?.setInput({ moveX: 0, moveY: 0, attack: false, sprint: false });
        setPhoneInitialApp('maps');
        setPhoneOpen(true);
      } else if (e.code === 'Escape' && phoneOpen) {
        setPhoneOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phoneOpen]);

  useEffect(() => {
    if (!hud.activeShopType && shopOpen) {
      setShopOpen(false);
    }
  }, [hud.activeShopType, shopOpen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new GameEngine(container, settings, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSettingsChange = (next: GraphicsSettings) => {
    setSettings(next);
    saveGraphicsSettings(next);
    engineRef.current?.applyGraphicsSettings(next);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen optional
    }
  };

  const startNewGameFlow = () => {
    setPauseMenuOpen(false);
    setLoadingModeLabel('НОВАЯ ИГРА');
    pendingActionRef.current = { kind: 'new' };
    setAppScreen('loading');
  };

  const loadSaveFlow = (save: GameSaveSnapshot) => {
    setPauseMenuOpen(false);
    setLoadingModeLabel(`ЗАГРУЗКА: ${save.label.toUpperCase()}`);
    pendingActionRef.current = { kind: 'load', save };
    setAppScreen('loading');
  };

  const handleLoadingComplete = useCallback(() => {
    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    setAppScreen('playing');
    try {
      if (action?.kind === 'new') {
        engineRef.current?.resetForNewGame();
        engineRef.current?.startStory();
      } else if (action?.kind === 'load') {
        engineRef.current?.applySaveSnapshot(action.save);
      }
    } catch (err) {
      console.error('Failed to start game action:', err);
    }
  }, []);

  const handleDanceBeatResult = useCallback(
    (quality: 'perfect' | 'good' | 'miss', combo: number, totalHits: number) => {
      engineRef.current?.handleDanceBeatResult(quality, combo, totalHits);
    },
    []
  );

  const handleStopDance = useCallback(() => {
    engineRef.current?.toggleDance();
  }, []);

  const currentWeaponLabel = WEAPONS.find((w) => w.id === hud.weapon)?.label ?? 'Кулак';

  return (
    <div className="relative w-full h-full bg-zinc-950 overflow-hidden">
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* Subtle Underwater Atmospheric Tint */}
      {appScreen === 'playing' && hud.isUnderwater && (
        <div className="absolute inset-0 z-[5] pointer-events-none bg-cyan-950/45 shadow-[inset_0_0_90px_rgba(6,182,212,0.5)]" />
      )}

      {appScreen === 'playing' && !hud.activeCutscene && !pauseMenuOpen && !hud.isDancing && (
        <TouchControls
          engineRef={engineRef}
          hud={hud}
          driveControlStyle={settings.driveControlStyle}
        />
      )}

      {appScreen === 'playing' && !hud.activeCutscene && !pauseMenuOpen && hud.isDancing && (
        <DanceRhythmGame
          wantedLevel={hud.wantedLevel}
          onBeatResult={handleDanceBeatResult}
          onStopDance={handleStopDance}
        />
      )}

      {/* TOP-LEFT HUD: Minimap + Compact Buttons + District / Interior / Mission */}
      {appScreen === 'playing' && !hud.activeCutscene && !pauseMenuOpen && (
      <div className="absolute top-2.5 left-2.5 lg:top-4 lg:left-4 z-20 flex flex-col sm:flex-row items-start gap-1.5 sm:gap-2 lg:gap-2.5 pointer-events-none max-w-[calc(100vw-200px)] sm:max-w-[calc(100vw-230px)] lg:max-w-[50vw]">
        <Minimap
          hud={hud}
          onOpenMap={() => {
            setHudMenuOpen(false);
            engineRef.current?.setAiming(false);
            engineRef.current?.setInput({ moveX: 0, moveY: 0, attack: false, sprint: false });
            setPhoneInitialApp('maps');
            setPhoneOpen(true);
          }}
        />

        <div className="flex flex-col gap-1 pointer-events-auto min-w-0 relative">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHudMenuOpen((v) => !v)}
              className={`w-10 h-10 lg:w-11 lg:h-11 aspect-square rounded-xl border flex items-center justify-center shadow-md active:scale-95 shrink-0 ${
                hudMenuOpen
                  ? 'bg-zinc-800 border-amber-400/70 text-amber-300'
                  : 'bg-zinc-950/90 border-white/25 text-zinc-100 hover:bg-zinc-900'
              }`}
              title="Меню"
              aria-label="Открыть меню игры"
            >
              <Menu className="w-5 h-5 text-sky-400" />
            </button>

            <button
              type="button"
              onClick={() => {
                setHudMenuOpen(false);
                engineRef.current?.setAiming(false);
                engineRef.current?.setInput({ moveX: 0, moveY: 0, attack: false, sprint: false });
                setPhoneInitialApp(null);
                setPhoneOpen(true);
              }}
              className="w-10 h-10 lg:w-11 lg:h-11 aspect-square rounded-xl bg-sky-600/95 border border-sky-300/70 text-white hover:bg-sky-500 flex items-center justify-center shadow-md active:scale-95 shrink-0"
              title="Телефон"
              aria-label="Открыть телефон"
            >
              <Smartphone className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setHudMenuOpen(false);
                engineRef.current?.toggleDance();
              }}
              className={`w-10 h-10 lg:w-11 lg:h-11 aspect-square rounded-xl border flex items-center justify-center shadow-md active:scale-95 shrink-0 ${
                hud.isDancing
                  ? 'bg-fuchsia-600/95 border-fuchsia-300/80 text-white hover:bg-fuchsia-500'
                  : 'bg-zinc-950/90 border-fuchsia-400/50 text-fuchsia-400 hover:bg-zinc-900'
              }`}
              title={hud.isDancing ? 'Остановить танец' : 'Танец'}
              aria-label={hud.isDancing ? 'Остановить танец' : 'Начать танец'}
            >
              <Music className="w-5 h-5" />
            </button>
          </div>

          {hudMenuOpen && (
            <div className="absolute top-12 left-0 z-40 w-52 bg-zinc-950/95 border border-white/20 rounded-2xl p-1.5 shadow-2xl flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  setHudMenuOpen(false);
                  setPauseMenuOpen(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold flex items-center gap-2.5 active:scale-[0.98]"
              >
                <Menu className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Сохранения и пауза</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHudMenuOpen(false);
                  setSettingsOpen(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold flex items-center gap-2.5 active:scale-[0.98]"
              >
                <Settings className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Настройки</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHudMenuOpen(false);
                  setStoryOpen(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold flex items-center gap-2.5 active:scale-[0.98]"
              >
                <Clapperboard className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Сюжет</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHudMenuOpen(false);
                  setMissionsOpen(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold flex items-center justify-between gap-2 active:scale-[0.98]"
              >
                <span className="flex items-center gap-2.5">
                  <Flag className="w-4 h-4 text-red-400 shrink-0" />
                  <span>Миссии</span>
                </span>
                <span className="font-mono-num text-[11px] text-amber-300">
                  {hud.completedMissions.length}/{MISSIONS.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setHudMenuOpen(false);
                  toggleFullscreen();
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold flex items-center gap-2.5 active:scale-[0.98]"
              >
                <Maximize2 className="w-4 h-4 text-zinc-300 shrink-0" />
                <span>Полный экран</span>
              </button>
            </div>
          )}

          <div className="px-2 py-0.5 rounded-lg bg-zinc-950/75 text-[10px] lg:text-[11px] text-zinc-200 font-medium flex items-center gap-1.5 max-w-[190px] sm:max-w-[260px] lg:max-w-none truncate">
            {hud.insideBuildingName ? (
              <span className="flex items-center gap-1 text-emerald-400 font-semibold truncate">
                <DoorOpen className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0" />
                <span className="truncate">{hud.insideBuildingName}</span>
              </span>
            ) : (
              <span className="truncate">{hud.district}</span>
            )}
            {settings.showFps && (
              <>
                <span className="text-zinc-500">·</span>
                <span className="font-mono-num text-amber-400 shrink-0">{hud.fps}</span>
              </>
            )}
          </div>

          {hud.waypoint && !hud.taxiState?.activeOrder && (
            <div className="px-2 py-0.5 rounded-lg bg-fuchsia-950/90 border border-fuchsia-400/50 text-[10px] lg:text-[11px] text-fuchsia-200 font-semibold flex items-center gap-1.5 max-w-[190px] sm:max-w-[260px]">
              <span className="truncate">
                ★ {hud.waypoint.label} · {hud.gpsTarget?.distance ?? 0}м
              </span>
              <button
                type="button"
                onClick={() => engineRef.current?.clearGpsWaypoint()}
                className="text-fuchsia-300 hover:text-white shrink-0"
                aria-label="Убрать метку"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {hud.mission && (
            <div className="px-2 py-1 rounded-lg bg-zinc-950/85 border border-amber-400/40 text-[10px] lg:text-xs text-zinc-100 flex flex-col gap-0.5 max-w-[200px] sm:max-w-[250px] lg:max-w-[270px]">
              <div className="flex items-center gap-1.5 font-semibold text-amber-400 truncate">
                <span className="truncate">
                  #{hud.mission.missionNumber} {hud.mission.title}
                </span>
                {hud.mission.timeLeft !== null && (
                  <span className="font-mono-num text-red-400 shrink-0">{hud.mission.timeLeft}с</span>
                )}
              </div>
              <div className="text-[10px] text-zinc-200 flex items-center justify-between gap-2">
                <span className="truncate">{hud.mission.objectiveText}</span>
                <span className="font-mono-num text-zinc-400 shrink-0">{hud.mission.distance}м</span>
              </div>
            </div>
          )}
          {hud.story?.started && !hud.story.ending && hud.story.objectiveText && (
            <button
              type="button"
              onClick={() => setStoryOpen(true)}
              className="text-left px-2 py-1 rounded-lg bg-zinc-950/85 border border-cyan-400/50 text-[10px] lg:text-xs text-zinc-100 flex flex-col gap-0.5 max-w-[200px] sm:max-w-[250px] lg:max-w-[280px] active:scale-[0.98]"
            >
              <div className="flex items-center gap-1.5 font-semibold text-cyan-300 truncate">
                <Clapperboard className="w-3 h-3 shrink-0" />
                <span className="truncate">{hud.story.chapterTitle}</span>
              </div>
              <div className="text-[10px] text-zinc-200 flex items-center justify-between gap-2">
                <span className="truncate">{hud.story.objectiveText}</span>
                <span className="font-mono-num text-cyan-200 shrink-0">{hud.story.distance}м</span>
              </div>
            </button>
          )}
        </div>
      </div>
      )}

      {/* TOP-RIGHT HUD: Status + Character Portrait + Expandable 6-Weapon Arsenal */}
      {appScreen === 'playing' && !hud.activeCutscene && !pauseMenuOpen && (
      <div className="absolute top-2.5 right-2.5 lg:top-4 lg:right-4 z-20 flex flex-col items-end gap-1.5 pointer-events-none">
        <div className="flex items-start gap-1.5 lg:gap-2.5">
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2 bg-zinc-950/75 px-2 lg:px-3 py-1 rounded-xl border border-white/10">
              <span className="font-display text-sm lg:text-xl font-bold text-zinc-100 font-mono-num leading-none">
                {hud.gameTimeStr}
              </span>
              <span className="font-display text-sm lg:text-xl font-bold text-emerald-400 font-mono-num leading-none">
                ${String(hud.cash).padStart(5, '0')}
              </span>
            </div>

            <div className="w-28 lg:w-44 bg-zinc-950/75 px-2 py-1 lg:px-2.5 lg:py-1.5 rounded-xl border border-white/10 flex flex-col gap-1">
              <div className="w-full h-2 lg:h-2.5 bg-zinc-800 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-red-500 transition-all duration-150"
                  style={{ width: `${hud.health}%` }}
                />
              </div>
              <div className="w-full h-1.5 lg:h-2 bg-zinc-800 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-sky-400 transition-all duration-150"
                  style={{ width: `${hud.armor}%` }}
                />
              </div>
              {!hud.inVehicle && ((hud.stamina ?? 100) < 99 || hud.isSprinting) && (
                <div className="w-full h-1 lg:h-1.5 bg-zinc-800 rounded-sm overflow-hidden" title="Выносливость">
                  <div
                    className={`h-full transition-all duration-100 ${
                      hud.staminaExhausted ? 'bg-amber-500' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.stamina ?? 100))}%` }}
                  />
                </div>
              )}
              {(hud.isUnderwater || (hud.oxygen ?? 100) < 99) && (
                <div className="w-full h-1.5 lg:h-2 bg-zinc-900 rounded-sm overflow-hidden" title="Кислород">
                  <div
                    className={`h-full transition-all duration-100 ${
                      (hud.oxygen ?? 100) < 25 ? 'bg-rose-400 animate-pulse' : 'bg-cyan-300'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.oxygen ?? 100))}%` }}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-0.5 lg:gap-1 px-1">
              {hud.wantedLevel >= 3 && (
                <span
                  className={`mr-1 px-1.5 py-0.5 rounded text-[9px] lg:text-[10px] font-bold tracking-wider ${
                    hud.wantedLevel >= 5
                      ? 'bg-lime-500/90 text-zinc-950'
                      : 'bg-blue-600/90 text-white'
                  }`}
                >
                  {hud.wantedLevel >= 5 ? 'АРМИЯ' : 'ОМОН'}
                </span>
              )}
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 lg:w-4 lg:h-4 ${
                    star <= hud.wantedLevel
                      ? 'fill-amber-400 text-amber-300'
                      : 'fill-zinc-900/60 text-zinc-600'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setWeaponBarOpen((v) => !v)}
            className="pointer-events-auto relative w-[48px] h-[58px] lg:w-[66px] lg:h-[76px] rounded-xl bg-zinc-950/85 border-2 border-amber-400/60 overflow-hidden shadow-lg flex flex-col items-center justify-end active:scale-95 shrink-0"
            aria-label="Выбрать оружие"
          >
            {!portraitImgError ? (
              <img
                src="/assets/aistudio/i-13_9f1f6511.jpeg"
                alt="Главный герой"
                onError={() => setPortraitImgError(true)}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-b from-slate-700 to-slate-900 flex flex-col items-center justify-center text-xs font-bold text-amber-200 pb-3">
                <span>ГГ</span>
              </div>
            )}
            <div className="relative z-10 w-full bg-zinc-950/85 py-0.5 text-center text-[9px] lg:text-[10px] font-bold tracking-wider text-amber-400 font-mono-num">
              {currentWeaponLabel}
              {hud.weapon !== 'fist' && hud.weapon !== 'bat' ? `·${hud.ammo[hud.weapon]}` : ''}
            </div>
          </button>
        </div>

        {/* 6-Weapon Quick Selector Strip */}
        {weaponBarOpen && (
          <div className="pointer-events-auto flex items-center gap-1.5 bg-zinc-950/90 border border-white/15 rounded-xl p-1.5 shadow-xl">
            {WEAPONS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  engineRef.current?.setWeapon(w.id);
                  setWeaponBarOpen(false);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap min-h-[42px] active:scale-95 ${
                  hud.weapon === w.id
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        )}
      </div>
      )}

      {/* Witness Calling Police Alert Bar */}
      {appScreen === 'playing' && !pauseMenuOpen && !hud.activeCutscene && hud.witnessCallProgress > 0.01 && !hud.wasted && !hud.busted && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 w-64 bg-zinc-950/90 border border-orange-400/60 rounded-xl p-2 pointer-events-none shadow-lg">
          <div className="text-[11px] font-bold text-orange-300 text-center mb-1">
            СВИДЕТЕЛЬ ЗВОНИТ В ПОЛИЦИЮ! ОСТАНОВИТЕ ЕГО!
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-red-500"
              style={{ width: `${Math.round(hud.witnessCallProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Arrest Progress Bar */}
      {appScreen === 'playing' && !pauseMenuOpen && !hud.activeCutscene && hud.arrestProgress > 0.05 && !hud.busted && (
        <div className="absolute top-36 left-1/2 -translate-x-1/2 z-20 w-56 bg-zinc-950/90 border border-blue-400/50 rounded-xl p-2 pointer-events-none">
          <div className="text-[11px] font-bold text-blue-300 text-center mb-1">
            ПОЛИЦИЯ: ЗАДЕРЖАНИЕ... ЖМИТЕ ГАЗ!
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-red-500"
              style={{ width: `${Math.round(hud.arrestProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Active Robbery Progress Bar */}
      {appScreen === 'playing' && !pauseMenuOpen && !hud.activeCutscene && hud.robbableTarget?.active && !hud.wasted && !hud.busted && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 w-64 bg-zinc-950/92 border border-red-500/75 rounded-xl p-2.5 pointer-events-none shadow-xl">
          <div className="flex items-center justify-between text-[11px] font-bold text-red-300 mb-1">
            <span className="truncate">ОГРАБЛЕНИЕ: {hud.robbableTarget.name}</span>
            <span className="font-mono-num shrink-0">{Math.round(hud.robbableTarget.progress * 100)}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-100"
              style={{ width: `${Math.round(hud.robbableTarget.progress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Center Toast */}
      {appScreen === 'playing' && !pauseMenuOpen && !hud.activeCutscene && hud.toastText && !hud.wasted && !hud.busted && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 max-w-[85vw] px-3.5 py-1.5 rounded-xl bg-zinc-950/85 border border-amber-400/40 text-amber-300 text-xs lg:text-sm font-semibold text-center pointer-events-none shadow-lg">
          {hud.toastText}
        </div>
      )}

      {/* Active Radio FM, Bus Ride, Client Taxi & Driver Job HUD Widgets */}
      {appScreen === 'playing' && !pauseMenuOpen && !hud.activeCutscene && !hud.wasted && !hud.busted && (
        <div className="absolute top-[98px] right-2.5 lg:top-4 lg:right-auto lg:left-1/2 lg:-translate-x-1/2 z-20 flex flex-col items-end lg:items-center gap-1.5 pointer-events-none max-w-[260px] lg:max-w-sm">
          {/* Radio FM Square Toggle (expands into player bar on tap so it never overlaps tabs!) */}
          {(hud.inVehicle || hud.radio?.playing) && hud.radio && (
            radioExpanded ? (
              <div className="pointer-events-auto flex items-center gap-1.5 bg-zinc-950/92 border border-white/25 rounded-2xl px-2.5 py-1.5 shadow-xl">
                <Radio className={`w-4 h-4 shrink-0 ${hud.radio.playing ? 'text-rose-400 animate-pulse' : 'text-zinc-400'}`} />
                <button
                  type="button"
                  onClick={() => {
                    const idx = RADIO_GENRES.findIndex((g) => g.id === hud.radio?.genreId);
                    const next = RADIO_GENRES[(idx + 1 + RADIO_GENRES.length) % RADIO_GENRES.length];
                    engineRef.current?.getAudio().setRadioGenre(next.id, true);
                  }}
                  className="min-w-0 max-w-[108px] sm:max-w-[148px] px-1 py-0.5 text-left hover:opacity-85 active:scale-95"
                  title="Нажмите для смены жанра"
                >
                  <div className="text-xs font-bold text-white truncate">
                    {hud.radio.playing ? hud.radio.stationName : 'Радио [R]'}
                  </div>
                  <div className="text-[10px] text-amber-300/95 truncate">
                    {hud.radio.loading ? 'Подключение...' : `${hud.radio.genreName} ↻`}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.getAudio().prevRadioStation()}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-100 flex items-center justify-center active:scale-95"
                  aria-label="Пред. волна"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.getAudio().toggleRadio()}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/90 hover:bg-rose-400 text-white flex items-center justify-center shadow active:scale-95"
                  aria-label="Радио старт/стоп"
                >
                  {hud.radio.playing ? <Pause className="w-4 h-4 sm:w-5 sm:h-5" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.getAudio().nextRadioStation()}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-100 flex items-center justify-center active:scale-95"
                  aria-label="След. волна"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRadioExpanded(false)}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-300 flex items-center justify-center active:scale-95"
                  aria-label="Свернуть радио"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setRadioExpanded(true)}
                aria-label="Открыть радио"
                title={hud.radio.playing ? `${hud.radio.stationName} (${hud.radio.genreName})` : 'Радио [R]'}
                className={`pointer-events-auto relative w-10 h-10 lg:w-11 lg:h-11 aspect-square rounded-xl border flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
                  hud.radio.playing
                    ? 'bg-rose-950/90 border-rose-400/75 text-rose-300'
                    : 'bg-zinc-950/90 border-white/25 text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                <Radio className="w-5 h-5" />
                {hud.radio.playing && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                )}
              </button>
            )
          )}

          {/* Active Bus Passenger Info */}
          {hud.passengerMode === 'bus' && hud.busInfo && (
            <div className="pointer-events-auto w-full bg-sky-950/90 border border-sky-400/50 rounded-xl px-3 py-2 shadow-lg text-left">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-sky-300">
                <span className="flex items-center gap-1.5 truncate">
                  <Bus className="w-4 h-4 shrink-0" />
                  <span>Автобус №{hud.busInfo.routeNum}</span>
                </span>
                {hud.busInfo.atStop && (
                  <span className="font-mono-num text-[11px] bg-sky-500/30 px-2 py-0.5 rounded">
                    Остановка {Math.ceil(hud.busInfo.stopWaitSec)}с
                  </span>
                )}
              </div>
              <div className="text-[11px] text-white truncate mt-0.5">
                {hud.busInfo.atStop
                  ? `Остановка: ${hud.busInfo.currentStop}`
                  : `Следующая: ${hud.busInfo.nextStop}`}
              </div>
            </div>
          )}

          {/* Active Client Taxi Ride */}
          {hud.taxiState && hud.taxiState.clientRideStage !== 'idle' && (
            <div className="pointer-events-auto w-full bg-amber-950/90 border border-amber-400/55 rounded-xl px-3 py-2 shadow-lg">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-300">
                <span className="truncate">
                  {hud.taxiState.clientRideStage === 'approaching' ? 'Такси подаётся' : 'Поездка в такси'}
                </span>
                <span className="font-mono-num shrink-0">{hud.taxiState.clientDistM}м</span>
              </div>
              <div className="text-[11px] text-white truncate">{hud.taxiState.clientDestName}</div>
              <div className="flex gap-2 mt-1.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.skipTaxiRide()}
                  className="flex-1 py-2 rounded-lg bg-amber-400 text-zinc-950 text-xs font-bold active:scale-95"
                >
                  Пропустить
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.cancelTaxiRide()}
                  className="px-3 py-2 rounded-lg bg-red-500/30 text-red-200 text-xs font-bold flex items-center justify-center active:scale-95"
                  aria-label="Отменить поездку"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Active Taxi Driver Order */}
          {hud.taxiState?.activeOrder && (
            <div
              className={`pointer-events-auto w-full rounded-xl px-3 py-2 shadow-lg border ${
                hud.taxiState.activeOrder.isExpress
                  ? 'bg-amber-950/90 border-amber-400/70'
                  : 'bg-emerald-950/90 border-emerald-400/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className={`truncate ${hud.taxiState.activeOrder.isExpress ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {hud.taxiState.activeOrder.isExpress ? 'VIP · ' : ''}
                  {hud.taxiState.activeOrder.stage === 'to_pickup' ? 'Забрать клиента' : 'Отвезти клиента'}
                </span>
                <span
                  className={`font-mono-num shrink-0 ${
                    hud.taxiState.activeOrder.timeLeft <= 12 ? 'text-red-400 animate-pulse' : 'text-white'
                  }`}
                >
                  {hud.taxiState.activeOrder.timeLeft}с · +${hud.taxiState.activeOrder.fare}
                </span>
              </div>
              <div className="text-[11px] text-white truncate flex items-center justify-between gap-1">
                <span className="truncate">
                  {hud.taxiState.activeOrder.passengerName} · {hud.taxiState.activeOrder.distM}м
                </span>
                {hud.taxiState.streak > 0 && (
                  <span className="text-[10px] font-mono-num font-bold text-fuchsia-300 shrink-0">
                    x{hud.taxiState.multiplier.toFixed(2)}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-zinc-200/90 truncate">
                {!hud.taxiState.inTaxiVehicle
                  ? 'Сядьте в жёлтое такси [F]'
                  : hud.taxiState.activeOrder.stage === 'to_pickup'
                  ? hud.taxiState.activeOrder.fromName
                  : hud.taxiState.activeOrder.toName}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Russian Voice Subtitle Banner */}
      {appScreen === 'playing' && !pauseMenuOpen && !hud.activeCutscene && hud.voiceSubtitle && !hud.wasted && !hud.busted && (
        <div className="absolute bottom-36 sm:bottom-28 left-1/2 -translate-x-1/2 z-20 w-[90vw] max-w-md px-4 py-2 rounded-xl bg-zinc-950/85 border border-white/15 text-zinc-100 text-xs sm:text-sm text-center font-medium pointer-events-none shadow-lg">
          {hud.voiceSubtitle}
        </div>
      )}

      {/* WASTED Overlay */}
      {appScreen === 'playing' && hud.wasted && (
        <div className="absolute inset-0 z-30 bg-red-950/55 flex items-center justify-center pointer-events-none">
          <div className="font-display text-5xl sm:text-7xl font-bold tracking-widest text-red-500 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
            ПОТРАЧЕНО
          </div>
        </div>
      )}

      {/* BUSTED Overlay */}
      {appScreen === 'playing' && hud.busted && (
        <div className="absolute inset-0 z-30 bg-blue-950/60 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
          <div className="font-display text-5xl sm:text-7xl font-bold tracking-widest text-sky-400 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
            АРЕСТОВАН
          </div>
          <p className="text-sm text-zinc-200 mt-2">Полицейский задержал вас · Штраф -$150</p>
        </div>
      )}

      {/* Interactive Contextual Prompts (Shop, Robbery, Gas Pump, Hospital) */}
      {appScreen === 'playing' && !pauseMenuOpen && !hud.activeCutscene && !shopOpen && !hud.wasted && !hud.busted && (
        (hud.activeShopType || (hud.robbableTarget && !hud.robbableTarget.active) || hud.nearHospital || hud.nearGasPump) && (
          <div className="absolute bottom-36 sm:bottom-28 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 max-w-[92vw] pointer-events-none">
            {hud.activeShopType && (
              <button
                type="button"
                onClick={() => setShopOpen(true)}
                className={`pointer-events-auto px-4 py-2.5 rounded-xl border-2 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl active:scale-95 ${
                  hud.activeShopType === 'clothing'
                    ? 'bg-purple-600 border-purple-300 text-white'
                    : hud.activeShopType === 'weapons'
                    ? 'bg-orange-500 border-orange-200 text-zinc-950'
                    : hud.activeShopType === 'food'
                    ? 'bg-emerald-500 border-emerald-200 text-zinc-950'
                    : hud.activeShopType === 'grocery'
                    ? 'bg-lime-500 border-lime-200 text-zinc-950'
                    : hud.activeShopType === 'pharmacy'
                    ? 'bg-rose-600 border-rose-200 text-white'
                    : hud.activeShopType === 'dealer'
                    ? 'bg-sky-500 border-sky-200 text-zinc-950'
                    : hud.activeShopType === 'gym'
                    ? 'bg-amber-500 border-amber-200 text-zinc-950'
                    : 'bg-cyan-500 border-cyan-200 text-zinc-950'
                }`}
              >
                {hud.activeShopType === 'clothing' ? (
                  <>
                    <Shirt className="w-4 h-4" />
                    <span>Примерочная · {hud.activeShopName}</span>
                  </>
                ) : hud.activeShopType === 'weapons' ? (
                  <>
                    <Crosshair className="w-4 h-4" />
                    <span>Оружейная · {hud.activeShopName}</span>
                  </>
                ) : hud.activeShopType === 'food' ? (
                  <>
                    <Utensils className="w-4 h-4" />
                    <span>Закусочная · {hud.activeShopName}</span>
                  </>
                ) : hud.activeShopType === 'grocery' ? (
                  <>
                    <ShoppingBasket className="w-4 h-4" />
                    <span>Продукты 24/7 · {hud.activeShopName}</span>
                  </>
                ) : hud.activeShopType === 'pharmacy' ? (
                  <>
                    <HeartPulse className="w-4 h-4" />
                    <span>Аптека · {hud.activeShopName}</span>
                  </>
                ) : hud.activeShopType === 'dealer' ? (
                  <>
                    <Car className="w-4 h-4" />
                    <span>Автосалон · {hud.activeShopName}</span>
                  </>
                ) : hud.activeShopType === 'gym' ? (
                  <>
                    <Dumbbell className="w-4 h-4" />
                    <span>Качалка · {hud.activeShopName}</span>
                  </>
                ) : (
                  <>
                    <Scissors className="w-4 h-4" />
                    <span>Сделать стрижку · {hud.activeShopName}</span>
                  </>
                )}
              </button>
            )}

            {hud.robbableTarget && !hud.robbableTarget.active && (
              hud.robbableTarget.cooldownLeft > 0 ? (
                <div className="px-3.5 py-2 rounded-xl bg-zinc-950/85 border border-white/15 text-zinc-400 text-xs font-semibold">
                  Касса пуста ({hud.robbableTarget.cooldownLeft}с)
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => engineRef.current?.startRobbery()}
                  className="pointer-events-auto px-3.5 py-2.5 rounded-xl bg-red-600/95 hover:bg-red-500 border-2 border-red-300 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-xl active:scale-95"
                >
                  <Banknote className="w-4 h-4" />
                  <span>Ограбить [B] · ~${hud.robbableTarget.rewardEstimate}</span>
                </button>
              )
            )}

            {hud.nearHospital && !hud.inVehicle && (
              <button
                type="button"
                onClick={() => engineRef.current?.healAtNearestHospital()}
                className="pointer-events-auto px-4 py-2.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 border-2 border-emerald-200 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl active:scale-95"
              >
                <HeartPulse className="w-4 h-4" />
                <span>Лечиться [V] · ${hud.nearHospital.healCost}</span>
              </button>
            )}

            {hud.nearGasPump && (
              <button
                type="button"
                onClick={() => engineRef.current?.refuelCurrentVehicle()}
                className="pointer-events-auto px-4 py-2.5 rounded-xl bg-amber-500/95 hover:bg-amber-400 border-2 border-amber-200 text-zinc-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl active:scale-95"
              >
                <Fuel className="w-4 h-4" />
                <span>
                  {hud.nearGasPump.needsPatch ? 'Заправить и починить' : 'Заправить'} [V] · ${hud.nearGasPump.fillCost}
                </span>
              </button>
            )}
          </div>
        )
      )}

      {settingsOpen && (
        <GraphicsSettingsModal
          settings={settings}
          onChange={handleSettingsChange}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {missionsOpen && (
        <MissionsModal
          activeMissionId={hud.mission?.missionNumber ?? null}
          completedIds={hud.completedMissions}
          onStart={(id) => engineRef.current?.startMission(id)}
          onCancel={() => engineRef.current?.cancelMission()}
          onClose={() => setMissionsOpen(false)}
        />
      )}

      {/* Dynamic Firearm Crosshair Reticle */}
      {!hud.activeCutscene &&
        !hud.inVehicle &&
        !hud.wasted &&
        !hud.busted &&
        !phoneOpen &&
        !settingsOpen &&
        !missionsOpen &&
        !storyOpen &&
        !shopOpen &&
        hud.weapon !== 'fist' &&
        hud.weapon !== 'bat' && (
          <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
            <div className="relative flex items-center justify-center">
              {/* Center dot */}
              <div
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-75 shadow-[0_0_4px_rgba(0,0,0,0.9)] ${
                  hud.aimTargetHostile
                    ? 'bg-red-500 scale-125'
                    : hud.aiming
                    ? 'bg-amber-300'
                    : 'bg-white/90'
                }`}
              />
              {/* 4 directional reticle ticks */}
              <span
                className={`absolute h-[2px] transition-all duration-100 shadow-[0_0_3px_rgba(0,0,0,0.9)] ${
                  hud.aiming ? 'w-2.5 -left-4' : 'w-2 -left-5 opacity-70'
                } ${hud.aimTargetHostile ? 'bg-red-500' : 'bg-white'}`}
              />
              <span
                className={`absolute h-[2px] transition-all duration-100 shadow-[0_0_3px_rgba(0,0,0,0.9)] ${
                  hud.aiming ? 'w-2.5 -right-4' : 'w-2 -right-5 opacity-70'
                } ${hud.aimTargetHostile ? 'bg-red-500' : 'bg-white'}`}
              />
              <span
                className={`absolute w-[2px] transition-all duration-100 shadow-[0_0_3px_rgba(0,0,0,0.9)] ${
                  hud.aiming ? 'h-2.5 -top-4' : 'h-2 -top-5 opacity-70'
                } ${hud.aimTargetHostile ? 'bg-red-500' : 'bg-white'}`}
              />
              <span
                className={`absolute w-[2px] transition-all duration-100 shadow-[0_0_3px_rgba(0,0,0,0.9)] ${
                  hud.aiming ? 'h-2.5 -bottom-4' : 'h-2 -bottom-5 opacity-70'
                } ${hud.aimTargetHostile ? 'bg-red-500' : 'bg-white'}`}
              />
              {hud.aiming && (
                <div
                  className={`absolute w-9 h-9 rounded-full border transition-colors duration-75 ${
                    hud.aimTargetHostile ? 'border-red-500/80' : 'border-white/40'
                  }`}
                />
              )}
            </div>
          </div>
        )}

      {phoneOpen && (
        <SmartphoneModal
          engineRef={engineRef}
          hud={hud}
          settings={settings}
          initialApp={phoneInitialApp}
          onClose={() => {
            setPhoneOpen(false);
            setPhoneInitialApp(null);
          }}
        />
      )}

      {shopOpen && hud.activeShopType && hud.activeShopName && (
        <ShopModal
          shopType={hud.activeShopType}
          shopName={hud.activeShopName}
          cash={hud.cash}
          health={hud.health}
          armor={hud.armor}
          ammo={hud.ammo}
          styleState={hud.playerStyle}
          playerStats={hud.playerStats}
          onSelectOutfit={(id) => engineRef.current?.buyOrEquipOutfit(id)}
          onSelectHairstyle={(id) => engineRef.current?.buyOrEquipHairstyle(id)}
          onSelectHairColor={(id) => engineRef.current?.buyOrEquipHairColor(id)}
          onBuyWeaponItem={(id) => engineRef.current?.buyWeaponShopItem(id)}
          onBuyFoodItem={(id) => engineRef.current?.buyFoodItem(id)}
          onBuyPharmacyItem={(id) => engineRef.current?.buyPharmacyItem(id)}
          onBuyDealerItem={(id) => engineRef.current?.buyDealerItem(id)}
          onBuyGroceryItem={(id) => engineRef.current?.buyGroceryItem(id)}
          onBuyGymItem={(id) => engineRef.current?.buyGymItem(id)}
          onClose={() => setShopOpen(false)}
        />
      )}

      {storyOpen && hud.story && (
        <StoryJournalModal
          story={hud.story}
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          onStartStory={() => engineRef.current?.startStory()}
          onReplayCurrentCutscene={() => engineRef.current?.replayCurrentCutscene()}
          onRestartStory={() => engineRef.current?.restartStory()}
          onTrackPassive={(id) => engineRef.current?.trackPassiveTask(id)}
          onClose={() => setStoryOpen(false)}
        />
      )}

      {hud.activeCutscene && appScreen === 'playing' && !pauseMenuOpen && (
        <CutsceneOverlay
          cutscene={hud.activeCutscene}
          voiceEnabled={settings.voiceEnabled}
          cash={hud.cash}
          onAdvance={() => engineRef.current?.advanceCutscene()}
          onSkip={() => engineRef.current?.skipCutscene()}
          onChoice={(choice) => engineRef.current?.selectStoryChoice(choice)}
          onToggleVoice={() => {
            const next = { ...settings, voiceEnabled: !settings.voiceEnabled };
            handleSettingsChange(next);
          }}
          onReplayLine={() => engineRef.current?.replayCutsceneLine()}
        />
      )}

      {appScreen === 'menu' && (
        <MainMenu
          voiceEnabled={settings.voiceEnabled}
          onToggleVoice={() => handleSettingsChange({ ...settings, voiceEnabled: !settings.voiceEnabled })}
          onNewGame={startNewGameFlow}
          onLoadSave={loadSaveFlow}
        />
      )}

      {pauseMenuOpen && appScreen === 'playing' && (
        <MainMenu
          inGame
          voiceEnabled={settings.voiceEnabled}
          onToggleVoice={() => handleSettingsChange({ ...settings, voiceEnabled: !settings.voiceEnabled })}
          onNewGame={startNewGameFlow}
          onLoadSave={loadSaveFlow}
          onSaveToSlot={(slotId) => engineRef.current?.saveGameToSlot(slotId)}
          onResume={() => setPauseMenuOpen(false)}
        />
      )}

      {appScreen === 'loading' && (
        <LoadingScreen modeLabel={loadingModeLabel} onComplete={handleLoadingComplete} />
      )}

      <OfflineIndicator />
    </div>
  );
}
