import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'h-10 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95'
            : 'h-12 px-5 rounded-xl bg-emerald-500/95 hover:bg-emerald-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Установить как приложение</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'h-10 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-zinc-100 font-semibold text-xs flex items-center gap-1.5 active:scale-95'
              : 'h-12 px-5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-white/20 text-zinc-100 font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98]'
          }
        >
          <Smartphone className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Установить на iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-zinc-950 border border-white/15 p-5 shadow-2xl space-y-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white">Установка на iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-lg bg-zinc-900 text-zinc-300 flex items-center justify-center"
                  aria-label="Закрыть"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                1. Нажмите кнопку <strong className="text-amber-300">Поделиться</strong> в нижней или верхней панели Safari.
                <br />
                2. Прокрутите вниз и выберите <strong className="text-amber-300">На экран «Домой»</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-11 rounded-xl bg-amber-500 text-zinc-950 text-sm font-bold"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[75] flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950 shadow-xl pointer-events-none">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Офлайн-режим · Игра работает из кэша</span>
    </div>
  );
};
