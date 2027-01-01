import {
  AlertTriangle,
  CheckCircle2,
  Clapperboard,
  Compass,
  Eye,
  HeartHandshake,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { PASSIVE_TASKS, StoryHudSnapshot } from '../game/story';

interface StoryJournalModalProps {
  story: StoryHudSnapshot;
  playerX: number;
  playerZ: number;
  onStartStory: () => void;
  onReplayCurrentCutscene: () => void;
  onRestartStory: () => void;
  onTrackPassive: (taskId: string | null) => void;
  onClose: () => void;
}

export function StoryJournalModal({
  story,
  playerX,
  playerZ,
  onStartStory,
  onReplayCurrentCutscene,
  onRestartStory,
  onTrackPassive,
  onClose,
}: StoryJournalModalProps) {
  const trustPct = Math.round(((story.trustMark + 4) / 8) * 100);
  const riskPct = Math.round((Math.min(5, Math.max(0, story.legalRisk)) / 5) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-3xl max-h-[92vh] bg-zinc-900 border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Clapperboard className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide text-white truncate">
                Сюжет: «Братья Лос-Пальма»
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate">
                Кинематографичные кат-сцены, озвучка, выборы и 3 финала
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center justify-center shrink-0"
            aria-label="Закрыть сюжет"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-4">
          {/* Active chapter card or Start card */}
          <div className="rounded-2xl border border-amber-400/35 bg-zinc-950/75 p-4 flex flex-col gap-3">
            {!story.started ? (
              <>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Пролог готов
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    История Джимми и Марка
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                    Джимми живёт в Техасе и развивает собственный бренд обуви на YouTube. Неожиданный звонок старшего брата Марка зовёт его в Лос-Пальма спасать автомойку — но за фасадом скрывается чужой криминальный мир.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onStartStory();
                    onClose();
                  }}
                  className="h-12 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Начать сюжет с кат-сценой</span>
                </button>
              </>
            ) : story.ending ? (
              <>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Сюжет завершён
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    {story.endingTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                    {story.endingSummary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onReplayCurrentCutscene();
                      onClose();
                    }}
                    className="h-11 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2"
                  >
                    <Clapperboard className="w-4 h-4 text-amber-400" />
                    <span>Пересмотреть финал</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRestartStory();
                      onClose();
                    }}
                    className="h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs sm:text-sm font-bold flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Пройти заново (другой выбор)</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      {story.chapterTitle}
                    </div>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      {story.objectiveText}
                    </p>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 font-mono-num text-xs font-bold shrink-0">
                    {story.distance} м
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onReplayCurrentCutscene();
                      onClose();
                    }}
                    className="h-10 px-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Clapperboard className="w-3.5 h-3.5 text-amber-400" />
                    <span>Пересмотреть вступление</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRestartStory();
                      onClose();
                    }}
                    className="h-10 px-3.5 rounded-xl bg-zinc-800/70 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Сбросить сюжет</span>
                  </button>
                </div>
              </>
            )}

            {/* Story Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 border-t border-white/10">
              <div className="bg-zinc-900/90 rounded-xl p-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300 mb-1">
                  <span className="flex items-center gap-1">
                    <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
                    Доверие Марка
                  </span>
                  <span className="font-mono-num text-amber-300">{story.trustMark}</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div className="h-full bg-amber-400" style={{ width: `${trustPct}%` }} />
                </div>
              </div>

              <div className="bg-zinc-900/90 rounded-xl p-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300 mb-1">
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    Риск для бренда
                  </span>
                  <span className="font-mono-num text-rose-300">{story.legalRisk}/5</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div className="h-full bg-rose-500" style={{ width: `${riskPct}%` }} />
                </div>
              </div>

              <div className="bg-zinc-900/90 rounded-xl p-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] font-semibold text-zinc-300">
                  <Eye className="w-3.5 h-3.5 text-sky-400" />
                  Собрано улик
                </span>
                <span className="font-mono-num text-sm font-bold text-sky-300">
                  {story.evidenceFound}
                </span>
              </div>
            </div>
          </div>

          {/* Choices history */}
          {story.choicesSummary.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Ваши решения
              </div>
              <div className="flex flex-wrap gap-1.5">
                {story.choicesSummary.map((line, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-white/10 text-[11px] text-zinc-200"
                  >
                    {line}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Passive Story Tasks */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Пассивные задания ({story.passiveCompleted.length}/{PASSIVE_TASKS.length})
              </div>
              <span className="text-[11px] text-zinc-500">Выполняются свободно в городе</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PASSIVE_TASKS.map((t) => {
                const done = story.passiveCompleted.includes(t.id);
                const tracking = story.trackedPassiveId === t.id;
                const dist = Math.round(Math.hypot(t.x - playerX, t.z - playerZ));
                return (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                      done
                        ? 'bg-emerald-950/25 border-emerald-500/35'
                        : tracking
                        ? 'bg-sky-950/35 border-sky-400/60'
                        : 'bg-zinc-950/65 border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                          {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                          {t.title}
                        </span>
                        <span className="text-[11px] font-mono-num text-emerald-400 font-semibold shrink-0">
                          +${t.reward}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-snug">{t.description}</p>
                    </div>

                    {!done && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-mono-num text-zinc-400">{dist} м</span>
                        <button
                          type="button"
                          onClick={() => {
                            onTrackPassive(tracking ? null : t.id);
                            onClose();
                          }}
                          className={`h-9 px-3 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                            tracking
                              ? 'bg-zinc-700 text-zinc-200'
                              : 'bg-sky-600 hover:bg-sky-500 text-white'
                          }`}
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>{tracking ? 'Снять метку' : 'На радаре'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
