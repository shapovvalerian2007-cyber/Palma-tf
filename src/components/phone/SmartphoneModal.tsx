import React, { useEffect, useState } from 'react';
import {
  AlarmClock,
  BatteryCharging,
  Calculator,
  Calendar as CalendarIcon,
  Camera,
  Car,
  ChevronLeft,
  CloudSun,
  Coins,
  Film,
  Gamepad2,
  Globe,
  Grid2x2,
  Home,
  Map as MapIcon,
  MessageCircle,
  Music,
  Phone,
  Rocket,
  ShoppingBag,
  StickyNote,
  Trash2,
  Wifi,
  X,
  Bomb,
  Zap,
} from 'lucide-react';
import { GameEngine } from '../../game/engine';
import { GraphicsSettings, HudSnapshot } from '../../game/types';
import {
  AlarmItem,
  PHONE_APPS_CATALOG,
  PHONE_APP_MAP,
  PhoneAppId,
  loadAlarms,
  loadInstalledApps,
  saveAlarms,
  saveInstalledApps,
} from '../../phone/storeCatalog';
import { BrowserApp } from './BrowserApp';
import { MessengerApp } from './MessengerApp';
import {
  ClickerGameApp,
  Game2048App,
  MinesweeperApp,
  Racing2DApp,
  SnakeGameApp,
  SpaceShooterApp,
} from './MiniGamesApps';
import { PalmaTokApp } from './PalmaTokApp';
import { PhoneAppDialer } from './PhoneAppDialer';
import { PlayStoreApp } from './PlayStoreApp';
import { TaxiAndMapApp } from './TaxiAndMapApp';
import {
  CalculatorApp,
  CalendarApp,
  CameraApp,
  ClockAlarmApp,
  CryptoApp,
  MusicPlayerApp,
  NotesApp,
  WeatherApp,
} from './UtilityApps';

const DOCK_IDS: PhoneAppId[] = ['phone', 'messenger', 'taxi', 'browser'];

function renderAppIcon(id: PhoneAppId, className = 'w-6 h-6 text-white') {
  switch (id) {
    case 'phone':
      return <Phone className={className} />;
    case 'taxi':
      return <Car className={className} />;
    case 'maps':
      return <MapIcon className={className} />;
    case 'browser':
      return <Globe className={className} />;
    case 'messenger':
      return <MessageCircle className={className} />;
    case 'store':
      return <ShoppingBag className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'player':
      return <Music className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'clock':
      return <AlarmClock className={className} />;
    case 'calendar':
      return <CalendarIcon className={className} />;
    case 'tiktok':
      return <Film className={className} />;
    case 'notes':
      return <StickyNote className={className} />;
    case 'weather':
      return <CloudSun className={className} />;
    case 'crypto':
      return <Coins className={className} />;
    case 'snake':
      return <Gamepad2 className={className} />;
    case 'game2048':
      return <Grid2x2 className={className} />;
    case 'minesweeper':
      return <Bomb className={className} />;
    case 'clicker':
      return <Zap className={className} />;
    case 'racing2d':
      return <Car className={className} />;
    case 'spaceshooter':
      return <Rocket className={className} />;
  }
}

interface SmartphoneModalProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  hud: HudSnapshot;
  settings: GraphicsSettings;
  initialApp?: PhoneAppId | null;
  onClose: () => void;
}

export const SmartphoneModal: React.FC<SmartphoneModalProps> = ({
  engineRef,
  hud,
  settings,
  initialApp = null,
  onClose,
}) => {
  const [installedApps, setInstalledApps] = useState<PhoneAppId[]>(() => loadInstalledApps());
  const [activeApp, setActiveApp] = useState<PhoneAppId | null>(initialApp);
  const [editMode, setEditMode] = useState(false);
  const [alarms, setAlarms] = useState<AlarmItem[]>(() => loadAlarms());
  const [ringingAlarm, setRingingAlarm] = useState<AlarmItem | null>(null);
  const [triggeredKeys, setTriggeredKeys] = useState<Record<string, boolean>>({});
  const [wallpaperIdx, setWallpaperIdx] = useState(0);

  const wallpapers = [
    'from-slate-900 via-sky-950 to-zinc-950',
    'from-emerald-950 via-teal-900 to-zinc-950',
    'from-amber-950 via-orange-950 to-zinc-950',
    'from-indigo-950 via-slate-900 to-black',
  ];

  const handleInstall = (id: PhoneAppId) => {
    setInstalledApps((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveInstalledApps(next);
      return next;
    });
  };

  const handleUninstall = (id: PhoneAppId) => {
    const meta = PHONE_APP_MAP[id];
    if (!meta || meta.isSystem) return;
    setInstalledApps((prev) => {
      const next = prev.filter((x) => x !== id);
      saveInstalledApps(next);
      return next;
    });
    if (activeApp === id) setActiveApp(null);
  };

  const updateAlarms = (next: AlarmItem[]) => {
    setAlarms(next);
    saveAlarms(next);
  };

  // Monitor Alarms (supports both game time & real wall clock)
  useEffect(() => {
    const check = () => {
      const realNow = new Date();
      const realStr = `${String(realNow.getHours()).padStart(2, '0')}:${String(
        realNow.getMinutes()
      ).padStart(2, '0')}`;

      for (const al of alarms) {
        if (!al.enabled) continue;
        const curTime = al.mode === 'game' ? hud.gameTimeStr : realStr;
        const trigKey = `${al.id}_${curTime}`;
        if (curTime === al.time && !triggeredKeys[trigKey]) {
          setTriggeredKeys((k) => ({ ...k, [trigKey]: true }));
          setRingingAlarm(al);
          engineRef.current?.getAudio().startAlarmRing();
          break;
        }
      }
    };
    check();
  }, [hud.gameTimeStr, alarms, triggeredKeys, engineRef]);

  const dismissAlarm = () => {
    engineRef.current?.getAudio().stopAlarmRing();
    setRingingAlarm(null);
  };

  const gridApps = PHONE_APPS_CATALOG.filter(
    (app) => installedApps.includes(app.id) && !DOCK_IDS.includes(app.id)
  );

  const renderActiveScreen = () => {
    switch (activeApp) {
      case 'phone':
        return (
          <PhoneAppDialer
            engineRef={engineRef}
            hud={hud}
            onOpenTaxi={() => setActiveApp('taxi')}
          />
        );
      case 'taxi':
      case 'maps':
        return (
          <TaxiAndMapApp
            engineRef={engineRef}
            hud={hud}
            mode={activeApp === 'maps' ? 'maps' : 'taxi'}
            onSwitchMode={(m) => setActiveApp(m)}
          />
        );
      case 'browser':
        return <BrowserApp />;
      case 'messenger':
        return <MessengerApp engineRef={engineRef} hud={hud} />;
      case 'store':
        return (
          <PlayStoreApp
            installedApps={installedApps}
            onInstall={handleInstall}
            onUninstall={handleUninstall}
            onOpenApp={(id) => setActiveApp(id)}
          />
        );
      case 'camera':
        return <CameraApp engineRef={engineRef} hud={hud} />;
      case 'player':
        return <MusicPlayerApp engineRef={engineRef} />;
      case 'calculator':
        return <CalculatorApp />;
      case 'clock':
        return <ClockAlarmApp hud={hud} alarms={alarms} onChangeAlarms={updateAlarms} />;
      case 'calendar':
        return <CalendarApp />;
      case 'tiktok':
        return <PalmaTokApp engineRef={engineRef} />;
      case 'notes':
        return <NotesApp />;
      case 'weather':
        return <WeatherApp hud={hud} settings={settings} />;
      case 'crypto':
        return <CryptoApp engineRef={engineRef} hud={hud} />;
      case 'snake':
        return <SnakeGameApp />;
      case 'game2048':
        return <Game2048App />;
      case 'minesweeper':
        return <MinesweeperApp />;
      case 'clicker':
        return <ClickerGameApp engineRef={engineRef} />;
      case 'racing2d':
        return <Racing2DApp />;
      case 'spaceshooter':
        return <SpaceShooterApp />;
      default:
        return null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Realistic Touchscreen Smartphone Chassis */}
      <div className="relative w-full max-w-[380px] h-[94dvh] max-h-[760px] rounded-[38px] bg-zinc-900 border-[4px] border-zinc-700 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bezel / Dynamic Notch */}
        <div className="px-5 pt-2.5 pb-1.5 bg-zinc-950/90 text-white flex items-center justify-between text-[11px] font-semibold shrink-0 relative z-20">
          <span className="font-mono-num">{hud.gameTimeStr}</span>
          <div className="w-20 h-4 rounded-full bg-black border border-white/10 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-900 mr-1.5" />
            <span className="w-6 h-1 rounded-full bg-zinc-800" />
          </div>
          <div className="flex items-center gap-1.5 text-zinc-200">
            <Wifi className="w-3.5 h-3.5" />
            <span className="text-[10px]">5G</span>
            <BatteryCharging className="w-4 h-4 text-emerald-400" />
            <button
              type="button"
              onClick={onClose}
              className="ml-1 w-6 h-6 rounded-full bg-white/15 hover:bg-red-500 flex items-center justify-center text-white"
              aria-label="Убрать телефон"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Screen Content */}
        <div className="flex-1 min-h-0 relative overflow-hidden bg-zinc-950">
          {activeApp ? (
            renderActiveScreen()
          ) : (
            /* Home Screen Wallpaper + App Grid + Dock */
            <div
              className={`h-full bg-gradient-to-b ${wallpapers[wallpaperIdx]} text-white flex flex-col justify-between p-4`}
            >
              {/* Quick Top Widgets */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-bold font-mono-num leading-none">{hud.gameTimeStr}</div>
                    <div className="text-[11px] text-white/70 mt-1 truncate max-w-[190px]">
                      {hud.district} · ${hud.cash}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWallpaperIdx((w) => (w + 1) % wallpapers.length)}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-semibold"
                    >
                      Обои
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode((e) => !e)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-semibold ${
                        editMode ? 'bg-red-500 text-white' : 'bg-white/10 text-zinc-200'
                      }`}
                    >
                      {editMode ? 'Готово' : 'Удалить'}
                    </button>
                  </div>
                </div>

                {/* Quick Taxi Shortcut Card */}
                <button
                  type="button"
                  onClick={() => setActiveApp('taxi')}
                  className="w-full p-2.5 rounded-2xl bg-amber-400/15 border border-amber-300/35 flex items-center justify-between text-left active:scale-[0.98]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-400 text-zinc-950 flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-amber-200">Вызвать Пальма Такси</div>
                      <div className="text-[10px] text-white/70">Выбрать точку на карте острова</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-amber-300">Открыть →</span>
                </button>
              </div>

              {/* Scrollable Installed App Icons Grid */}
              <div className="flex-1 min-h-0 overflow-y-auto phone-scroll py-3">
                <div className="grid grid-cols-4 gap-x-2 gap-y-3.5 content-start">
                  {gridApps.map((app) => (
                    <div key={app.id} className="flex flex-col items-center relative">
                      {editMode && !app.isSystem && (
                        <button
                          type="button"
                          onClick={() => handleUninstall(app.id)}
                          className="absolute -top-1.5 right-0.5 z-10 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow"
                          aria-label={`Удалить ${app.name}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (editMode) return;
                          setActiveApp(app.id);
                        }}
                        className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${app.gradient} flex items-center justify-center shadow-lg border border-white/15 active:scale-90 transition-transform ${
                          editMode && !app.isSystem ? 'animate-pulse' : ''
                        }`}
                      >
                        {renderAppIcon(app.id, 'w-6 h-6 text-white')}
                      </button>
                      <span className="text-[10px] font-medium text-white/90 mt-1 text-center leading-tight line-clamp-1 max-w-[64px]">
                        {app.shortName}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Glass Dock */}
              <div className="p-2 rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 grid grid-cols-4 gap-2 shrink-0">
                {DOCK_IDS.map((id) => {
                  const meta = PHONE_APP_MAP[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setEditMode(false);
                        setActiveApp(id);
                      }}
                      className="flex flex-col items-center py-0.5 active:scale-90 transition-transform"
                    >
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center shadow-md border border-white/15`}
                      >
                        {renderAppIcon(id, 'w-6 h-6 text-white')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Ringing Alarm Modal Overlay */}
          {ringingAlarm && (
            <div className="absolute inset-0 z-40 bg-zinc-950/95 text-white flex flex-col items-center justify-center p-6 text-center gap-4">
              <AlarmClock className="w-14 h-14 text-amber-400 animate-bounce" />
              <div className="text-4xl font-bold font-mono-num">{ringingAlarm.time}</div>
              <div className="text-sm text-zinc-300">{ringingAlarm.label}</div>
              <button
                type="button"
                onClick={dismissAlarm}
                className="px-8 h-12 rounded-2xl bg-amber-400 text-zinc-950 font-bold text-sm"
              >
                Выключить будильник
              </button>
            </div>
          )}
        </div>

        {/* Bottom Android/iOS Navigation Bar */}
        <div className="px-8 py-2 bg-zinc-950 border-t border-white/10 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              if (activeApp) setActiveApp(null);
              else onClose();
            }}
            className="w-10 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-zinc-300"
            aria-label="Назад"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setEditMode(false);
              setActiveApp(null);
            }}
            className="w-24 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
            aria-label="Рабочий стол телефона"
          >
            <Home className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveApp('store')}
            className="w-10 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-teal-400"
            aria-label="PalmaPlay Маркет"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
