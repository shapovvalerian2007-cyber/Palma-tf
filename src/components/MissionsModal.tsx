import { CheckCircle2, Lock, Play, X } from 'lucide-react';
import { ACT_TITLES, MISSIONS } from '../game/missions';

interface MissionsModalProps {
  activeMissionId: number | null;
  completedIds: number[];
  onStart: (id: number) => void;
  onCancel: () => void;
  onClose: () => void;
}

const ACTS: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];

export function MissionsModal({
  activeMissionId,
  completedIds,
  onStart,
  onCancel,
  onClose,
}: MissionsModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-3xl max-h-[92vh] bg-zinc-900 border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 shrink-0">
          <div>
            <h2 className="font-display text-xl font-bold tracking-wide text-white">
              Миссии Лос-Пальма ({completedIds.length}/{MISSIONS.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Сюжет развивается постепенно · Открывайте задания шаг за шагом
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center justify-center shrink-0"
            aria-label="Закрыть миссии"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          {ACTS.map((act) => {
            const actMissions = MISSIONS.filter((m) => m.act === act);
            return (
              <div key={act}>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300/90 mb-2 px-1">
                  {ACT_TITLES[act]}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {actMissions.map((m) => {
                    const done = completedIds.includes(m.id);
                    const isActive = activeMissionId === m.id;
                    const locked = m.id > 1 && !completedIds.includes(m.id - 1) && !done;
                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl p-3 border flex items-center justify-between gap-3 ${
                          isActive
                            ? 'bg-amber-500/15 border-amber-400/60'
                            : locked
                            ? 'bg-zinc-950/35 border-white/5 opacity-60'
                            : 'bg-zinc-950/65 border-white/10'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono-num text-xs font-bold text-amber-400">
                              #{m.id}
                            </span>
                            <span className="text-sm font-bold text-white truncate">{m.title}</span>
                            {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                            {locked && <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />}
                          </div>
                          <p className="text-xs text-zinc-400 truncate mt-0.5">
                            {locked ? `Сначала пройдите миссию #${m.id - 1}` : m.subtitle}
                          </p>
                          <div className="text-[11px] font-semibold text-emerald-400 font-mono-num mt-1">
                            Награда: +${m.reward}
                          </div>
                        </div>

                        {isActive ? (
                          <button
                            type="button"
                            onClick={() => {
                              onCancel();
                              onClose();
                            }}
                            className="h-10 px-3 rounded-lg bg-red-600 text-white text-xs font-bold shrink-0"
                          >
                            Отмена
                          </button>
                        ) : locked ? (
                          <div className="h-10 px-3 rounded-lg bg-zinc-800/80 text-zinc-500 text-xs font-bold flex items-center gap-1 shrink-0">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Закрыто</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onStart(m.id);
                              onClose();
                            }}
                            className="h-10 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center gap-1 shrink-0"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{done ? 'Повтор' : 'Начать'}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
