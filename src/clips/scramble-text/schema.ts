import { z } from 'zod';

export const scrambleTextSchema = z.object({
  text: z.string().default('Stagger'),
  backgroundColor: z.string().default('#0b100e'),
  textColor: z.string().default('#f2f4f3'),
  glyphColor: z.string().default('#dce4e0'),
  fontSize: z.number().min(20).max(120).default(44),
  glyphSet: z
    .string()
    .default('■□◇░▒▓█†‡※@#$%&!()[]{}~.-`'),
  waves: z.number().int().min(1).max(6).default(3),
});

export type ScrambleTextProps = z.infer<typeof scrambleTextSchema>;
