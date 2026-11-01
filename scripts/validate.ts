#!/usr/bin/env node
// npm run validate — schema + referential integrity for the content tree (docs/03 §9, docs/04 §5).
// Errors fail CI; warnings are editorial judgment calls and only get reported.
// Runs on plain Node (>= 22.18, native type stripping); no Astro runtime needed.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse as parseYaml } from 'yaml';
import type { z } from 'astro/zod';
import { CONTENT_DIR, IS_DEMO } from '../src/lib/content-source.mjs';
import {
  authorSchema,
  categorySchema,
  groupSchema,
  LADDER,
  LANGS,
  organizationSchema,
  pageSchema,
  riskSchema,
  textSchema,
  type Risk,
  type Text,
} from '../src/lib/schema.ts';
import { L1_WORDS, wordCount } from '../src/lib/text-stats.ts';

const CI = !!process.env.GITHUB_ACTIONS;
const root = join(import.meta.dirname, '..');
let errors = 0;
let warnings = 0;

function report(kind: 'error' | 'warning', file: string, msg: string) {
  const rel = relative(root, file);
  if (kind === 'error') errors++;
  else warnings++;
  if (CI) console.log(`::${kind} file=${rel}::${msg}`);
  else console.log(`${kind === 'error' ? '\x1b[31m✖ error\x1b[0m' : '\x1b[33m⚠ warn \x1b[0m'}  ${rel}: ${msg}`);
}
const error = (f: string, m: string) => report('error', f, m);
const warn = (f: string, m: string) => report('warning', f, m);

function check<S extends z.ZodType>(schema: S, data: unknown, file: string, where = ''): z.infer<S> | undefined {
  const res = schema.safeParse(data);
  if (res.success) return res.data;
  for (const issue of res.error.issues) {
    const path = [where, ...issue.path.map(String)].filter(Boolean).join('.');
    error(file, `${path ? `${path}: ` : ''}${issue.message}`);
  }
  return undefined;
}

function readYaml(file: string): unknown {
  try {
    return parseYaml(readFileSync(file, 'utf8'));
  } catch (e) {
    error(file, `YAML parse error: ${(e as Error).message}`);
    return undefined;
  }
}

function splitFrontmatter(file: string): { data: unknown; body: string } | undefined {
  const raw = readFileSync(file, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) {
    error(file, 'missing YAML frontmatter (--- … ---)');
    return undefined;
  }
  try {
    return { data: parseYaml(m[1]), body: m[2] };
  } catch (e) {
    error(file, `frontmatter YAML parse error: ${(e as Error).message}`);
    return undefined;
  }
}

function registry<S extends z.ZodType>(file: string, items: unknown, schema: S, label: string) {
  const out = new Map<string, z.infer<S>>();
  if (!Array.isArray(items)) {
    error(file, `${label}: expected a list`);
    return out;
  }
  items.forEach((item, i) => {
    const parsed = check(schema, item, file, `${label}[${i}]`) as { id: string } | undefined;
    if (!parsed) return;
    if (out.has(parsed.id)) error(file, `${label}: duplicate id "${parsed.id}"`);
    out.set(parsed.id, parsed as z.infer<S>);
  });
  return out;
}

const asDate = (v: unknown) => (v instanceof Date ? v : typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(v) : undefined);

// ------------------------------------------------------------------ registries

console.log(`Validating ${relative(root, CONTENT_DIR) || '.'}${IS_DEMO ? ' (demo fixtures — content/ not present yet)' : ''}\n`);

const catFile = join(CONTENT_DIR, 'categories.yaml');
const orgFile = join(CONTENT_DIR, 'organizations.yaml');
const authFile = join(CONTENT_DIR, 'authors.yaml');
for (const f of [catFile, orgFile, authFile]) if (!existsSync(f)) error(f, 'required registry file is missing');

const catDoc = (existsSync(catFile) ? readYaml(catFile) : {}) as { groups?: unknown; categories?: unknown } | undefined;
const groups = registry(catFile, catDoc?.groups ?? [], groupSchema, 'groups');
const categories = registry(catFile, catDoc?.categories ?? [], categorySchema, 'categories');
const orgs = registry(orgFile, existsSync(orgFile) ? readYaml(orgFile) ?? [] : [], organizationSchema, 'organizations');
const authors = registry(authFile, existsSync(authFile) ? readYaml(authFile) ?? [] : [], authorSchema, 'authors');

for (const c of categories.values()) {
  if (!groups.has(c.group)) error(catFile, `category "${c.id}": unknown group "${c.group}"`);
}

// ------------------------------------------------------------------ risks

const risksDir = join(CONTENT_DIR, 'risks');
const risks = new Map<string, { risk: Risk; file: string }>();
const texts: { text: Text; body: string; file: string; dir: string; lang: string; name: string }[] = [];

const riskDirs = existsSync(risksDir)
  ? readdirSync(risksDir).filter((d) => statSync(join(risksDir, d)).isDirectory())
  : [];

for (const dir of riskDirs) {
  const file = join(risksDir, dir, 'risk.yaml');
  if (!existsSync(file)) {
    error(join(risksDir, dir), 'risk folder without risk.yaml');
    continue;
  }
  const risk = check(riskSchema, readYaml(file), file);
  if (!risk) continue;
  if (risk.id !== dir) error(file, `id "${risk.id}" must match its folder name "${dir}"`);
  if (risks.has(risk.id)) error(file, `duplicate risk id "${risk.id}"`);
  risks.set(risk.id, { risk, file });

  for (const lang of readdirSync(join(risksDir, dir))) {
    const langDir = join(risksDir, dir, lang);
    if (!statSync(langDir).isDirectory()) continue;
    if (!(LANGS as readonly string[]).includes(lang)) {
      error(langDir, `unknown language folder "${lang}" (expected one of ${LANGS.join(', ')})`);
      continue;
    }
    for (const name of readdirSync(langDir)) {
      const tf = join(langDir, name);
      if (!/^(l[123]|story)\.mdx$/.test(name)) {
        error(tf, 'unexpected file — level texts are l1.mdx / l2.mdx / l3.mdx, the impact story is story.mdx');
        continue;
      }
      const fm = splitFrontmatter(tf);
      if (!fm) continue;
      const text = check(textSchema, fm.data, tf);
      if (text) texts.push({ text, body: fm.body, file: tf, dir, lang, name: name.replace('.mdx', '') });
    }
  }
}

// ------------------------------------------------------------------ cross-references

for (const { risk, file } of risks.values()) {
  if (!categories.has(risk.category)) error(file, `unknown category "${risk.category}"`);
  if (risk.maintainer && !authors.has(risk.maintainer)) error(file, `maintainer "${risk.maintainer}" not in authors.yaml`);
  for (const o of risk.organizations) if (!orgs.has(o)) error(file, `organization "${o}" not in organizations.yaml`);
  for (const r of risk.related) {
    if (r === risk.id) error(file, 'a risk cannot be related to itself');
    else if (!risks.has(r) && !riskDirs.includes(r)) error(file, `related risk "${r}" does not exist`);
  }
}

for (const t of texts) {
  const { text, file } = t;
  const owner = risks.get(t.dir);
  if (text.risk !== t.dir) error(file, `risk: "${text.risk}" must match its folder "${t.dir}"`);
  if (text.lang !== t.lang) error(file, `lang: "${text.lang}" must match its folder "${t.lang}"`);
  const expectedLevel = t.name === 'story' ? undefined : Number(t.name[1]);
  if (text.level !== expectedLevel) {
    error(file, expectedLevel ? `level must be ${expectedLevel} (file name ${t.name}.mdx)` : 'story.mdx must not set level');
  }
  for (const p of [...text.authors, ...text.reviewers]) if (!authors.has(p)) error(file, `person "${p}" not in authors.yaml`);
  if (!owner) continue;
  if (owner.risk.status === 'planned') error(file, 'planned risks are catalog stubs and must not have texts yet — set status: draft');
  if (!owner.risk.i18n[t.lang as 'en' | 'cs']) {
    error(file, `risk.yaml has no i18n.${t.lang} block (title) for this ${t.lang} text`);
  }

  const todos = (t.body.match(/TODO\(source\)/g) ?? []).length;
  const isLive = text.status === 'published' && owner.risk.status === 'published';
  if (todos && isLive) error(file, `${todos}× TODO(source) in a published text — cite or reframe before publishing`);
  else if (todos) warn(file, `${todos}× TODO(source) open (fine while ${text.status})`);

  if (text.level === 1) {
    const words = wordCount(t.body);
    if (words < L1_WORDS.min || words > L1_WORDS.max) {
      warn(file, `L1 is ${words} words (target ${L1_WORDS.min}–${L1_WORDS.max})`);
    }
  }
  if (text.level) {
    for (const r of text.further_reading) {
      if (!LADDER[text.level].includes(r.kind)) {
        warn(file, `further reading "${r.title}" is kind "${r.kind}" — level ${text.level} expects ${LADDER[text.level].join(' | ')}`);
      }
    }
  }
}

// ------------------------------------------------------------------ translation parity (docs/03 §8)

for (const t of texts) {
  if (t.lang === 'en' || !t.text.level) continue;
  const en = texts.find((o) => o.dir === t.dir && o.lang === 'en' && o.name === t.name);
  if (!en) continue;
  const enDate = asDate(en.text.last_reviewed);
  const mirrored = asDate(t.text.translation_of);
  if (t.text.translation_of == null) warn(t.file, 'translation_of not set — staleness cannot be tracked');
  else if (enDate && mirrored && mirrored < enDate) {
    warn(t.file, `translation mirrors ${mirrored.toISOString().slice(0, 10)}, English was reviewed ${enDate.toISOString().slice(0, 10)} — site will show a "may lag" notice`);
  }
}

// ------------------------------------------------------------------ definition of "published" (docs/04 §6)

for (const { risk, file } of risks.values()) {
  if (risk.status !== 'published') continue;
  const mine = texts.filter((t) => t.dir === risk.id && t.text.status === 'published');
  const l1Langs = mine.filter((t) => t.text.level === 1).map((t) => t.lang);
  if (!l1Langs.length) {
    error(file, 'published risk needs at least one published l1.mdx');
    continue;
  }
  const complete = l1Langs.some(
    (lang) => risk.i18n[lang as 'en' | 'cs']?.elevator_pitch && mine.some((t) => t.lang === lang && t.name === 'story'),
  );
  if (!complete) error(file, 'published risk needs, in at least one language: L1 + elevator_pitch + story.mdx');
  if (risk.actions.length < 3) error(file, `published risk needs ≥ 3 actions (has ${risk.actions.length})`);
  if (risk.organizations.length < 2) error(file, `published risk needs ≥ 2 organizations (has ${risk.organizations.length})`);
}

// ------------------------------------------------------------------ standalone pages

const pagesDir = join(CONTENT_DIR, 'pages');
if (existsSync(pagesDir)) {
  for (const lang of readdirSync(pagesDir)) {
    const ld = join(pagesDir, lang);
    if (!statSync(ld).isDirectory()) continue;
    for (const name of readdirSync(ld).filter((n) => n.endsWith('.mdx'))) {
      const f = join(ld, name);
      const fm = splitFrontmatter(f);
      const page = fm && check(pageSchema, fm.data, f);
      if (page && page.lang !== lang) error(f, `lang: "${page.lang}" must match its folder "${lang}"`);
      if (page) for (const a of page.authors) if (!authors.has(a)) error(f, `person "${a}" not in authors.yaml`);
    }
  }
}

// ------------------------------------------------------------------ summary

const byStatus = [...risks.values()].reduce<Record<string, number>>((acc, { risk }) => {
  acc[risk.status] = (acc[risk.status] ?? 0) + 1;
  return acc;
}, {});
console.log(
  `\n${risks.size} risks (${Object.entries(byStatus).map(([k, v]) => `${v} ${k}`).join(', ') || 'none'}), ` +
    `${texts.length} texts, ${categories.size} categories in ${groups.size} groups, ${orgs.size} organizations, ${authors.size} authors`,
);
console.log(`${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
