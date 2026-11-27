import { z } from 'zod';
import { themeSchema } from '../../core/types';

export const helixItemSchema = z.object({
  code: z.string(),
  title: z.string(),
  category: z.string(),
  accentA: z.string(),
  accentB: z.string(),
  imageUrl: z.string().optional(),
});

export const galleryHelixSchema = z.object({
  content: z.object({
    masthead: z.string(),
    subMeta: z.string(),
    items: z.array(helixItemSchema),
  }),
  theme: themeSchema,
});

export type GalleryHelixProps = z.infer<typeof galleryHelixSchema>;
