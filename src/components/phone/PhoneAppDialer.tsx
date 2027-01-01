import React, { useEffect, useState } from 'react';
import {
  Car,
  Delete,
  History,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  ShieldCheck,
  User,
  Users,
  Volume2,
  Wrench,
  HeartPulse,
  Briefcase,
} from 'lucide-react';
import { GameEngine } from '../../game/engine';
import { HudSnapshot } from '../../game/types';

interface ContactItem {
  id: string;
  name: string;
  role: string;
  phone: string;
  service?: 'ambulance' | 'lawyer' | 'mechanic' | 'mission' | 'taxi';
  quote: string;
  color: string;
}

const CONTACTS: ContactItem[] = [
  {
    id: 'taxi',
    name: 'Пальма Такси 24/7',
    role: 'Быстрая подача авто по карте',
    phone: '555-0100',
    service: 'taxi',
    quote: 'Пальма Такси на линии! Открываю карту выбора маршрута.',
    color: 'bg-amber-500',
  },
  {
    id: 'ambulance',
    name: 'Скорая помощь 103',
    role: 'Лечение до 100% HP ($120)',
    phone: '103',
    service: 'ambulance',
    quote: 'Скорая 103 выехала на ваши координаты!',
    color: 'bg-rose-600',
  },
  {
    id: 'mechanic',
    name: 'Механик Сэм (СТО)',
    role: 'Починка машины на месте ($150)',
    phone: '555-0144',
    service: 'mechanic',
    quote: 'Сейчас подварим кузов и заведём мотор как с завода!',
    color: 'bg-sky-600',
  },
  {
    id: 'lawyer',
    name: 'Адвокат Виктор',
    role: 'Снять все звёзды розыска ($350)',
    phone: '555-0112',
    service: 'lawyer',
    quote: 'Алло? Я уже звоню комиссару, ориентировку уберут.',
    color: 'bg-indigo-600',
  },
  {
    id: 'boss',
    name: 'Диспетчер Дел',
    role: 'Запустить следующее задание',
    phone: '555-0199',
    service: 'mission',
    quote: 'Есть свежая работа в городе! Отмечаю точку на радаре.',
    color: 'bg-emerald-600',
  },
  {
    id: 'boris',
    name: 'Дядя Борис',
    role: 'Старый друг из Гроув-Хайтс',
    phone: '555-0107',
    quote: 'Здорово! Заглядывай в Гроув-Хайтс, на районе всё ровно.',
    color: 'bg-emerald-700',
  },
  {
    id: 'carlos',
    name: 'Карлос Гонщик',
    role: 'Стритрейсер с Бульвара Солнца',
    phone: '555-0123',
    quote: 'Ночью собираемся на прямом шоссе в Нео-Сити. Бери нитро!',
    color: 'bg-orange-600',
  },
  {
    id: 'marina',
    name: 'Марина Бэйсайд',
    role: 'Дизайнер из Беверли-Вудс',
    phone: '555-0155',
    quote: 'Привет! Посмотри новые закаты у деревянного пирса.',
    color: 'bg-pink-600',
  },
];

interface CallRecord {
  id: string;
  name: string;
  phone: string;
  time: string;
  note: string;
}

interface PhoneAppDialerProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  hud: HudSnapshot;
  onOpenTaxi: () => void;
}

export const PhoneAppDialer: React.FC<PhoneAppDialerProps> = ({ engineRef, hud, onOpenTaxi }) => {
  const [tab, setTab] = useState<'contacts' | 'keypad' | 'recent'>('contacts');
  const [digits, setDigits] = useState('');
  const [activeCall, setActiveCall] = useState<{
    name: string;
    phone: string;
    status: string;
    reply: string;
    seconds: number;
    muted: boolean;
    speaker: boolean;
  } | null>(null);
  const [recents, setRecents] = useState<CallRecord[]>([
    { id: 'r1', name: 'Пальма Такси 24/7', phone: '555-0100', time: '14:10', note: 'Исходящий' },
    { id: 'r2', name: 'Механик Сэм (СТО)', phone: '555-0144', time: '12:45', note: 'Исходящий' },
  ]);

  useEffect(() => {
    if (!activeCall) return;
    const t = window.setInterval(() => {
      setActiveCall((prev) => (prev ? { ...prev, seconds: prev.seconds + 1 } : null));
    }, 1000);
    return () => clearInterval(t);
  }, [activeCall?.name, activeCall?.phone]);

  useEffect(() => {
    return () => {
      engineRef.current?.getAudio().stopRingtone();
    };
  }, [engineRef]);

  const startCall = (contactOrNumber: ContactItem | string) => {
    const audio = engineRef.current?.getAudio();
    const matched =
      typeof contactOrNumber === 'string'
        ? CONTACTS.find((c) => c.phone.replace(/\D/g, '') === contactOrNumber.replace(/\D/g, ''))
        : contactOrNumber;

    const name = matched ? matched.name : `Номер ${contactOrNumber}`;
    const phone = matched ? matched.phone : String(contactOrNumber);

    setRecents((prev) => [
      { id: String(Date.now()), name, phone, time: hud.gameTimeStr, note: 'Исходящий' },
      ...prev.slice(0, 14),
    ]);

    audio?.startRingtone();
    setActiveCall({
      name,
      phone,
      status: 'Соединение...',
      reply: 'Идут гудки...',
      seconds: 0,
      muted: false,
      speaker: false,
    });

    window.setTimeout(() => {
      audio?.stopRingtone();
      let reply = matched?.quote ?? 'Абонент временно недоступен, оставьте сообщение в PalmaGram.';
      if (matched?.service === 'taxi') {
        setActiveCall((prev) =>
          prev ? { ...prev, status: 'На связи', reply: matched.quote } : null
        );
        window.setTimeout(() => {
          setActiveCall(null);
          onOpenTaxi();
        }, 900);
        return;
      }
      if (matched?.service && engineRef.current) {
        const res = engineRef.current.phoneServiceCall(matched.service);
        reply = res.message;
      }
      audio?.speakRussian(reply);
      setActiveCall((prev) => (prev ? { ...prev, status: 'Разговор', reply } : null));
    }, 1150);
  };

  const endCall = () => {
    engineRef.current?.getAudio().stopRingtone();
    setActiveCall(null);
  };

  const pressDigit = (d: string) => {
    engineRef.current?.getAudio().playDtmf(d);
    setDigits((prev) => (prev.length < 14 ? prev + d : prev));
  };

  if (activeCall) {
    const mm = String(Math.floor(activeCall.seconds / 60)).padStart(2, '0');
    const ss = String(activeCall.seconds % 60).padStart(2, '0');
    return (
      <div className="h-full bg-gradient-to-b from-slate-900 via-zinc-950 to-black text-white flex flex-col justify-between p-5">
        <div className="text-center pt-6">
          <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-400/40 mx-auto flex items-center justify-center mb-4">
            <PhoneCall className="w-9 h-9 text-emerald-400" />
          </div>
          <h2 className="text-lg font-bold">{activeCall.name}</h2>
          <p className="text-xs text-zinc-400 font-mono-num mt-0.5">{activeCall.phone}</p>
          <p className="text-xs text-emerald-400 font-medium mt-2 font-mono-num">
            {activeCall.status} · {mm}:{ss}
          </p>
        </div>

        <div className="bg-zinc-900/90 border border-white/10 rounded-2xl p-3.5 text-center text-xs text-zinc-200 leading-relaxed">
          «{activeCall.reply}»
        </div>

        <div className="flex flex-col items-center gap-5 pb-4">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveCall((p) => (p ? { ...p, muted: !p.muted } : null))}
              className={`w-12 h-12 rounded-full flex items-center justify-center border ${
                activeCall.muted ? 'bg-white text-zinc-900 border-white' : 'bg-zinc-800 text-zinc-200 border-white/10'
              }`}
              aria-label="Микрофон"
            >
              {activeCall.muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveCall((p) => (p ? { ...p, speaker: !p.speaker } : null))}
              className={`w-12 h-12 rounded-full flex items-center justify-center border ${
                activeCall.speaker ? 'bg-white text-zinc-900 border-white' : 'bg-zinc-800 text-zinc-200 border-white/10'
              }`}
              aria-label="Громкая связь"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
          <button
            type="button"
            onClick={endCall}
            className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg active:scale-95"
            aria-label="Сбросить вызов"
          >
            <PhoneOff className="w-7 h-7" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-zinc-950 text-zinc-100 flex flex-col">
      <div className="px-4 pt-3 pb-2 border-b border-white/10 flex items-center justify-between">
        <span className="text-base font-bold">Телефон</span>
        <span className="text-xs text-emerald-400 font-mono-num">${hud.cash}</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll">
        {tab === 'contacts' && (
          <div className="p-2.5 space-y-1.5">
            {CONTACTS.map((c) => {
              const Icon =
                c.service === 'taxi'
                  ? Car
                  : c.service === 'ambulance'
                  ? HeartPulse
                  : c.service === 'mechanic'
                  ? Wrench
                  : c.service === 'lawyer'
                  ? ShieldCheck
                  : c.service === 'mission'
                  ? Briefcase
                  : User;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => startCall(c)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/5 text-left active:scale-[0.98] transition-transform"
                >
                  <div className={`w-10 h-10 rounded-full ${c.color} flex items-center justify-center text-white shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">{c.name}</div>
                    <div className="text-[11px] text-zinc-400 truncate">{c.role}</div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'keypad' && (
          <div className="p-4 flex flex-col items-center justify-between h-full">
            <div className="w-full py-3 flex items-center justify-center gap-2 min-h-[52px]">
              <span className="text-2xl font-bold tracking-widest font-mono-num text-white truncate">
                {digits || 'Введите номер'}
              </span>
              {digits && (
                <button
                  type="button"
                  onClick={() => setDigits((d) => d.slice(0, -1))}
                  className="p-2 text-zinc-400 hover:text-white"
                  aria-label="Стереть цифру"
                >
                  <Delete className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 w-full max-w-[260px]">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => pressDigit(k)}
                  className="h-14 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-xl font-semibold font-mono-num flex items-center justify-center active:scale-95 transition-transform"
                >
                  {k}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!digits}
              onClick={() => digits && startCall(digits)}
              className="mt-3 w-16 h-14 rounded-full bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-bold flex items-center justify-center shadow-lg active:scale-95"
              aria-label="Позвонить"
            >
              <Phone className="w-6 h-6" />
            </button>
          </div>
        )}

        {tab === 'recent' && (
          <div className="p-2.5 space-y-1.5">
            {recents.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => startCall(r.phone)}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-zinc-900/80 border border-white/5 text-left"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{r.name}</div>
                  <div className="text-[11px] text-zinc-400">
                    {r.note} · {r.phone}
                  </div>
                </div>
                <span className="text-xs text-zinc-400 font-mono-num shrink-0">{r.time}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 border-t border-white/10 bg-zinc-900/95 shrink-0">
        <button
          type="button"
          onClick={() => setTab('contacts')}
          className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] ${
            tab === 'contacts' ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Контакты</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('keypad')}
          className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] ${
            tab === 'keypad' ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <Phone className="w-4 h-4" />
          <span>Клавиши</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('recent')}
          className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] ${
            tab === 'recent' ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Журнал</span>
        </button>
      </div>
    </div>
  );
};
