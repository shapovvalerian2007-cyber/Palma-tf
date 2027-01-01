import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Car,
  Crosshair,
  Footprints,
  LogOut,
  RotateCcw,
  ShieldAlert,
  Target,
  Volume2,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/engine';
import { DriveControlStyle, HudSnapshot } from '../game/types';

interface TouchControlsProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  hud: HudSnapshot;
  driveControlStyle: DriveControlStyle;
}

export const TouchControls = React.memo(function TouchControls({ engineRef, hud, driveControlStyle }: TouchControlsProps) {
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyPointerId = useRef<number | null>(null);
  const joyCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const leftSteerPtr = useRef<number | null>(null);
  const rightSteerPtr = useRef<number | null>(null);
  const [leftPressed, setLeftPressed] = useState(false);
  const [rightPressed, setRightPressed] = useState(false);

  const camPointerId = useRef<number | null>(null);
  const camLast = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [gasActive, setGasActive] = useState(false);
  const [brakeActive, setBrakeActive] = useState(false);
  const [handbrakeActive, setHandbrakeActive] = useState(false);

  // Sync steering output cleanly whenever either arrow button changes
  const updateButtonSteer = (left: boolean, right: boolean) => {
    const steer = (right ? 1 : 0) - (left ? 1 : 0);
    engineRef.current?.setInput({ steer });
  };

  // Clear stuck touch controls when entering/exiting vehicle or window loses focus
  useEffect(() => {
    leftSteerPtr.current = null;
    rightSteerPtr.current = null;
    joyPointerId.current = null;
    setLeftPressed(false);
    setRightPressed(false);
    setGasActive(false);
    setBrakeActive(false);
    setHandbrakeActive(false);
    setJoyKnob({ x: 0, y: 0 });
    engineRef.current?.setInput({
      steer: 0,
      throttle: 0,
      brake: 0,
      handbrake: false,
      moveX: 0,
      moveY: 0,
    });
  }, [hud.inVehicle, engineRef]);

  useEffect(() => {
    const resetAll = () => {
      leftSteerPtr.current = null;
      rightSteerPtr.current = null;
      joyPointerId.current = null;
      camPointerId.current = null;
      setLeftPressed(false);
      setRightPressed(false);
      setGasActive(false);
      setBrakeActive(false);
      setHandbrakeActive(false);
      setJoyKnob({ x: 0, y: 0 });
      engineRef.current?.setCameraDragging(false);
    };
    window.addEventListener('blur', resetAll);
    return () => window.removeEventListener('blur', resetAll);
  }, [engineRef]);

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoy(e.clientX, e.clientY);
  };

  const updateJoy = (clientX: number, clientY: number) => {
    const maxR = 38;
    let dx = clientX - joyCenter.current.x;
    let dy = clientY - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    const nx = dx / maxR;
    const ny = -dy / maxR;
    if (hud.inVehicle && driveControlStyle === 'joystick') {
      engineRef.current?.setInput({ steer: nx });
    } else {
      engineRef.current?.setInput({ moveX: nx, moveY: ny });
    }
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoy(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    if (hud.inVehicle && driveControlStyle === 'joystick') {
      engineRef.current?.setInput({ steer: 0 });
    } else {
      engineRef.current?.setInput({ moveX: 0, moveY: 0 });
    }
  };

  const handleCamDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2 && !hud.inVehicle && hud.weapon !== 'fist' && hud.weapon !== 'bat') {
      engineRef.current?.setAiming(true);
    }
    if (camPointerId.current !== null) return;
    camPointerId.current = e.pointerId;
    camLast.current = { x: e.clientX, y: e.clientY };
    engineRef.current?.setCameraDragging(true);
  };

  const handleCamMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (camPointerId.current !== e.pointerId) return;
    const dx = e.clientX - camLast.current.x;
    const dy = e.clientY - camLast.current.y;
    camLast.current = { x: e.clientX, y: e.clientY };
    engineRef.current?.orbitCamera(dx, dy);
  };

  const handleCamUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2) {
      engineRef.current?.setAiming(false);
    }
    if (camPointerId.current !== e.pointerId) return;
    camPointerId.current = null;
    engineRef.current?.setCameraDragging(false);
  };

  const hasFirearm = hud.weapon !== 'fist' && hud.weapon !== 'bat';

  const isPassenger = Boolean(hud.inVehicle && hud.passengerMode && hud.passengerMode !== 'none');

  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none">
      {/* Full-viewport touch orbit layer */}
      <div
        className="absolute inset-0 pointer-events-auto touch-none"
        onPointerDown={handleCamDown}
        onPointerMove={handleCamMove}
        onPointerUp={handleCamUp}
        onPointerCancel={handleCamUp}
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* LEFT THUMB ZONE (hidden while riding as taxi/bus passenger) */}
      {!isPassenger && (
      <div className="absolute left-3 bottom-4 sm:left-6 sm:bottom-5 pointer-events-none touch-none">
        {!hud.inVehicle || driveControlStyle === 'joystick' ? (
          <div
            onPointerDown={handleJoyDown}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyUp}
            onPointerCancel={handleJoyUp}
            className="pointer-events-auto relative w-[104px] h-[104px] sm:w-[118px] sm:h-[118px] rounded-full bg-zinc-950/55 border-2 border-white/25 flex items-center justify-center touch-none"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 pointer-events-none" />
            <div
              className="absolute w-[44px] h-[44px] sm:w-[50px] sm:h-[50px] rounded-full bg-amber-500/90 border-2 border-zinc-950 shadow-md pointer-events-none"
              style={{
                transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
              }}
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3 pointer-events-none">
            <button
              type="button"
              aria-label="Повернуть налево"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                leftSteerPtr.current = e.pointerId;
                setLeftPressed(true);
                updateButtonSteer(true, rightPressed);
              }}
              onPointerUp={(e) => {
                if (leftSteerPtr.current !== e.pointerId) return;
                e.stopPropagation();
                leftSteerPtr.current = null;
                setLeftPressed(false);
                updateButtonSteer(false, rightPressed);
              }}
              onPointerCancel={(e) => {
                if (leftSteerPtr.current !== e.pointerId) return;
                leftSteerPtr.current = null;
                setLeftPressed(false);
                updateButtonSteer(false, rightPressed);
              }}
              className={`pointer-events-auto touch-none w-[68px] h-[68px] sm:w-[78px] sm:h-[74px] rounded-2xl border-2 flex items-center justify-center transition-transform ${
                leftPressed
                  ? 'bg-amber-500 text-zinc-950 border-amber-300 scale-95'
                  : 'bg-zinc-950/75 text-white border-white/25'
              }`}
            >
              <ArrowLeft className="w-8 h-8 sm:w-9 sm:h-9 pointer-events-none" />
            </button>

            <button
              type="button"
              aria-label="Повернуть направо"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                rightSteerPtr.current = e.pointerId;
                setRightPressed(true);
                updateButtonSteer(leftPressed, true);
              }}
              onPointerUp={(e) => {
                if (rightSteerPtr.current !== e.pointerId) return;
                e.stopPropagation();
                rightSteerPtr.current = null;
                setRightPressed(false);
                updateButtonSteer(leftPressed, false);
              }}
              onPointerCancel={(e) => {
                if (rightSteerPtr.current !== e.pointerId) return;
                rightSteerPtr.current = null;
                setRightPressed(false);
                updateButtonSteer(leftPressed, false);
              }}
              className={`pointer-events-auto touch-none w-[68px] h-[68px] sm:w-[78px] sm:h-[74px] rounded-2xl border-2 flex items-center justify-center transition-transform ${
                rightPressed
                  ? 'bg-amber-500 text-zinc-950 border-amber-300 scale-95'
                  : 'bg-zinc-950/75 text-white border-white/25'
              }`}
            >
              <ArrowRight className="w-8 h-8 sm:w-9 sm:h-9 pointer-events-none" />
            </button>
          </div>
        )}
      </div>
      )}

      {/* RIGHT THUMB ZONE (outer container pointer-events-none to avoid overlapping left steer on narrow vertical screens!) */}
      <div className="absolute right-3 bottom-4 sm:right-6 sm:bottom-5 pointer-events-none touch-none flex flex-col items-end gap-2">
        {hud.inVehicle ? (
          <>
            <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-none">
              <div className="px-2.5 py-1 rounded-xl bg-zinc-950/80 border border-white/15 flex flex-col gap-0.5 pointer-events-none">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-lg sm:text-2xl font-bold text-amber-400 font-mono-num leading-none">
                    {hud.speedKmh}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-300">КМ/Ч</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.vehicleHp > 55
                        ? 'bg-emerald-400'
                        : hud.vehicleHp > 25
                        ? 'bg-amber-400'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.vehicleHp))}%` }}
                  />
                </div>
              </div>

              {!isPassenger && (
                <button
                  type="button"
                  aria-label="Сигнал"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    engineRef.current?.setHornHeld(true);
                  }}
                  onPointerUp={() => engineRef.current?.setHornHeld(false)}
                  onPointerLeave={() => engineRef.current?.setHornHeld(false)}
                  onPointerCancel={() => engineRef.current?.setHornHeld(false)}
                  className="pointer-events-auto touch-none w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-zinc-950/80 border border-white/25 text-zinc-100 flex items-center justify-center active:scale-95"
                >
                  <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              )}

              <button
                type="button"
                aria-label="Выйти из машины"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  engineRef.current?.enterOrExitVehicle();
                }}
                className="pointer-events-auto touch-none h-12 px-3.5 sm:px-4 rounded-xl bg-zinc-950/90 border border-amber-400/55 text-amber-300 flex items-center gap-1.5 text-xs sm:text-sm font-bold active:scale-95"
              >
                <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{hud.passengerMode === 'bus' ? 'Выйти на остановке' : 'Выйти'}</span>
              </button>
            </div>

            {!isPassenger && (
            <div className="flex items-end gap-2 sm:gap-2.5 pointer-events-none">
              <button
                type="button"
                aria-label="Ручник"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setHandbrakeActive(true);
                  engineRef.current?.setInput({ handbrake: true });
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  setHandbrakeActive(false);
                  engineRef.current?.setInput({ handbrake: false });
                }}
                onPointerCancel={() => {
                  setHandbrakeActive(false);
                  engineRef.current?.setInput({ handbrake: false });
                }}
                className={`pointer-events-auto touch-none w-[54px] h-[58px] sm:w-[62px] sm:h-[62px] rounded-2xl border-2 flex flex-col items-center justify-center text-[10px] sm:text-[11px] font-bold active:scale-95 ${
                  handbrakeActive
                    ? 'bg-amber-500 border-amber-200 text-zinc-950'
                    : 'bg-zinc-950/75 border-white/25 text-zinc-200'
                }`}
              >
                <ShieldAlert
                  className={`w-5 h-5 sm:w-6 sm:h-6 mb-0.5 ${
                    handbrakeActive ? 'text-zinc-950' : 'text-amber-400'
                  }`}
                />
                <span>Дрифт</span>
              </button>

              <button
                type="button"
                aria-label="Тормоз и задний ход"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setBrakeActive(true);
                  engineRef.current?.setInput({ brake: 1 });
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  setBrakeActive(false);
                  engineRef.current?.setInput({ brake: 0 });
                }}
                onPointerCancel={() => {
                  setBrakeActive(false);
                  engineRef.current?.setInput({ brake: 0 });
                }}
                className={`pointer-events-auto touch-none w-[62px] h-[68px] sm:w-[70px] sm:h-[76px] rounded-2xl border-2 flex flex-col items-center justify-center text-xs font-bold transition-transform active:scale-95 ${
                  brakeActive
                    ? 'bg-red-600 border-red-300 text-white'
                    : 'bg-zinc-950/75 border-red-500/40 text-red-300'
                }`}
              >
                <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6 mb-1" />
                <span>Стоп</span>
              </button>

              <button
                type="button"
                aria-label="Газ"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setGasActive(true);
                  engineRef.current?.setInput({ throttle: 1 });
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  setGasActive(false);
                  engineRef.current?.setInput({ throttle: 0 });
                }}
                onPointerCancel={() => {
                  setGasActive(false);
                  engineRef.current?.setInput({ throttle: 0 });
                }}
                className={`pointer-events-auto touch-none w-[68px] h-[82px] sm:w-[76px] sm:h-[92px] rounded-2xl border-2 flex flex-col items-center justify-center text-xs sm:text-sm font-bold transition-transform active:scale-95 ${
                  gasActive
                    ? 'bg-emerald-500 border-emerald-200 text-zinc-950'
                    : 'bg-zinc-950/80 border-emerald-400/50 text-emerald-300'
                }`}
              >
                <ArrowUp className="w-7 h-7 sm:w-8 sm:h-8 mb-1" />
                <span>Газ</span>
              </button>
            </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-end gap-2 pointer-events-none">
            {hud.nearBus ? (
              <div className="flex items-center gap-2 pointer-events-none">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    engineRef.current?.boardNearestBusAsPassenger();
                  }}
                  className="pointer-events-auto touch-none h-12 px-4 sm:px-5 rounded-xl bg-sky-500 text-white border-2 border-sky-200 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg active:scale-95"
                >
                  <Car className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Автобус №{hud.nearBus.routeNum}</span>
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    engineRef.current?.hijackNearestBus();
                  }}
                  className="pointer-events-auto touch-none h-12 px-3.5 rounded-xl bg-zinc-900/95 text-amber-300 border border-amber-400/45 font-bold text-xs active:scale-95"
                >
                  Угнать
                </button>
              </div>
            ) : (
              hud.nearVehicle && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    engineRef.current?.enterOrExitVehicle();
                  }}
                  className="pointer-events-auto touch-none h-12 px-4 sm:px-5 rounded-xl bg-amber-500 text-zinc-950 border-2 border-amber-200 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg active:scale-95"
                >
                  <Car className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Сесть ({hud.nearVehicleName})</span>
                </button>
              )
            )}

            <div className="flex items-end gap-2 sm:gap-3 pointer-events-none">
              <button
                type="button"
                aria-label="Бег"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  engineRef.current?.setInput({ sprint: true });
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  engineRef.current?.setInput({ sprint: false });
                }}
                onPointerCancel={() => engineRef.current?.setInput({ sprint: false })}
                className="pointer-events-auto touch-none w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-full bg-zinc-950/75 border-2 border-white/25 text-zinc-100 flex items-center justify-center active:scale-95"
              >
                <Footprints className="w-6 h-6 text-emerald-400" />
              </button>

              <button
                type="button"
                aria-label="Прыжок"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  engineRef.current?.setInput({ jump: true });
                }}
                className="pointer-events-auto touch-none w-[58px] h-[58px] sm:w-[64px] sm:h-[64px] rounded-full bg-zinc-950/75 border-2 border-white/25 text-zinc-100 flex items-center justify-center active:scale-95"
              >
                <ArrowUp className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400" />
              </button>

              {hasFirearm && (
                <button
                  type="button"
                  aria-label="Прицелиться"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    engineRef.current?.toggleAim();
                  }}
                  className={`pointer-events-auto touch-none w-[60px] h-[60px] sm:w-[66px] sm:h-[66px] rounded-full border-2 flex items-center justify-center shadow-lg active:scale-95 transition-colors ${
                    hud.aiming
                      ? 'bg-amber-500 border-amber-200 text-zinc-950'
                      : 'bg-zinc-950/80 border-amber-400/60 text-amber-300'
                  }`}
                >
                  <Target className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
              )}

              <button
                type="button"
                aria-label="Атака или выстрел"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  engineRef.current?.setInput({ attack: true });
                  engineRef.current?.triggerAttack();
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  engineRef.current?.setInput({ attack: false });
                }}
                onPointerCancel={() => engineRef.current?.setInput({ attack: false })}
                className="pointer-events-auto touch-none w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] rounded-full bg-red-600/90 border-2 border-red-300 text-white flex items-center justify-center shadow-lg active:scale-95"
              >
                <Crosshair className="w-7 h-7 sm:w-8 sm:h-8" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
