// The machine-readable form of docs/03-content-model.md.
// Imported by src/content.config.ts (build) and scripts/validate.ts (CI) — keep it free of
// `astro:*` virtual modules so plain Node can load it.
import { z } from 'astro/zod';

export const LANGS = ['en', 'cs'] as const;
export const lang = z.enum(LANGS);
export type Lang = z.infer<typeof lang>;

// `planned` is a catalog stub: listed as "in preparation", never gets its own page (docs/05, Phase 2).
export const STATUSES = ['planned', 'draft', 'review', 'published'] as const;
export const status = z.enum(STATUSES);
export type Status = z.infer<typeof status>;

const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'ids are lowercase-kebab-case (a-z, 0-9, -)');

/** A plain string, or one string per language. */
const localized = z.union([z.string().min(1), z.partialRecord(lang, z.string().min(1))]);

const source = z.union([
  z.url(),
  z.object({ title: z.string().min(1), url: z.url().optional() }),
]);

// ---------------------------------------------------------------- registries

export const groupSchema = z.object({
  id,
  i18n: z.partialRecord(lang, z.object({ title: z.string().min(1) })),
});

export const categorySchema = z.object({
  id,
  group: id,
  i18n: z.partialRecord(
    lang,
    z.object({ title: z.string().min(1), description: z.string().optional() }),
  ),
});

export const organizationSchema = z.object({
  id,
  name: z.string().min(1),
  url: z.url(),
  description: localized.optional(),
});

export const authorSchema = z.object({
  id,
  name: z.string().min(1),
  affiliation: z.string().optional(),
  url: z.url().optional(),
  bio: localized.optional(),
});

// ---------------------------------------------------------------- risk.yaml

const scaleValue = z.number().min(1).max(5);
const rationale = z.string().trim().min(1, 'every metric needs a rationale');

const scaleMetric = z.strictObject({
  value: scaleValue,
  rationale,
  sources: z.array(source).default([]),
});

export const METRICS = ['scope', 'severity', 'speculativeness', 'attention', 'tractability'] as const;
export type MetricKey = (typeof METRICS)[number];

export const metricsSchema = z.strictObject({
  scope: scaleMetric.optional(),
  severity: scaleMetric.optional(),
  speculativeness: scaleMetric.optional(),
  attention: z
    .strictObject({
      order_of_magnitude: z.number().int().min(0).max(9),
      rationale,
      sources: z.array(source).default([]),
    })
    .optional(),
  tractability: scaleMetric.optional(),
});

export const ACTION_KINDS = ['learn', 'donate', 'join', 'act'] as const;

export const riskSchema = z
  .strictObject({
    id,
    category: id,
    status,
    maintainer: id.optional(),
    metrics: metricsSchema.default({}),
    organizations: z.array(id).default([]),
    related: z.array(id).default([]),
    actions: z
      .array(
        z.strictObject({ label: localized, url: z.url(), kind: z.enum(ACTION_KINDS) }),
      )
      .default([]),
    i18n: z.partialRecord(
      lang,
      z.strictObject({
        title: z.string().min(1),
        elevator_pitch: z.string().trim().min(1).optional(),
      }),
    ),
  })
  .superRefine((risk, ctx) => {
    if (!Object.keys(risk.i18n).length) {
      ctx.addIssue({ code: 'custom', path: ['i18n'], message: 'needs at least one language' });
    }
    // Drafts may be incomplete; anything heading for readers must carry the full record.
    if (risk.status === 'review' || risk.status === 'published') {
      for (const m of METRICS) {
        if (!risk.metrics[m]) {
          ctx.addIssue({
            code: 'custom',
            path: ['metrics', m],
            message: `status "${risk.status}" requires all five metrics (missing ${m})`,
          });
        }
      }
      if (!risk.maintainer) {
        ctx.addIssue({ code: 'custom', path: ['maintainer'], message: `status "${risk.status}" requires a maintainer` });
      }
    }
  });

export type Risk = z.infer<typeof riskSchema>;

// ---------------------------------------------------------------- level texts & stories

export const READING_KINDS = ['blog', 'video', 'article', 'podcast', 'book', 'report', 'paper', 'other'] as const;

/** Source-type ladder (docs/03 §7). Mismatches warn, never fail. */
export const LADDER: Record<1 | 2 | 3, readonly (typeof READING_KINDS)[number][]> = {
  1: ['blog', 'video', 'article', 'podcast'],
  2: ['book', 'report', 'article'],
  3: ['paper', 'report'],
};

const date = z.coerce.date();

export const textSchema = z
  .strictObject({
    risk: id,
    lang,
    // absent ⇒ this file is the impact story (story.mdx)
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    title: z.string().optional(),
    authors: z.array(id).default([]),
    reviewers: z.array(id).default([]),
    status: status.exclude(['planned']),
    last_reviewed: date.optional(),
    translation_of: z.union([date, z.string().min(1)]).nullable().optional(),
    further_reading: z
      .array(z.strictObject({ title: z.string().min(1), url: z.url(), kind: z.enum(READING_KINDS) }))
      .default([]),
  })
  .superRefine((t, ctx) => {
    if (t.status !== 'draft' && !t.authors.length) {
      ctx.addIssue({ code: 'custom', path: ['authors'], message: 'non-draft texts need named authors' });
    }
  });

export type Text = z.infer<typeof textSchema>;

// ---------------------------------------------------------------- standalone pages (about, …)

export const pageSchema = z.strictObject({
  lang,
  title: z.string().min(1),
  description: z.string().optional(),
  authors: z.array(id).default([]),
  status: status.exclude(['planned']),
});
