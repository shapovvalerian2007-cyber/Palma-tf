import { FolderOpen, Play, Plus, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  deleteSaveSlot,
  formatSaveDate,
  GameSaveSnapshot,
  getLatestSave,
  loadAllSaves,
  SAVE_SLOT_IDS,
  SAVE_SLOT_LABELS,
  SaveSlotId,
} from '../game/saves';
import { GTA_LOADING_SLIDES } from './LoadingScreen';
import { PWAInstallButton } from './PWAInstallButton';

interface MainMenuProps {
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onNewGame: () => void;
  onLoadSave: (save: GameSaveSnapshot) => void;
  /** Optional when opened in-game as Pause/Save overlay */
  inGame?: boolean;
  onSaveToSlot?: (slotId: SaveSlotId) => void;
  onResume?: () => void;
}

export function MainMenu({
  voiceEnabled,
  onToggleVoice,
  onNewGame,
  onLoadSave,
  inGame = false,
  onSaveToSlot,
  onResume,
}: MainMenuProps) {
  const [saves, setSaves] = useState<Record<SaveSlotId, GameSaveSnapshot | null>>(() => loadAllSaves());
  const [showLoadPanel, setShowLoadPanel] = useState(inGame);
  const [bgIdx, setBgIdx] = useState(0);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const latest = getLatestSave();

  useEffect(() => {
    if (inGame) return;
    const timer = window.setInterval(() => {
      setBgIdx((p) => (p + 1) % GTA_LOADING_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [inGame]);

  const refreshSaves = () => setSaves(loadAllSaves());

  const handleDelete = (slotId: SaveSlotId) => {
    deleteSaveSlot(slotId);
    refreshSaves();
  };

  const handleSave = (slotId: SaveSlotId) => {
    if (!onSaveToSlot) return;
    onSaveToSlot(slotId);
    refreshSaves();
    setSavedFeedback(`Сохранено: ${SAVE_SLOT_LABELS[slotId]}`);
    window.setTimeout(() => setSavedFeedback(null), 1800);
  };

  const anySaveExists = SAVE_SLOT_IDS.some((id) => saves[id] !== null);

  return (
    <div className="fixed inset-0 z-[60] bg-black overflow-hidden flex flex-col justify-between select-none">
      {/* Live GTA Artwork Backdrop for Main Menu */}
      {!inGame ? (
        GTA_LOADING_SLIDES.map((slide, idx) => (
          <img
            key={slide.caption}
            src={slide.image}
            alt={slide.caption}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1800ms] ${
              idx === bgIdx ? 'opacity-70 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        ))
      ) : (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      )}

      <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/35 pointer-events-none" />

      {/* Top right controls */}
      <div className="relative z-10 px-5 sm:px-10 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <div className="text-[11px] font-bold tracking-[0.26em] text-amber-400 uppercase">
          {inGame ? 'Меню и сохранения' : 'Сюжетное издание'}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleVoice}
            className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-zinc-100 flex items-center gap-1.5"
          >
            {voiceEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Озвучка вкл</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-zinc-400" />
                <span className="hidden sm:inline">Озвучка выкл</span>
              </>
            )}
          </button>

          {inGame && onResume && (
            <button
              type="button"
              onClick={onResume}
              className="h-10 w-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/15 text-white flex items-center justify-center"
              aria-label="Закрыть меню"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 px-5 sm:px-10 py-6 flex flex-col lg:flex-row lg:items-center justify-center lg:justify-between gap-8 overflow-y-auto">
        {/* Left Title & Primary Buttons */}
        <div className="max-w-md flex flex-col gap-5">
          <div>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-wider text-white leading-none drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
              ЛОС-ПАЛЬМА
            </h1>
            <div className="font-display text-lg sm:text-2xl font-bold tracking-[0.18em] text-amber-400 mt-1">
              БРАТЬЯ
            </div>
            {!inGame && (
              <p className="text-xs sm:text-sm text-zinc-300 mt-3 leading-relaxed">
                Открытый город, 6-полосные магистрали, кинематографичные кат-сцены с русской озвучкой, сложные выборы и три финала.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {inGame && onResume && (
              <button
                type="button"
                onClick={onResume}
                className="h-12 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Вернуться в игру</span>
              </button>
            )}

            {!inGame && latest && (
              <button
                type="button"
                onClick={() => onLoadSave(latest)}
                className="min-h-[58px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-left flex items-center justify-between gap-3 active:scale-[0.98] shadow-lg"
              >
                <div>
                  <div className="text-sm font-extrabold flex items-center gap-1.5">
                    <Play className="w-4 h-4 fill-current" />
                    <span>Продолжить</span>
                  </div>
                  <div className="text-[11px] font-semibold text-zinc-900/80 mt-0.5">
                    {latest.label} · {latest.storyLabel} · ${latest.cash}
                  </div>
                </div>
                <span className="text-[10px] font-mono-num font-bold text-zinc-900/70 shrink-0">
                  {formatSaveDate(latest.savedAt)}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onNewGame}
              className={`h-12 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] ${
                !inGame && latest
                  ? 'bg-zinc-900/90 hover:bg-zinc-800 border border-white/20 text-white'
                  : 'bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-lg'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Новая игра</span>
            </button>

            <button
              type="button"
              onClick={() => {
                refreshSaves();
                setShowLoadPanel((v) => !v);
              }}
              className="h-12 px-5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <FolderOpen className="w-4 h-4 text-sky-400" />
              <span>{inGame ? 'Сохранить / Загрузить' : 'Загрузить сохранение'}</span>
            </button>

            <PWAInstallButton />
          </div>
        </div>

        {/* Right Save Slots Panel */}
        {showLoadPanel && (
          <div className="w-full max-w-md rounded-2xl bg-zinc-950/90 border border-white/15 p-4 flex flex-col gap-2.5 shadow-2xl">
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Сохранения ({SAVE_SLOT_IDS.filter((id) => saves[id]).length}/4)
              </span>
              {savedFeedback && (
                <span className="text-[11px] font-semibold text-emerald-400">{savedFeedback}</span>
              )}
            </div>

            {SAVE_SLOT_IDS.map((slotId) => {
              const s = saves[slotId];
              const isAuto = slotId === 'autosave';
              return (
                <div
                  key={slotId}
                  className="rounded-xl border border-white/10 bg-zinc-900/80 p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold ${
                          isAuto ? 'text-cyan-300' : 'text-amber-300'
                        }`}
                      >
                        {SAVE_SLOT_LABELS[slotId]}
                      </span>
                      {s && (
                        <span className="text-[10px] font-mono-num text-zinc-400">
                          {formatSaveDate(s.savedAt)}
                        </span>
                      )}
                    </div>
                    {s ? (
                      <div className="text-[11px] text-zinc-200 mt-0.5 truncate">
                        {s.storyLabel} · {s.district} ·{' '}
                        <span className="text-emerald-400 font-mono-num">${s.cash}</span>
                      </div>
                    ) : (
                      <div className="text-[11px] text-zinc-500 mt-0.5">Пустой слот</div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {inGame && !isAuto && onSaveToSlot && (
                      <button
                        type="button"
                        onClick={() => handleSave(slotId)}
                        className="h-9 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                      >
                        Сохр.
                      </button>
                    )}
                    {s && (
                      <>
                        <button
                          type="button"
                          onClick={() => onLoadSave(s)}
                          className="h-9 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold"
                        >
                          Загр.
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(slotId)}
                          className="h-9 w-9 rounded-lg bg-zinc-800 hover:bg-red-900/70 text-zinc-300 hover:text-red-200 flex items-center justify-center"
                          aria-label="Удалить сохранение"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {!anySaveExists && !inGame && (
              <p className="text-[11px] text-zinc-400 text-center pt-1">
                Пока нет сохранений. Начните новую игру — автосохранение сработает автоматически.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom subtle credit */}
      <div className="relative z-10 px-5 sm:px-10 pb-4 text-[10px] text-zinc-500 tracking-wider uppercase">
        Лос-Пальма: Братья · Автосохранение в браузере
      </div>
    </div>
  );
}
