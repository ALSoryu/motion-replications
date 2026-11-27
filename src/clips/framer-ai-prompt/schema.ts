import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const framerAiPromptSchema = z.object({
  content: z.object({
    headerTitle: z.string(),
    placeholder: z.string(),
    promptText: z.string(),
    modelName: z.string(),
  }),
  theme: themeSchema,
  camera: z.object({
    enableMacroPush: z.boolean(),
    macroScale: z.number().min(1).max(3.5),
  }),
});

export type FramerAiPromptProps = z.infer<typeof framerAiPromptSchema>;
