import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const warpOverlaySchema = z.object({
  content: z.object({
    screenTitle: z.string(),
    items: z.array(z.object({ title: z.string(), preview: z.string(), selected: z.boolean() })),
    confirmTitle: z.string(),
    confirmMessage: z.string(),
    confirmCta: z.string(),
    cancelCta: z.string(),
  }),
  theme: themeSchema,
});

export type WarpOverlayProps = z.infer<typeof warpOverlaySchema>;
