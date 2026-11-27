import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const coverflowCardSchema = z.object({
  id: z.string(),
  title: z.string(),
  accentColor: z.string(),
  shape: z.enum(['dome', 'desk', 'cone', 'pleated', 'origami', 'oval', 'minimal']),
  imageUrl: z.string().optional(),
});

export const oddLightsSchema = z.object({
  content: z.object({
    brandLeft: z.string(),
    brandItalic: z.string(),
    catalogTag: z.string(),
    cards: z.array(coverflowCardSchema),
  }),
  theme: themeSchema,
});

export type OddLightsProps = z.infer<typeof oddLightsSchema>;
export type CoverflowCardData = z.infer<typeof coverflowCardSchema>;
