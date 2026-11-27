import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const specimenPosterSchema = z.object({
  content: z.object({
    topColumns: z.array(z.object({ top: z.string(), bottom: z.string() })),
    leftLabel: z.object({ line1: z.string(), line2: z.string() }),
    rightLabel: z.object({ line1: z.string(), line2: z.string() }),
    bottomColumns: z.array(z.object({ top: z.string(), bottom: z.string() })),
    specimenImageUrl: z.string().optional(),
  }),
  theme: themeSchema,
});

export type SpecimenPosterProps = z.infer<typeof specimenPosterSchema>;
