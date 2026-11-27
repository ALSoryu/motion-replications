import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const scrambleTextSchema = z.object({
  content: z.object({
    text: z.string(),
    subtitle: z.string().optional(),
    glyphSet: z.string(),
  }),
  style: z.object({
    fontSize: z.number().min(20).max(120),
    waves: z.number().int().min(1).max(6),
    staggerPerStep: z.number().min(1).max(15),
  }),
  theme: themeSchema,
});

export type ScrambleTextProps = z.infer<typeof scrambleTextSchema>;
