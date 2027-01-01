import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  Camera,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  CloudSun,
  Image as ImageIcon,
  Pause,
  Play,
  Plus,
  Radio,
  SkipBack,
  SkipForward,
  Sun,
  Timer,
  Trash2,
  Volume2,
  Watch,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { GameEngine } from '../../game/engine';
import {
  RADIO_GENRES,
  RadioStateSnapshot,
  fetchLiveRadioStationsForGenre,
  getStationsForGenre,
} from '../../game/radioService';
import { GraphicsSettings, HudSnapshot } from '../../game/types';
import { AlarmItem } from '../../phone/storeCatalog';

// ============================================================
// 1. CAMERA & PHOTO GALLERY APP (Real 3D Canvas Capture)
// ============================================================
const PHOTOS_STORAGE_KEY = 'lospalma_phone_photos_v1';

interface SavedPhoto {
  id: string;
  dataUrl: string;
  filter: string;
  district: string;
  time: string;
}

export const CameraApp: React.FC<{
  engineRef: React.MutableRefObject<GameEngine | null>;
  hud: HudSnapshot;
}> = ({ engineRef, hud }) => {
  const [photos, setPhotos] = useState<SavedPhoto[]>(() => {
    try {
      const raw = localStorage.getItem(PHOTOS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedPhoto[]) : [];
    } catch {
      return [];
    }
  });
  const [filter, setFilter] = useState<'none' | 'grayscale' | 'sepia' | 'contrast' | 'hue'>('none');
  const [flash, setFlash] = useState(false);
  const [livePreview, setLivePreview] = useState<string | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<SavedPhoto | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(photos.slice(0, 18)));
    } catch {
      // ignore storage quota errors
    }
  }, [photos]);

  const filterCss =
    filter === 'grayscale'
      ? 'grayscale(100%) contrast(1.15)'
      : filter === 'sepia'
      ? 'sepia(85%) saturate(1.2)'
      : filter === 'contrast'
      ? 'contrast(1.35) saturate(1.3)'
      : filter === 'hue'
      ? 'hue-rotate(155deg) saturate(1.35)'
      : 'none';

  // Refresh live viewfinder thumbnail gently
  useEffect(() => {
    if (galleryOpen) return;
    const snap = engineRef.current?.captureCameraPhoto();
    if (snap) setLivePreview(snap);
    const t = window.setInterval(() => {
      const frame = engineRef.current?.captureCameraPhoto();
      if (frame) setLivePreview(frame);
    }, 850);
    return () => clearInterval(t);
  }, [engineRef, galleryOpen]);

  const takePhoto = () => {
    const dataUrl = engineRef.current?.captureCameraPhoto();
    if (!dataUrl) return;
    setFlash(true);
    window.setTimeout(() => setFlash(false), 160);
    const item: SavedPhoto = {
      id: `ph_${Date.now()}`,
      dataUrl,
      filter: filterCss,
      district: hud.district,
      time: hud.gameTimeStr,
    };
    setPhotos((prev) => [item, ...prev.slice(0, 17)]);
    setLivePreview(dataUrl);
  };

  if (galleryOpen) {
    return (
      <div className="h-full bg-zinc-950 text-white flex flex-col">
        <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (selectedPhoto) setSelectedPhoto(null);
              else setGalleryOpen(false);
            }}
            className="text-xs font-semibold text-amber-400 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{selectedPhoto ? 'Все фото' : 'К камере'}</span>
          </button>
          <span className="text-xs font-bold">Галерея ({photos.length})</span>
        </div>

        {selectedPhoto ? (
          <div className="flex-1 min-h-0 flex flex-col items-center justify-between p-3">
            <img
              src={selectedPhoto.dataUrl}
              alt={selectedPhoto.district}
              style={{ filter: selectedPhoto.filter }}
              className="w-full max-h-[360px] object-contain rounded-2xl border border-white/10"
            />
            <div className="w-full flex items-center justify-between text-xs text-zinc-400 pt-2">
              <span>
                {selectedPhoto.district} · {selectedPhoto.time}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPhotos((p) => p.filter((x) => x.id !== selectedPhoto.id));
                  setSelectedPhoto(null);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-red-600/20 text-red-400 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Удалить</span>
              </button>
            </div>
          </div>
        ) : photos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 text-xs p-6 text-center">
            <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
            <span>Галерея пуста — сделайте снимок города!</span>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-2.5 grid grid-cols-3 gap-1.5 content-start">
            {photos.map((ph) => (
              <button
                key={ph.id}
                type="button"
                onClick={() => setSelectedPhoto(ph)}
                className="aspect-[3/4] rounded-xl overflow-hidden border border-white/10 bg-zinc-900"
              >
                <img
                  src={ph.dataUrl}
                  alt={ph.district}
                  style={{ filter: ph.filter }}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="h-full bg-black text-white flex flex-col relative">
      {flash && <div className="absolute inset-0 bg-white z-30 pointer-events-none" />}

      <div className="px-3 py-2 flex items-center justify-between text-[11px] bg-black/80 border-b border-white/10 shrink-0">
        <span className="font-semibold text-zinc-200 truncate">{hud.district}</span>
        <span className="font-mono-num text-amber-400">3:4 · HD</span>
      </div>

      {/* Live Viewfinder */}
      <div className="flex-1 min-h-0 relative overflow-hidden bg-zinc-900 flex items-center justify-center">
        {livePreview ? (
          <img
            src={livePreview}
            alt="Видоискатель"
            style={{ filter: filterCss }}
            className="w-full h-full object-cover"
          />
        ) : (
          <Camera className="w-10 h-10 text-zinc-600" />
        )}
        <div className="absolute inset-4 border border-white/15 pointer-events-none grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="border border-white/5" />
          ))}
        </div>
      </div>

      {/* Filter Selector */}
      <div className="px-2 py-2 bg-zinc-950 flex items-center justify-center gap-1.5 overflow-x-auto phone-scroll-x shrink-0">
        {(
          [
            { id: 'none', label: 'Оригинал' },
            { id: 'contrast', label: 'HDR' },
            { id: 'sepia', label: 'Ретро' },
            { id: 'grayscale', label: 'Ч/Б' },
            { id: 'hue', label: 'Неон' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap ${
              filter === f.id ? 'bg-amber-400 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Shutter Bar */}
      <div className="px-5 py-3 bg-black flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => setGalleryOpen(true)}
          className="w-11 h-11 rounded-xl border border-white/25 overflow-hidden bg-zinc-900 flex items-center justify-center"
          aria-label="Открыть галерею"
        >
          {photos[0] ? (
            <img src={photos[0].dataUrl} alt="Последнее фото" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-5 h-5 text-zinc-400" />
          )}
        </button>

        <button
          type="button"
          onClick={takePhoto}
          className="w-16 h-16 rounded-full border-4 border-white p-1 flex items-center justify-center active:scale-90 transition-transform"
          aria-label="Сделать фото"
        >
          <span className="w-full h-full rounded-full bg-white block" />
        </button>

        <div className="w-11 text-center text-[10px] text-zinc-400 font-mono-num">
          {photos.length} шт
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 2. REAL INTERNET RADIO FM (Live Multi-Genre Streaming)
// ============================================================
export const MusicPlayerApp: React.FC<{ engineRef: React.MutableRefObject<GameEngine | null> }> = ({
  engineRef,
}) => {
  const [radio, setRadio] = useState<RadioStateSnapshot>(() => {
    const audio = engineRef.current?.getAudio();
    return (
      audio?.getRadioState() ?? {
        playing: false,
        loading: false,
        genreId: RADIO_GENRES[0].id,
        genreName: RADIO_GENRES[0].name,
        stationName: getStationsForGenre(RADIO_GENRES[0].id)[0]?.name ?? 'Радио FM',
        stationIndex: 0,
        stationsCount: getStationsForGenre(RADIO_GENRES[0].id).length,
        volume: 0.72,
        error: null,
      }
    );
  });
  const [eqBars, setEqBars] = useState([35, 65, 45, 80, 50, 70, 40]);

  useEffect(() => {
    const audio = engineRef.current?.getAudio();
    if (!audio) return;
    const unsub = audio.subscribeRadio((snap) => setRadio(snap));
    void fetchLiveRadioStationsForGenre(audio.getRadioState().genreId).then(() => {
      setRadio(audio.getRadioState());
    });
    return unsub;
  }, [engineRef]);

  useEffect(() => {
    if (!radio.playing || radio.loading) return;
    const t = window.setInterval(() => {
      setEqBars(Array.from({ length: 7 }, () => 22 + Math.round(Math.random() * 76)));
    }, 240);
    return () => clearInterval(t);
  }, [radio.playing, radio.loading]);

  const activeGenre = RADIO_GENRES.find((g) => g.id === radio.genreId) ?? RADIO_GENRES[0];
  const stations = getStationsForGenre(activeGenre.id);
  const audio = engineRef.current?.getAudio();

  return (
    <div className={`h-full bg-gradient-to-b ${activeGenre.gradient} text-white flex flex-col justify-between p-3.5 gap-2.5`}>
      <div className="flex items-center justify-between text-xs text-white/85 shrink-0">
        <span className="font-bold flex items-center gap-1.5">
          <Radio className="w-4 h-4 text-amber-300" />
          <span>Радио FM · Онлайн</span>
        </span>
        <span className="font-mono-num text-[11px] bg-black/30 px-2 py-0.5 rounded-full">
          {radio.loading ? 'Буфер...' : radio.playing ? 'В ЭФИРЕ' : 'ПАУЗА'}
        </span>
      </div>

      {/* Genre Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto phone-scroll pb-1 shrink-0">
        {RADIO_GENRES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              audio?.setRadioGenre(g.id, true);
              void fetchLiveRadioStationsForGenre(g.id).then(() => {
                if (audio) setRadio(audio.getRadioState());
              });
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors active:scale-95 ${
              g.id === radio.genreId
                ? 'bg-white text-zinc-950 border-white'
                : 'bg-black/30 text-white/85 border-white/15 hover:bg-black/45'
            }`}
          >
            {g.shortName}
          </button>
        ))}
      </div>

      {/* Active Station Display & Equalizer */}
      <div className="bg-black/35 border border-white/15 rounded-2xl p-3.5 flex flex-col items-center justify-center gap-2.5 shrink-0">
        <div className="flex items-end justify-center gap-1.5 h-16 w-full">
          {eqBars.map((h, i) => (
            <div
              key={i}
              className="w-3.5 rounded-t-md bg-white/85 transition-all duration-200"
              style={{ height: `${radio.playing && !radio.loading ? h : 16}%` }}
            />
          ))}
        </div>
        <div className="text-center min-w-0 w-full">
          <div className="text-sm font-bold truncate">{radio.stationName}</div>
          <div className="text-[11px] text-white/75 mt-0.5 truncate">
            {activeGenre.name} · Волна {radio.stationIndex + 1}/{Math.max(1, stations.length)}
          </div>
          {radio.error && (
            <div className="text-[10px] text-amber-300 mt-1">{radio.error}</div>
          )}
        </div>
      </div>

      {/* Live Station List */}
      <div className="flex-1 min-h-0 space-y-1.5 overflow-y-auto phone-scroll pr-1">
        {stations.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => audio?.startRadio(activeGenre.id, idx)}
            className={`w-full px-3 py-2.5 rounded-xl text-left text-xs flex items-center justify-between gap-2 border active:scale-[0.99] ${
              idx === radio.stationIndex && radio.playing
                ? 'bg-white/25 border-white/45 font-bold'
                : 'bg-black/25 border-white/10 text-white/90 hover:bg-black/40'
            }`}
          >
            <span className="truncate">{st.name}</span>
            <span className="font-mono-num text-[11px] opacity-80 shrink-0">
              {st.country ? `${st.country} · ` : ''}
              {st.bitrate ?? 128}k
            </span>
          </button>
        ))}
      </div>

      {/* Transport & Volume */}
      <div className="space-y-2.5 pt-1 shrink-0">
        <div className="flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => audio?.prevRadioStation()}
            className="w-12 h-12 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center active:scale-95"
            aria-label="Предыдущая станция"
          >
            <SkipBack className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => audio?.toggleRadio()}
            className="w-16 h-16 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg active:scale-95"
            aria-label={radio.playing ? 'Остановить радио' : 'Включить радио'}
          >
            {radio.playing ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => audio?.nextRadioStation()}
            className="w-12 h-12 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center active:scale-95"
            aria-label="Следующая станция"
          >
            <SkipForward className="w-6 h-6" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-white/85">
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={radio.volume}
            onChange={(e) => audio?.setRadioVolume(Number(e.target.value))}
            className="flex-1 accent-white"
          />
          <span className="font-mono-num w-8 text-right">{Math.round(radio.volume * 100)}%</span>
        </div>
        <div className="text-[10px] text-center text-white/60">
          Радио продолжает играть в фоне и в машине (клавиша R)
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 3. CALCULATOR PRO APP
// ============================================================
export const CalculatorApp: React.FC = () => {
  const [expr, setExpr] = useState('0');
  const [history, setHistory] = useState<string[]>([]);

  const press = (val: string) => {
    if (val === 'C') {
      setExpr('0');
      return;
    }
    if (val === '⌫') {
      setExpr((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    if (val === '=') {
      try {
        const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        if (!/^[0-9+\-*/.%() ]+$/.test(sanitized)) return;
        const result = Function(`"use strict"; return (${sanitized})`)();
        if (typeof result === 'number' && Number.isFinite(result)) {
          const rounded = String(Math.round(result * 1000000) / 1000000);
          setHistory((h) => [`${expr} = ${rounded}`, ...h.slice(0, 5)]);
          setExpr(rounded);
        }
      } catch {
        setExpr('Ошибка');
      }
      return;
    }
    if (val === '√') {
      const n = Number(expr);
      if (Number.isFinite(n) && n >= 0) {
        setExpr(String(Math.round(Math.sqrt(n) * 100000) / 100000));
      }
      return;
    }
    if (val === '±') {
      const n = Number(expr);
      if (Number.isFinite(n)) setExpr(String(-n));
      return;
    }
    setExpr((prev) => {
      if (prev === '0' || prev === 'Ошибка') {
        return ['+', '−', '×', '÷', '%'].includes(val) ? `0${val}` : val;
      }
      return prev + val;
    });
  };

  const keys = [
    'C', '⌫', '√', '÷',
    '7', '8', '9', '×',
    '4', '5', '6', '−',
    '1', '2', '3', '+',
    '±', '0', '.', '=',
  ];

  return (
    <div className="h-full bg-zinc-950 text-white flex flex-col justify-between p-3.5">
      <div className="space-y-1 text-right pt-2">
        <div className="h-20 overflow-y-auto phone-scroll text-[11px] text-zinc-500 font-mono-num space-y-0.5">
          {history.map((h, i) => (
            <div key={i}>{h}</div>
          ))}
        </div>
        <div className="text-3xl font-bold font-mono-num break-all text-white min-h-[44px]">{expr}</div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {keys.map((k) => {
          const isOp = ['÷', '×', '−', '+', '='].includes(k);
          const isFn = ['C', '⌫', '√', '±'].includes(k);
          return (
            <button
              key={k}
              type="button"
              onClick={() => press(k)}
              className={`h-14 rounded-2xl text-lg font-bold active:scale-95 transition-transform ${
                k === '='
                  ? 'bg-amber-500 text-zinc-950'
                  : isOp
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                  : isFn
                  ? 'bg-zinc-800 text-zinc-200'
                  : 'bg-zinc-900 text-white border border-white/5'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================
// 4. CLOCK, ALARM, STOPWATCH & TIMER APP
// ============================================================
export const ClockAlarmApp: React.FC<{
  hud: HudSnapshot;
  alarms: AlarmItem[];
  onChangeAlarms: (next: AlarmItem[]) => void;
}> = ({ hud, alarms, onChangeAlarms }) => {
  const [tab, setTab] = useState<'alarm' | 'stopwatch' | 'timer'>('alarm');
  const [newTime, setNewTime] = useState('07:30');
  const [newLabel, setNewLabel] = useState('Подъём');
  const [newMode, setNewMode] = useState<'game' | 'real'>('game');

  // Stopwatch state
  const [swMs, setSwMs] = useState(0);
  const [swRun, setSwRun] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  // Timer state
  const [timerSec, setTimerSec] = useState(30);
  const [timerLeft, setTimerLeft] = useState(30);
  const [timerRun, setTimerRun] = useState(false);

  const realTimeRef = useRef(new Date());
  const [realClock, setRealClock] = useState(() =>
    realTimeRef.current.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setRealClock(
        new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!swRun) return;
    const t = window.setInterval(() => setSwMs((v) => v + 100), 100);
    return () => clearInterval(t);
  }, [swRun]);

  useEffect(() => {
    if (!timerRun) return;
    const t = window.setInterval(() => {
      setTimerLeft((v) => {
        if (v <= 1) {
          setTimerRun(false);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timerRun]);

  const addAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTime) return;
    onChangeAlarms([
      ...alarms,
      {
        id: `al_${Date.now()}`,
        time: newTime,
        label: newLabel.trim() || 'Будильник',
        enabled: true,
        mode: newMode,
      },
    ]);
  };

  return (
    <div className="h-full bg-zinc-950 text-white flex flex-col phone-selectable">
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="text-xs text-zinc-400">Время в Лос-Пальма / Реальное</div>
          <div className="text-lg font-bold font-mono-num">
            {hud.gameTimeStr} <span className="text-xs text-sky-400">/ {realClock}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3">
        {tab === 'alarm' && (
          <div className="space-y-3">
            <form onSubmit={addAlarm} className="p-3 rounded-2xl bg-zinc-900 border border-white/10 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="bg-zinc-800 text-white rounded-xl px-2.5 h-9 text-sm font-mono-num outline-none"
                />
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Название..."
                  className="flex-1 min-w-0 bg-zinc-800 text-white rounded-xl px-2.5 h-9 text-xs outline-none"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1 bg-zinc-800 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setNewMode('game')}
                    className={`px-2 py-1 text-[10px] rounded-md ${
                      newMode === 'game' ? 'bg-amber-400 text-zinc-950 font-bold' : 'text-zinc-300'
                    }`}
                  >
                    По игре
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewMode('real')}
                    className={`px-2 py-1 text-[10px] rounded-md ${
                      newMode === 'real' ? 'bg-sky-400 text-zinc-950 font-bold' : 'text-zinc-300'
                    }`}
                  >
                    Реальное
                  </button>
                </div>
                <button
                  type="submit"
                  className="px-3 h-8 rounded-xl bg-amber-500 text-zinc-950 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить</span>
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {alarms.map((al) => (
                <div
                  key={al.id}
                  className="p-3 rounded-2xl bg-zinc-900/90 border border-white/10 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xl font-bold font-mono-num">{al.time}</div>
                    <div className="text-[11px] text-zinc-400">
                      {al.label} · {al.mode === 'game' ? 'Время города' : 'Реальные часы'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeAlarms(
                          alarms.map((x) => (x.id === al.id ? { ...x, enabled: !x.enabled } : x))
                        )
                      }
                      className={`w-12 h-7 rounded-full p-1 transition-colors ${
                        al.enabled ? 'bg-emerald-500' : 'bg-zinc-700'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          al.enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeAlarms(alarms.filter((x) => x.id !== al.id))}
                      className="p-1.5 text-zinc-500 hover:text-red-400"
                      aria-label="Удалить будильник"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'stopwatch' && (
          <div className="flex flex-col items-center gap-4 pt-4">
            <div className="text-4xl font-bold font-mono-num">
              {String(Math.floor(swMs / 60000)).padStart(2, '0')}:
              {String(Math.floor((swMs % 60000) / 1000)).padStart(2, '0')}.
              {Math.floor((swMs % 1000) / 100)}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSwRun((r) => !r)}
                className={`px-5 h-10 rounded-xl font-bold text-xs ${
                  swRun ? 'bg-red-600 text-white' : 'bg-emerald-500 text-zinc-950'
                }`}
              >
                {swRun ? 'Стоп' : 'Старт'}
              </button>
              <button
                type="button"
                onClick={() => setLaps((l) => [swMs, ...l])}
                disabled={!swRun}
                className="px-4 h-10 rounded-xl bg-zinc-800 text-xs font-semibold disabled:opacity-40"
              >
                Круг
              </button>
              <button
                type="button"
                onClick={() => {
                  setSwRun(false);
                  setSwMs(0);
                  setLaps([]);
                }}
                className="px-4 h-10 rounded-xl bg-zinc-800 text-xs font-semibold"
              >
                Сброс
              </button>
            </div>
            <div className="w-full space-y-1 text-xs font-mono-num text-zinc-300">
              {laps.map((l, idx) => (
                <div key={idx} className="flex justify-between px-3 py-1.5 rounded-lg bg-zinc-900">
                  <span>Круг #{laps.length - idx}</span>
                  <span>{(l / 1000).toFixed(1)} с</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'timer' && (
          <div className="flex flex-col items-center gap-4 pt-4">
            <div className="text-4xl font-bold font-mono-num text-amber-400">
              {String(Math.floor(timerLeft / 60)).padStart(2, '0')}:
              {String(timerLeft % 60).padStart(2, '0')}
            </div>
            <div className="flex gap-1.5">
              {[15, 30, 60, 180].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setTimerRun(false);
                    setTimerSec(s);
                    setTimerLeft(s);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 text-xs font-mono-num"
                >
                  {s >= 60 ? `${s / 60}м` : `${s}с`}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTimerRun((r) => !r)}
                className={`px-6 h-10 rounded-xl font-bold text-xs ${
                  timerRun ? 'bg-red-600 text-white' : 'bg-amber-400 text-zinc-950'
                }`}
              >
                {timerRun ? 'Пауза' : 'Запустить'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRun(false);
                  setTimerLeft(timerSec);
                }}
                className="px-4 h-10 rounded-xl bg-zinc-800 text-xs font-semibold"
              >
                Сброс
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 border-t border-white/10 bg-zinc-900 shrink-0">
        {(
          [
            { id: 'alarm', label: 'Будильник', icon: AlarmClock },
            { id: 'stopwatch', label: 'Секундомер', icon: Watch },
            { id: 'timer', label: 'Таймер', icon: Timer },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] ${
                tab === t.id ? 'text-amber-400 font-semibold' : 'text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================
// 5. CALENDAR APP
// ============================================================
const CAL_KEY = 'lospalma_phone_calendar_v1';
const MONTHS_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

export const CalendarApp: React.FC = () => {
  const now = useMemo(() => new Date(), []);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(now.getDate());
  const [events, setEvents] = useState<Record<string, string[]>>(() => {
    try {
      const raw = localStorage.getItem(CAL_KEY);
      return raw
        ? (JSON.parse(raw) as Record<string, string[]>)
        : { [`${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`]: ['Ночной заезд по Бульвару'] };
    } catch {
      return {};
    }
  });
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CAL_KEY, JSON.stringify(events));
    } catch {
      // ignore
    }
  }, [events]);

  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Mon = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dateKey = `${year}-${month + 1}-${selectedDay}`;
  const dayEvents = events[dateKey] ?? [];

  const addEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const val = draft.trim();
    if (!val) return;
    setEvents((prev) => ({ ...prev, [dateKey]: [...(prev[dateKey] ?? []), val] }));
    setDraft('');
  };

  return (
    <div className="h-full bg-white text-zinc-900 flex flex-col phone-selectable">
      <div className="px-3.5 py-2.5 border-b border-zinc-200 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (month === 0) {
              setMonth(11);
              setYear((y) => y - 1);
            } else setMonth((m) => m - 1);
          }}
          className="w-8 h-8 rounded-lg hover:bg-zinc-100 flex items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-bold">
          {MONTHS_RU[month]} {year}
        </span>
        <button
          type="button"
          onClick={() => {
            if (month === 11) {
              setMonth(0);
              setYear((y) => y + 1);
            } else setMonth((m) => m + 1);
          }}
          className="w-8 h-8 rounded-lg hover:bg-zinc-100 flex items-center justify-center"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="p-2.5 border-b border-zinc-200">
        <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-zinc-400 mb-1">
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <div key={`e_${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const k = `${year}-${month + 1}-${day}`;
            const hasEv = (events[k]?.length ?? 0) > 0;
            const isSel = day === selectedDay;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`h-8 rounded-xl text-xs font-semibold relative flex flex-col items-center justify-center ${
                  isSel ? 'bg-red-600 text-white' : 'hover:bg-zinc-100 text-zinc-800'
                }`}
              >
                <span>{day}</span>
                {hasEv && (
                  <span
                    className={`w-1 h-1 rounded-full ${isSel ? 'bg-white' : 'bg-red-500'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2">
        <div className="text-xs font-bold text-zinc-700">
          События на {selectedDay} {MONTHS_RU[month].toLowerCase()}:
        </div>
        {dayEvents.length === 0 ? (
          <div className="text-xs text-zinc-400">Планов пока нет</div>
        ) : (
          dayEvents.map((ev, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-zinc-800 flex items-center justify-between gap-2"
            >
              <span>{ev}</span>
              <button
                type="button"
                onClick={() =>
                  setEvents((prev) => ({
                    ...prev,
                    [dateKey]: (prev[dateKey] ?? []).filter((_, i) => i !== idx),
                  }))
                }
                className="text-red-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={addEvent} className="p-2.5 border-t border-zinc-200 flex gap-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Добавить событие..."
          className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-zinc-100 text-xs outline-none"
        />
        <button
          type="submit"
          className="px-3 h-9 rounded-xl bg-red-600 text-white text-xs font-bold"
        >
          Ок
        </button>
      </form>
    </div>
  );
};

// ============================================================
// 6. EXTRA DOWNLOADABLE UTILITY APPS (Notes, Weather, Crypto)
// ============================================================
const NOTES_KEY = 'lospalma_phone_notes_v1';

export const NotesApp: React.FC = () => {
  const [notes, setNotes] = useState<{ id: string; title: string; body: string }[]>(() => {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      return raw
        ? (JSON.parse(raw) as { id: string; title: string; body: string }[])
        : [
            {
              id: 'n1',
              title: 'Коды и точки',
              body: 'Беверли-Вудс на северо-западе — самые дорогие спорткары.',
            },
          ];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    setNotes((n) => [
      { id: `nt_${Date.now()}`, title: title.trim() || 'Заметка', body: body.trim() },
      ...n,
    ]);
    setTitle('');
    setBody('');
  };

  return (
    <div className="h-full bg-amber-50 text-zinc-900 flex flex-col phone-selectable">
      <div className="px-3.5 py-2.5 border-b border-amber-200 font-bold text-sm">Заметки</div>
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2.5">
        <form onSubmit={addNote} className="bg-white border border-amber-200 rounded-2xl p-2.5 space-y-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Заголовок..."
            className="w-full text-xs font-bold outline-none"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Текст заметки..."
            rows={2}
            className="w-full text-xs outline-none resize-none"
          />
          <button
            type="submit"
            className="w-full h-8 rounded-xl bg-amber-500 text-zinc-950 text-xs font-bold"
          >
            Сохранить заметку
          </button>
        </form>

        {notes.map((nt) => (
          <div key={nt.id} className="bg-white border border-amber-200 rounded-2xl p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">{nt.title}</span>
              <button
                type="button"
                onClick={() => setNotes((p) => p.filter((x) => x.id !== nt.id))}
                className="text-red-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-zinc-600 whitespace-pre-wrap">{nt.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WeatherApp: React.FC<{ hud: HudSnapshot; settings: GraphicsSettings }> = ({
  hud,
  settings,
}) => {
  const isRain = settings.weather === 'rain';
  const isFog = settings.weather === 'foggy';
  const temp =
    settings.timeOfDay === 'night'
      ? isRain
        ? 19
        : 22
      : settings.timeOfDay === 'sunset'
      ? 26
      : isRain
      ? 23
      : 29;

  return (
    <div className="h-full bg-gradient-to-b from-sky-600 via-blue-700 to-slate-900 text-white p-4 flex flex-col justify-between">
      <div className="text-center pt-4">
        <div className="text-xs uppercase tracking-wider text-sky-200">{hud.district}</div>
        <div className="my-3 flex justify-center">
          {isRain ? (
            <CloudRain className="w-16 h-16 text-sky-200" />
          ) : isFog ? (
            <CloudSun className="w-16 h-16 text-amber-200" />
          ) : (
            <Sun className="w-16 h-16 text-amber-300" />
          )}
        </div>
        <div className="text-5xl font-bold font-mono-num">+{temp}°</div>
        <div className="text-sm text-sky-100 mt-1">
          {isRain ? 'Тропический ливень' : isFog ? 'Лёгкий морской туман' : 'Ясно и солнечно'}
        </div>
      </div>

      <div className="space-y-2 bg-black/25 rounded-2xl p-3 border border-white/10 text-xs">
        <div className="flex justify-between">
          <span className="text-sky-200">Вода в бухте</span>
          <span className="font-mono-num font-bold">+24°C</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sky-200">Ветер с океана</span>
          <span className="font-mono-num font-bold">4.2 м/с</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sky-200">Время на острове</span>
          <span className="font-mono-num font-bold">{hud.gameTimeStr}</span>
        </div>
      </div>
    </div>
  );
};

export const CryptoApp: React.FC<{
  engineRef: React.MutableRefObject<GameEngine | null>;
  hud: HudSnapshot;
}> = ({ engineRef, hud }) => {
  const [price, setPrice] = useState(125);
  const [prevPrice, setPrevPrice] = useState(120);
  const [coins, setCoins] = useState(2);

  useEffect(() => {
    const t = window.setInterval(() => {
      setPrice((p) => {
        setPrevPrice(p);
        const delta = Math.round((Math.random() - 0.48) * 14);
        return Math.max(40, Math.min(350, p + delta));
      });
    }, 2200);
    return () => clearInterval(t);
  }, []);

  const up = price >= prevPrice;

  return (
    <div className="h-full bg-zinc-950 text-white p-4 flex flex-col justify-between">
      <div>
        <div className="text-xs text-zinc-400">PalmaCoin (PLM)</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-3xl font-bold font-mono-num">${price}</span>
          <span className={`text-xs font-semibold flex items-center gap-0.5 ${up ? 'text-emerald-400' : 'text-red-400'}`}>
            {up ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {up ? 'Рост' : 'Спад'}
          </span>
        </div>
      </div>

      <div className="bg-zinc-900 border border-white/10 rounded-2xl p-3 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-zinc-400">Ваш баланс наличных</span>
          <span className="font-mono-num font-bold text-emerald-400">${hud.cash}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Монет PLM в портфеле</span>
          <span className="font-mono-num font-bold">{coins} PLM</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Стоимость портфеля</span>
          <span className="font-mono-num font-bold text-amber-400">${coins * price}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={hud.cash < price}
          onClick={() => {
            engineRef.current?.addPhoneMoney(-price);
            setCoins((c) => c + 1);
          }}
          className="h-11 rounded-xl bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-bold text-xs"
        >
          Купить 1 PLM (${price})
        </button>
        <button
          type="button"
          disabled={coins <= 0}
          onClick={() => {
            engineRef.current?.addPhoneMoney(price);
            setCoins((c) => Math.max(0, c - 1));
          }}
          className="h-11 rounded-xl bg-red-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-bold text-xs"
        >
          Продать 1 PLM (+${price})
        </button>
      </div>
    </div>
  );
};
