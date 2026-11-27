import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const particleOrbSchema = z.object({
  content: z.object({
    shellParticles: z.number().int().min(80).max(500),
    coreParticles: z.number().int().min(80).max(400),
    caption: z.string().optional(),
  }),
  theme: themeSchema,
});

export type ParticleOrbProps = z.infer<typeof particleOrbSchema>;
