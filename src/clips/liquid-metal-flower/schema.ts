import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const liquidMetalFlowerSchema = z.object({
  content: z.object({
    petalCount: z.number().int().min(3).max(8),
    brandCaption: z.string().optional(),
  }),
  theme: themeSchema,
});

export type LiquidMetalFlowerProps = z.infer<typeof liquidMetalFlowerSchema>;
