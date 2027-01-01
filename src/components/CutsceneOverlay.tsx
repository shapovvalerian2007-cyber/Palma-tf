import { ChevronRight, FastForward, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  ActiveCutsceneSnapshot,
  STORY_SPEAKER_COLORS,
  StoryChoiceOption,
} from '../game/story';

interface CutsceneOverlayProps {
  cutscene: ActiveCutsceneSnapshot;
  voiceEnabled: boolean;
  cash: number;
  onAdvance: () => void;
  onSkip: () => void;
  onChoice: (choice: StoryChoiceOption) => void;
  onToggleVoice: () => void;
  onReplayLine: () => void;
}

const TONE_CLASSES: Record<StoryChoiceOption['tone'], string> = {
  trust: 'border-amber-400/60 bg-amber-500/15 hover:bg-amber-500/25',
  caution: 'border-sky-400/60 bg-sky-500/15 hover:bg-sky-500/25',
  defy: 'border-rose-400/60 bg-rose-500/15 hover:bg-rose-500/25',
  law: 'border-emerald-400/60 bg-emerald-500/15 hover:bg-emerald-500/25',
  flee: 'border-zinc-400/60 bg-zinc-700/35 hover:bg-zinc-600/45',
};

export function CutsceneOverlay({
  cutscene,
  voiceEnabled,
  cash,
  onAdvance,
  onSkip,
  onChoice,
  onToggleVoice,
  onReplayLine,
}: CutsceneOverlayProps) {
  const [shownLen, setShownLen] = useState(0);

  useEffect(() => {
    setShownLen(0);
    const full = cutscene.text.length;
    const stepMs = 18;
    const timer = window.setInterval(() => {
      setShownLen((prev) => {
        if (prev >= full) {
          clearInterval(timer);
          return full;
        }
        return prev + 2;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [cutscene.sceneId, cutscene.lineIndex, cutscene.text]);

  const isFullyTyped = shownLen >= cutscene.text.length;
  const visibleText = cutscene.text.slice(0, shownLen);
  const hasChoices = Boolean(cutscene.choices && cutscene.choices.length > 0);
  const speakerColor = STORY_SPEAKER_COLORS[cutscene.speaker];

  const handlePrimaryTap = () => {
    if (!isFullyTyped) {
      setShownLen(cutscene.text.length);
      return;
    }
    if (!hasChoices) {
      onAdvance();
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between pointer-events-none select-none">
      {/* Subtle mood vignette */}
      <div
        className={`absolute inset-0 pointer-events-none transition-colors duration-700 ${
          cutscene.mood === 'raid'
            ? 'bg-gradient-to-t from-black/80 via-red-950/15 to-black/75'
            : cutscene.mood === 'reveal'
            ? 'bg-gradient-to-t from-black/85 via-sky-950/15 to-black/75'
            : cutscene.mood === 'sad'
            ? 'bg-gradient-to-t from-black/85 via-slate-950/20 to-black/75'
            : cutscene.mood === 'hope'
            ? 'bg-gradient-to-t from-black/80 via-amber-950/12 to-black/65'
            : 'bg-gradient-to-t from-black/80 via-transparent to-black/70'
        }`}
      />

      {/* Top Letterbox Bar */}
      <div className="relative z-10 h-16 sm:h-20 bg-black/95 border-b border-white/10 px-4 sm:px-8 flex items-center justify-between gap-3 pointer-events-auto">
        <div className="min-w-0">
          <div className="text-[10px] sm:text-xs font-bold tracking-[0.22em] text-amber-400 uppercase truncate">
            {cutscene.chapterLabel}
          </div>
          <div className="font-display text-base sm:text-xl font-bold text-white tracking-wide truncate">
            {cutscene.chapterTitle}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReplayLine}
            className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-zinc-100 flex items-center gap-1.5 active:scale-95"
            aria-label="Повторить реплику"
          >
            <Volume2 className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Повтор</span>
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-zinc-100 flex items-center justify-center active:scale-95"
            aria-label={voiceEnabled ? 'Выключить озвучку' : 'Включить озвучку'}
          >
            {voiceEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-zinc-400" />
            )}
          </button>

          {!hasChoices && (
            <button
              type="button"
              onClick={onSkip}
              className="h-10 px-3 rounded-xl bg-zinc-800/90 hover:bg-zinc-700 border border-white/15 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 active:scale-95"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Пропустить</span>
            </button>
          )}
        </div>
      </div>

      {/* Click-anywhere middle area for advancing non-choice lines */}
      <button
        type="button"
        onClick={handlePrimaryTap}
        className="flex-1 w-full bg-transparent pointer-events-auto cursor-pointer focus:outline-none"
        aria-label="Продолжить сцену"
      />

      {/* Bottom Letterbox Dialogue & Branching Choice Panel */}
      <div className="relative z-10 bg-black/95 border-t border-white/10 px-4 sm:px-8 pt-3.5 pb-4 sm:pb-6 pointer-events-auto">
        <div className="max-w-3xl mx-auto flex flex-col gap-3">
          {/* Speaker nameplate & progress */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: speakerColor }}
              />
              <span
                className="text-xs sm:text-sm font-bold tracking-wide uppercase"
                style={{ color: speakerColor }}
              >
                {cutscene.speakerName}
              </span>
            </div>
            <span className="text-[11px] font-mono-num text-zinc-500">
              {cutscene.lineIndex + 1} / {cutscene.totalLines}
            </span>
          </div>

          {/* Subtitle text */}
          <p className="text-sm sm:text-lg leading-relaxed text-zinc-100 font-medium min-h-[3.2rem]">
            {visibleText}
            {!isFullyTyped && (
              <span className="inline-block w-1.5 h-4 ml-1 bg-amber-400 animate-pulse align-middle" />
            )}
          </p>

          {/* Branching Choices */}
          {hasChoices && isFullyTyped ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {cutscene.choices!.map((ch) => {
                const cannotAfford = Boolean(ch.cost && cash < ch.cost);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={cannotAfford}
                    onClick={() => onChoice(ch)}
                    className={`min-h-[60px] text-left rounded-xl border p-3 transition-all active:scale-[0.98] ${
                      cannotAfford
                        ? 'opacity-45 cursor-not-allowed border-zinc-700 bg-zinc-900'
                        : TONE_CLASSES[ch.tone]
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold text-white leading-snug">
                      {ch.label}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-zinc-300 mt-1 leading-tight">
                      {cannotAfford ? `Нужно $${ch.cost}` : ch.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handlePrimaryTap}
                className="h-11 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 active:scale-95"
              >
                <span>{isFullyTyped ? 'Далее' : 'Показать сразу'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
