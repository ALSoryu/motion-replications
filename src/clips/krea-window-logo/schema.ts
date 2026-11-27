import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const kreaWindowLogoSchema = z.object({
  content: z.object({
    letters: z.array(z.string()),
    finalWordmark: z.string(),
    heroIndex: z.number().int().min(0),
  }),
  theme: themeSchema,
});

export type KreaWindowLogoProps = z.infer<typeof kreaWindowLogoSchema>;
