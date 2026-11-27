import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const gachaTokenSchema = z.object({
  ticker: z.string(),
  name: z.string(),
  shares: z.string(),
  color: z.string(),
  textColor: z.string(),
});

export const gachaCapsuleSchema = z.object({
  content: z.object({
    recipient: z.string(),
    totalDisplay: z.string(),
    summarySub: z.string(),
    footerTitle: z.string(),
    footerSub: z.string(),
    tokens: z.array(gachaTokenSchema),
  }),
  theme: themeSchema,
});

export type GachaCapsuleProps = z.infer<typeof gachaCapsuleSchema>;
