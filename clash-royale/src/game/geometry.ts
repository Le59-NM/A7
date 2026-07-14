import type { Vec2 } from '../types.ts';
import { ARENA_W, BRIDGE_LEFT_X, BRIDGE_RIGHT_X, RIVER_HALF, RIVER_Y } from './constants.ts';

export function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Returns the point a ground unit should move toward this tick, routing
 * through the nearest bridge if the destination is on the other side of the
 * river. Flying units ignore this and go straight to the destination. */
export function pathPoint(from: Vec2, dest: Vec2, flying: boolean): Vec2 {
  if (flying) return dest;
  const fromPlayerSide = from.y > RIVER_Y;
  const destPlayerSide = dest.y > RIVER_Y;
  if (fromPlayerSide === destPlayerSide) return dest;

  const bridgeX = from.x < ARENA_W / 2 ? BRIDGE_LEFT_X : BRIDGE_RIGHT_X;
  const crossY = destPlayerSide ? RIVER_Y + RIVER_HALF + 12 : RIVER_Y - RIVER_HALF - 12;
  return { x: bridgeX, y: crossY };
}

export function moveToward(pos: Vec2, dest: Vec2, maxDist: number): Vec2 {
  const dx = dest.x - pos.x;
  const dy = dest.y - pos.y;
  const d = Math.hypot(dx, dy);
  if (d <= maxDist || d === 0) return { ...dest };
  const t = maxDist / d;
  return { x: pos.x + dx * t, y: pos.y + dy * t };
}
