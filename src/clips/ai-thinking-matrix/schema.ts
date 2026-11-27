import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const matrixPatternSchema = z.enum([
  'thinking',
  'searching',
  'exploring',
  'deciding',
  'generating',
  'extracting',
  'accelerating',
  'defining',
]);

export const aiStateItemSchema = z.object({
  label: z.string(),
  pattern: matrixPatternSchema,
});

export const aiThinkingMatrixSchema = z.object({
  content: z.object({
    states: z.array(aiStateItemSchema),
    spotlightIndices: z.array(z.number().int().min(0).max(7)),
  }),
  theme: themeSchema,
});

export type MatrixPattern = z.infer<typeof matrixPatternSchema>;
export type AiThinkingMatrixProps = z.infer<typeof aiThinkingMatrixSchema>;
