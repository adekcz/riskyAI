// Open-data export (docs/02 §5, R3): all structured data for every risk visible in this build,
// under CC BY 4.0. Prose stays on the pages; this is the machine-readable layer.
import type { APIRoute } from 'astro';
import { IS_DEMO } from '../../lib/content-source.mjs';
import { LANGS } from '../../lib/schema.ts';
import { languagesOf, registries, textsFor, upcomingRisks, visibleRisks } from '../../lib/data.ts';

export const GET: APIRoute = async ({ site }) => {
  const reg = await registries();
  const url = (path: string) => new URL(`${import.meta.env.BASE_URL.replace(/\/?$/, '/')}${path}`, site).href;
  const risks = await Promise.all(
    (await visibleRisks()).map(async (r) => {
      const cat = reg.category.get(r.data.category);
      const translations = Object.fromEntries(
        await Promise.all(
          LANGS.map(async (lang) => {
            const { levels, story } = await textsFor(r.id, lang);
            return [
              lang,
              {
                levels: levels.filter((l) => l.text && !l.text.fallback).map((l) => l.level),
                story: !!story && !story.fallback,
                stale: levels.some((l) => l.text?.stale),
              },
            ];
          }),
        ),
      );
      return {
        id: r.id,
        status: r.data.status,
        url: url(`risks/${r.id}/`),
        category: r.data.category,
        group: cat?.data.group,
        i18n: r.data.i18n,
        metrics: r.data.metrics,
        organizations: r.data.organizations.map((id) => {
          const o = reg.organization.get(id)?.data;
          return { id, name: o?.name, url: o?.url };
        }),
        related: r.data.related,
        actions: r.data.actions,
        maintainer: r.data.maintainer,
        languages: await languagesOf(r.id),
        translations,
      };
    }),
  );
  const body = {
    license: 'CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/',
    attribution: 'riskyai.org contributors',
    source: url(''),
    demo: IS_DEMO,
    generated: new Date().toISOString(),
    scales: {
      scope: '1–5: isolated cases → more than the current population',
      severity: '1–5: marginal → death and worse',
      speculativeness: '1–5: already happening → sci-fi horizon',
      attention: 'order_of_magnitude n ⇒ ~10^n people working on it',
      tractability: '1–5: no known interventions → proven, scalable interventions',
    },
    groups: reg.groups.map((g) => ({ id: g.id, i18n: g.data.i18n })),
    categories: reg.categories.map((c) => ({ id: c.id, group: c.data.group, i18n: c.data.i18n })),
    risks,
    in_preparation: (await upcomingRisks()).map((r) => ({ id: r.id, category: r.data.category, i18n: { en: r.data.i18n.en?.title, cs: r.data.i18n.cs?.title } })),
  };
  return new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json' } });
};
