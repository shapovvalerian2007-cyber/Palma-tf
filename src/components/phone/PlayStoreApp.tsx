import React, { useMemo, useState } from 'react';
import { Download, Search, Star, Trash2, CheckCircle2, Play } from 'lucide-react';
import { PHONE_APPS_CATALOG, PhoneAppId, PhoneAppMeta } from '../../phone/storeCatalog';

interface PlayStoreAppProps {
  installedApps: PhoneAppId[];
  onInstall: (id: PhoneAppId) => void;
  onUninstall: (id: PhoneAppId) => void;
  onOpenApp: (id: PhoneAppId) => void;
}

export const PlayStoreApp: React.FC<PlayStoreAppProps> = ({
  installedApps,
  onInstall,
  onUninstall,
  onOpenApp,
}) => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'all' | 'games' | 'tools' | 'media' | 'installed'>('all');
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  const apps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PHONE_APPS_CATALOG.filter((app) => {
      if (tab === 'installed') {
        if (!installedApps.includes(app.id)) return false;
      } else if (tab !== 'all' && app.category !== tab) {
        return false;
      }
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [query, tab, installedApps]);

  const startInstall = (app: PhoneAppMeta) => {
    if (progressMap[app.id] !== undefined) return;
    setProgressMap((p) => ({ ...p, [app.id]: 12 }));
    let pct = 12;
    const timer = window.setInterval(() => {
      pct += 22;
      if (pct >= 100) {
        clearInterval(timer);
        setProgressMap((p) => {
          const copy = { ...p };
          delete copy[app.id];
          return copy;
        });
        onInstall(app.id);
      } else {
        setProgressMap((p) => ({ ...p, [app.id]: pct }));
      }
    }, 150);
  };

  return (
    <div className="h-full bg-white text-zinc-900 flex flex-col phone-selectable">
      {/* Header + Search */}
      <div className="p-3 border-b border-zinc-200 space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-base font-bold text-teal-700">PalmaPlay</div>
            <div className="text-[11px] text-zinc-500">Магазин игр и приложений</div>
          </div>
          <span className="text-[11px] text-zinc-500 font-medium">
            Установлено: {installedApps.length}/{PHONE_APPS_CATALOG.length}
          </span>
        </div>

        <div className="flex items-center gap-2 bg-zinc-100 rounded-xl px-2.5 h-9 border border-zinc-200">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск игр и программ..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-zinc-400"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto phone-scroll-x">
          {(
            [
              { id: 'all', label: 'Все' },
              { id: 'games', label: 'Игры' },
              { id: 'media', label: 'Медиа' },
              { id: 'tools', label: 'Инструменты' },
              { id: 'installed', label: 'Мои' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                tab === t.id ? 'bg-teal-600 text-white' : 'bg-zinc-100 text-zinc-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* App List */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2.5">
        {apps.map((app) => {
          const isInstalled = installedApps.includes(app.id);
          const pct = progressMap[app.id];
          const downloading = pct !== undefined;

          return (
            <div key={app.id} className="p-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-2">
              <div className="flex items-start gap-2.5">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${app.gradient} text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-sm`}
                >
                  {app.shortName.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-zinc-900 truncate">{app.name}</div>
                  <div className="text-[11px] text-zinc-500 flex items-center gap-1.5 flex-wrap">
                    <span>{app.developer}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {app.rating}
                    </span>
                    <span>·</span>
                    <span>{app.sizeMb} МБ</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-zinc-600 leading-snug">{app.description}</p>

              {downloading ? (
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-semibold text-teal-700 font-mono-num">
                    <span>Скачивание и установка...</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 transition-all duration-150"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ) : isInstalled ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenApp(app.id)}
                    className="flex-1 h-9 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Открыть</span>
                  </button>
                  {!app.isSystem ? (
                    <button
                      type="button"
                      onClick={() => onUninstall(app.id)}
                      className="h-9 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Удалить</span>
                    </button>
                  ) : (
                    <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1 px-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                      Система
                    </span>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => startInstall(app)}
                  className="w-full h-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Установить · {app.sizeMb} МБ</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
