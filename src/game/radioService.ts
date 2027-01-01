export interface RadioGenre {
  id: string;
  name: string;
  shortName: string;
  tag: string;
  gradient: string;
}

export interface RadioStation {
  id: string;
  name: string;
  url: string;
  genreId: string;
  country?: string;
  bitrate?: number;
}

export interface RadioStateSnapshot {
  playing: boolean;
  loading: boolean;
  genreId: string;
  genreName: string;
  stationName: string;
  stationIndex: number;
  stationsCount: number;
  volume: number;
  error: string | null;
}

export const RADIO_GENRES: RadioGenre[] = [
  { id: 'russian', name: 'Русские хиты FM', shortName: 'Русское', tag: 'russian', gradient: 'from-sky-600 to-indigo-950' },
  { id: 'hiphop', name: 'Хип-Хоп и Рэп', shortName: 'Хип-Хоп', tag: 'hiphop', gradient: 'from-amber-600 to-stone-950' },
  { id: 'rock', name: 'Рок и Метал', shortName: 'Рок', tag: 'rock', gradient: 'from-red-700 to-zinc-950' },
  { id: 'electronic', name: 'Электроника / Фонк', shortName: 'Электро', tag: 'electronic', gradient: 'from-fuchsia-700 to-slate-950' },
  { id: 'pop', name: 'Поп-музыка', shortName: 'Поп', tag: 'pop', gradient: 'from-rose-600 to-indigo-950' },
  { id: '80s', name: 'Ретро 80-е / 90-е', shortName: '80-е', tag: '80s', gradient: 'from-purple-700 to-zinc-950' },
  { id: 'jazz', name: 'Джаз и Чиллаут', shortName: 'Джаз', tag: 'jazz', gradient: 'from-teal-700 to-slate-950' },
];

// Verified live HTTPS port-443 MP3 (audio/mpeg) streams with fast startup
export const SEED_RADIO_STATIONS: Record<string, RadioStation[]> = {
  russian: [
    { id: 'ru_dfm', name: 'DFM Россия', url: 'https://dfm.hostingradio.ru/dfm128.mp3', genreId: 'russian', country: 'RU', bitrate: 128 },
    { id: 'ru_nashe', name: 'НАШЕ Радио', url: 'https://nashe1.hostingradio.ru/nashe-128.mp3', genreId: 'russian', country: 'RU', bitrate: 128 },
    { id: 'ru_max', name: 'Радио MAXIMUM', url: 'https://maximum.hostingradio.ru/maximum128.mp3', genreId: 'russian', country: 'RU', bitrate: 128 },
    { id: 'ru_zvezda', name: 'Радио Звезда', url: 'https://icecast-zvezda.mediacdn.ru/radio/zvezda/zvezda_128', genreId: 'russian', country: 'RU', bitrate: 128 },
    { id: 'ru_monte', name: 'Monte Carlo', url: 'https://montecarlo.hostingradio.ru/montecarlo128.mp3', genreId: 'russian', country: 'RU', bitrate: 128 },
  ],
  rock: [
    { id: 'rk_rockfm', name: 'Rock FM 95.2', url: 'https://nashe1.hostingradio.ru/rock-128.mp3', genreId: 'rock', country: 'RU', bitrate: 128 },
    { id: 'rk_max', name: 'Радио MAXIMUM', url: 'https://maximum.hostingradio.ru/maximum128.mp3', genreId: 'rock', country: 'RU', bitrate: 128 },
    { id: 'rk_ultra', name: 'Radio ULTRA', url: 'https://nashe1.hostingradio.ru/ultra-128.mp3', genreId: 'rock', country: 'RU', bitrate: 128 },
    { id: 'rk_nashe', name: 'НАШЕ Радио', url: 'https://nashe1.hostingradio.ru/nashe-128.mp3', genreId: 'rock', country: 'RU', bitrate: 128 },
    { id: 'rk_anon', name: 'Rock & Alt Mix FM', url: 'https://icecast.anon.fm/radio', genreId: 'rock', country: 'RU', bitrate: 128 },
  ],
  hiphop: [
    { id: 'hh_1', name: 'Hot 108 Jamz Hip-Hop', url: 'https://live.powerhitz.com/1power', genreId: 'hiphop', country: 'US', bitrate: 128 },
    { id: 'hh_dfm', name: 'DFM Urban & Beats', url: 'https://dfm.hostingradio.ru/dfm128.mp3', genreId: 'hiphop', country: 'RU', bitrate: 128 },
    { id: 'hh_3', name: 'Underground Hip-Hop FM', url: 'https://stream.zeno.fm/ivdufrl7q0quv', genreId: 'hiphop', country: 'US', bitrate: 128 },
  ],
  electronic: [
    { id: 'el_mix', name: 'Mixadance FM', url: 'https://stream.mixadance.fm/mixadance', genreId: 'electronic', country: 'RU', bitrate: 128 },
    { id: 'el_dfm', name: 'DFM Dance', url: 'https://dfm.hostingradio.ru/dfm128.mp3', genreId: 'electronic', country: 'RU', bitrate: 128 },
    { id: 'el_1', name: 'DanceWave! Club', url: 'https://dancewave.online/dance.mp3', genreId: 'electronic', country: 'HU', bitrate: 128 },
    { id: 'el_2', name: 'TechnoBase.FM', url: 'https://listener3.mp3.tb-group.fm/tb.mp3', genreId: 'electronic', country: 'DE', bitrate: 192 },
  ],
  pop: [
    { id: 'pp_dfm', name: 'DFM Хиты', url: 'https://dfm.hostingradio.ru/dfm128.mp3', genreId: 'pop', country: 'RU', bitrate: 128 },
    { id: 'pp_monte', name: 'Monte Carlo', url: 'https://montecarlo.hostingradio.ru/montecarlo128.mp3', genreId: 'pop', country: 'RU', bitrate: 128 },
    { id: 'pp_101', name: '101.RU Поп-Хиты', url: 'https://pub0201.101.ru/stream/trust/mp3/128/10', genreId: 'pop', country: 'RU', bitrate: 128 },
    { id: 'pp_1', name: 'Armisa Pop Hits', url: 'https://onair.armisa.it/listen/armisa/radio.mp3', genreId: 'pop', country: 'IT', bitrate: 128 },
  ],
  '80s': [
    { id: '80_heart', name: 'Heart 80s UK', url: 'https://media-ssl.musicradio.com/Heart80sMP3', genreId: '80s', country: 'UK', bitrate: 128 },
    { id: '80_101', name: '101.RU Дискотека', url: 'https://pub0201.101.ru/stream/trust/mp3/128/20', genreId: '80s', country: 'RU', bitrate: 128 },
    { id: '80_monte', name: 'Monte Carlo Classic', url: 'https://montecarlo.hostingradio.ru/montecarlo128.mp3', genreId: '80s', country: 'RU', bitrate: 128 },
  ],
  jazz: [
    { id: 'jz_ru', name: 'Radio JAZZ', url: 'https://nashe1.hostingradio.ru/jazz-128.mp3', genreId: 'jazz', country: 'RU', bitrate: 128 },
    { id: 'jz_relax', name: 'Relax FM Chillout', url: 'https://pub0201.101.ru/stream/trust/mp3/128/24', genreId: 'jazz', country: 'RU', bitrate: 128 },
    { id: 'jz_monte', name: 'Monte Carlo Lounge', url: 'https://montecarlo.hostingradio.ru/montecarlo128.mp3', genreId: 'jazz', country: 'RU', bitrate: 128 },
  ],
};

interface RadioBrowserRow {
  stationuuid?: string;
  name?: string;
  url_resolved?: string;
  url?: string;
  countrycode?: string;
  bitrate?: number;
}

const _fetchedGenres = new Set<string>();
const _stationCache: Record<string, RadioStation[]> = {};

for (const g of RADIO_GENRES) {
  _stationCache[g.id] = [...(SEED_RADIO_STATIONS[g.id] ?? [])];
}

export function getStationsForGenre(genreId: string): RadioStation[] {
  return _stationCache[genreId] ?? _stationCache.russian ?? [];
}

export async function fetchLiveRadioStationsForGenre(genreId: string): Promise<RadioStation[]> {
  const existing = getStationsForGenre(genreId);
  if (_fetchedGenres.has(genreId)) return existing;
  _fetchedGenres.add(genreId);

  const genre = RADIO_GENRES.find((g) => g.id === genreId);
  if (!genre || typeof fetch === 'undefined') return existing;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const url = `https://de1.api.radio-browser.info/json/stations/search?limit=8&tag=${encodeURIComponent(
      genre.tag
    )}&codec=MP3&is_https=true&lastcheckok=1&hidebroken=true&order=votes&reverse=true`;
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timer);
    if (!res.ok) return existing;

    const rows = (await res.json()) as RadioBrowserRow[];
    const seenUrls = new Set(existing.map((s) => s.url));
    const added: RadioStation[] = [];
    for (const row of rows) {
      const streamUrl = (row.url_resolved || row.url || '').trim();
      if (!streamUrl.startsWith('https://')) continue;
      try {
        if (new URL(streamUrl).port) continue;
      } catch {
        continue;
      }
      if (seenUrls.has(streamUrl)) continue;
      const cleanName = (row.name || 'FM Radio').trim().slice(0, 34);
      if (!cleanName) continue;
      seenUrls.add(streamUrl);
      added.push({
        id: row.stationuuid || `rb_${genreId}_${added.length}`,
        name: cleanName,
        url: streamUrl,
        genreId,
        country: row.countrycode || '',
        bitrate: row.bitrate || 128,
      });
    }
    if (added.length > 0) {
      _stationCache[genreId] = [...existing, ...added].slice(0, 12);
    }
  } catch {
    // Keep curated verified HTTPS streams if network is offline or slow
  }
  return getStationsForGenre(genreId);
}
