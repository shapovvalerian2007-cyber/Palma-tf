/**
 * Crisp Canvas2D vector icons for shops & services on both the radar minimap and full GPS map.
 * Missions, story chapters, and side tasks intentionally keep bold single-letter badges (С, М, З, К, Б).
 */
export type MapIconKind =
  | 'clothing'
  | 'barber'
  | 'weapons'
  | 'food'
  | 'pharmacy'
  | 'dealer'
  | 'gym'
  | 'grocery'
  | 'gas'
  | 'hospital'
  | 'taxiDepot'
  | 'bus'
  | 'boat';

export function drawMapServiceIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  kind: MapIconKind
): void {
  const palette: Record<MapIconKind, { bg: string; border: string; fg: string }> = {
    clothing: { bg: '#9333ea', border: '#f3e8ff', fg: '#ffffff' },
    barber: { bg: '#0891b2', border: '#cffafe', fg: '#ffffff' },
    weapons: { bg: '#ea580c', border: '#ffedd5', fg: '#ffffff' },
    food: { bg: '#16a34a', border: '#dcfce7', fg: '#ffffff' },
    pharmacy: { bg: '#e11d48', border: '#ffe4e6', fg: '#ffffff' },
    dealer: { bg: '#0284c7', border: '#e0f2fe', fg: '#ffffff' },
    gym: { bg: '#d97706', border: '#fef3c7', fg: '#18181b' },
    grocery: { bg: '#059669', border: '#d1fae5', fg: '#ffffff' },
    gas: { bg: '#dc2626', border: '#fef08a', fg: '#ffffff' },
    hospital: { bg: '#ffffff', border: '#dc2626', fg: '#dc2626' },
    taxiDepot: { bg: '#facc15', border: '#18181b', fg: '#18181b' },
    bus: { bg: '#0284c7', border: '#e0f2fe', fg: '#ffffff' },
    boat: { bg: '#06b6d4', border: '#cffafe', fg: '#083344' },
  };
  const pal = palette[kind];

  ctx.save();
  ctx.translate(x, y);

  // Outer badge circle
  ctx.fillStyle = pal.bg;
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = Math.max(2, r * 0.2);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const u = r * 0.56;
  ctx.fillStyle = pal.fg;
  ctx.strokeStyle = pal.fg;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (kind) {
    case 'barber': {
      ctx.lineWidth = Math.max(1.3, r * 0.14);
      ctx.beginPath();
      ctx.moveTo(-u * 0.72, -u * 0.78);
      ctx.lineTo(u * 0.45, u * 0.42);
      ctx.moveTo(u * 0.72, -u * 0.78);
      ctx.lineTo(-u * 0.45, u * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-u * 0.48, u * 0.58, u * 0.28, 0, Math.PI * 2);
      ctx.arc(u * 0.48, u * 0.58, u * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'clothing': {
      ctx.beginPath();
      ctx.moveTo(-u * 0.36, -u * 0.72);
      ctx.lineTo(-u * 0.95, -u * 0.35);
      ctx.lineTo(-u * 0.72, u * 0.08);
      ctx.lineTo(-u * 0.48, -u * 0.08);
      ctx.lineTo(-u * 0.48, u * 0.78);
      ctx.lineTo(u * 0.48, u * 0.78);
      ctx.lineTo(u * 0.48, -u * 0.08);
      ctx.lineTo(u * 0.72, u * 0.08);
      ctx.lineTo(u * 0.95, -u * 0.35);
      ctx.lineTo(u * 0.36, -u * 0.72);
      ctx.quadraticCurveTo(0, -u * 0.42, -u * 0.36, -u * 0.72);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'weapons': {
      ctx.lineWidth = Math.max(1.3, r * 0.14);
      ctx.beginPath();
      ctx.arc(0, 0, u * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-u * 0.92, 0);
      ctx.lineTo(-u * 0.34, 0);
      ctx.moveTo(u * 0.34, 0);
      ctx.lineTo(u * 0.92, 0);
      ctx.moveTo(0, -u * 0.92);
      ctx.lineTo(0, -u * 0.34);
      ctx.moveTo(0, u * 0.34);
      ctx.lineTo(0, u * 0.92);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, u * 0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'food': {
      ctx.beginPath();
      ctx.arc(0, -u * 0.08, u * 0.72, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-u * 0.82, u * 0.04, u * 1.64, u * 0.24);
      ctx.beginPath();
      ctx.roundRect(-u * 0.72, u * 0.38, u * 1.44, u * 0.32, u * 0.16);
      ctx.fill();
      break;
    }
    case 'grocery': {
      // Shopping basket silhouette
      ctx.lineWidth = Math.max(1.3, r * 0.14);
      ctx.beginPath();
      ctx.moveTo(-u * 0.78, -u * 0.05);
      ctx.lineTo(u * 0.78, -u * 0.05);
      ctx.lineTo(u * 0.58, u * 0.72);
      ctx.lineTo(-u * 0.58, u * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-u * 0.44, -u * 0.05);
      ctx.lineTo(-u * 0.16, -u * 0.72);
      ctx.moveTo(u * 0.44, -u * 0.05);
      ctx.lineTo(u * 0.16, -u * 0.72);
      ctx.stroke();
      break;
    }
    case 'gas': {
      // Fuel pump dispenser + nozzle hose
      ctx.beginPath();
      ctx.roundRect(-u * 0.55, -u * 0.68, u * 0.92, u * 1.42, u * 0.16);
      ctx.fill();
      ctx.fillStyle = pal.bg;
      ctx.fillRect(-u * 0.36, -u * 0.46, u * 0.54, u * 0.38);
      ctx.strokeStyle = pal.fg;
      ctx.lineWidth = Math.max(1.4, r * 0.14);
      ctx.beginPath();
      ctx.moveTo(u * 0.38, -u * 0.2);
      ctx.lineTo(u * 0.76, -u * 0.2);
      ctx.lineTo(u * 0.76, u * 0.55);
      ctx.stroke();
      break;
    }
    case 'hospital': {
      // Bold medical "H" / cross emblem
      const t = u * 0.46;
      const l = u * 0.84;
      ctx.fillRect(-t * 0.5, -l, t, l * 2);
      ctx.fillRect(-l, -t * 0.5, l * 2, t);
      break;
    }
    case 'pharmacy': {
      const t = u * 0.48;
      const l = u * 0.82;
      ctx.fillRect(-t * 0.5, -l, t, l * 2);
      ctx.fillRect(-l, -t * 0.5, l * 2, t);
      break;
    }
    case 'dealer': {
      ctx.beginPath();
      ctx.moveTo(-u * 0.56, -u * 0.1);
      ctx.lineTo(-u * 0.36, -u * 0.62);
      ctx.lineTo(u * 0.36, -u * 0.62);
      ctx.lineTo(u * 0.56, -u * 0.1);
      ctx.lineTo(u * 0.82, -u * 0.02);
      ctx.lineTo(u * 0.82, u * 0.48);
      ctx.lineTo(-u * 0.82, u * 0.48);
      ctx.lineTo(-u * 0.82, -u * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-u * 0.72, u * 0.48, u * 0.34, u * 0.24);
      ctx.fillRect(u * 0.38, u * 0.48, u * 0.34, u * 0.24);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(-u * 0.36, -u * 0.48, u * 0.72, u * 0.28);
      break;
    }
    case 'taxiDepot': {
      ctx.fillRect(-u * 0.26, -u * 0.84, u * 0.52, u * 0.22);
      ctx.beginPath();
      ctx.moveTo(-u * 0.56, -u * 0.06);
      ctx.lineTo(-u * 0.34, -u * 0.56);
      ctx.lineTo(u * 0.34, -u * 0.56);
      ctx.lineTo(u * 0.56, -u * 0.06);
      ctx.lineTo(u * 0.82, u * 0.02);
      ctx.lineTo(u * 0.82, u * 0.5);
      ctx.lineTo(-u * 0.82, u * 0.5);
      ctx.lineTo(-u * 0.82, u * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-u * 0.72, u * 0.5, u * 0.32, u * 0.22);
      ctx.fillRect(u * 0.4, u * 0.5, u * 0.32, u * 0.22);
      break;
    }
    case 'gym': {
      ctx.fillRect(-u * 0.62, -u * 0.14, u * 1.24, u * 0.28);
      ctx.fillRect(-u * 0.88, -u * 0.56, u * 0.26, u * 1.12);
      ctx.fillRect(-u * 0.54, -u * 0.4, u * 0.18, u * 0.8);
      ctx.fillRect(u * 0.62, -u * 0.56, u * 0.26, u * 1.12);
      ctx.fillRect(u * 0.36, -u * 0.4, u * 0.18, u * 0.8);
      break;
    }
    case 'bus': {
      ctx.beginPath();
      ctx.roundRect(-u * 0.68, -u * 0.76, u * 1.36, u * 1.32, u * 0.22);
      ctx.fill();
      ctx.fillRect(-u * 0.6, u * 0.56, u * 0.28, u * 0.22);
      ctx.fillRect(u * 0.32, u * 0.56, u * 0.28, u * 0.22);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(-u * 0.5, -u * 0.52, u * 1.0, u * 0.56);
      break;
    }
    case 'boat': {
      ctx.lineWidth = Math.max(1.3, r * 0.14);
      ctx.beginPath();
      ctx.arc(0, -u * 0.55, u * 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -u * 0.35);
      ctx.lineTo(0, u * 0.65);
      ctx.moveTo(-u * 0.42, -u * 0.1);
      ctx.lineTo(u * 0.42, -u * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, u * 0.1, u * 0.58, 0.2 * Math.PI, 0.8 * Math.PI, false);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
