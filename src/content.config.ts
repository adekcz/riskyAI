import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { parse as parseYaml } from 'yaml';
import { CONTENT_DIR } from './lib/content-source.mjs';
import {
  authorSchema,
  categorySchema,
  groupSchema,
  organizationSchema,
  pageSchema,
  riskSchema,
  textSchema,
} from './lib/schema.ts';

const base = (p: string) => `${CONTENT_DIR}/${p}`;

// content/categories.yaml holds both levels of the taxonomy: { groups: [...], categories: [...] }
const groups = defineCollection({
  loader: file(base('categories.yaml'), { parser: (t) => parseYaml(t).groups ?? [] }),
  schema: groupSchema,
});

const categories = defineCollection({
  loader: file(base('categories.yaml'), { parser: (t) => parseYaml(t).categories ?? [] }),
  schema: categorySchema,
});

const organizations = defineCollection({
  loader: file(base('organizations.yaml')),
  schema: organizationSchema,
});

const authors = defineCollection({
  loader: file(base('authors.yaml')),
  schema: authorSchema,
});

const risks = defineCollection({
  loader: glob({
    pattern: '*/risk.yaml',
    base: base('risks'),
    generateId: ({ data }) => String(data.id),
  }),
  schema: riskSchema,
});

// Entry ids look like `<risk>/<lang>/l1` or `<risk>/<lang>/story`.
const texts = defineCollection({
  loader: glob({
    pattern: '*/{en,cs}/{l1,l2,l3,story}.mdx',
    base: base('risks'),
    generateId: ({ entry }) => entry.replace(/\.mdx$/, ''),
  }),
  schema: textSchema,
});

// Optional standalone pages, e.g. content/pages/en/about.mdx
const pages = defineCollection({
  loader: glob({
    pattern: '{en,cs}/*.mdx',
    base: base('pages'),
    generateId: ({ entry }) => entry.replace(/\.mdx$/, ''),
  }),
  schema: pageSchema,
});

export const collections = { groups, categories, organizations, authors, risks, texts, pages };
