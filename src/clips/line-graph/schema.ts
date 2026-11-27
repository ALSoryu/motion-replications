import { z } from 'zod';

const pointSchema = z.object({
  x: z.number(),
  y: z.number(),
  delta: z.number(),
});

export const lineGraphSchema = z.object({
  backgroundColor: z.string().default('#0a100e'),
  cardColor: z.string().default('#0f1614'),
  lineColor: z.string().default('#7cdac0'),
  negativeColor: z.string().default('#e05297'),
  positiveColor: z.string().default('#7cdac0'),
  points: z
    .array(pointSchema)
    .default([
      { x: 74, y: 214, delta: -42 },
      { x: 170, y: 264, delta: -73 },
      { x: 272, y: 198, delta: -30 },
      { x: 368, y: 216, delta: -18 },
      { x: 472, y: 162, delta: 72 },
      { x: 572, y: 98, delta: 88 },
    ]),
});

export type LineGraphProps = z.infer<typeof lineGraphSchema>;
