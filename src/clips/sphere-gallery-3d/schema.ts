import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const sphereCardSchema = z.object({
  id: z.string(),
  bg: z.string(),
  accent: z.string(),
  label: z.string(),
  imageUrl: z.string().optional(),
});

export const sphereGallerySchema = z.object({
  content: z.object({
    radius: z.number().min(120).max(260),
    cards: z.array(sphereCardSchema),
  }),
  theme: themeSchema,
});

export type SphereGalleryProps = z.infer<typeof sphereGallerySchema>;
