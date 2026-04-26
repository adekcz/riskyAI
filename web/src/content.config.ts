import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const risks = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/risks' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = { risks };
