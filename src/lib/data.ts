// Read-side helpers over the content collections. Every page goes through here, so visibility
// rules (status gating, language fallback, staleness) live in exactly one place.
import { getCollection, type CollectionEntry } from 'astro:content';
import { includeDrafts } from './content-source.mjs';
import { LANGS, type Lang, type Status } from './schema.ts';
import { readingMinutes } from './text-stats.ts';

export type RiskEntry = CollectionEntry<'risks'>;
export type TextEntry = CollectionEntry<'texts'>;
export type Level = 1 | 2 | 3;

const DRAFTS = includeDrafts();

/** Statuses that get a page in this build. */
export function isVisible(status: Status): boolean {
  if (status === 'planned') return false;
  return DRAFTS || status === 'published';
}

export async function allRisks() {
  return (await getCollection('risks')).sort((a, b) => titleOf(a, 'en').localeCompare(titleOf(b, 'en')));
}

/** Risks with their own page in this build. */
export async function visibleRisks() {
  return (await allRisks()).filter((r) => isVisible(r.data.status));
}

/** Catalog stubs: planned risks, plus anything not yet published in a production build. */
export async function upcomingRisks() {
  return (await allRisks()).filter((r) => !isVisible(r.data.status));
}

export function titleOf(risk: RiskEntry, lang: Lang): string {
  return (risk.data.i18n[lang] ?? risk.data.i18n.en ?? Object.values(risk.data.i18n)[0])!.title;
}

export function pitchOf(risk: RiskEntry, lang: Lang): { text?: string; lang: Lang } {
  for (const l of [lang, 'en', ...LANGS] as Lang[]) {
    const p = risk.data.i18n[l]?.elevator_pitch;
    if (p) return { text: p, lang: l };
  }
  return { lang };
}

export interface ResolvedText {
  entry: TextEntry;
  /** Language actually shown (may differ from the requested one → "not yet translated"). */
  lang: Lang;
  fallback: boolean;
  /** CS mirrors an older EN revision. */
  stale: boolean;
  minutes: number;
}

let textsCache: TextEntry[] | undefined;
async function texts() {
  textsCache ??= (await getCollection('texts')).filter((t) => isVisible(t.data.status));
  return textsCache;
}

function pick(all: TextEntry[], risk: string, lang: Lang, name: string) {
  return all.find((t) => t.id === `${risk}/${lang}/${name}`);
}

function resolve(all: TextEntry[], risk: string, lang: Lang, name: string): ResolvedText | undefined {
  const order = [lang, 'en', ...LANGS].filter((l, i, a) => a.indexOf(l) === i) as Lang[];
  for (const l of order) {
    const entry = pick(all, risk, l, name);
    if (!entry) continue;
    let stale = false;
    if (l !== 'en') {
      const en = pick(all, risk, 'en', name);
      const mirrored = entry.data.translation_of;
      const enDate = en?.data.last_reviewed;
      if (mirrored instanceof Date && enDate && mirrored < enDate) stale = true;
    }
    return { entry, lang: l, fallback: l !== lang, stale, minutes: readingMinutes(entry.body ?? '') };
  }
  return undefined;
}

export async function textsFor(riskId: string, lang: Lang) {
  const all = await texts();
  const levels = ([1, 2, 3] as Level[]).map((level) => ({ level, text: resolve(all, riskId, lang, `l${level}`) }));
  return { levels, story: resolve(all, riskId, lang, 'story') };
}

/** Which languages have at least one visible text for a risk (for the open-data export). */
export async function languagesOf(riskId: string): Promise<Lang[]> {
  const all = await texts();
  return LANGS.filter((l) => all.some((t) => t.id.startsWith(`${riskId}/${l}/`)));
}

export async function registries() {
  const [groups, categories, organizations, authors] = await Promise.all([
    getCollection('groups'),
    getCollection('categories'),
    getCollection('organizations'),
    getCollection('authors'),
  ]);
  const byId = <T extends { id: string }>(xs: T[]) => new Map(xs.map((x) => [x.id, x]));
  return {
    groups,
    categories,
    group: byId(groups),
    category: byId(categories),
    organization: byId(organizations),
    author: byId(authors),
  };
}

/** Index of a group in the registry order → its categorical color slot (docs: dataviz palette). */
export function groupSlot(groups: { id: string }[], groupId: string): number {
  return groups.findIndex((g) => g.id === groupId);
}

export function localize(v: string | Partial<Record<Lang, string>> | undefined, lang: Lang): string | undefined {
  if (v == null || typeof v === 'string') return v;
  return v[lang] ?? v.en ?? Object.values(v)[0];
}

export function regTitle(e: { data: { i18n: Partial<Record<Lang, { title: string }>> } } | undefined, lang: Lang) {
  if (!e) return '';
  return (e.data.i18n[lang] ?? e.data.i18n.en ?? Object.values(e.data.i18n)[0])?.title ?? '';
}
