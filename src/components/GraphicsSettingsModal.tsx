import { X } from 'lucide-react';
import {
  DetailQuality,
  DrawDistance,
  GRAPHICS_PRESETS,
  GraphicsPreset,
  GraphicsSettings,
  ShadowQuality,
  TimeOfDay,
  TrafficDensity,
  WeatherMode,
} from '../game/types';

interface GraphicsSettingsModalProps {
  settings: GraphicsSettings;
  onChange: (next: GraphicsSettings) => void;
  onClose: () => void;
}

export function GraphicsSettingsModal({ settings, onChange, onClose }: GraphicsSettingsModalProps) {
  const applyPreset = (preset: GraphicsPreset) => {
    onChange({
      ...settings,
      ...GRAPHICS_PRESETS[preset],
    });
  };

  const segmentedClass = (active: boolean) =>
    `px-2.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors min-h-[36px] ${
      active
        ? 'bg-amber-500 text-zinc-950'
        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
    }`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-3xl max-h-[92vh] bg-zinc-900 border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 shrink-0">
          <div>
            <h2 className="font-display text-xl font-bold tracking-wide text-white">
              Настройки графики, погоды и звука
            </h2>
            <p className="text-xs text-zinc-400">
              Изменения применяются в реальном времени без перезапуска
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center justify-center shrink-0"
            aria-label="Закрыть настройки"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 mb-2">
              <span>Профиль качества</span>
              {(() => {
                const matched = (['low', 'medium', 'high', 'ultra'] as GraphicsPreset[]).find((id) => {
                  const p = GRAPHICS_PRESETS[id];
                  return (
                    Math.abs(settings.resolutionScale - p.resolutionScale) < 0.01 &&
                    settings.shadows === p.shadows &&
                    settings.drawDistance === p.drawDistance &&
                    settings.reflections === p.reflections &&
                    settings.bloom === p.bloom &&
                    settings.detailQuality === p.detailQuality &&
                    settings.trafficDensity === p.trafficDensity
                  );
                });
                return (
                  <span className="text-[10px] font-medium text-amber-400">
                    {matched ? '' : 'Свой профиль'}
                  </span>
                );
              })()}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['low', 'Низкая'],
                  ['medium', 'Средняя'],
                  ['high', 'Высокая'],
                  ['ultra', 'Ультра'],
                ] as [GraphicsPreset, string][]
              ).map(([id, label]) => {
                const p = GRAPHICS_PRESETS[id];
                const isExact =
                  Math.abs(settings.resolutionScale - p.resolutionScale) < 0.01 &&
                  settings.shadows === p.shadows &&
                  settings.drawDistance === p.drawDistance &&
                  settings.reflections === p.reflections &&
                  settings.bloom === p.bloom &&
                  settings.detailQuality === p.detailQuality &&
                  settings.trafficDensity === p.trafficDensity;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => applyPreset(id)}
                    className={segmentedClass(isExact)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Время суток</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['day', 'День'],
                  ['sunset', 'Закат'],
                  ['night', 'Ночь'],
                ] as [TimeOfDay, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...settings, timeOfDay: id })}
                  className={segmentedClass(settings.timeOfDay === id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Погода</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['clear', 'Ясно'],
                  ['foggy', 'Туман'],
                  ['rain', 'Дождь'],
                ] as [WeatherMode, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...settings, weather: id })}
                  className={segmentedClass(settings.weather === id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Детализация города</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['low', 'Низкая'],
                  ['medium', 'Средняя'],
                  ['high', 'Высокая'],
                ] as [DetailQuality, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...settings, detailQuality: id })}
                  className={segmentedClass(settings.detailQuality === id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 mb-2.5">
              <span>Масштаб рендера</span>
              <span className="font-mono-num text-amber-400">
                {Math.round(settings.resolutionScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.35}
              step={0.05}
              value={settings.resolutionScale}
              onChange={(e) =>
                onChange({ ...settings, resolutionScale: parseFloat(e.target.value) })
              }
              className="w-full gta-slider"
            />
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Качество теней</div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['off', 'Выкл'],
                  ['low', 'Низк'],
                  ['medium', 'Сред'],
                  ['high', 'Выс'],
                ] as [ShadowQuality, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...settings, shadows: id })}
                  className={segmentedClass(settings.shadows === id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Дальность прорисовки</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['near', 'Ближняя'],
                  ['medium', 'Средняя'],
                  ['far', 'Дальняя'],
                ] as [DrawDistance, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...settings, drawDistance: id })}
                  className={segmentedClass(settings.drawDistance === id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Трафик и прохожие</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['low', 'Мало'],
                  ['medium', 'Средне'],
                  ['high', 'Много'],
                ] as [TrafficDensity, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...settings, trafficDensity: id })}
                  className={segmentedClass(settings.trafficDensity === id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChange({ ...settings, bloom: !settings.bloom })}
              className={segmentedClass(settings.bloom)}
            >
              Свечение (Bloom): {settings.bloom ? 'Вкл' : 'Выкл'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...settings, reflections: !settings.reflections })}
              className={segmentedClass(settings.reflections)}
            >
              Отражения: {settings.reflections ? 'Вкл' : 'Выкл'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...settings, showFps: !settings.showFps })}
              className={segmentedClass(settings.showFps)}
            >
              FPS: {settings.showFps ? 'Вкл' : 'Выкл'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...settings, soundEnabled: !settings.soundEnabled })}
              className={segmentedClass(settings.soundEnabled)}
            >
              Звук: {settings.soundEnabled ? 'Вкл' : 'Выкл'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...settings, voiceEnabled: !settings.voiceEnabled })}
              className={segmentedClass(settings.voiceEnabled)}
            >
              Озвучка: {settings.voiceEnabled ? 'Вкл' : 'Выкл'}
            </button>
          </div>

          <div className="bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Руль в автомобиле</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onChange({ ...settings, driveControlStyle: 'buttons' })}
                className={segmentedClass(settings.driveControlStyle === 'buttons')}
              >
                Кнопки ◀ / ▶
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...settings, driveControlStyle: 'joystick' })}
                className={segmentedClass(settings.driveControlStyle === 'joystick')}
              >
                Джойстик
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-zinc-950/60 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-zinc-300 mb-3">Громкость звука</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-300 mb-1.5">
                  <span>Звук машины (мотор, сигнал, аварии)</span>
                  <span className="font-mono-num text-amber-400">
                    {Math.round((settings.vehicleVolume ?? 0.78) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.vehicleVolume ?? 0.78}
                  onChange={(e) =>
                    onChange({ ...settings, vehicleVolume: parseFloat(e.target.value) })
                  }
                  className="w-full gta-slider"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-zinc-300 mb-1.5">
                  <span>Город и природа (улицы, ветер, шаги)</span>
                  <span className="font-mono-num text-amber-400">
                    {Math.round((settings.ambientVolume ?? 0.75) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.ambientVolume ?? 0.75}
                  onChange={(e) =>
                    onChange({ ...settings, ambientVolume: parseFloat(e.target.value) })
                  }
                  className="w-full gta-slider"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-zinc-300 mb-1.5">
                  <span>Эффекты (выстрелы, удары, интерфейс)</span>
                  <span className="font-mono-num text-amber-400">
                    {Math.round((settings.sfxVolume ?? 0.85) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.sfxVolume ?? 0.85}
                  onChange={(e) =>
                    onChange({ ...settings, sfxVolume: parseFloat(e.target.value) })
                  }
                  className="w-full gta-slider"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-zinc-300 mb-1.5">
                  <span>Онлайн-радио FM</span>
                  <span className="font-mono-num text-amber-400">
                    {Math.round((settings.radioVolume ?? 0.72) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.radioVolume ?? 0.72}
                  onChange={(e) =>
                    onChange({ ...settings, radioVolume: parseFloat(e.target.value) })
                  }
                  className="w-full gta-slider"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between bg-zinc-950/50 shrink-0">
          <span className="text-xs text-zinc-400 hidden sm:inline">
            ПК: WASD · Пробел прыжок/ручник · F авто · 1-6 оружие · G танец · M миссия
          </span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold"
          >
            Продолжить игру
          </button>
        </div>
      </div>
    </div>
  );
}
