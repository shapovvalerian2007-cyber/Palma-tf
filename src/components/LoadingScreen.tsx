import { useEffect, useState } from 'react';
import gtaCarwash from '../assets/images/gta_carwash_1798725741470.jpg';
import gtaPier from '../assets/images/gta_pier_1798725741789.jpg';
import gtaRaid from '../assets/images/gta_raid_1798725741308.jpg';
import gtaSkyline from '../assets/images/gta_skyline_1798725741090.jpg';

export interface LoadingSlide {
  image: string;
  caption: string;
  tip: string;
  panClass: string;
}

export const GTA_LOADING_SLIDES: LoadingSlide[] = [
  {
    image: gtaSkyline,
    caption: 'ЛОС-ПАЛЬМА · КОЛЬЦЕВАЯ МАГИСТРАЛЬ',
    tip: 'Шестиполосная трасса и вантовый мост соединяют центр города, порт и Южный квартал.',
    panClass: 'scale-105 translate-x-[-1.5%] translate-y-[-1%]',
  },
  {
    image: gtaCarwash,
    caption: 'АВТОМОЙКА МАРКА',
    tip: 'Ваши решения при встрече с братом влияют на риск для бренда и доступные финалы.',
    panClass: 'scale-110 translate-x-[1.5%] translate-y-[0.5%]',
  },
  {
    image: gtaRaid,
    caption: 'ФЕДЕРАЛЬНАЯ ОБЛАВА',
    tip: 'После облавы Джимми может сотрудничать со следствием, уехать или помочь Марку найти Виктора.',
    panClass: 'scale-105 translate-x-[1%] translate-y-[-1.5%]',
  },
  {
    image: gtaPier,
    caption: 'ПИРС САНТА-ПАЛЬМА',
    tip: 'Выполняйте пассивные задания по всему городу, чтобы находить улики и укреплять репутацию бренда.',
    panClass: 'scale-110 translate-x-[-1%] translate-y-[1%]',
  },
];

interface LoadingScreenProps {
  modeLabel: string;
  onComplete: () => void;
}

export function LoadingScreen({ modeLabel, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
    const raf = requestAnimationFrame(() => setZoomed(true));
    return () => cancelAnimationFrame(raf);
  }, [slideIdx]);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % GTA_LOADING_SLIDES.length);
    }, 2400);

    const start = performance.now();
    const duration = 5200;
    const tickTimer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(tickTimer);
        clearInterval(slideTimer);
        window.setTimeout(onComplete, 260);
      }
    }, 55);

    return () => {
      clearInterval(slideTimer);
      clearInterval(tickTimer);
    };
  }, [onComplete]);

  const activeSlide = GTA_LOADING_SLIDES[slideIdx];
  const stageText =
    progress < 28
      ? 'Загрузка карты и магистралей...'
      : progress < 58
      ? 'Загрузка кварталов и транспорта...'
      : progress < 84
      ? 'Подготовка сюжетных кат-сцен...'
      : 'Вход в Лос-Пальма...';

  return (
    <div className="fixed inset-0 z-[70] bg-black overflow-hidden select-none">
      {/* GTA-style crossfading artwork with Ken Burns slow pan/zoom */}
      {GTA_LOADING_SLIDES.map((slide, idx) => {
        const isCurrent = idx === slideIdx;
        return (
          <img
            key={slide.caption}
            src={slide.image}
            alt={slide.caption}
            className={`absolute inset-0 w-full h-full object-cover transition-all ease-out ${
              isCurrent ? 'opacity-100 duration-[2600ms]' : 'opacity-0 duration-1000'
            } ${isCurrent && zoomed ? slide.panClass : 'scale-100 translate-x-0 translate-y-0'}`}
          />
        );
      })}

      {/* Dark cinematic bottom/top vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/65" />

      {/* Top Left Game Title */}
      <div className="absolute top-5 left-5 sm:top-8 sm:left-10 z-10">
        <div className="text-[11px] sm:text-xs font-bold tracking-[0.28em] text-amber-400 uppercase">
          {modeLabel}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-wider text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
          ЛОС-ПАЛЬМА
        </h1>
      </div>

      {/* Bottom GTA-Style Info & Progress Bar */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-5 sm:px-10 pb-6 sm:pb-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-xl">
          <div className="text-[10px] sm:text-xs font-bold tracking-[0.2em] text-cyan-300 uppercase">
            {activeSlide.caption}
          </div>
          <p className="text-xs sm:text-sm text-zinc-200 mt-1 leading-relaxed drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            {activeSlide.tip}
          </p>
          {/* Slide dots */}
          <div className="flex items-center gap-1.5 mt-3">
            {GTA_LOADING_SLIDES.map((_, i) => (
              <span
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === slideIdx ? 'w-7 bg-amber-400' : 'w-2 bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="w-full sm:w-72 shrink-0">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold text-zinc-200 mb-1.5">
            <span>{stageText}</span>
            <span className="font-mono-num text-amber-400">{progress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-cyan-400 transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
