import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const fintechArcDialSchema = z.object({
  content: z.object({
    recipientName: z.string(),
    recipientAddr: z.string(),
    currency: z.string(),
    startBalance: z.number(),
    targetAmount: z.number(),
    securityChecks: z.array(z.string()),
    feeText: z.string(),
  }),
  theme: themeSchema,
});

export type FintechArcDialProps = z.infer<typeof fintechArcDialSchema>;
