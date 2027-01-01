import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MapPin, Send, Smile } from 'lucide-react';
import { GameEngine } from '../../game/engine';
import { HudSnapshot } from '../../game/types';

interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

interface ChatThread {
  id: string;
  name: string;
  role: string;
  avatarColor: string;
  online: boolean;
  unread: number;
  messages: ChatMessage[];
}

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'boris',
    name: 'Дядя Борис',
    role: 'Гроув-Хайтс · Старший',
    avatarColor: 'bg-emerald-600',
    online: true,
    unread: 1,
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Здорово! Если нужно быстро перебраться через город — открывай Пальма Такси прямо в телефоне.',
        time: '12:15',
      },
    ],
  },
  {
    id: 'carlos',
    name: 'Карлос Гонщик',
    role: 'Бульвар Солнца · Стритрейсер',
    avatarColor: 'bg-orange-600',
    online: true,
    unread: 0,
    messages: [
      {
        id: 'c1',
        sender: 'them',
        text: 'Ты видел небоскрёбы в Нео-Сити Ист? Там самые широкие шоссе для максималки!',
        time: '13:40',
      },
    ],
  },
  {
    id: 'marina',
    name: 'Марина',
    role: 'Беверли-Вудс',
    avatarColor: 'bg-pink-600',
    online: true,
    unread: 1,
    messages: [
      {
        id: 'ma1',
        sender: 'them',
        text: 'Привет! Сфоткай свой новый лук на камеру телефона и погнали в бухту!',
        time: '14:05',
      },
    ],
  },
  {
    id: 'sam',
    name: 'Механик Сэм',
    role: 'Автосервис и Тюнинг',
    avatarColor: 'bg-sky-600',
    online: false,
    unread: 0,
    messages: [
      {
        id: 's1',
        sender: 'them',
        text: 'Если помнёшь бампер или задымит мотор — звони мне через Телефон ($150, всё поправим).',
        time: '11:20',
      },
    ],
  },
  {
    id: 'news_ch',
    name: 'Новости Лос-Пальма',
    role: 'Официальный канал',
    avatarColor: 'bg-red-600',
    online: true,
    unread: 0,
    messages: [
      {
        id: 'n1',
        sender: 'them',
        text: 'Сегодня трафик на Бульваре плотный. В магазинах одежды обновили коллекции!',
        time: '09:00',
      },
    ],
  },
];

const QUICK_EMOJIS = ['👋', '🔥', '🚕', '💰', '😎', '🏎️', '👍', '🌆'];
const MSG_STORAGE_KEY = 'lospalma_messenger_v2';

function loadThreads(): ChatThread[] {
  try {
    const raw = localStorage.getItem(MSG_STORAGE_KEY);
    if (!raw) return INITIAL_THREADS;
    const parsed = JSON.parse(raw) as ChatThread[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_THREADS;
  } catch {
    return INITIAL_THREADS;
  }
}

function buildSmartReply(threadId: string, text: string, hud: HudSnapshot): string {
  const low = text.toLowerCase();
  if (low.includes('где ты') || low.includes('локац')) {
    return `Я сейчас недалеко от центра! А ты вижу в районе «${hud.district}».`;
  }
  if (low.includes('денег') || low.includes('кэш') || low.includes('бабл')) {
    return `У тебя на счету $${hud.cash}. Хочешь заработать — бери миссию через телефон или в городе!`;
  }
  if (low.includes('такси') || low.includes('ехать')) {
    return 'Открывай «Пальма Такси» в меню, жми точку на карте и через пару секунд машина доставит!';
  }
  if (low.includes('полиц') || low.includes('коп') || low.includes('розыск')) {
    return hud.wantedLevel > 0
      ? `Осторожно, у тебя ${hud.wantedLevel} зв. розыска! Позвони адвокату (555-0112), он снимет ориентировку.`
      : 'Сейчас всё тихо, розыска нет. Можешь спокойно кататься по острову.';
  }
  if (low.includes('привет') || low.includes('здорова') || low.includes('как дел')) {
    return `Привет! В «${hud.district}» сейчас ${hud.gameTimeStr}, отличная погода для дел!`;
  }

  const perThread: Record<string, string[]> = {
    boris: [
      `Понял тебя. В районе «${hud.district}» сейчас всё под контролем.`,
      'Заезжай в Гроув-Хайтс или посмотри задания в телефоне.',
      'Красава, держи связь в мессенджере!',
    ],
    carlos: [
      'Топ! Пробовал спорткар или нитро на шоссе в Нео-Сити Ист?',
      'Зацени мой новый клип в PalmaTok, вчера сняли дрифт у пляжа!',
      'Если тачка дымит — Механик Сэм всегда на трубке.',
    ],
    marina: [
      'Класс! Мне очень нравится вид на океан с пирса Санта-Пальма.',
      'Ты уже заходил в бутик за новым костюмом или в барбершоп?',
      'Пиши ещё, я почти всегда онлайн!',
    ],
    sam: [
      'Запомнил! Запчасти для любой тачки есть на складе 24/7.',
      'Совет от механика: береги передний бампер, на высокой скорости удар жёсткий.',
    ],
    news_ch: [
      'Спасибо за обращение в редакцию! Подробнее читайте в браузере на los-palma-news.lp.',
      'Сводка принята. Передадим в ближайший выпуск новостей острова.',
    ],
  };

  const pool = perThread[threadId] ?? ['Понял, до связи!'];
  return pool[Math.floor(Math.random() * pool.length)];
}

interface MessengerAppProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  hud: HudSnapshot;
}

export const MessengerApp: React.FC<MessengerAppProps> = ({ engineRef, hud }) => {
  const [threads, setThreads] = useState<ChatThread[]>(() => loadThreads());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [typingId, setTypingId] = useState<string | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(MSG_STORAGE_KEY, JSON.stringify(threads));
    } catch {
      // ignore
    }
  }, [threads]);

  const activeThread = threads.find((t) => t.id === activeId) ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, typingId]);

  const openThread = (id: string) => {
    setActiveId(id);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  };

  const sendMessage = (customText?: string) => {
    if (!activeThread) return;
    const text = (customText ?? draft).trim();
    if (!text) return;

    const myMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'me',
      text,
      time: hud.gameTimeStr,
    };

    const targetId = activeThread.id;
    setThreads((prev) =>
      prev.map((t) => (t.id === targetId ? { ...t, messages: [...t.messages, myMsg] } : t))
    );
    if (!customText) setDraft('');
    setShowEmoji(false);
    engineRef.current?.getAudio().playMessagePop();

    setTypingId(targetId);
    window.setTimeout(() => {
      const replyText = buildSmartReply(targetId, text, hud);
      const replyMsg: ChatMessage = {
        id: `b_${Date.now()}`,
        sender: 'them',
        text: replyText,
        time: hud.gameTimeStr,
      };
      setThreads((prev) =>
        prev.map((t) => (t.id === targetId ? { ...t, messages: [...t.messages, replyMsg] } : t))
      );
      setTypingId(null);
      engineRef.current?.getAudio().playMessagePop();
    }, 850);
  };

  if (!activeThread) {
    return (
      <div className="h-full bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="text-base font-bold">PalmaGram</div>
            <div className="text-[11px] text-zinc-400">Мессенджер острова Лос-Пальма</div>
          </div>
          <span className="text-xs text-sky-400 font-semibold">{threads.length} чатов</span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto phone-scroll divide-y divide-white/5">
          {threads.map((t) => {
            const last = t.messages[t.messages.length - 1];
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => openThread(t.id)}
                className="w-full px-3.5 py-3 flex items-center gap-3 hover:bg-zinc-900 text-left transition-colors"
              >
                <div className={`w-11 h-11 rounded-full ${t.avatarColor} text-white font-bold flex items-center justify-center shrink-0`}>
                  {t.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white truncate">{t.name}</span>
                    <span className="text-[10px] text-zinc-500 font-mono-num shrink-0">{last?.time}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span className="text-xs text-zinc-400 truncate">
                      {last?.sender === 'me' ? 'Вы: ' : ''}
                      {last?.text}
                    </span>
                    {t.unread > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-sky-500 text-[10px] font-bold text-white flex items-center justify-center shrink-0">
                        {t.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-zinc-950 text-zinc-100 flex flex-col phone-selectable">
      {/* Chat Top Bar */}
      <div className="px-2.5 py-2 border-b border-white/10 bg-zinc-900 flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setActiveId(null)}
          className="w-9 h-9 rounded-full hover:bg-zinc-800 flex items-center justify-center text-zinc-200"
          aria-label="Назад к чатам"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className={`w-9 h-9 rounded-full ${activeThread.avatarColor} text-white font-bold text-sm flex items-center justify-center shrink-0`}>
          {activeThread.name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold truncate">{activeThread.name}</div>
          <div className="text-[10px] text-sky-400 truncate">
            {typingId === activeThread.id
              ? 'печатает...'
              : activeThread.online
              ? 'в сети'
              : activeThread.role}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            sendMessage(`Моя локация: ${hud.district} (${Math.round(hud.playerX)}, ${Math.round(hud.playerZ)})`)
          }
          className="px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] font-semibold text-sky-300 flex items-center gap-1 shrink-0"
          title="Отправить свою геопозицию"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>GPS</span>
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2 bg-zinc-950">
        {activeThread.messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[82%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                m.sender === 'me'
                  ? 'bg-sky-600 text-white rounded-br-sm'
                  : 'bg-zinc-800 text-zinc-100 rounded-bl-sm'
              }`}
            >
              <div>{m.text}</div>
              <div className="text-[9px] opacity-65 text-right mt-0.5 font-mono-num">{m.time}</div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {showEmoji && (
        <div className="px-3 py-2 bg-zinc-900 border-t border-white/10 flex items-center justify-between gap-1 shrink-0">
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => setDraft((d) => d + em)}
              className="text-lg w-8 h-8 rounded-lg hover:bg-zinc-800 flex items-center justify-center"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="p-2 border-t border-white/10 bg-zinc-900 flex items-center gap-1.5 shrink-0"
      >
        <button
          type="button"
          onClick={() => setShowEmoji((v) => !v)}
          className="w-9 h-9 rounded-full hover:bg-zinc-800 text-zinc-400 flex items-center justify-center shrink-0"
          aria-label="Смайлы"
        >
          <Smile className="w-5 h-5" />
        </button>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Сообщение..."
          className="flex-1 min-w-0 h-9 px-3 rounded-full bg-zinc-800 text-xs text-white outline-none placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="w-9 h-9 rounded-full bg-sky-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white flex items-center justify-center shrink-0"
          aria-label="Отправить"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
