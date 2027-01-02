import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Bus,
  Car,
  CheckCircle2,
  Compass,
  Crosshair,
  Dumbbell,
  Fuel,
  HeartPulse,
  LocateFixed,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Scissors,
  Shirt,
  ShoppingBasket,
  SkipForward,
  Star,
  Utensils,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GameEngine } from '../../game/engine';
import { HudSnapshot } from '../../game/types';
import { BUS_ROUTES, BUS_STOPS, findRoadRoute, ROAD_SEGMENTS, TAXI_DEPOT_POS } from '../../game/world';
import { drawMapServiceIcon } from '../mapIcons';

interface LandmarkPoint {
  name: string;
  tag: string;
  x: number;
  z: number;
}

const ISLAND_LANDMARKS: LandmarkPoint[] = [
  { name: 'Таксопарк «Пальма Go»', tag: 'Работа', x: TAXI_DEPOT_POS.x, z: TAXI_DEPOT_POS.z },
  { name: 'Автомойка Марка', tag: 'Сюжет', x: -156, z: 0 },
  { name: 'Центр Лос-Пальма', tag: 'Мегаполис', x: 0, z: -20 },
  { name: 'Гроув-Хайтс', tag: 'База', x: 64, z: 32 },
  { name: 'Беверли-Вудс', tag: 'Богатые виллы', x: -550, z: -500 },
  { name: 'Нео-Сити Ист', tag: 'Небоскрёбы', x: 540, z: -470 },
  { name: 'Сан-Верде Уэст', tag: 'Западный город', x: -540, z: -10 },
  { name: 'Деревня Ольховка', tag: 'Деревня', x: 0, z: -460 },
  { name: 'Тихие Пруды', tag: 'Озеро', x: -420, z: 450 },
  { name: 'Южный квартал', tag: 'Бедный район', x: 220, z: 540 },
  { name: 'Порт Сан-Марко', tag: 'Гавань', x: 196, z: 140 },
  { name: 'Пляж Санта-Пальма', tag: 'Пирс', x: 0, z: 192 },
  { name: 'Амуниция Центр', tag: 'Оружие', x: -64, z: 32 },
  { name: 'Одежда Binco', tag: 'Одежда', x: -16, z: 26 },
  { name: 'Барбершоп Old Reece', tag: 'Барбер', x: 18, z: -6 },
  { name: 'Закусочная 24/7', tag: 'Еда', x: -64, z: 108 },
  { name: 'Аптека Восток', tag: 'Аптека', x: 152, z: -66 },
  { name: 'Автосалон', tag: 'Авто', x: 64, z: -50 },
  { name: 'Качалка Titan', tag: 'Зал', x: -96, z: -16 },
  { name: 'Скейт-парк', tag: 'Скейты', x: -80, z: 162 },
  { name: 'Пальма Фреш 24/7', tag: 'Продукты', x: -16, z: 160 },
  { name: 'АЗС Пальма-Бич', tag: 'Заправка', x: -167, z: 164 },
  { name: 'Центральный Госпиталь', tag: 'Больница', x: -266, z: 80 },
  { name: 'Заводы (Магистраль)', tag: 'Промзона', x: 1580, z: -120 },
  { name: 'Пирс с катерами', tag: 'Лодки', x: 0, z: 248 },
];

const MAP_LEGEND: {
  glyph?: string;
  icon?:
    | 'barber'
    | 'clothing'
    | 'weapons'
    | 'food'
    | 'grocery'
    | 'gas'
    | 'hospital'
    | 'pharmacy'
    | 'gym'
    | 'taxi'
    | 'bus';
  bg: string;
  text: string;
  label: string;
}[] = [
  { glyph: 'С', bg: 'bg-cyan-500', text: 'text-cyan-950', label: 'Сюжет' },
  { glyph: 'М', bg: 'bg-red-500', text: 'text-white', label: 'Миссия' },
  { glyph: 'З', bg: 'bg-amber-500', text: 'text-zinc-950', label: 'Задание' },
  { glyph: 'К', bg: 'bg-emerald-600', text: 'text-white', label: 'Клиент' },
  { icon: 'barber', bg: 'bg-cyan-600', text: 'text-white', label: 'Барбер' },
  { icon: 'clothing', bg: 'bg-purple-600', text: 'text-white', label: 'Одежда' },
  { icon: 'weapons', bg: 'bg-orange-600', text: 'text-white', label: 'Оружие' },
  { icon: 'food', bg: 'bg-emerald-600', text: 'text-white', label: 'Еда' },
  { icon: 'grocery', bg: 'bg-lime-600', text: 'text-white', label: '24/7' },
  { icon: 'gas', bg: 'bg-amber-500', text: 'text-zinc-950', label: 'АЗС' },
  { icon: 'hospital', bg: 'bg-red-600', text: 'text-white', label: 'Больница' },
  { icon: 'pharmacy', bg: 'bg-rose-600', text: 'text-white', label: 'Аптека' },
  { icon: 'gym', bg: 'bg-amber-600', text: 'text-zinc-950', label: 'Качалка' },
  { icon: 'bus', bg: 'bg-sky-600', text: 'text-white', label: 'Автобус' },
  { glyph: '★', bg: 'bg-fuchsia-500', text: 'text-white', label: 'Метка' },
];

function guessDistrictAt(x: number, z: number): string {
  if (x > 1260) return 'Промзона «Заводы»';
  if (x >= 880 && x <= 1260 && Math.abs(z + 120) < 35) return 'Восточная автомагистраль';
  if (Math.hypot(x - TAXI_DEPOT_POS.x, z - TAXI_DEPOT_POS.z) < 32) return 'Таксопарк «Пальма Go»';
  if (Math.hypot(x - -156, z - 0) < 35) return 'Автомойка Марка';
  if (Math.abs(x - 40) < 14 && z >= 162 && z <= 398) return 'Мост через бухту Санта-Пальма';
  if (x < -290 && z < -280) return 'Беверли-Вудс (Богатые виллы)';
  if (x > 290 && z < -220) return 'Мегаполис Нео-Сити Ист';
  if (x < -310 && z > 300) return 'Деревня Тихие Пруды';
  if (x >= -260 && x <= 260 && z < -340) return 'Деревня Ольховка';
  if (z > 350 && x >= -310 && x <= 560) return 'Южный квартал';
  if (z > 350 && x > 560) return 'Промзона Юг-Восток';
  if (x > 280 && z >= 20 && z <= 350) return 'Промзона и Порт Восток';
  if (x > 135 && z > 45) return 'Порт Сан-Марко';
  if (x < -260 && z >= -260 && z <= 280) return 'Сан-Верде Уэст';
  if (x < -140 && z < -45) return 'Город Сан-Верде';
  if (x > 140 && z < -45) return 'Городок Бэйсайд';
  if (x >= -106 && x <= -54 && z >= 140 && z <= 185) return 'Скейт-парк Санта-Пальма';
  if (z > 125 && z <= 360) return 'Бухта Санта-Пальма';
  if (Math.abs(x) > 840 || Math.abs(z) > 810) return 'Кольцевая магистраль';
  return 'Центр Лос-Пальма';
}

function drawMapBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  bg: string,
  border: string,
  glyph: string,
  glyphColor = '#ffffff'
) {
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = glyphColor;
  ctx.font = `900 ${Math.round(r * 1.15)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, x, y + 1);
}

interface TaxiAndMapAppProps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  hud: HudSnapshot;
  mode: 'taxi' | 'maps';
  onSwitchMode: (mode: 'taxi' | 'maps') => void;
}

export const TaxiAndMapApp: React.FC<TaxiAndMapAppProps> = ({
  engineRef,
  hud,
  mode,
  onSwitchMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [center, setCenter] = useState<{ x: number; z: number }>({
    x: hud.playerX * 0.35,
    z: hud.playerZ * 0.35,
  });
  const [pin, setPin] = useState<{ x: number; z: number }>({ x: -156, z: 0 });
  const [tier, setTier] = useState<'economy' | 'comfort' | 'vip'>('economy');
  const [taxiTab, setTaxiTab] = useState<'client' | 'driver' | 'bus'>(
    hud.taxiState?.driverOnShift || hud.taxiState?.inTaxiVehicle ? 'driver' : 'client'
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const dragStart = useRef<{ clientX: number; clientY: number; cx: number; cz: number; moved: boolean } | null>(
    null
  );

  const shops = useMemo(() => engineRef.current?.getShopBuildings() ?? [], [engineRef]);

  const pinDistrict = useMemo(() => guessDistrictAt(pin.x, pin.z), [pin.x, pin.z]);
  const distanceM = Math.round(Math.hypot(pin.x - hud.playerX, pin.z - hud.playerZ));
  const tierMult = tier === 'vip' ? 2.1 : tier === 'comfort' ? 1.45 : 1.0;
  const fare = Math.max(15, Math.round((14 + distanceM * 0.045) * tierMult));

  const taxiState = hud.taxiState;

  const baseScale = 0.25;
  const canvasToWorld = (px: number, py: number, w: number, h: number) => {
    const s = baseScale * zoom;
    return {
      wx: center.x + (px - w / 2) / s,
      wz: center.z + (py - h / 2) / s,
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const s = baseScale * zoom;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2 - center.x * s, h / 2 - center.z * s);

    const drawPlate = (px: number, pz: number, pw: number, pd: number, inset: number) => {
      ctx.fillStyle = '#d4b475';
      ctx.fillRect((px - pw / 2) * s, (pz - pd / 2) * s, pw * s, pd * s);
      ctx.fillStyle = '#3f5139';
      ctx.fillRect(
        (px - (pw - inset) / 2) * s,
        (pz - (pd - inset) / 2) * s,
        (pw - inset) * s,
        (pd - inset) * s
      );
    };
    drawPlate(0, -459, 2360, 1322, 46);
    drawPlate(-667.5, 661, 1025, 918, 42);
    drawPlate(730, 661, 900, 918, 42);
    drawPlate(62.5, 740, 435, 760, 32);
    drawPlate(1585, -60, 650, 620, 34);

    // District Slabs
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-310 * s, -260 * s, 620 * s, 440 * s);
    ctx.fillRect(320 * s, -830 * s, 560 * s, 540 * s);
    ctx.fillRect(-880 * s, -260 * s, 560 * s, 440 * s);
    ctx.fillRect(320 * s, -170 * s, 560 * s, 580 * s);

    ctx.fillStyle = '#365e32';
    ctx.fillRect(-880 * s, -830 * s, 560 * s, 500 * s);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(-130 * s, 380 * s, 460 * s, 460 * s);
    ctx.fillRect(320 * s, 380 * s, 560 * s, 460 * s);

    // SW Village Lake
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(-460 * s, 540 * s, 42 * s, 0, Math.PI * 2);
    ctx.fill();

    // Piers
    ctx.fillStyle = '#475569';
    ctx.fillRect(134 * s, 45 * s, 124 * s, 178 * s);
    ctx.fillRect(166 * s, 216 * s, 72 * s, 52 * s);
    ctx.fillStyle = '#7c5338';
    ctx.fillRect(-7 * s, 180 * s, 14 * s, 92 * s);

    // Roads
    for (const seg of ROAD_SEGMENTS) {
      if (seg.kind === 'highway') ctx.fillStyle = '#475569';
      else if (seg.kind === 'bridge') ctx.fillStyle = '#cbd5e1';
      else if (seg.kind === 'dirt') ctx.fillStyle = '#92400e';
      else ctx.fillStyle = '#64748b';

      const rw = Math.max(2.5, seg.width * s);
      if (seg.axis === 'x') {
        ctx.fillRect(seg.start * s, (seg.coord - seg.width * 0.5) * s, (seg.end - seg.start) * s, rw);
        if (seg.kind === 'highway') {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(seg.start * s, seg.coord * s - 1, (seg.end - seg.start) * s, 2);
        }
      } else {
        ctx.fillRect((seg.coord - seg.width * 0.5) * s, seg.start * s, rw, (seg.end - seg.start) * s);
        if (seg.kind === 'highway' || seg.kind === 'bridge') {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(seg.coord * s - 1, seg.start * s, 2, (seg.end - seg.start) * s);
        }
      }
    }

    // Bus route lines when Bus tab active
    if (mode === 'taxi' && taxiTab === 'bus') {
      for (const route of BUS_ROUTES) {
        ctx.strokeStyle = route.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        route.waypoints.forEach((wp, i) => {
          if (i === 0) ctx.moveTo(wp.x * s, wp.z * s);
          else ctx.lineTo(wp.x * s, wp.z * s);
        });
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Bus stops
    for (const stop of BUS_STOPS) {
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(stop.x * s, stop.z * s, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Road-following dotted GPS route from player to destination pin (or active taxi order)
    const activeOrd = taxiState?.activeOrder;
    const gpsTargetX = activeOrd
      ? activeOrd.stage === 'to_pickup'
        ? activeOrd.pickupX
        : activeOrd.dropoffX
      : pin.x;
    const gpsTargetZ = activeOrd
      ? activeOrd.stage === 'to_pickup'
        ? activeOrd.pickupZ
        : activeOrd.dropoffZ
      : pin.z;
    const roadRoute = findRoadRoute(hud.playerX, hud.playerZ, gpsTargetX, gpsTargetZ);
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = activeOrd ? (activeOrd.isExpress ? '#fbbf24' : '#22c55e') : '#e879f9';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hud.playerX * s, hud.playerZ * s);
    for (const wp of roadRoute) {
      ctx.lineTo(wp.x * s, wp.z * s);
    }
    ctx.lineTo(gpsTargetX * s, gpsTargetZ * s);
    ctx.stroke();
    ctx.setLineDash([]);

    // District labels
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labels: [string, number, number][] = [
      ['Беверли-Вудс', -580, -560],
      ['Нео-Сити Ист', 580, -540],
      ['Ольховка', 0, -520],
      ['Лос-Пальма', 0, -10],
      ['Сан-Верде', -580, -10],
      ['Тихие Пруды', -560, 440],
      ['Южный квартал', 160, 580],
      ['Промзона Юг', 580, 580],
      ['Мост', 40, 290],
      ['Порт', 540, 145],
      ['Заводы', 1580, -120],
    ];
    for (const [text, lx, lz] of labels) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.strokeText(text, lx * s, lz * s);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(text, lx * s, lz * s);
    }

    // Service shops
    for (const sh of shops) {
      const iconKind =
        sh.serviceType === 'clothing' ||
        sh.serviceType === 'barber' ||
        sh.serviceType === 'food' ||
        sh.serviceType === 'grocery' ||
        sh.serviceType === 'pharmacy' ||
        sh.serviceType === 'dealer' ||
        sh.serviceType === 'gym'
          ? sh.serviceType
          : 'weapons';
      drawMapServiceIcon(ctx, sh.x * s, sh.z * s, 10.5, iconKind);
    }

    // Taxi Depot icon
    drawMapServiceIcon(ctx, TAXI_DEPOT_POS.x * s, TAXI_DEPOT_POS.z * s, 12.5, 'taxiDepot');

    // Live blips: letters for tasks/missions (С, М, З, К, П), icons for transit/boats/gas/hospitals
    for (const b of hud.blips) {
      if (b.type === 'story') {
        drawMapBadge(ctx, b.x * s, b.z * s, 13, '#06b6d4', '#ecfeff', 'С', '#083344');
      } else if (b.type === 'mission') {
        drawMapBadge(ctx, b.x * s, b.z * s, 12, '#ef4444', '#fef08a', 'М');
      } else if (b.type === 'passive') {
        drawMapBadge(ctx, b.x * s, b.z * s, 10.5, '#f59e0b', '#451a03', 'З', '#18181b');
      } else if (b.type === 'bus') {
        drawMapServiceIcon(ctx, b.x * s, b.z * s, 10.5, 'bus');
      } else if (b.type === 'gas') {
        drawMapServiceIcon(ctx, b.x * s, b.z * s, 10.5, 'gas');
      } else if (b.type === 'hospital') {
        drawMapServiceIcon(ctx, b.x * s, b.z * s, 11, 'hospital');
      } else if (b.type === 'taxiOrder') {
        drawMapBadge(ctx, b.x * s, b.z * s, 12.5, '#16a34a', '#fef08a', 'К');
      } else if (b.type === 'police') {
        drawMapBadge(ctx, b.x * s, b.z * s, 9, '#2563eb', '#ffffff', 'П');
      } else if (b.type === 'boat') {
        drawMapServiceIcon(ctx, b.x * s, b.z * s, 9.5, 'boat');
      }
    }

    if (hud.story?.started && hud.story.chapter > 0 && hud.story.chapter < 6) {
      drawMapBadge(ctx, hud.story.targetX * s, hud.story.targetZ * s, 14, '#06b6d4', '#ffffff', 'С', '#083344');
    }

    // Player live directional arrow
    ctx.save();
    ctx.translate(hud.playerX * s, hud.playerZ * s);
    ctx.rotate(-hud.playerYaw);
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, 11);
    ctx.lineTo(0, 5);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Destination pin (custom GPS waypoint)
    if (!activeOrd) {
      drawMapBadge(ctx, pin.x * s, pin.z * s, 12.5, '#d946ef', '#fdf4ff', '★', '#ffffff');
    }

    ctx.restore();
  }, [zoom, center, pin, hud.playerX, hud.playerZ, hud.playerYaw, hud.blips, hud.story, shops, mode, taxiTab, taxiState?.activeOrder]);

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragStart.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      cx: center.x,
      cz: center.z,
      moved: false,
    };
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.clientX;
    const dy = e.clientY - dragStart.current.clientY;
    if (Math.hypot(dx, dy) > 6) {
      dragStart.current.moved = true;
      const s = (baseScale / 2) * zoom;
      setCenter({
        x: Math.max(-1080, Math.min(1940, dragStart.current.cx - dx / s)),
        z: Math.max(-1040, Math.min(1040, dragStart.current.cz - dy / s)),
      });
    }
  };

  const handleCanvasUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (!start || start.moved) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const wPos = canvasToWorld(px, py, canvas.width, canvas.height);
    const nextPin = {
      x: Math.round(Math.max(-1020, Math.min(1860, wPos.wx))),
      z: Math.round(Math.max(-920, Math.min(920, wPos.wz))),
    };
    setPin(nextPin);
    if (mode === 'maps') {
      engineRef.current?.setGpsTarget(nextPin.x, nextPin.z, guessDistrictAt(nextPin.x, nextPin.z));
    }
    setStatusMsg(null);
  };

  const handleCallTaxi = () => {
    const res = engineRef.current?.callTaxiTo(pin.x, pin.z, tier, fare);
    if (res) {
      setStatusMsg(res.message);
    }
  };

  return (
    <div className="h-full bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Header */}
      <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {mode === 'taxi' ? (
            <Car className="w-5 h-5 text-amber-400 shrink-0" />
          ) : (
            <Compass className="w-5 h-5 text-sky-400 shrink-0" />
          )}
          <span className="text-sm font-bold truncate">
            {mode === 'taxi' ? 'Пальма Go · Такси' : 'Карта Лос-Пальма'}
          </span>
        </div>
        <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchMode('taxi')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
              mode === 'taxi' ? 'bg-amber-400 text-zinc-950' : 'text-zinc-300'
            }`}
          >
            Пальма Go
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('maps')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
              mode === 'maps' ? 'bg-sky-400 text-zinc-950' : 'text-zinc-300'
            }`}
          >
            Карта
          </button>
        </div>
      </div>

      {/* Taxi Service Sub-Tabs */}
      {mode === 'taxi' && (
        <div className="px-3 py-2 bg-zinc-900/80 border-b border-white/10 grid grid-cols-3 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTaxiTab('client')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
              taxiTab === 'client' ? 'bg-amber-400 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>Заказ</span>
          </button>
          <button
            type="button"
            onClick={() => setTaxiTab('driver')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
              taxiTab === 'driver' ? 'bg-emerald-400 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Работа</span>
          </button>
          <button
            type="button"
            onClick={() => setTaxiTab('bus')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
              taxiTab === 'bus' ? 'bg-sky-400 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            <Bus className="w-4 h-4" />
            <span>Автобусы</span>
          </button>
        </div>
      )}

      {/* Interactive Island Map Canvas */}
      <div className="relative bg-sky-950 shrink-0 border-b border-white/10">
        <canvas
          ref={canvasRef}
          width={640}
          height={500}
          onPointerDown={handleCanvasDown}
          onPointerMove={handleCanvasMove}
          onPointerUp={handleCanvasUp}
          onPointerCancel={() => {
            dragStart.current = null;
          }}
          className="w-full h-[195px] block cursor-crosshair touch-none"
        />

        <div className="absolute right-2 bottom-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3.5, +(z * 1.35).toFixed(2)))}
            className="w-10 h-10 rounded-xl bg-zinc-950/90 border border-white/25 flex items-center justify-center text-white active:scale-95"
            aria-label="Приблизить карту"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, +(z / 1.35).toFixed(2)))}
            className="w-10 h-10 rounded-xl bg-zinc-950/90 border border-white/25 flex items-center justify-center text-white active:scale-95"
            aria-label="Отдалить карту"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setCenter({ x: hud.playerX, z: hud.playerZ });
              setZoom(1.8);
            }}
            className="w-10 h-10 rounded-xl bg-zinc-950/90 border border-white/25 flex items-center justify-center text-sky-400 active:scale-95"
            aria-label="Найти меня"
          >
            <LocateFixed className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute left-2 top-2 px-2 py-0.5 rounded-md bg-zinc-950/85 text-[10px] text-zinc-200 pointer-events-none">
          Нажмите на карту, чтобы поставить цель
        </div>
      </div>

      {/* Legend Strip */}
      <div className="px-2.5 py-1 bg-zinc-900/95 border-b border-white/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 shrink-0">
        {MAP_LEGEND.map((item) => (
          <div key={item.label} className="flex items-center gap-1 text-[10px] text-zinc-200 font-medium">
            <span
              className={`w-4 h-4 rounded-full ${item.bg} ${item.text} border border-white/60 text-[8.5px] font-black flex items-center justify-center`}
            >
              {item.icon === 'barber' ? (
                <Scissors className="w-2.5 h-2.5" />
              ) : item.icon === 'clothing' ? (
                <Shirt className="w-2.5 h-2.5" />
              ) : item.icon === 'weapons' ? (
                <Crosshair className="w-2.5 h-2.5" />
              ) : item.icon === 'food' ? (
                <Utensils className="w-2.5 h-2.5" />
              ) : item.icon === 'grocery' ? (
                <ShoppingBasket className="w-2.5 h-2.5" />
              ) : item.icon === 'gas' ? (
                <Fuel className="w-2.5 h-2.5" />
              ) : item.icon === 'hospital' ? (
                <HeartPulse className="w-2.5 h-2.5" />
              ) : item.icon === 'pharmacy' ? (
                <Plus className="w-2.5 h-2.5" strokeWidth={3} />
              ) : item.icon === 'gym' ? (
                <Dumbbell className="w-2.5 h-2.5" />
              ) : item.icon === 'bus' ? (
                <Bus className="w-2.5 h-2.5" />
              ) : item.icon === 'taxi' ? (
                <Car className="w-2.5 h-2.5" />
              ) : (
                item.glyph
              )}
            </span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      {/* Tab Body */}
      {mode === 'taxi' && taxiTab === 'driver' ? (
        <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2.5">
          {statusMsg && (
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-xs font-medium text-amber-200 flex items-center justify-between gap-2">
              <span>{statusMsg}</span>
              <button
                type="button"
                onClick={() => setStatusMsg(null)}
                className="text-amber-300/80 hover:text-white px-1.5 py-0.5 text-xs font-bold shrink-0"
                aria-label="Скрыть уведомление"
              >
                ✕
              </button>
            </div>
          )}

          {/* Stats & Shift Toggle */}
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-white">Кабинет водителя</div>
                <div className="text-[11px] text-zinc-400">
                  {taxiState?.inTaxiVehicle
                    ? 'Вы за рулём такси — готово к заказам'
                    : 'Возьмите рабочее такси или нажмите кнопку ниже'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = engineRef.current?.toggleTaxiShift();
                  if (res) setStatusMsg(res.message);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 active:scale-95 ${
                  taxiState?.driverOnShift
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'bg-zinc-800 text-zinc-100 border border-white/20'
                }`}
              >
                {taxiState?.driverOnShift ? 'На линии ✓' : 'На линию'}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="bg-zinc-950/80 rounded-xl p-1.5 border border-white/5">
                <div className="text-[9px] text-zinc-400 flex items-center justify-center gap-0.5">
                  <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                  <span>Рейтинг</span>
                </div>
                <div className="text-xs font-bold text-amber-300 font-mono-num">
                  {(taxiState?.driverRating ?? 5).toFixed(2)}
                </div>
              </div>
              <div className="bg-zinc-950/80 rounded-xl p-1.5 border border-white/5">
                <div className="text-[9px] text-zinc-400">Серия</div>
                <div className="text-xs font-bold text-fuchsia-300 font-mono-num">
                  {taxiState?.streak ?? 0} · x{(taxiState?.multiplier ?? 1).toFixed(2)}
                </div>
              </div>
              <div className="bg-zinc-950/80 rounded-xl p-1.5 border border-white/5">
                <div className="text-[9px] text-zinc-400">Поездок</div>
                <div className="text-xs font-bold text-white font-mono-num">
                  {taxiState?.driverCompletedTrips ?? 0}
                </div>
              </div>
              <div className="bg-zinc-950/80 rounded-xl p-1.5 border border-white/5">
                <div className="text-[9px] text-zinc-400">Доход</div>
                <div className="text-xs font-bold text-emerald-400 font-mono-num">
                  ${taxiState?.driverEarnedToday ?? 0}
                </div>
              </div>
            </div>

            {!taxiState?.inTaxiVehicle && (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const res = engineRef.current?.spawnOrEnterShiftTaxi();
                    if (res) setStatusMsg(res.message);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-2 shadow-md active:scale-[0.98]"
                >
                  <Car className="w-4 h-4" />
                  <span>Подать рабочее такси рядом</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    engineRef.current?.setGpsTarget(TAXI_DEPOT_POS.x, TAXI_DEPOT_POS.z, 'Таксопарк «Пальма Go»');
                    setCenter({ x: TAXI_DEPOT_POS.x, z: TAXI_DEPOT_POS.z });
                    setZoom(1.8);
                    setStatusMsg('Маршрут к Таксопарку поставлен на карту');
                  }}
                  className="w-full py-2 rounded-xl bg-zinc-800/90 border border-white/15 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98]"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>GPS к Таксопарку (Т)</span>
                </button>
              </div>
            )}
          </div>

          {/* Active Order */}
          {taxiState?.activeOrder ? (
            <div className="bg-emerald-500/15 border border-emerald-400/40 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-300">
                  {taxiState.activeOrder.isExpress ? 'СРОЧНО · ' : ''}
                  {taxiState.activeOrder.stage === 'to_pickup' ? 'Подача к клиенту' : 'В пути к точке'}
                </span>
                <span className="text-xs font-bold text-emerald-400 font-mono-num">
                  +${taxiState.activeOrder.fare} · {taxiState.activeOrder.timeLeft}с
                </span>
              </div>
              {!taxiState.inTaxiVehicle && (
                <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-[11px] font-semibold text-amber-200">
                  Сядьте в жёлтое такси [F], чтобы продолжить заказ
                </div>
              )}
              <div className="text-sm font-bold text-white">{taxiState.activeOrder.passengerName}</div>
              <div className="text-[11px] text-zinc-200">
                {taxiState.activeOrder.fromName} → {taxiState.activeOrder.toName}
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className={`text-xs font-mono-num ${taxiState.activeOrder.timeLeft <= 12 ? 'text-red-300 font-bold' : 'text-emerald-200'}`}>
                  {taxiState.activeOrder.distM} м · {taxiState.activeOrder.timeLeft}/{taxiState.activeOrder.timeLimit}с
                </span>
                <button
                  type="button"
                  onClick={() => {
                    engineRef.current?.cancelTaxiOrder();
                    setStatusMsg('Заказ отменён');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-red-500/25 border border-red-400/50 text-red-200 text-xs font-bold active:scale-95"
                >
                  Отменить
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-300">Доступные заказы рядом</span>
                <button
                  type="button"
                  onClick={() => engineRef.current?.refreshTaxiOrders()}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-amber-300 flex items-center gap-1.5 font-semibold active:scale-95"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Обновить</span>
                </button>
              </div>
              {(taxiState?.availableOrders ?? []).map((ord) => (
                <div
                  key={ord.id}
                  className="bg-zinc-900 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                      {ord.isExpress && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[9px] font-black shrink-0">
                          VIP
                        </span>
                      )}
                      <span className="truncate">{ord.fromName} → {ord.toName}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                      {ord.passengerName} · {ord.tierLabel} · {ord.distToPickupM} м · {ord.timeLimit}с
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = engineRef.current?.acceptTaxiOrder(ord.id);
                      if (res) setStatusMsg(res.message);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs shrink-0 active:scale-95"
                  >
                    +${ord.fare}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : mode === 'taxi' && taxiTab === 'bus' ? (
        <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2.5">
          <div className="text-[11px] text-zinc-400">
            Автобусы реально курсируют по маршрутам и останавливаются на остановках. Проезд — $6. Подойдите к автобусу, чтобы сесть внутрь!
          </div>
          {BUS_ROUTES.map((r) => (
            <div key={r.routeNum} className="bg-zinc-900 border border-white/10 rounded-2xl p-2.5 space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded-md text-xs font-black text-white shrink-0"
                  style={{ backgroundColor: r.color }}
                >
                  №{r.routeNum}
                </span>
                <span className="text-xs font-bold text-white truncate">{r.name}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {r.waypoints
                  .filter((w) => Boolean(w.stopName))
                  .map((wp) => (
                    <button
                      key={wp.stopName}
                      type="button"
                      onClick={() => {
                        setCenter({ x: wp.x, z: wp.z });
                        setZoom(1.9);
                        engineRef.current?.setGpsTarget(wp.x, wp.z, wp.stopName ?? 'Остановка');
                      }}
                      className="px-2 py-1 rounded-lg bg-zinc-950 border border-white/10 hover:border-sky-400/50 text-[10px] text-sky-200"
                    >
                      {wp.stopName}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Client Order & Maps Sheet */}
          <div className="flex-1 min-h-0 overflow-y-auto phone-scroll p-3 space-y-2.5">
            {taxiState && taxiState.clientRideStage !== 'idle' && (
              <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/50 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                  <span>
                    {taxiState.clientRideStage === 'approaching'
                      ? 'Водитель едет к вам...'
                      : 'Поездка в такси'}
                  </span>
                  <span className="font-mono-num">{taxiState.clientDistM} м</span>
                </div>
                <div className="text-xs text-white truncate">Пункт: {taxiState.clientDestName}</div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.skipTaxiRide()}
                    className="flex-1 py-1.5 rounded-lg bg-amber-400 text-zinc-950 text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Пропустить поездку</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.cancelTaxiRide()}
                    className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-400/40 text-red-300 text-xs font-bold flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Отмена</span>
                  </button>
                </div>
              </div>
            )}

            <div className="bg-zinc-900/90 border border-white/10 rounded-2xl p-2.5 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] text-amber-400 font-semibold flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>Выбрано место назначения</span>
                </div>
                <div className="text-sm font-bold text-white truncate mt-0.5">{pinDistrict}</div>
                <div className="text-[11px] text-zinc-400 font-mono-num">
                  Дистанция: {distanceM} м · Коорд: {pin.x}, {pin.z}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs text-zinc-400">Поездка</div>
                <div className="text-base font-bold text-emerald-400 font-mono-num">${fare}</div>
              </div>
            </div>

            {mode === 'taxi' && (
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'economy', label: 'Эконом', sub: 'Жёлтый седан' },
                    { id: 'comfort', label: 'Комфорт', sub: 'Быстрее подача' },
                    { id: 'vip', label: 'Бизнес', sub: 'Чёрный VIP' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTier(t.id)}
                    className={`p-2 rounded-xl border text-left transition-colors ${
                      tier === t.id
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-zinc-900 border-white/10 text-zinc-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{t.label}</div>
                    <div className="text-[10px] opacity-75 truncate">{t.sub}</div>
                  </button>
                ))}
              </div>
            )}

            <div>
              <div className="text-[11px] text-zinc-400 font-medium mb-1.5">Быстрый выбор места</div>
              <div className="flex flex-wrap gap-1.5">
                {ISLAND_LANDMARKS.map((lm) => (
                  <button
                    key={lm.name}
                    type="button"
                    onClick={() => {
                      setPin({ x: lm.x, z: lm.z });
                      setCenter({ x: lm.x, z: lm.z });
                      setZoom(1.7);
                      setStatusMsg(null);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-[11px] text-zinc-200 text-left"
                  >
                    {lm.name}
                  </button>
                ))}
              </div>
            </div>

            {statusMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-white/10 bg-zinc-900/95 shrink-0 flex flex-col gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  engineRef.current?.setGpsTarget(pin.x, pin.z, pinDistrict);
                  setStatusMsg(`Маршрут построен: ${pinDistrict}`);
                }}
                className="flex-1 h-10 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <MapPin className="w-4 h-4" />
                <span>Метка GPS ({distanceM}м)</span>
              </button>
              {hud.waypoint && (
                <button
                  type="button"
                  onClick={() => {
                    engineRef.current?.clearGpsWaypoint();
                    setStatusMsg('Метка убрана');
                  }}
                  className="px-3 h-10 rounded-xl bg-zinc-800 border border-white/15 text-zinc-200 font-bold text-xs active:scale-[0.98]"
                >
                  Убрать
                </button>
              )}
            </div>
            <button
              type="button"
              disabled={taxiState?.clientRideStage !== undefined && taxiState.clientRideStage !== 'idle'}
              onClick={handleCallTaxi}
              className="w-full h-11 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-zinc-700 disabled:text-zinc-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
            >
              <Navigation className="w-4 h-4" />
              <span>
                {taxiState?.clientRideStage && taxiState.clientRideStage !== 'idle'
                  ? 'Такси уже в пути...'
                  : `Вызвать такси сюда · $${fare}`}
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
