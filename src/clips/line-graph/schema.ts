import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const chartPointSchema = z.object({
  x: z.number(),
  y: z.number(),
  delta: z.number(),
  label: z.string().optional(),
});

export const lineGraphSchema = z.object({
  content: z.object({
    title: z.string().optional(),
    suffix: z.string(),
    points: z.array(chartPointSchema),
  }),
  theme: themeSchema,
});

export type LineGraphProps = z.infer<typeof lineGraphSchema>;
