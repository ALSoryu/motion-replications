import { z } from 'zod';

export const themeSchema = z.object({
  background: z.string(),
  surface: z.string(),
  ink: z.string(),
  muted: z.string(),
  accent: z.string(),
  accentSecondary: z.string().optional(),
  border: z.string().optional(),
});

export type MotionTheme = z.infer<typeof themeSchema>;

export const waypointSchema = z.object({
  frame: z.number(),
  x: z.number(),
  y: z.number(),
});

export type Waypoint = z.infer<typeof waypointSchema>;

export const timingSchema = z.object({
  introFrames: z.number().int().min(0).default(10),
  speedMultiplier: z.number().min(0.25).max(3).default(1),
});

export type TimingConfig = z.infer<typeof timingSchema>;
