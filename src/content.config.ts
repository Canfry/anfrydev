import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: file('src/content/projects/projects.json', {
    // Use each project's position in the array as its id
    parser: (text) =>
      JSON.parse(text).map((project: object, index: number) => ({
        id: String(index),
        ...project,
      })),
  }),
  schema: ({ image }) =>
    z.object({
      header: z.string(),
      description: z.string(),
      descriptionEs: z.string(),
      descriptionFr: z.string(),
      repo: z.string(),
      website: z.string(),
      image: image(),
      skills: z.array(z.string()),
    }),
});

export const collections = { projects };
