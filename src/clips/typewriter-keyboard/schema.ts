import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const typewriterKeyboardSchema = z.object({
  content: z.object({
    typedText: z.string(),
    suggestions: z.array(z.string()),
    deleteKeyColor: z.string(),
  }),
  theme: themeSchema,
});

export type TypewriterKeyboardProps = z.infer<typeof typewriterKeyboardSchema>;
