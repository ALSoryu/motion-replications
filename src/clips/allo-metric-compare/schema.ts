import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const alloMetricCompareSchema = z.object({
  content: z.object({
    brandName: z.string(),
    subtitle: z.string(),
    beforeLabel: z.string(),
    beforeValue: z.string(),
    afterLabel: z.string(),
    afterPrefix: z.string(),
    afterValue: z.string(),
    ctaBefore: z.string(),
    ctaAfter: z.string(),
    secondaryLeft: z.string(),
    secondaryRight: z.string(),
  }),
  theme: themeSchema,
});

export type AlloMetricCompareProps = z.infer<typeof alloMetricCompareSchema>;
