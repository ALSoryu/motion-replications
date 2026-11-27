import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const blueprintPerspectiveSchema = z.object({
  content: z.object({
    hudText: z.string(),
    glyphsTop: z.array(z.string()),
    glyphsBottom: z.array(z.string()),
  }),
  motion: z.object({
    cycles: z.number().min(1).max(6),
    maxFanDeg: z.number().min(15).max(58),
  }),
  theme: themeSchema,
});

export type BlueprintPerspectiveProps = z.infer<typeof blueprintPerspectiveSchema>;
