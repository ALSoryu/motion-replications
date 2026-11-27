import { z } from 'zod';

export const framerAiPromptSchema = z.object({
  headerTitle: z.string().default('New Chat'),
  placeholder: z.string().default('Ask Framer...'),
  promptText: z
    .string()
    .default('Create a sleek black homepage for an AI well-being research lab called Bloom.'),
  modelName: z.string().default('Opus 4.8'),
  accentColor: z.string().default('#3b82f6'),
  highlightColor: z.string().default('#e0f2fe'),
  backgroundColor: z.string().default('#010208'),
});

export type FramerAiPromptProps = z.infer<typeof framerAiPromptSchema>;
