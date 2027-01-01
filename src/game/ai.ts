export type NpcPersonality = 'cautious' | 'curious' | 'bold' | 'commuter';
export type NpcAiState = 'walk' | 'idle_look' | 'chat' | 'dodge_car' | 'watch' | 'cower' | 'flee';

export type PoliceCarRole = 'intercept' | 'flank_left' | 'flank_right' | 'pit_block' | 'search';
export type OfficerAiState = 'advance' | 'strafe_fire' | 'retreat_cover' | 'arrest' | 'search_lkp';

export function pickNpcPersonality(seed?: number): NpcPersonality {
  const pool: NpcPersonality[] = ['commuter', 'cautious', 'curious', 'bold'];
  if (typeof seed === 'number') {
    return pool[Math.abs(seed) % pool.length];
  }
  const r = Math.random();
  if (r < 0.36) return 'commuter';
  if (r < 0.66) return 'cautious';
  if (r < 0.86) return 'curious';
  return 'bold';
}

export function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

/**
 * Computes predicted intercept coordinates for a pursuing police car so it cuts off
 * a speeding player instead of trailing directly behind the bumper.
 */
export function computePoliceCarTarget(
  role: PoliceCarRole,
  px: number,
  pz: number,
  pvx: number,
  pvz: number,
  carX: number,
  carZ: number,
  lkpX: number,
  lkpZ: number,
  hasVisual: boolean,
  elapsed: number
): { tx: number; tz: number } {
  if (!hasVisual || role === 'search') {
    // Sweep in a slow search circle around the player's last known position
    const ang = elapsed * 0.55 + (carX * 0.03 + carZ * 0.02);
    return {
      tx: lkpX + Math.cos(ang) * 18,
      tz: lkpZ + Math.sin(ang) * 18,
    };
  }

  const dist = Math.hypot(px - carX, pz - carZ);
  const leadTime = Math.min(1.65, dist / 24);
  const predX = px + pvx * leadTime;
  const predZ = pz + pvz * leadTime;

  const pSpeed = Math.hypot(pvx, pvz);
  const dirX = pSpeed > 1.5 ? pvx / pSpeed : (px - carX) / Math.max(1, dist);
  const dirZ = pSpeed > 1.5 ? pvz / pSpeed : (pz - carZ) / Math.max(1, dist);
  // Perpendicular right vector
  const rightX = -dirZ;
  const rightZ = dirX;

  if (role === 'flank_left') {
    return {
      tx: predX - rightX * 10,
      tz: predZ - rightZ * 10,
    };
  }
  if (role === 'flank_right') {
    return {
      tx: predX + rightX * 10,
      tz: predZ + rightZ * 10,
    };
  }
  if (role === 'pit_block') {
    return {
      tx: predX + dirX * 9 + rightX * 2.5,
      tz: predZ + dirZ * 9 + rightZ * 2.5,
    };
  }
  return { tx: predX, tz: predZ };
}

/**
 * Simple 2D AABB segment intersection test for police line-of-sight checks against buildings.
 */
export function segmentIntersectsRect(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dz = z2 - z1;

  const clip = (p: number, q: number): boolean => {
    if (Math.abs(p) < 1e-6) {
      return q >= 0;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };

  if (
    clip(-dx, x1 - minX) &&
    clip(dx, maxX - x1) &&
    clip(-dz, z1 - minZ) &&
    clip(dz, maxZ - z1)
  ) {
    return t1 >= t0;
  }
  return false;
}
