import { Easing, interpolate } from 'remotion';
import type { Waypoint } from './types';

export function seededHash(n: number): number {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export function seededRandom(seed: number): number {
  return seededHash(seed) / 4294967296;
}

/** Smooth 2D trigonometric field for deterministic organic topography / shader motion */
export function organicField2D(x: number, y: number, t: number): number {
  const a = Math.sin(x * 1.35 + t * 0.9) * Math.cos(y * 1.1 - t * 0.65);
  const b = Math.sin((x * 0.7 - y * 0.95) * 1.9 + t * 0.7) * 0.55;
  const c = Math.cos((x * 1.8 + y * 1.4) + Math.sin(t * 0.5) * 1.3) * 0.35;
  const d = Math.sin(Math.hypot(x - 0.15, y + 0.25) * 2.8 - t * 1.1) * 0.45;
  return a + b + c + d;
}

/** Interpolate a 2D cursor/actor position cleanly across declarative Waypoints */
export function evaluateWaypoints(
  frame: number,
  waypoints: Waypoint[]
): { x: number; y: number } {
  if (!waypoints.length) return { x: 0, y: 0 };
  if (waypoints.length === 1) return { x: waypoints[0].x, y: waypoints[0].y };

  const frames = waypoints.map((w) => w.frame);
  const xs = waypoints.map((w) => w.x);
  const ys = waypoints.map((w) => w.y);

  const opts = {
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
    easing: Easing.bezier(0.37, 0, 0.25, 1),
  };

  return {
    x: interpolate(frame, frames, xs, opts),
    y: interpolate(frame, frames, ys, opts),
  };
}
