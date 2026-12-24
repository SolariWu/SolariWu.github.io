import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories, slugFromFile } from './lib/posts.ts';

// Published posts are in src/content/writing. The tests use their own posts.
const folders = [process.env.POSTS_DIR ?? 'src/content/writing'];

// Drafts are private: only the preview on your computer (npm run dev) shows them.
if (import.meta.env.DEV) folders.push('drafts');

const text = z.string().trim().min(1);
const dateHelp = 'Write the date like this: 2026-12-31';

const writing = defineCollection({
  loader: glob({
    base: '.',
    pattern: folders.map((folder) => `${folder}/*.md`),
    generateId: ({ entry }) => slugFromFile(entry),
  }),
  schema: ({ image }) =>
    z.strictObject({
      title: text,
      date: z.union([z.date(), z.iso.date(dateHelp)], dateHelp).transform((day) => new Date(day)),
      category: z.enum(categories),
      tags: z.array(text).default([]),
      summary: text,
      picture: z.strictObject({ file: image(), caption: text, description: text }).optional(),
    }),
});

export const collections = { writing };
