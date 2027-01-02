import { memo, useEffect, useRef } from 'react';
import { HudSnapshot } from '../game/types';
import { ROAD_SEGMENTS } from '../game/world';
import { drawMapServiceIcon } from './mapIcons';

interface MinimapProps {
  hud: HudSnapshot;
  onOpenMap?: () => void;
}

function drawBadge(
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
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (glyph) {
    ctx.fillStyle = glyphColor;
    ctx.font = `900 ${Math.round(r * 1.15)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x, y + 0.5);
  }
}

export const Minimap = memo(function Minimap({ hud, onOpenMap }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 4x Retina backing store (448px drawn in crisp 224 logical coords) for razor-sharp roads & markers
    const logicalSize = 224;
    const dprScale = canvas.width / logicalSize;
    const size = logicalSize;
    const half = size / 2;
    const scale = 0.82; // sharper radar zoom around player

    ctx.setTransform(dprScale, 0, 0, dprScale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 3.5, 0, Math.PI * 2);
    ctx.clip();

    // Rich Deep Ocean Backdrop
    ctx.fillStyle = '#075985';
    ctx.fillRect(0, 0, size, size);

    ctx.translate(half, half);
    ctx.rotate(hud.playerYaw);
    ctx.translate(-hud.playerX * scale, -hud.playerZ * scale);

    // 4 Mega-Island Land Plates framed cleanly around Southern Cove Bay
    const drawPlate = (px: number, pz: number, pw: number, pd: number, inset: number) => {
      ctx.fillStyle = '#e2c588';
      ctx.fillRect((px - pw / 2) * scale, (pz - pd / 2) * scale, pw * scale, pd * scale);
      ctx.fillStyle = '#364d32';
      ctx.fillRect(
        (px - (pw - inset) / 2) * scale,
        (pz - (pd - inset) / 2) * scale,
        (pw - inset) * scale,
        (pd - inset) * scale
      );
    };
    drawPlate(0, -459, 2360, 1322, 46);
    drawPlate(-667.5, 661, 1025, 918, 42);
    drawPlate(730, 661, 900, 918, 42);
    drawPlate(62.5, 740, 435, 760, 32);
    drawPlate(1585, -60, 650, 620, 34); // East Industrial Factory Island

    // District Slabs matching world.ts with stronger legibility
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-310 * scale, -260 * scale, 620 * scale, 440 * scale);
    ctx.fillRect(320 * scale, -830 * scale, 560 * scale, 540 * scale);
    ctx.fillRect(-880 * scale, -260 * scale, 560 * scale, 440 * scale);
    ctx.fillRect(320 * scale, -170 * scale, 560 * scale, 580 * scale);

    // Beverly Woods (Rich Green Estates) & South Quarter
    ctx.fillStyle = '#2f5a2b';
    ctx.fillRect(-880 * scale, -830 * scale, 560 * scale, 500 * scale);
    ctx.fillStyle = '#3f3b38';
    ctx.fillRect(-130 * scale, 380 * scale, 460 * scale, 460 * scale);
    ctx.fillRect(320 * scale, 380 * scale, 560 * scale, 460 * scale);

    // SW Village Lake ("Тихие Пруды")
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(-460 * scale, 540 * scale, 42 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Piers & Wharf
    ctx.fillStyle = '#475569';
    ctx.fillRect(134 * scale, 45 * scale, 124 * scale, 178 * scale);
    ctx.fillRect(166 * scale, 216 * scale, 72 * scale, 52 * scale);
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(-7 * scale, 180 * scale, 14 * scale, 92 * scale);
    ctx.fillRect(247 * scale, -105.5 * scale, 58 * scale, 11 * scale);

    // Central Park
    ctx.fillStyle = '#3f7637';
    ctx.fillRect(-31 * scale, 49 * scale, 62 * scale, 62 * scale);

    // Pass 1: crisp dark road curb borders for strong figure-ground contrast
    ctx.fillStyle = '#0f172a';
    for (const seg of ROAD_SEGMENTS) {
      const w = Math.max(5.5, seg.width * scale) + 2.4;
      if (seg.axis === 'x') {
        ctx.fillRect(seg.start * scale - 1, (seg.coord - seg.width * 0.5) * scale - 1.2, (seg.end - seg.start) * scale + 2, w);
      } else {
        ctx.fillRect((seg.coord - seg.width * 0.5) * scale - 1.2, seg.start * scale - 1, w, (seg.end - seg.start) * scale + 2);
      }
    }

    // Pass 2: crisp asphalt surface & lane divider stripes
    for (const seg of ROAD_SEGMENTS) {
      if (seg.kind === 'highway') ctx.fillStyle = '#334155';
      else if (seg.kind === 'bridge') ctx.fillStyle = '#e2e8f0';
      else if (seg.kind === 'dirt') ctx.fillStyle = '#9c7d59';
      else ctx.fillStyle = '#7c8ba1';

      const w = Math.max(5.5, seg.width * scale);
      if (seg.axis === 'x') {
        ctx.fillRect(seg.start * scale, (seg.coord - seg.width * 0.5) * scale, (seg.end - seg.start) * scale, w);
        if (seg.kind === 'highway' || seg.kind === 'street') {
          ctx.fillStyle = seg.kind === 'highway' ? '#facc15' : 'rgba(248,250,252,0.45)';
          ctx.fillRect(seg.start * scale, seg.coord * scale - 0.75, (seg.end - seg.start) * scale, seg.kind === 'highway' ? 1.8 : 1.0);
        }
      } else {
        ctx.fillRect((seg.coord - seg.width * 0.5) * scale, seg.start * scale, w, (seg.end - seg.start) * scale);
        if (seg.kind === 'highway' || seg.kind === 'bridge' || seg.kind === 'street') {
          ctx.fillStyle = seg.kind === 'highway' || seg.kind === 'bridge' ? '#facc15' : 'rgba(248,250,252,0.45)';
          ctx.fillRect(seg.coord * scale - 0.75, seg.start * scale, seg.kind === 'highway' || seg.kind === 'bridge' ? 1.8 : 1.0, (seg.end - seg.start) * scale);
        }
      }
    }

    // Active GPS road-following navigation route polyline (waypoint / taxi order / mission / story)
    if (hud.gpsRoute && hud.gpsRoute.length >= 2) {
      const routeColor = hud.gpsTarget?.color ?? '#38bdf8';
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      hud.gpsRoute.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x * scale, p.z * scale);
        else ctx.lineTo(p.x * scale, p.z * scale);
      });
      ctx.strokeStyle = 'rgba(9,9,11,0.85)';
      ctx.lineWidth = 7.2;
      ctx.stroke();
      ctx.strokeStyle = routeColor;
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.restore();
    }

    // Helper: draw world blip upright relative to player screen rotation
    const drawUpright = (wx: number, wz: number, drawFn: (x: number, y: number) => void) => {
      ctx.save();
      ctx.translate(wx * scale, wz * scale);
      ctx.rotate(-hud.playerYaw);
      drawFn(0, 0);
      ctx.restore();
    };

    const flashBlue = Math.floor(performance.now() / 220) % 2 === 0;

    // 1. Subtle background entities first (cars, pickups)
    for (const b of hud.blips) {
      if (b.type === 'vehicle') {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(b.x * scale - 3, b.z * scale - 3, 6, 6);
      } else if (b.type === 'taxi') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(b.x * scale - 3.5, b.z * scale - 3.5, 7, 7);
      } else if (b.type === 'busStop') {
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0c4a6e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x * scale, b.z * scale, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (b.type === 'boat') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 8.5, 'boat');
        });
      } else if (b.type === 'pickup') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 8, '#16a34a', '#dcfce7', '$');
        });
      }
    }

    // 2. Crisp vector icons for shops/barbershops/services & bold letters for missions/tasks
    for (const b of hud.blips) {
      if (b.type === 'clothing') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10, 'clothing');
        });
      } else if (b.type === 'barber') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10, 'barber');
        });
      } else if (b.type === 'weapons') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10, 'weapons');
        });
      } else if (b.type === 'food') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 9.5, 'food');
        });
      } else if (b.type === 'pharmacy') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10, 'pharmacy');
        });
      } else if (b.type === 'dealer') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10, 'dealer');
        });
      } else if (b.type === 'gym') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10, 'gym');
        });
      } else if (b.type === 'grocery') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 9.5, 'grocery');
        });
      } else if (b.type === 'gas') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10, 'gas');
        });
      } else if (b.type === 'hospital') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10.5, 'hospital');
        });
      } else if (b.type === 'waypoint') {
        drawUpright(b.x, b.z, () => {
          ctx.strokeStyle = 'rgba(232,121,249,0.85)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
          ctx.stroke();
          drawBadge(ctx, 0, 0, 10.5, '#d946ef', '#fdf4ff', '★');
        });
      } else if (b.type === 'taxiDepot') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 10.5, 'taxiDepot');
        });
      } else if (b.type === 'bus') {
        drawUpright(b.x, b.z, () => {
          drawMapServiceIcon(ctx, 0, 0, 9.5, 'bus');
        });
      } else if (b.type === 'taxiOrder') {
        drawUpright(b.x, b.z, () => {
          ctx.strokeStyle = 'rgba(34,197,94,0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
          ctx.stroke();
          drawBadge(ctx, 0, 0, 10.5, '#16a34a', '#fef08a', 'К');
        });
      } else if (b.type === 'passive') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 10, '#f59e0b', '#451a03', 'З', '#18181b');
        });
      } else if (b.type === 'enemy') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 8, '#dc2626', '#fecaca', '×');
        });
      } else if (b.type === 'police') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 8.5, flashBlue ? '#2563eb' : '#dc2626', '#ffffff', 'П');
        });
      } else if (b.type === 'omon') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 9.5, '#1d4ed8', '#dbeafe', 'Щ');
        });
      } else if (b.type === 'army') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 10, '#65a30d', '#14532d', 'В', '#052e16');
        });
      } else if (b.type === 'witness') {
        drawUpright(b.x, b.z, () => {
          ctx.strokeStyle = 'rgba(249,115,22,0.75)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.stroke();
          drawBadge(ctx, 0, 0, 9.5, '#f97316', '#ffffff', '!');
        });
      } else if (b.type === 'mission') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 11.5, '#ef4444', '#fef08a', 'М');
        });
      } else if (b.type === 'story') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 12, '#06b6d4', '#ecfeff', 'С', '#083344');
        });
      } else if (b.type === 'ambulance') {
        drawUpright(b.x, b.z, () => {
          drawBadge(ctx, 0, 0, 10, flashBlue ? '#ffffff' : '#ef4444', '#dc2626', '+', flashBlue ? '#dc2626' : '#ffffff');
        });
      } else if (b.type === 'boss') {
        drawUpright(b.x, b.z, () => {
          ctx.strokeStyle = 'rgba(74,222,128,0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
          ctx.stroke();
          drawBadge(ctx, 0, 0, 11, '#4d7c0f', '#5eead4', 'Б', '#052e16');
        });
      }
    }

    ctx.restore();

    // Edge-clamped pointer badge for active Taxi Order, Waypoint, Story or Mission if outside radar view
    const taxiOrder = hud.taxiState?.activeOrder;
    const activeTarget = taxiOrder
      ? {
          x: taxiOrder.stage === 'to_pickup' ? taxiOrder.pickupX : taxiOrder.dropoffX,
          z: taxiOrder.stage === 'to_pickup' ? taxiOrder.pickupZ : taxiOrder.dropoffZ,
          bg: taxiOrder.isExpress ? '#f59e0b' : '#16a34a',
          border: '#fef08a',
          glyph: 'К',
          gc: '#ffffff',
        }
      : hud.waypoint
      ? { x: hud.waypoint.x, z: hud.waypoint.z, bg: '#d946ef', border: '#fdf4ff', glyph: '★', gc: '#ffffff' }
      : hud.story && hud.story.started && hud.story.chapter > 0 && hud.story.chapter < 6
      ? { x: hud.story.targetX, z: hud.story.targetZ, bg: '#06b6d4', border: '#ecfeff', glyph: 'С', gc: '#083344' }
      : hud.mission
      ? { x: hud.mission.targetX, z: hud.mission.targetZ, bg: '#ef4444', border: '#fef08a', glyph: 'М', gc: '#ffffff' }
      : null;
    if (activeTarget) {
      const dx = activeTarget.x - hud.playerX;
      const dz = activeTarget.z - hud.playerZ;
      const cos = Math.cos(hud.playerYaw);
      const sin = Math.sin(hud.playerYaw);
      const sx = dx * cos - dz * sin;
      const sz = dx * sin + dz * cos;
      const distPx = Math.hypot(sx * scale, sz * scale);
      if (distPx > half - 14) {
        const len = Math.max(0.001, Math.hypot(sx, sz));
        const mx = half + (sx / len) * (half - 14);
        const mz = half + (sz / len) * (half - 14);
        drawBadge(ctx, mx, mz, 10.5, activeTarget.bg, activeTarget.border, activeTarget.glyph, activeTarget.gc);
      }
    }

    // Center player arrow (always pointing up in camera direction)
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(half, half - 12);
    ctx.lineTo(half + 9, half + 10);
    ctx.lineTo(half, half + 5);
    ctx.lineTo(half - 9, half + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Radar outer ring
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(half, half, half - 2.5, 0, Math.PI * 2);
    ctx.stroke();

    // True Rotating North ("N") indicator on rim
    const northAngle = hud.playerYaw - Math.PI / 2;
    const nx = half + Math.cos(northAngle) * (half - 12);
    const ny = half + Math.sin(northAngle) * (half - 12);
    drawBadge(ctx, nx, ny, 9.5, '#09090b', '#e2e8f0', 'N', '#f8fafc');
  }, [hud]);

  return (
    <button
      type="button"
      onClick={onOpenMap}
      title="Открыть карту и навигатор (M)"
      aria-label="Открыть карту и навигатор"
      className="pointer-events-auto relative w-[84px] h-[84px] lg:w-[116px] lg:h-[116px] rounded-full bg-zinc-950/90 shadow-xl overflow-hidden shrink-0 active:scale-95 transition-transform"
    >
      <canvas ref={canvasRef} width={448} height={448} className="w-full h-full block" />
    </button>
  );
});
