import { z } from 'zod';
import { themeSchema, waypointSchema } from '../../core/types';

export const magneticFilingsSchema = z.object({
  grid: z.object({
    cols: z.number().int().min(6).max(20),
    rows: z.number().int().min(6).max(20),
    needleLength: z.number().min(8).max(30),
    fieldMode: z.enum(['attract', 'vortex', 'repel']),
  }),
  content: z.object({
    caption: z.string().optional(),
  }),
  waypoints: z.array(waypointSchema),
  theme: themeSchema,
});

export type MagneticFilingsProps = z.infer<typeof magneticFilingsSchema>;
