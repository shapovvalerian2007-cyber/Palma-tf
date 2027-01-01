import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Globe,
  Home,
  Search,
  ExternalLink,
  Check,
} from 'lucide-react';
import { WEBSITES_CATALOG, WEBSITE_CATEGORIES, WebsiteEntry } from '../../phone/websitesData';

const BOOKMARKS_KEY = 'lospalma_browser_bookmarks_v1';

function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : ['los-palma-news.lp', 'avto-palma.lp', 'cyber-palma.gg'];
  } catch {
    return ['los-palma-news.lp'];
  }
}

export const BrowserApp: React.FC = () => {
  const [history, setHistory] = useState<(string | null)[]>([null]); // null = Home Start Page
  const [histIdx, setHistIdx] = useState(0);
  const [urlInput, setUrlInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('Все');
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [pollVotes, setPollVotes] = useState<Record<string, number>>({});
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  const currentDomain = history[histIdx] ?? null;
  const activeSite: WebsiteEntry | null = useMemo(
    () => (currentDomain ? WEBSITES_CATALOG.find((s) => s.domain === currentDomain) ?? null : null),
    [currentDomain]
  );

  const openSite = (domain: string | null) => {
    const nextHist = history.slice(0, histIdx + 1);
    nextHist.push(domain);
    setHistory(nextHist);
    setHistIdx(nextHist.length - 1);
    setUrlInput(domain ?? '');
  };

  const goBack = () => {
    if (histIdx > 0) {
      const next = histIdx - 1;
      setHistIdx(next);
      setUrlInput(history[next] ?? '');
    }
  };

  const goForward = () => {
    if (histIdx < history.length - 1) {
      const next = histIdx + 1;
      setHistIdx(next);
      setUrlInput(history[next] ?? '');
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');
    if (!cleaned) {
      openSite(null);
      return;
    }
    const exact = WEBSITES_CATALOG.find((s) => s.domain === cleaned);
    if (exact) {
      openSite(exact.domain);
      return;
    }
    const partial = WEBSITES_CATALOG.find(
      (s) =>
        s.domain.includes(cleaned) ||
        s.title.toLowerCase().includes(cleaned) ||
        s.category.toLowerCase().includes(cleaned)
    );
    if (partial) {
      openSite(partial.domain);
    } else {
      openSite(null);
      setSearchQuery(cleaned);
    }
  };

  const toggleBookmark = (domain: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(domain) ? prev.filter((d) => d !== domain) : [domain, ...prev];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WEBSITES_CATALOG.filter((site) => {
      if (showBookmarksOnly && !bookmarks.includes(site.domain)) return false;
      if (selectedCat !== 'Все' && site.category !== selectedCat) return false;
      if (!q) return true;
      return (
        site.title.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q) ||
        site.tagline.toLowerCase().includes(q) ||
        site.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCat, showBookmarksOnly, bookmarks]);

  return (
    <div className="h-full bg-zinc-50 text-zinc-900 flex flex-col phone-selectable">
      {/* Browser Address Chrome */}
      <div className="px-2.5 py-2 bg-white border-b border-zinc-200 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={goBack}
          disabled={histIdx === 0}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 disabled:text-zinc-300 hover:bg-zinc-100"
          aria-label="Назад"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={histIdx >= history.length - 1}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 disabled:text-zinc-300 hover:bg-zinc-100"
          aria-label="Вперёд"
        >
          <ArrowRight className="w-4 h-4" />
        </button>

        <form onSubmit={handleUrlSubmit} className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 bg-zinc-100 border border-zinc-200 rounded-xl px-2.5 h-8">
            <Globe className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Поиск или адрес из 200 сайтов..."
              className="w-full bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400"
            />
          </div>
        </form>

        <button
          type="button"
          onClick={() => openSite(null)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 hover:bg-zinc-100 shrink-0"
          aria-label="Главная страница"
        >
          <Home className="w-4 h-4" />
        </button>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll">
        {!activeSite ? (
          <div className="p-3 space-y-3">
            {/* Hero Portal Header */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 text-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-base font-bold">PalmaNet · Каталог 200 сайтов</div>
                  <div className="text-[11px] text-sky-200 mt-0.5">
                    Все сайты острова и интернета по 16 тематикам
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBookmarksOnly((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 shrink-0 ${
                    showBookmarksOnly ? 'bg-amber-400 text-zinc-950' : 'bg-white/15 text-white'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{bookmarks.length}</span>
                </button>
              </div>

              <div className="mt-2.5 flex items-center gap-2 bg-white rounded-xl px-2.5 h-9 text-zinc-900">
                <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Найти сайт, домен или тему..."
                  className="w-full bg-transparent text-xs outline-none placeholder:text-zinc-400"
                />
              </div>
            </div>

            {/* Horizontal Category Filter Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto phone-scroll-x pb-1">
              {WEBSITE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selectedCat === cat
                      ? 'bg-zinc-900 text-white'
                      : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="text-[11px] text-zinc-500 font-medium px-0.5">
              Показано сайтов: {filteredSites.length} из {WEBSITES_CATALOG.length}
            </div>

            {/* Sites List */}
            <div className="space-y-2">
              {filteredSites.map((site) => (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => openSite(site.domain)}
                  className="w-full bg-white hover:bg-zinc-100 border border-zinc-200 rounded-2xl p-3 text-left transition-colors active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: site.accent }}
                      >
                        {site.title.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-zinc-900 truncate">{site.title}</div>
                        <div className="text-[11px] text-sky-700 font-mono-num truncate">
                          https://{site.domain}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-zinc-500 shrink-0 font-medium">
                      #{site.id} · {site.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{site.tagline}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Active Website View */
          <div className="pb-6">
            <div
              className="p-4 text-white"
              style={{ background: `linear-gradient(135deg, ${activeSite.accent}, #0f172a)` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-white/85">
                  {activeSite.category} · {activeSite.readTime} чтения
                </span>
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeSite.domain)}
                  className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 text-white"
                  aria-label="Добавить в закладки"
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      bookmarks.includes(activeSite.domain) ? 'fill-amber-300 text-amber-300' : ''
                    }`}
                  />
                </button>
              </div>
              <div className="text-xs font-mono-num text-white/80 mt-1">{activeSite.domain}</div>
              <h1 className="text-lg font-bold leading-snug mt-1">{activeSite.headline}</h1>
              <div className="text-[11px] text-white/80 mt-2">Автор: {activeSite.author}</div>
            </div>

            <div className="p-3.5 space-y-3.5">
              {/* Structured Highlights */}
              <div className="grid grid-cols-1 gap-2">
                {activeSite.cards.map((card, i) => (
                  <div key={i} className="bg-white border border-zinc-200 rounded-xl p-2.5">
                    <div className="text-[10px] font-semibold text-zinc-500">
                      {card.subtitle} · {card.meta}
                    </div>
                    <div className="text-xs font-bold text-zinc-900 mt-0.5">{card.title}</div>
                  </div>
                ))}
              </div>

              {/* Article Paragraphs */}
              <div className="space-y-2.5 text-xs text-zinc-700 leading-relaxed bg-white border border-zinc-200 rounded-2xl p-3.5">
                {activeSite.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Interactive Reader Poll */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-3.5 space-y-2">
                <div className="text-xs font-bold text-zinc-900">{activeSite.pollQuestion}</div>
                <div className="space-y-1.5">
                  {activeSite.pollOptions.map((opt, idx) => {
                    const voted = pollVotes[activeSite.domain] === idx;
                    const basePct = [48, 33, 19][idx] ?? 30;
                    const hasVoted = pollVotes[activeSite.domain] !== undefined;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPollVotes((p) => ({ ...p, [activeSite.domain]: idx }))}
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between gap-2 ${
                          voted
                            ? 'bg-sky-50 border-sky-500 text-sky-900 font-semibold'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          {voted && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                          <span className="truncate">{opt}</span>
                        </span>
                        {hasVoted && (
                          <span className="font-mono-num text-[11px] text-zinc-500 shrink-0">
                            {voted ? basePct + 6 : basePct}%
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cross-Site Hyperlinks */}
              <div>
                <div className="text-xs font-bold text-zinc-800 mb-1.5">Похожие сайты в сети:</div>
                <div className="space-y-1.5">
                  {activeSite.relatedDomains.map((dom) => {
                    const rel = WEBSITES_CATALOG.find((s) => s.domain === dom);
                    if (!rel) return null;
                    return (
                      <button
                        key={dom}
                        type="button"
                        onClick={() => openSite(dom)}
                        className="w-full p-2.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-100 flex items-center justify-between gap-2 text-left"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-zinc-900 truncate">{rel.title}</div>
                          <div className="text-[10px] text-sky-700 font-mono-num truncate">
                            {rel.domain} · {rel.category}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
