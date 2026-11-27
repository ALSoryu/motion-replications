import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const topographyPosterSchema = z.object({
  content: z.object({
    headline: z.string().optional(),
    subline: z.string().optional(),
    showPausePill: z.boolean(),
  }),
  field: z.object({
    contourLevels: z.number().int().min(6).max(24),
    speed: z.number().min(0.2).max(3),
    sunRadius: z.number().min(40).max(120),
  }),
  theme: themeSchema,
});

export type TopographyPosterProps = z.infer<typeof topographyPosterSchema>;
