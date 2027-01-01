import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Sparkles, Star } from 'lucide-react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';

export type DanceArrow = 'left' | 'up' | 'down' | 'right';

interface BeatNote {
  id: number;
  dir: DanceArrow;
  /** 0 = spawn right edge, 1 = hit zone center, >1 = past hit zone */
  pos: number;
  hit: boolean;
  missed: boolean;
}

interface FallingStarFx {
  id: number;
  xPct: number;
  delayMs: number;
  size: number;
  color: string;
}

interface DanceRhythmGameProps {
  wantedLevel: number;
  onBeatResult: (quality: 'perfect' | 'good' | 'miss', combo: number, totalHits: number) => void;
  onStopDance: () => void;
}

const ARROWS: DanceArrow[] = ['left', 'down', 'up', 'right'];

const ARROW_META: Record<
  DanceArrow,
  {
    bg: string;
    ring: string;
    label: string;
    Icon: typeof ArrowLeft;
  }
> = {
  left: {
    bg: 'bg-sky-500',
    ring: 'border-sky-200',
    label: '←',
    Icon: ArrowLeft,
  },
  down: {
    bg: 'bg-emerald-500',
    ring: 'border-emerald-200',
    label: '↓',
    Icon: ArrowDown,
  },
  up: {
    bg: 'bg-amber-400',
    ring: 'border-amber-100',
    label: '↑',
    Icon: ArrowUp,
  },
  right: {
    bg: 'bg-fuchsia-500',
    ring: 'border-fuchsia-200',
    label: '→',
    Icon: ArrowRight,
  },
};

const STAR_KEYFRAMES = `
@keyframes starFallDanceFast {
  0% { transform: translate3d(0, -24px, 0) rotate(0deg); opacity: 0.95; }
  85% { opacity: 0.9; }
  100% { transform: translate3d(0, 96vh, 0) rotate(220deg); opacity: 0; }
}
`;

export const DanceRhythmGame = memo(function DanceRhythmGame({
  wantedLevel,
  onBeatResult,
  onStopDance,
}: DanceRhythmGameProps) {
  // React only renders the list of active notes when a note spawns / hits / misses (~2/sec, NOT 60/sec!)
  const [visibleNotes, setVisibleNotes] = useState<{ id: number; dir: DanceArrow }[]>([]);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [score, setScore] = useState(0);
  const [judge, setJudge] = useState<{ text: string; color: string; id: number } | null>(null);
  const [activeKeyFlash, setActiveKeyFlash] = useState<DanceArrow | null>(null);
  const [stars, setStars] = useState<FallingStarFx[]>([]);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const trackWidthRef = useRef(360);
  const noteElsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const notesRef = useRef<BeatNote[]>([]);
  const nextIdRef = useRef(1);
  const nextStarRef = useRef(1);
  const comboRef = useRef(0);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const lastFrameRef = useRef(0);
  const spawnAccumRef = useRef(0.25);
  const beatCountRef = useRef(0);

  // Cache track width on mount/resize to avoid layout thrashing every frame
  useEffect(() => {
    const updateWidth = () => {
      if (trackRef.current) {
        trackWidthRef.current = Math.max(120, trackRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const spawnFallingStars = useCallback((count: number, burst = false) => {
    const palette = ['#fde047', '#f59e0b', '#38bdf8', '#f472b6', '#ffffff'];
    const batch: FallingStarFx[] = [];
    for (let i = 0; i < count; i++) {
      batch.push({
        id: nextStarRef.current++,
        xPct: burst ? 36 + Math.random() * 28 : 4 + Math.random() * 92,
        delayMs: Math.random() * 120,
        size: burst ? 18 + Math.random() * 8 : 13 + Math.random() * 7,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    // Cap strictly at 10 lightweight GPU-animated stars to prevent mobile lag
    setStars((prev) => [...prev.slice(-(10 - Math.min(10, batch.length))), ...batch]);
  }, []);

  // Zero-re-render 60fps note scroller using direct transform: translate3d(...)
  useEffect(() => {
    lastFrameRef.current = performance.now();
    spawnAccumRef.current = 0.25;

    let rafId = 0;
    const speed = 1 / 1.75; // 0 -> 1 hits zone at 18% from left

    const loop = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      let listDirty = false;
      spawnAccumRef.current += dt;
      const interval = beatCountRef.current % 4 === 3 ? 0.62 : 0.49;
      if (spawnAccumRef.current >= interval) {
        spawnAccumRef.current = 0;
        beatCountRef.current++;
        const dir = ARROWS[Math.floor(Math.random() * ARROWS.length)];
        notesRef.current.push({
          id: nextIdRef.current++,
          dir,
          pos: 0,
          hit: false,
          missed: false,
        });
        listDirty = true;
        if (beatCountRef.current % 3 === 0) {
          spawnFallingStars(1, false);
        }
      }

      let missedThisFrame = false;
      const nextNotes: BeatNote[] = [];
      const w = trackWidthRef.current;

      for (let i = 0; i < notesRef.current.length; i++) {
        const n = notesRef.current[i];
        if (n.hit) {
          listDirty = true;
          continue;
        }
        n.pos += speed * dt;
        if (n.pos > 1.24) {
          if (!n.missed) missedThisFrame = true;
          listDirty = true;
          continue;
        }
        nextNotes.push(n);

        // Move DOM element directly via GPU translate3d (zero React re-render!)
        const el = noteElsRef.current.get(n.id);
        if (el) {
          const xPx = (0.96 - n.pos * 0.78) * w;
          el.style.transform = `translate3d(${xPx}px, -50%, 0) translateX(-50%)`;
        }
      }

      notesRef.current = nextNotes;

      if (missedThisFrame) {
        comboRef.current = 0;
        missesRef.current += 1;
        setCombo(0);
        setMisses(missesRef.current);
        setJudge({ text: 'МИМО', color: 'text-rose-400', id: nextIdRef.current++ });
        onBeatResult('miss', 0, hitsRef.current);
      }

      if (listDirty) {
        setVisibleNotes(nextNotes.map((n) => ({ id: n.id, dir: n.dir })));
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [onBeatResult, spawnFallingStars]);

  const triggerArrow = useCallback(
    (dir: DanceArrow) => {
      setActiveKeyFlash(dir);
      window.setTimeout(() => setActiveKeyFlash((curr) => (curr === dir ? null : curr)), 110);

      let bestIdx = -1;
      let bestDist = Infinity;
      const arr = notesRef.current;
      for (let i = 0; i < arr.length; i++) {
        const n = arr[i];
        if (n.hit) continue;
        const dist = Math.abs(n.pos - 1.0);
        if (n.pos >= 0.76 && n.pos <= 1.19 && dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      if (bestIdx === -1) return;

      const target = arr[bestIdx];
      if (target.dir !== dir) {
        comboRef.current = 0;
        missesRef.current += 1;
        setCombo(0);
        setMisses(missesRef.current);
        setJudge({ text: 'НЕ ТА СТРЕЛКА!', color: 'text-rose-400', id: nextIdRef.current++ });
        onBeatResult('miss', 0, hitsRef.current);
        return;
      }

      target.hit = true;
      const isPerfect = bestDist <= 0.1;
      const nextCombo = comboRef.current + 1;
      const nextHits = hitsRef.current + 1;
      comboRef.current = nextCombo;
      hitsRef.current = nextHits;

      if (nextCombo % 12 === 0 && missesRef.current > 0) {
        missesRef.current = Math.max(0, missesRef.current - 2);
        setMisses(missesRef.current);
      }

      setVisibleNotes(arr.filter((n) => !n.hit).map((n) => ({ id: n.id, dir: n.dir })));
      setCombo(nextCombo);
      setHits(nextHits);
      setScore((s) => s + (isPerfect ? 100 : 50) * Math.min(4, 1 + Math.floor(nextCombo / 5)));

      spawnFallingStars(isPerfect ? 3 : 1, true);
      setJudge({
        text: isPerfect ? 'ИДЕАЛЬНО!' : 'ХОРОШО!',
        color: isPerfect ? 'text-amber-300' : 'text-emerald-300',
        id: nextIdRef.current++,
      });
      onBeatResult(isPerfect ? 'perfect' : 'good', nextCombo, nextHits);
    },
    [onBeatResult, spawnFallingStars]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        triggerArrow('left');
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerArrow('up');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        triggerArrow('down');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        triggerArrow('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerArrow]);

  const starDropProgress = combo % 12;

  return (
    <div className="fixed inset-0 z-30 pointer-events-none select-none overflow-hidden">
      <style>{STAR_KEYFRAMES}</style>

      {/* Lightweight GPU-composited falling stars */}
      <div className="absolute inset-0 pointer-events-none contain-strict">
        {stars.map((st) => (
          <span
            key={st.id}
            style={{
              left: `${st.xPct}%`,
              top: '-20px',
              fontSize: `${st.size}px`,
              lineHeight: 1,
              color: st.color,
              willChange: 'transform',
              animation: `starFallDanceFast 2.0s linear ${st.delayMs}ms forwards`,
            }}
            className="absolute"
          >
            ★
          </span>
        ))}
      </div>

      {/* Bottom Single-Lane Guitar Hero Track + Arrow Pad */}
      <div className="absolute inset-x-0 bottom-2.5 sm:bottom-5 px-2.5 sm:px-6 flex flex-col items-center gap-2 pointer-events-auto">
        <div className="w-full max-w-xl bg-zinc-950/95 border border-fuchsia-400/50 rounded-2xl p-2.5 sm:p-3 shadow-2xl">
          {/* Top Mini Bar: Score, Combo, Star-Drop Meter, Stop */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1 text-amber-300 font-bold text-xs sm:text-sm font-mono-num">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{score}</span>
              </div>
              <div className="text-[11px] sm:text-xs font-bold text-fuchsia-300 font-mono-num">
                КОМБО ×{combo}
              </div>
              {wantedLevel > 0 && (
                <>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-amber-200 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>-{starDropProgress}/12</span>
                  </div>
                  <div
                    className={`text-[10px] sm:text-[11px] font-bold font-mono-num ${
                      misses >= 3 ? 'text-rose-400 animate-pulse' : 'text-rose-300/90'
                    }`}
                  >
                    ОШИБКИ {misses}/5
                  </div>
                </>
              )}
            </div>

            {judge && (
              <span
                key={judge.id}
                className={`text-xs sm:text-sm font-extrabold tracking-wider ${judge.color}`}
              >
                {judge.text}
              </span>
            )}

            <button
              type="button"
              onClick={onStopDance}
              className="h-8 px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-white/15 text-[11px] font-bold text-zinc-200 shrink-0"
            >
              Стоп
            </button>
          </div>

          {/* SINGLE HORIZONTAL RHYTHM TRACK (GPU translate3d updates!) */}
          <div
            ref={trackRef}
            className="relative w-full h-14 sm:h-16 rounded-xl bg-black/90 border border-white/15 overflow-hidden"
          >
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] bg-gradient-to-r from-fuchsia-500/20 via-amber-400/50 to-sky-400/20" />

            {/* Hit Target Zone at left 18% */}
            <div
              style={{ left: '18%' }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-amber-300 bg-amber-400/15 flex items-center justify-center"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-amber-200/80" />
            </div>

            {/* Arrow Pucks positioned directly via DOM ref in rAF */}
            {visibleNotes.map((n) => {
              const meta = ARROW_META[n.dir];
              const Icon = meta.Icon;
              return (
                <div
                  key={n.id}
                  ref={(el) => {
                    if (el) {
                      noteElsRef.current.set(n.id, el);
                      // Position immediately on spawn so it never flashes at x=0
                      const current = notesRef.current.find((item) => item.id === n.id);
                      const xPx = (0.96 - (current?.pos ?? 0) * 0.78) * trackWidthRef.current;
                      el.style.transform = `translate3d(${xPx}px, -50%, 0) translateX(-50%)`;
                    } else {
                      noteElsRef.current.delete(n.id);
                    }
                  }}
                  style={{ left: 0, top: '50%', willChange: 'transform' }}
                  className={`absolute w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 ${meta.bg} ${meta.ring} flex items-center justify-center`}
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-zinc-950 stroke-[2.8]" />
                </div>
              );
            })}
          </div>

          {/* 4 Big Touch Arrow Buttons */}
          <div className="grid grid-cols-4 gap-2 mt-2.5">
            {ARROWS.map((dir) => {
              const meta = ARROW_META[dir];
              const Icon = meta.Icon;
              const flashed = activeKeyFlash === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    triggerArrow(dir);
                  }}
                  className={`h-12 sm:h-14 rounded-xl border-2 flex items-center justify-center font-bold transition-transform active:scale-90 ${
                    flashed
                      ? `${meta.bg} ${meta.ring} text-zinc-950 scale-95`
                      : 'bg-zinc-900 border-white/20 text-white hover:bg-zinc-800'
                  }`}
                  aria-label={`Стрелка ${meta.label}`}
                >
                  <Icon className="w-6 h-6 stroke-[2.6]" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});
