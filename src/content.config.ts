import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/posts',
  }),
  schema: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().default('随笔'),
    tags: z.array(z.string()).default([]),
    coverImage: z.string().optional(),
    coverCaption: z.string().optional(),
    pinned: z.boolean().default(false),
    draft: z.boolean().default(false),
    accent: z.enum(['cyan', 'amber', 'moss', 'slate']).default('cyan'),
  }),
});

export const collections = { posts };
