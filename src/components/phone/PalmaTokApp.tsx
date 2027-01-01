import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircle,
  Music,
  Send,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameEngine } from '../../game/engine';

interface TokVideo {
  id: string;
  author: string;
  handle: string;
  caption: string;
  trackName: string;
  likes: number;
  scene: 'drift' | 'neon' | 'sunset' | 'catdj' | 'beach' | 'chase' | 'villa' | 'food';
  comments: { user: string; text: string }[];
}

const TOK_FEED: TokVideo[] = [
  {
    id: 'v1',
    author: 'Карлос Дрифт',
    handle: '@carlos_drift',
    caption: 'Ночной проезд по Бульвару Солнца на нитро! #лоспальма #дрифт',
    trackName: 'Night Drift Bass — Remix',
    likes: 14200,
    scene: 'drift',
    comments: [
      { user: 'борис_77', text: 'Вошёл в поворот как бог!' },
      { user: 'марина_бл', text: 'Огонь 🔥' },
    ],
  },
  {
    id: 'v2',
    author: 'Нео-Сити Live',
    handle: '@neocity_view',
    caption: 'Вид с 30 этажа небоскрёба Нео-Сити Ист в полночь 🌆',
    trackName: 'Synthwave Закат',
    likes: 28900,
    scene: 'neon',
    comments: [{ user: 'илья_фото', text: 'Лучший район острова!' }],
  },
  {
    id: 'v3',
    author: 'DJ Котейка',
    handle: '@cat_beats',
    caption: 'Когда поставил в плеер свой любимый бит 🎧🐈',
    trackName: 'Grove Street Funk',
    likes: 53400,
    scene: 'catdj',
    comments: [{ user: 'алиса', text: 'Этот кот качает весь город 😂' }],
  },
  {
    id: 'v4',
    author: 'Санта-Пальма Тревел',
    handle: '@beach_palma',
    caption: 'Золотой закат у деревянного пирса и тёплый океан 🌊',
    trackName: 'Ocean Lo-Fi Wave',
    likes: 19400,
    scene: 'sunset',
    comments: [{ user: 'турист_1', text: 'Вызываю такси прямо туда!' }],
  },
  {
    id: 'v5',
    author: 'Патранташ ТВ',
    handle: '@police_watch',
    caption: 'Погоня 4 звёзды на перекрёстке: ОМОН перекрыл мост!',
    trackName: 'Сирена & Бас',
    likes: 31100,
    scene: 'chase',
    comments: [{ user: 'адвокат', text: 'Звоните 555-0112 если что 😎' }],
  },
  {
    id: 'v6',
    author: 'Беверли Риелт',
    handle: '@beverly_lux',
    caption: 'Рум-тур по белой вилле за $2.4M с бассейном',
    trackName: 'Luxury Lounge',
    likes: 11800,
    scene: 'villa',
    comments: [{ user: 'мечтатель', text: 'Когда накоплю на кликере...' }],
  },
  {
    id: 'v7',
    author: 'Шеф Арам',
    handle: '@shaurma_king',
    caption: 'Сочная шаурма на углях в центре Лос-Пальма за 3 минуты!',
    trackName: 'Grill Beat 120BPM',
    likes: 22600,
    scene: 'food',
    comments: [{ user: 'таксист_pro', text: 'Лучший перекус между заказами!' }],
  },
  {
    id: 'v8',
    author: 'Сёрф Клуб',
    handle: '@surf_bay',
    caption: 'Утренние волны в бухте Санта-Пальма — погнали катать!',
    trackName: 'Beach Chill Acoustic',
    likes: 16500,
    scene: 'beach',
    comments: [{ user: 'костя_сёрф', text: 'Вода +24, кайф!' }],
  },
];

export const PalmaTokApp: React.FC<{ engineRef: React.MutableRefObject<GameEngine | null> }> = ({
  engineRef,
}) => {
  const [idx, setIdx] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [soundOn, setSoundOn] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [customComments, setCustomComments] = useState<Record<string, { user: string; text: string }[]>>({});
  const [draftComment, setDraftComment] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const video = TOK_FEED[idx];
  const liked = Boolean(likedIds[video.id]);
  const allComments = [...video.comments, ...(customComments[video.id] ?? [])];

  useEffect(() => {
    const audio = engineRef.current?.getAudio();
    if (!audio) return;
    const genres = ['electronic', 'hiphop', 'rock', 'pop', 'jazz', '80s'];
    if (soundOn) {
      audio.setRadioVolume(0.5);
      audio.startRadio(genres[idx % genres.length], 0);
    } else {
      audio.stopRadio();
    }
    return () => audio.stopRadio();
  }, [soundOn, idx, engineRef]);

  // Procedural animated short-video canvas renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    const render = () => {
      t += 0.04;
      const w = canvas.width;
      const h = canvas.height;

      // Dynamic background gradient per scene
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (video.scene === 'neon' || video.scene === 'chase') {
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(0.6, '#311042');
        grad.addColorStop(1, '#09090b');
      } else if (video.scene === 'sunset' || video.scene === 'beach') {
        grad.addColorStop(0, '#7c2d12');
        grad.addColorStop(0.55, '#f97316');
        grad.addColorStop(1, '#0c4a6e');
      } else if (video.scene === 'catdj' || video.scene === 'food') {
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(1, '#be185d');
      } else {
        grad.addColorStop(0, '#18181b');
        grad.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated scene elements
      if (video.scene === 'drift' || video.scene === 'chase') {
        // Moving highway lines
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, h * 0.56, w, h * 0.44);
        ctx.fillStyle = '#facc15';
        for (let i = 0; i < 6; i++) {
          const y = h * 0.58 + ((i * 36 + t * 140) % (h * 0.44));
          ctx.fillRect(w * 0.49, y, 4, 18);
        }
        // Car silhouette + headlights
        const carX = w * 0.5 + Math.sin(t * 2.2) * 38;
        ctx.fillStyle = video.scene === 'chase' ? '#111827' : '#ef4444';
        ctx.fillRect(carX - 32, h * 0.72, 64, 30);
        ctx.fillStyle = video.scene === 'chase' && Math.floor(t * 8) % 2 === 0 ? '#3b82f6' : '#f43f5e';
        ctx.fillRect(carX - 18, h * 0.69, 36, 7);
      } else if (video.scene === 'neon' || video.scene === 'villa') {
        for (let i = 0; i < 7; i++) {
          const bx = i * 48 + 6;
          const bh = 120 + ((i * 53) % 130);
          ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#0f172a';
          ctx.fillRect(bx, h * 0.76 - bh, 38, bh);
          ctx.fillStyle = '#38bdf8';
          for (let wy = h * 0.78 - bh; wy < h * 0.72; wy += 16) {
            if ((Math.floor(t * 2) + i + wy) % 3 !== 0) ctx.fillRect(bx + 6, wy, 8, 8);
            ctx.fillRect(bx + 22, wy, 8, 8);
          }
        }
      } else if (video.scene === 'sunset' || video.scene === 'beach') {
        // Sun & animated ocean waves
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.42 + Math.sin(t * 0.6) * 5, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(0, h * 0.55, w, h * 0.45);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        for (let r = 0; r < 5; r++) {
          const ry = h * 0.6 + r * 26;
          ctx.beginPath();
          ctx.moveTo(20 + Math.sin(t * 2 + r) * 14, ry);
          ctx.lineTo(w - 20 + Math.cos(t * 2 + r) * 14, ry);
          ctx.stroke();
        }
      } else {
        // Pulsing beat circles & character card
        const pulse = 52 + Math.sin(t * 5) * 12;
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.44, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = 'bold 48px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(video.scene === 'catdj' ? '🎧🐱' : '🌯🔥', w * 0.5, h * 0.47);
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [video]);

  const addComment = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = draftComment.trim();
    if (!txt) return;
    setCustomComments((p) => ({
      ...p,
      [video.id]: [...(p[video.id] ?? []), { user: 'Вы', text: txt }],
    }));
    setDraftComment('');
  };

  return (
    <div className="h-full bg-black text-white relative overflow-hidden flex flex-col">
      <canvas ref={canvasRef} width={300} height={520} className="absolute inset-0 w-full h-full object-cover" />

      {/* Top Overlay */}
      <div className="relative z-10 px-3.5 pt-3 flex items-center justify-between">
        <span className="text-sm font-bold tracking-wide drop-shadow">PalmaTok · Рекомендации</span>
        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          className="w-9 h-9 rounded-full bg-black/50 border border-white/20 flex items-center justify-center"
          aria-label="Звук"
        >
          {soundOn ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Right Action Column */}
      <div className="relative z-10 flex-1 flex items-end justify-between p-3.5 bg-gradient-to-t from-black/85 via-transparent to-transparent">
        <div className="min-w-0 pr-3 space-y-1.5">
          <div className="text-sm font-bold">{video.author}</div>
          <div className="text-[11px] text-zinc-300">{video.handle}</div>
          <p className="text-xs leading-snug text-zinc-100">{video.caption}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-amber-300">
            <Music className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{video.trackName}</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 shrink-0 pb-1">
          <button
            type="button"
            onClick={() => setLikedIds((p) => ({ ...p, [video.id]: !p[video.id] }))}
            className="flex flex-col items-center gap-0.5"
          >
            <div className="w-11 h-11 rounded-full bg-black/45 border border-white/20 flex items-center justify-center">
              <Heart className={`w-5 h-5 ${liked ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
            </div>
            <span className="text-[10px] font-mono-num">{(video.likes + (liked ? 1 : 0)).toLocaleString()}</span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((v) => !v)}
            className="flex flex-col items-center gap-0.5"
          >
            <div className="w-11 h-11 rounded-full bg-black/45 border border-white/20 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono-num">{allComments.length}</span>
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.showToast('Ссылка на клип PalmaTok скопирована!')}
            className="w-11 h-11 rounded-full bg-black/45 border border-white/20 flex items-center justify-center"
            aria-label="Поделиться"
          >
            <Share2 className="w-5 h-5" />
          </button>

          <div className="flex flex-col gap-1 pt-1">
            <button
              type="button"
              onClick={() => {
                setCommentsOpen(false);
                setIdx((i) => (i - 1 + TOK_FEED.length) % TOK_FEED.length);
              }}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              aria-label="Предыдущее видео"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCommentsOpen(false);
                setIdx((i) => (i + 1) % TOK_FEED.length);
              }}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              aria-label="Следующее видео"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Comments Drawer */}
      {commentsOpen && (
        <div className="absolute inset-x-0 bottom-0 z-20 h-[58%] bg-zinc-950/95 border-t border-white/15 rounded-t-3xl flex flex-col phone-selectable">
          <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs font-bold">
            <span>Комментарии ({allComments.length})</span>
            <button type="button" onClick={() => setCommentsOpen(false)} className="text-zinc-400">
              Закрыть
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2">
            {allComments.map((c, i) => (
              <div key={i} className="text-xs bg-zinc-900 rounded-xl p-2">
                <span className="font-bold text-amber-400">{c.user}: </span>
                <span className="text-zinc-200">{c.text}</span>
              </div>
            ))}
          </div>
          <form onSubmit={addComment} className="p-2 border-t border-white/10 flex gap-1.5">
            <input
              type="text"
              value={draftComment}
              onChange={(e) => setDraftComment(e.target.value)}
              placeholder="Написать комментарий..."
              className="flex-1 min-w-0 h-9 px-3 rounded-full bg-zinc-800 text-xs outline-none"
            />
            <button
              type="submit"
              className="w-9 h-9 rounded-full bg-rose-600 flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
