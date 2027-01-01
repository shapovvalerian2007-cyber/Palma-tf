export type StorySpeaker = 'narrator' | 'jimmy' | 'mark' | 'agent' | 'viktor';
export type StoryMood = 'calm' | 'tense' | 'reveal' | 'raid' | 'sad' | 'hope';
export type InitialChoice = 'invest' | 'legal_only' | 'refuse_investigate';
export type PostRaidChoice = 'cooperate' | 'flee' | 'help_mark';
export type EndingId = 'truth_reconciliation' | 'betrayal' | 'unanswered_departure';

export interface StoryCameraShot {
  /** Offset from scene anchor (x, y, z) for camera position */
  camOffset: [number, number, number];
  /** Offset from scene anchor (x, y, z) for camera look target */
  lookOffset: [number, number, number];
  /** Slow camera drift velocity during this line (units/sec) */
  drift?: [number, number, number];
  fov?: number;
}

export interface StoryChoiceOption {
  id: string;
  label: string;
  subtitle: string;
  cost?: number;
  tone: 'trust' | 'caution' | 'defy' | 'law' | 'flee';
  trustDelta?: number;
  riskDelta?: number;
  evidenceDelta?: number;
}

export interface CutsceneLine {
  speaker: StorySpeaker;
  speakerName: string;
  text: string;
  mood?: StoryMood;
  timeOfDay?: 'day' | 'sunset' | 'night';
  weather?: 'clear' | 'foggy' | 'rain';
  camera: StoryCameraShot;
  /** Optional interactive choice shown after this line finishes typing */
  choices?: StoryChoiceOption[];
}

export interface CutsceneScene {
  id: string;
  chapterTitle: string;
  chapterLabel: string;
  /** World coordinates where actors stand and camera orbits */
  anchorX: number;
  anchorZ: number;
  /** Which NPC actors appear next to Jimmy */
  actors: ('mark' | 'agent' | 'viktor')[];
  /** Optional forced time of day while scene plays */
  timeOfDay?: 'day' | 'sunset' | 'night';
  weather?: 'clear' | 'foggy' | 'rain';
  lines: CutsceneLine[];
}

export interface PassiveTaskDef {
  id: string;
  title: string;
  description: string;
  x: number;
  z: number;
  reward: number;
  voiceSpeaker: StorySpeaker;
  voiceLine: string;
  trustDelta?: number;
  riskDelta?: number;
  evidenceDelta?: number;
}

export interface StoryState {
  started: boolean;
  chapter: number; // 0 = not started, 1..5 active, 6 = completed
  step: number;
  initialChoice: InitialChoice | null;
  confessionTone: string | null;
  postRaidChoice: PostRaidChoice | null;
  trustMark: number; // -4..+4
  legalRisk: number; // 0..5
  evidenceFound: number; // 0..5
  ending: EndingId | null;
  passiveCompleted: string[];
  trackedPassiveId: string | null;
  choicesSummary: string[];
}

export interface StoryHudSnapshot {
  started: boolean;
  chapter: number;
  chapterTitle: string;
  objectiveText: string;
  targetX: number;
  targetZ: number;
  distance: number;
  trustMark: number;
  legalRisk: number;
  evidenceFound: number;
  initialChoice: InitialChoice | null;
  postRaidChoice: PostRaidChoice | null;
  ending: EndingId | null;
  endingTitle: string | null;
  endingSummary: string | null;
  passiveCompleted: string[];
  trackedPassiveId: string | null;
  choicesSummary: string[];
}

export interface ActiveCutsceneSnapshot {
  sceneId: string;
  chapterLabel: string;
  chapterTitle: string;
  lineIndex: number;
  totalLines: number;
  speaker: StorySpeaker;
  speakerName: string;
  text: string;
  mood: StoryMood;
  choices: StoryChoiceOption[] | null;
}

export const STORY_SPEAKER_COLORS: Record<StorySpeaker, string> = {
  narrator: '#cbd5e1',
  jimmy: '#38bdf8',
  mark: '#f59e0b',
  agent: '#60a5fa',
  viktor: '#f87171',
};

export const STORY_STORAGE_KEY = 'lospalma_story_v1';

export const CAR_WASH_POS = { x: -140, z: 0 };
export const MOTEL_POS = { x: -96, z: 78 };
export const BANK_POS = { x: -16, z: -30 };
export const OFFICE_POS = { x: 16, z: -78 };
export const WAREHOUSE_POS = { x: -140, z: -78 };
export const SOUTH_HIDEOUT_POS = { x: 80, z: 682 };
export const PORT_POS = { x: 224, z: 165 };
export const PIER_POS = { x: 0, z: 242 };
export const GROVE_POS = { x: 64, z: 24 };
export const PAWNSHOP_POS = { x: 170, z: 526 };

export const PASSIVE_TASKS: PassiveTaskDef[] = [
  {
    id: 'youtube_promo',
    title: 'Ролик для YouTube',
    description: 'Запишите короткий обзор кроссовок на закате у пирса Санта-Пальма для подписчиков из Техаса.',
    x: PIER_POS.x,
    z: PIER_POS.z,
    reward: 260,
    voiceSpeaker: 'jimmy',
    voiceLine: 'Ребят, привет из солнечного Лос-Пальма! Пока здесь непросто, но новая партия кроссовок уже на подходе.',
    riskDelta: -1,
  },
  {
    id: 'wash_receipts',
    title: 'Накладные автомойки',
    description: 'Проверьте старые чеки за химию возле склада Запад — куда реально уходили деньги?',
    x: WAREHOUSE_POS.x,
    z: WAREHOUSE_POS.z,
    reward: 180,
    voiceSpeaker: 'jimmy',
    voiceLine: 'Странно... На автомойку списано вдесятеро больше химии, чем она может потратить за год.',
    evidenceDelta: 1,
  },
  {
    id: 'childhood_photo',
    title: 'Письмо из детства',
    description: 'Загляните к дому в Гроув-Хайтс — там осталась старая семейная вещь до развода родителей.',
    x: GROVE_POS.x,
    z: GROVE_POS.z,
    reward: 120,
    voiceSpeaker: 'narrator',
    voiceLine: 'На обратной стороне старого снимка почерк Марка: «Джим, когда-нибудь мы всё исправим».',
    trustDelta: 1,
  },
  {
    id: 'texas_shipment',
    title: 'Посылка из Техаса',
    description: 'Заберите партию фирменной обуви в Порту Сан-Марко, пока поставку не задержали.',
    x: PORT_POS.x,
    z: PORT_POS.z,
    reward: 350,
    voiceSpeaker: 'jimmy',
    voiceLine: 'Коробки с обувью целы. Хорошо, что бренд не зависит от городских передряг.',
  },
  {
    id: 'bank_statement',
    title: 'Выписка в банке',
    description: 'Сверьте дату перевода у Центрального Банка, где всплыло имя Джимми.',
    x: BANK_POS.x,
    z: BANK_POS.z,
    reward: 200,
    voiceSpeaker: 'jimmy',
    voiceLine: 'Вот оно. Счёт на автомойку открыли за два дня до того, как Марк мне позвонил.',
    evidenceDelta: 1,
  },
  {
    id: 'south_rumor',
    title: 'Слухи Южного квартала',
    description: 'Поговорите со знакомым механиком у ломбарда в Южном квартале о бывшем напарнике Марка.',
    x: PAWNSHOP_POS.x,
    z: PAWNSHOP_POS.z,
    reward: 220,
    voiceSpeaker: 'viktor',
    voiceLine: 'Передай Марку: прошлые долги не сгорают. В этот раз отвечать придётся каждому.',
    evidenceDelta: 1,
  },
];

export const DEFAULT_STORY_STATE: StoryState = {
  started: false,
  chapter: 0,
  step: 0,
  initialChoice: null,
  confessionTone: null,
  postRaidChoice: null,
  trustMark: 0,
  legalRisk: 0,
  evidenceFound: 0,
  ending: null,
  passiveCompleted: [],
  trackedPassiveId: null,
  choicesSummary: [],
};

export function loadStoryState(): StoryState {
  try {
    const raw = localStorage.getItem(STORY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORY_STATE };
    const p = JSON.parse(raw) as Partial<StoryState>;
    return {
      ...DEFAULT_STORY_STATE,
      ...p,
      passiveCompleted: Array.isArray(p.passiveCompleted) ? p.passiveCompleted : [],
      choicesSummary: Array.isArray(p.choicesSummary) ? p.choicesSummary : [],
    };
  } catch {
    return { ...DEFAULT_STORY_STATE };
  }
}

export function saveStoryState(state: StoryState): void {
  try {
    localStorage.setItem(STORY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function getEndingDetails(ending: EndingId | null): { title: string; summary: string } | null {
  if (!ending) return null;
  if (ending === 'truth_reconciliation') {
    return {
      title: 'Финал: «Начну с правды»',
      summary:
        'Джимми честно сотрудничает, а Марк подтверждает, что младший брат не знал о настоящих делах автомойки. Джимми возвращается в Техас — бренд переживает тяжёлый период, но продолжает работать. Марк отвечает за свои решения, а братья расстаются с честностью вместо пустых обещаний.',
    };
  }
  if (ending === 'betrayal') {
    return {
      title: 'Финал: «Сделка за спиной»',
      summary:
        'Испугавшись срока, Марк принимает сделку Виктора и утверждает, что Джимми обо всём знал. Репутация бренда оказывается под угрозой, следствие усиливает проверку, а доверие между братьями разрушается окончательно.',
    };
  }
  return {
    title: 'Финал: «Дорога без ответа»',
    summary:
      'Джимми уезжает из города, так и не разобравшись с прошлым. Он сохраняет свободу, но подозрения вокруг его имени мешают компании, и он так и не узнаёт, смог ли бы Марк хоть раз поставить семью выше своей выгоды.',
  };
}

export function resolveEnding(state: StoryState): EndingId {
  if (state.postRaidChoice === 'cooperate') {
    return 'truth_reconciliation';
  }
  if (state.postRaidChoice === 'flee') {
    if (state.initialChoice === 'refuse_investigate' || state.trustMark <= -3) {
      return 'betrayal';
    }
    return 'unanswered_departure';
  }
  // help_mark
  if (state.trustMark >= 2) {
    return 'truth_reconciliation';
  }
  return 'betrayal';
}

export interface ChapterObjective {
  chapterTitle: string;
  objectiveText: string;
  x: number;
  z: number;
}

export function getCurrentChapterObjective(state: StoryState): ChapterObjective | null {
  if (!state.started || state.chapter <= 0 || state.chapter >= 6) return null;

  if (state.chapter === 1) {
    return {
      chapterTitle: 'Глава 1 · Встреча у автомойки',
      objectiveText: 'Доберитесь до «Автомойки Марка» на западной улице',
      x: CAR_WASH_POS.x,
      z: CAR_WASH_POS.z,
    };
  }

  if (state.chapter === 2) {
    if (state.initialChoice === 'invest') {
      if (state.step === 0) {
        return {
          chapterTitle: 'Глава 2 · Вложение в дело',
          objectiveText: 'Оформите перевод средств у Центрального Банка',
          x: BANK_POS.x,
          z: BANK_POS.z,
        };
      }
      return {
        chapterTitle: 'Глава 2 · Ночная проверка',
        objectiveText: 'Вернитесь ночью на автомойку Марка',
        x: CAR_WASH_POS.x,
        z: CAR_WASH_POS.z,
      };
    }
    if (state.initialChoice === 'legal_only') {
      if (state.step === 0) {
        return {
          chapterTitle: 'Глава 2 · Белая бухгалтерия',
          objectiveText: 'Проверьте документы автомойки у Офис-Центра',
          x: OFFICE_POS.x,
          z: OFFICE_POS.z,
        };
      }
      return {
        chapterTitle: 'Глава 2 · Ночная проверка',
        objectiveText: 'Вернитесь ночью на автомойку Марка',
        x: CAR_WASH_POS.x,
        z: CAR_WASH_POS.z,
      };
    }
    // refuse_investigate
    if (state.step === 0) {
      return {
        chapterTitle: 'Глава 2 · Собственное расследование',
        objectiveText: 'Осмотрите накладные возле Склада Запад',
        x: WAREHOUSE_POS.x,
        z: WAREHOUSE_POS.z,
      };
    }
    return {
      chapterTitle: 'Глава 2 · Ночная проверка',
      objectiveText: 'Поговорите с администратором у Мотеля Солнце',
      x: MOTEL_POS.x,
      z: MOTEL_POS.z,
    };
  }

  if (state.chapter === 3) {
    return {
      chapterTitle: 'Глава 3 · Ночная правда',
      objectiveText: 'Возвращайтесь на автомойку Марка',
      x: CAR_WASH_POS.x,
      z: CAR_WASH_POS.z,
    };
  }

  if (state.chapter === 4) {
    return {
      chapterTitle: 'Глава 4 · Федеральная облава',
      objectiveText: 'На автомойке тревога — успейте приехать туда',
      x: CAR_WASH_POS.x,
      z: CAR_WASH_POS.z,
    };
  }

  // chapter === 5
  if (state.postRaidChoice === 'cooperate') {
    if (state.step === 0) {
      return {
        chapterTitle: 'Глава 5 · Показания следствию',
        objectiveText: 'Передайте документы агенту Морозову у Офис-Центра',
        x: OFFICE_POS.x,
        z: OFFICE_POS.z,
      };
    }
    return {
      chapterTitle: 'Финал · Последний разговор',
      objectiveText: 'Встретьтесь с Марком на пляжном пирсе Санта-Пальма',
      x: PIER_POS.x,
      z: PIER_POS.z,
    };
  }

  if (state.postRaidChoice === 'flee') {
    if (state.step === 0) {
      return {
        chapterTitle: 'Глава 5 · Срочный отъезд',
        objectiveText: 'Заберите вещи бренда у Мотеля Солнце',
        x: MOTEL_POS.x,
        z: MOTEL_POS.z,
      };
    }
    return {
      chapterTitle: 'Финал · Дорога в порт',
      objectiveText: 'Проезжайте через мост в Порт Сан-Марко на выезд',
      x: PORT_POS.x,
      z: PORT_POS.z,
    };
  }

  // help_mark
  if (state.step === 0) {
    return {
      chapterTitle: 'Глава 5 · Бывший напарник',
      objectiveText: 'Найдите Виктора у авторазборки в Южном квартале',
      x: SOUTH_HIDEOUT_POS.x,
      z: SOUTH_HIDEOUT_POS.z,
    };
  }
  return {
    chapterTitle: 'Финал · Сделка или правда',
    objectiveText: 'Встретьтесь с Марком на пляжном пирсе',
    x: PIER_POS.x,
    z: PIER_POS.z,
  };
}

export function buildIntroCutscene(): CutsceneScene {
  return {
    id: 'intro_texas',
    chapterLabel: 'ПРОЛОГ',
    chapterTitle: 'Тихая жизнь в Техасе',
    anchorX: 40,
    anchorZ: 46,
    actors: [],
    timeOfDay: 'sunset',
    weather: 'clear',
    lines: [
      {
        speaker: 'narrator',
        speakerName: 'Рассказчик',
        mood: 'calm',
        text: 'Джимми жил спокойно в Техасе: создал небольшой бренд обуви и раскручивал его на YouTube.',
        camera: { camOffset: [22, 14, 24], lookOffset: [-6, 4, -8], drift: [-2.2, -0.4, -1.6], fov: 56 },
      },
      {
        speaker: 'narrator',
        speakerName: 'Рассказчик',
        mood: 'calm',
        text: 'Со старшим братом Марком он не общался с детства — после развода родителей их разбросало по разным городам.',
        camera: { camOffset: [-16, 9, 18], lookOffset: [0, 3, -4], drift: [1.5, -0.2, -0.8], fov: 54 },
      },
      {
        speaker: 'narrator',
        speakerName: 'Рассказчик',
        mood: 'tense',
        text: 'Джимми почти ничего не знал о Марке. Зато Марк давно следил за его каналом — пока его собственный теневой бизнес рушился.',
        camera: { camOffset: [10, 4.2, 12], lookOffset: [0, 2, 0], drift: [-0.8, 0.1, -0.6], fov: 50 },
      },
      {
        speaker: 'mark',
        speakerName: 'Марк (звонок)',
        mood: 'tense',
        text: 'Джимми, брат... У моей автомойки временные проблемы с деньгами. Приезжай на пару дней. Может, наконец поговорим как семья.',
        camera: { camOffset: [-5.5, 2.2, 6.2], lookOffset: [0, 1.5, 0], drift: [0.6, 0, -0.2], fov: 46 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'calm',
        text: 'Хорошо, я уже в Лос-Пальма. Найду автомойку Марка и посмотрю, что там происходит.',
        camera: { camOffset: [3.2, 2.1, 4.8], lookOffset: [0, 1.4, 0], drift: [-0.4, 0, 0.2], fov: 48 },
      },
    ],
  };
}

export function buildMeetingCutscene(): CutsceneScene {
  return {
    id: 'carwash_meeting',
    chapterLabel: 'ГЛАВА 1',
    chapterTitle: 'Встреча у автомойки',
    anchorX: CAR_WASH_POS.x,
    anchorZ: CAR_WASH_POS.z,
    actors: ['mark'],
    timeOfDay: 'day',
    weather: 'clear',
    lines: [
      {
        speaker: 'mark',
        speakerName: 'Марк',
        mood: 'calm',
        text: 'Джимми! Не верю, что ты приехал. Смотрю твои ролики — ты молодец, сам всё вытянул.',
        camera: { camOffset: [5.2, 2.4, 6.2], lookOffset: [0.5, 1.4, 0], drift: [-0.5, 0, -0.2], fov: 48 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'calm',
        text: 'Привет, Марк. Столько лет прошло... Что на самом деле случилось с автомойкой?',
        camera: { camOffset: [-4.6, 2.0, 5.2], lookOffset: [0.8, 1.4, 0], drift: [0.4, 0, -0.1], fov: 44 },
      },
      {
        speaker: 'mark',
        speakerName: 'Марк',
        mood: 'tense',
        text: 'Не хочу сейчас ворошить прошлое. Просто партнёр из чужого района кинул меня с деньгами. Нужна помощь — и срочно.',
        camera: { camOffset: [4.2, 2.0, 3.8], lookOffset: [1.1, 1.45, 0], drift: [-0.25, 0, 0.2], fov: 42 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'tense',
        text: 'Он уходит от ответа о прошлом, но глаза у него напуганные. Как мне поступить?',
        camera: { camOffset: [0, 2.8, 7.6], lookOffset: [0.6, 1.3, 0], drift: [0, -0.1, -0.3], fov: 50 },
        choices: [
          {
            id: 'invest',
            label: 'Вложить деньги в автомойку ($400)',
            subtitle: 'Укрепит доверие Марка, но свяжет ваши финансы перед следствием',
            cost: 400,
            tone: 'trust',
            trustDelta: 2,
            riskDelta: 2,
          },
          {
            id: 'legal_only',
            label: 'Помочь только с легальными делами',
            subtitle: 'Марк покажет часть бумаг — можно раньше заметить несостыковки',
            tone: 'caution',
            trustDelta: 0,
            riskDelta: 1,
            evidenceDelta: 1,
          },
          {
            id: 'refuse_investigate',
            label: 'Отказать и разобраться самому',
            subtitle: 'Меньше риска для бренда, но Марк примет это как отвержение',
            tone: 'defy',
            trustDelta: -2,
            riskDelta: 0,
            evidenceDelta: 1,
          },
        ],
      },
    ],
  };
}

export function buildChoice1ReactionScene(choice: InitialChoice): CutsceneScene {
  if (choice === 'invest') {
    return {
      id: 'choice1_invest',
      chapterLabel: 'ГЛАВА 1',
      chapterTitle: 'Доверие авансом',
      anchorX: CAR_WASH_POS.x,
      anchorZ: CAR_WASH_POS.z,
      actors: ['mark'],
      lines: [
        {
          speaker: 'jimmy',
          speakerName: 'Джимми',
          mood: 'calm',
          text: 'Хорошо, я переведу четыреста долларов в оборот. Но обещай, что всё будет прозрачно.',
          camera: { camOffset: [-3.8, 1.9, 4.4], lookOffset: [0.8, 1.4, 0], fov: 44 },
        },
        {
          speaker: 'mark',
          speakerName: 'Марк',
          mood: 'hope',
          text: 'Я знал, что могу на тебя положиться! Оформим перевод через Центральный Банк, а потом покажу всё внутри.',
          camera: { camOffset: [3.6, 1.9, 4.2], lookOffset: [0.8, 1.45, 0], drift: [-0.3, 0, 0], fov: 44 },
        },
      ],
    };
  }
  if (choice === 'legal_only') {
    return {
      id: 'choice1_legal',
      chapterLabel: 'ГЛАВА 1',
      chapterTitle: 'Условие Джимми',
      anchorX: CAR_WASH_POS.x,
      anchorZ: CAR_WASH_POS.z,
      actors: ['mark'],
      lines: [
        {
          speaker: 'jimmy',
          speakerName: 'Джимми',
          mood: 'tense',
          text: 'Я помогу только с белой бухгалтерией и маркетингом. Без мутных схем — у меня своя компания.',
          camera: { camOffset: [-3.8, 1.9, 4.4], lookOffset: [0.8, 1.4, 0], fov: 44 },
        },
        {
          speaker: 'mark',
          speakerName: 'Марк',
          mood: 'tense',
          text: 'Ладно... Раз уж ты такой правильный — держи часть документов. Проверь в Офис-Центре, если мне не веришь.',
          camera: { camOffset: [3.8, 2.0, 4.0], lookOffset: [0.8, 1.45, 0], fov: 44 },
        },
      ],
    };
  }
  return {
    id: 'choice1_refuse',
    chapterLabel: 'ГЛАВА 1',
    chapterTitle: 'Холодный разговор',
    anchorX: CAR_WASH_POS.x,
    anchorZ: CAR_WASH_POS.z,
    actors: ['mark'],
    lines: [
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'tense',
        text: 'Прости, Марк, но я не вложу ни цента, пока не пойму, что ты скрываешь.',
        camera: { camOffset: [-3.8, 1.9, 4.4], lookOffset: [0.8, 1.4, 0], fov: 44 },
      },
      {
        speaker: 'mark',
        speakerName: 'Марк',
        mood: 'sad',
        text: 'Ясно. Значит, как и тогда — каждый сам за себя. Иди, ищи свой компромат у склада на западе.',
        camera: { camOffset: [4.6, 2.3, 5.2], lookOffset: [0.6, 1.4, 0], drift: [0.5, 0.1, 0.2], fov: 46 },
      },
    ],
  };
}

export function buildNightRevealScene(): CutsceneScene {
  return {
    id: 'night_revelation',
    chapterLabel: 'ГЛАВА 3',
    chapterTitle: 'Ночная правда',
    anchorX: CAR_WASH_POS.x,
    anchorZ: CAR_WASH_POS.z,
    actors: ['mark'],
    timeOfDay: 'night',
    weather: 'rain',
    lines: [
      {
        speaker: 'narrator',
        speakerName: 'Рассказчик',
        mood: 'reveal',
        text: 'Ночью Джимми вернулся на автомойку и заглянул в подсобку. Там лежали чужие купюры, чёрные тетради и накладные на фальшивые фирмы.',
        camera: { camOffset: [7.5, 3.6, 8.2], lookOffset: [0.4, 1.4, 0], drift: [-0.9, -0.2, -0.4], fov: 50 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'reveal',
        text: 'Это не бизнес, Марк! Через эту автомойку ты отмываешь чужие деньги! Ты мне врал с самого первого звонка!',
        camera: { camOffset: [-4.0, 1.85, 4.2], lookOffset: [0.9, 1.45, 0], drift: [0.2, 0, -0.2], fov: 42 },
      },
      {
        speaker: 'mark',
        speakerName: 'Марк',
        mood: 'sad',
        text: 'Ладно... Да, я заманил тебя обещанием примирения. Мне нужны были деньги и чистый человек рядом. Я собирался рассказать всё позже...',
        camera: { camOffset: [4.2, 1.9, 4.0], lookOffset: [0.9, 1.45, 0], drift: [-0.2, 0.1, 0.2], fov: 42 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'tense',
        text: '«Позже»? Ты не просто солгал — ты использовал моё доверие.',
        camera: { camOffset: [0, 2.3, 6.8], lookOffset: [0.5, 1.35, 0], drift: [0, 0, -0.3], fov: 48 },
        choices: [
          {
            id: 'hurt_used',
            label: '«Ты использовал меня. Не втягивай дальше.»',
            subtitle: 'Жёсткий ответ, Марк замыкается в себе',
            tone: 'defy',
            trustDelta: -1,
          },
          {
            id: 'hurt_brother',
            label: '«Я приехал ради брата, а не ради схем.»',
            subtitle: 'Честная боль без угроз',
            tone: 'caution',
            trustDelta: 0,
          },
          {
            id: 'demand_all',
            label: '«Расскажи всё про своего напарника прямо сейчас.»',
            subtitle: 'Поможет узнать больше о Викторе и угрозе',
            tone: 'law',
            trustDelta: 1,
            evidenceDelta: 1,
          },
        ],
      },
    ],
  };
}

export function buildFederalRaidScene(initialChoice: InitialChoice | null): CutsceneScene {
  const moneyLine =
    initialChoice === 'invest'
      ? 'Мы отследили ваш перевод на счёт автомойки, Джимми. Теперь вы официально в деле.'
      : initialChoice === 'legal_only'
      ? 'Ваша подпись стоит на части бумаг автомойки. Придётся объяснить, что вы знали.'
      : 'Вы не переводили деньги, но ваше имя всё равно всплыло среди контактов Марка.';
  return {
    id: 'federal_raid',
    chapterLabel: 'ГЛАВА 4',
    chapterTitle: 'Федеральная облава',
    anchorX: CAR_WASH_POS.x,
    anchorZ: CAR_WASH_POS.z,
    actors: ['mark', 'agent'],
    timeOfDay: 'night',
    weather: 'rain',
    lines: [
      {
        speaker: 'narrator',
        speakerName: 'Рассказчик',
        mood: 'raid',
        text: 'Сирены разрезают ночной дождь. К автомойке подъезжает федеральная группа, которая давно охотится за Марком.',
        camera: { camOffset: [12, 4.8, 13], lookOffset: [0, 1.5, 0], drift: [-1.4, -0.4, -1.0], fov: 56 },
      },
      {
        speaker: 'agent',
        speakerName: 'Агент Морозов',
        mood: 'raid',
        text: 'Всем стоять на местах! Федеральная проверка. Марк, твоё прикрытие раскрыто — тебя сдал бывший напарник Виктор.',
        camera: { camOffset: [-5.5, 2.2, 6.0], lookOffset: [1.2, 1.4, -0.6], fov: 46 },
      },
      {
        speaker: 'mark',
        speakerName: 'Марк',
        mood: 'tense',
        text: 'Виктор... Когда нас чуть не накрыли в прошлый раз, я ушёл, а он остался отвечать. Теперь он перекладывает всю вину на меня!',
        camera: { camOffset: [4.6, 2.0, 4.8], lookOffset: [0.6, 1.45, 0], fov: 44 },
      },
      {
        speaker: 'agent',
        speakerName: 'Агент Морозов',
        mood: 'raid',
        text: moneyLine,
        camera: { camOffset: [-3.8, 1.9, 4.4], lookOffset: [1.4, 1.45, -0.8], fov: 42 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'tense',
        text: 'На кону мой бренд и свобода. Что делать после облавы?',
        camera: { camOffset: [0.6, 2.7, 7.6], lookOffset: [0.6, 1.35, 0], fov: 50 },
        choices: [
          {
            id: 'cooperate',
            label: 'Сотрудничать со следствием',
            subtitle: 'Передать документы и защитить бренд; Марк сочтёт это предательством',
            tone: 'law',
            riskDelta: -2,
            trustDelta: -1,
          },
          {
            id: 'flee',
            label: 'Уехать и спасать свою компанию',
            subtitle: 'Избежать скандала сейчас, но оставить подозрения и бросить Марка',
            tone: 'flee',
            riskDelta: 1,
            trustDelta: -2,
          },
          {
            id: 'help_mark',
            label: 'Помочь Марку найти Виктора',
            subtitle: 'Временно сблизиться с братом, но сильнее запутаться в чужих делах',
            tone: 'trust',
            trustDelta: 2,
            riskDelta: 2,
          },
        ],
      },
    ],
  };
}

export function buildViktorConfrontationScene(): CutsceneScene {
  return {
    id: 'viktor_hideout',
    chapterLabel: 'ГЛАВА 5',
    chapterTitle: 'Разговор с бывшим напарником',
    anchorX: SOUTH_HIDEOUT_POS.x,
    anchorZ: SOUTH_HIDEOUT_POS.z,
    actors: ['mark', 'viktor'],
    timeOfDay: 'night',
    weather: 'foggy',
    lines: [
      {
        speaker: 'viktor',
        speakerName: 'Виктор',
        mood: 'tense',
        text: 'О, семейный визит! Думал, ты снова сбежишь и оставишь меня одного, Марк?',
        camera: { camOffset: [5.4, 2.2, 6.2], lookOffset: [1.0, 1.4, 0], drift: [-0.6, 0, -0.2], fov: 46 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'tense',
        text: 'Я вообще не знал о ваших делах! Зачем ты вписал туда меня?',
        camera: { camOffset: [-4.6, 1.9, 4.8], lookOffset: [1.2, 1.4, 0], fov: 44 },
      },
      {
        speaker: 'viktor',
        speakerName: 'Виктор',
        mood: 'reveal',
        text: 'Я готов дать показания против вас обоих. Либо Марк подпишет бумагу, что ты всё знал — и тогда он выйдет сухим. Решать ему.',
        camera: { camOffset: [3.6, 1.85, 3.8], lookOffset: [1.5, 1.45, -0.4], fov: 42 },
      },
      {
        speaker: 'mark',
        speakerName: 'Марк',
        mood: 'sad',
        text: 'Встретимся на пирсе, Джимми. Нам нужно поговорить начистоту перед финалом.',
        camera: { camOffset: [-1.0, 2.5, 7.2], lookOffset: [0.8, 1.4, 0], fov: 48 },
      },
    ],
  };
}

export function buildEndingCutscene(ending: EndingId, state: StoryState): CutsceneScene {
  if (ending === 'truth_reconciliation') {
    const anchorX = PIER_POS.x;
    const anchorZ = PIER_POS.z;
    const investNote =
      state.initialChoice === 'invest'
        ? 'Хотя финансовый след от вложений в автомойку проверяли особенно жёстко, правда всё расставила по местам.'
        : 'Джимми передал следствию все бумаги и не стал покрывать преступление.';
    return {
      id: 'ending_truth',
      chapterLabel: 'ФИНАЛ 1 ИЗ 3',
      chapterTitle: 'Начну с правды',
      anchorX,
      anchorZ,
      actors: ['mark', 'agent'],
      timeOfDay: 'sunset',
      weather: 'clear',
      lines: [
        {
          speaker: 'narrator',
          speakerName: 'Рассказчик',
          mood: 'hope',
          text: `${investNote} На закате у пирса Марк отказался от сделки Виктора и подтвердил: Джимми ничего не знал.`,
          camera: { camOffset: [10, 4.2, 11], lookOffset: [0.4, 1.4, 0], drift: [-0.9, -0.1, -0.5], fov: 50 },
        },
        {
          speaker: 'agent',
          speakerName: 'Агент Морозов',
          mood: 'calm',
          text: 'Подтверждение принято. К вашему бренду в Техасе претензии снимут. А вам, Марк, придётся ответить за свои решения.',
          camera: { camOffset: [-5.0, 2.0, 5.2], lookOffset: [1.0, 1.4, -0.4], fov: 46 },
        },
        {
          speaker: 'mark',
          speakerName: 'Марк',
          mood: 'hope',
          text: 'Я хотел вернуть себе брата.',
          camera: { camOffset: [3.4, 1.85, 3.6], lookOffset: [0.8, 1.5, 0], fov: 40 },
        },
        {
          speaker: 'jimmy',
          speakerName: 'Джимми',
          mood: 'calm',
          text: 'Брата нельзя вернуть обманом.',
          camera: { camOffset: [-3.2, 1.85, 3.5], lookOffset: [0.6, 1.5, 0], fov: 40 },
        },
        {
          speaker: 'mark',
          speakerName: 'Марк',
          mood: 'hope',
          text: 'Значит, начну с правды.',
          camera: { camOffset: [0, 2.6, 7.2], lookOffset: [0.5, 1.45, 0], drift: [0, 0.3, 0.8], fov: 48 },
        },
        {
          speaker: 'narrator',
          speakerName: 'Рассказчик',
          mood: 'hope',
          text: 'Джимми возвращается в Техас: его бренд переживает трудный период, но продолжает работать. Без обещаний, что всё станет как прежде — но впервые честно.',
          camera: { camOffset: [-12, 8.5, 16], lookOffset: [0, 2.0, 0], drift: [-1.2, 0.8, 1.0], fov: 56 },
        },
      ],
    };
  }

  if (ending === 'betrayal') {
    return {
      id: 'ending_betrayal',
      chapterLabel: 'ФИНАЛ 2 ИЗ 3',
      chapterTitle: 'Сделка за спиной',
      anchorX: PIER_POS.x,
      anchorZ: PIER_POS.z,
      actors: ['mark', 'viktor'],
      timeOfDay: 'night',
      weather: 'rain',
      lines: [
        {
          speaker: 'narrator',
          speakerName: 'Рассказчик',
          mood: 'sad',
          text: 'В последний момент страх оказался сильнее совести. Виктор протянул Марку договор о сделке — и Марк выбрал спасти себя.',
          camera: { camOffset: [9, 3.8, 10], lookOffset: [0.5, 1.4, 0], drift: [-0.7, 0.1, -0.4], fov: 50 },
        },
        {
          speaker: 'mark',
          speakerName: 'Марк',
          mood: 'sad',
          text: 'Прости, Джим... Если я возьму всё на себя, я не выйду. Я сказал им, что ты знал о счетах.',
          camera: { camOffset: [3.8, 1.9, 4.0], lookOffset: [0.9, 1.45, 0], fov: 42 },
        },
        {
          speaker: 'jimmy',
          speakerName: 'Джимми',
          mood: 'raid',
          text: 'Значит, ты действительно готов продать родного брата. С меня хватит.',
          camera: { camOffset: [-3.8, 1.9, 4.0], lookOffset: [0.8, 1.45, 0], fov: 42 },
        },
        {
          speaker: 'narrator',
          speakerName: 'Рассказчик',
          mood: 'sad',
          text: 'Бренд обуви Джимми оказывается под угрозой скандала и проверок, а отношения между братьями окончательно рушатся.',
          camera: { camOffset: [0, 8.2, 16], lookOffset: [0, 1.6, 0], drift: [0, 0.9, 1.4], fov: 56 },
        },
      ],
    };
  }

  return {
    id: 'ending_departure',
    chapterLabel: 'ФИНАЛ 3 ИЗ 3',
    chapterTitle: 'Дорога без ответа',
    anchorX: PORT_POS.x,
    anchorZ: PORT_POS.z,
    actors: [],
    timeOfDay: 'sunset',
    weather: 'foggy',
    lines: [
      {
        speaker: 'narrator',
        speakerName: 'Рассказчик',
        mood: 'sad',
        text: 'Джимми решает уехать из города, не дожидаясь конца разбирательства. Дорога в порт свободна, но тишина кажется тяжёлой.',
        camera: { camOffset: [12, 5.2, 14], lookOffset: [0, 1.6, 0], drift: [-1.0, 0.2, 0.6], fov: 52 },
      },
      {
        speaker: 'jimmy',
        speakerName: 'Джимми',
        mood: 'sad',
        text: 'Я сохраню свободу и попытаюсь вытянуть компанию... Но вопросы и подозрения всё равно поедут со мной обратно в Техас.',
        camera: { camOffset: [-4.2, 2.0, 5.2], lookOffset: [0, 1.4, 0], drift: [-0.3, 0, 0.4], fov: 46 },
      },
      {
        speaker: 'narrator',
        speakerName: 'Рассказчик',
        mood: 'calm',
        text: 'Марк остался один перед последствиями своих поступков. А Джимми так и не узнал, способен ли брат хоть раз поставить семью выше собственной выгоды.',
        camera: { camOffset: [0, 11, 20], lookOffset: [0, 2, 0], drift: [0.5, 0.9, 1.4], fov: 56 },
      },
    ],
  };
}
