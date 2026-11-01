# 03 — Content Model

This is the contract between writers, the site, and any future machine consumer. It encodes the
template tabs from the Ideathon doc ("Laický úvod", "Pokročilé", "Do hloubky", "Společné sekce")
into validated files.

## 1. Principles

1. **Structure over prose for data.** Metrics, orgs, links, relations live in YAML; only actual
   writing lives in MDX. (Implements the "more structured than md" requirement.)
2. **Stable IDs.** Every risk/category/org/author has an `id` that never changes; URLs, relations,
   and translations hang off it. Display names and slugs can change freely.
3. **Display naming is a UI concern.** The schema knows levels as `1 | 2 | 3`. Whatever you end up
   calling them (§6) is a label in the translation files — renaming costs nothing.
4. **Sourced or flagged.** Every factual claim is either cited or explicitly marked as judgment.
   Unverified spots carry `TODO(source)` so they're greppable and CI-visible.
5. **Localization is first-class, parity is tracked.** English is canonical; Czech is a tracked
   translation, never a silent fork.

## 2. Files and entities

```
content/
├── categories.yaml          # the taxonomy (from the Ideathon table)
├── organizations.yaml       # shared registry, referenced by id
├── authors.yaml             # people; satisfies the non-anonymity requirement
└── risks/
    └── deepfakes-and-disinformation/
        ├── risk.yaml        # all structured data for this risk
        ├── en/
        │   ├── l1.mdx       # level 1 text (+ assumptions, counterarguments, reading)
        │   ├── l2.mdx       # level 2 (optional until written)
        │   ├── l3.mdx       # level 3 (optional)
        │   └── story.mdx    # the concrete-impact story (common section)
        └── cs/
            └── l1.mdx ...
```

Astro side: two collections defined in `src/content.config.ts` — a *data* collection over
`risk.yaml` files and a *content* collection over the MDX files — each validated by a Zod schema.
An invalid entry fails `astro build`, which is the whole enforcement mechanism.

## 3. `risk.yaml` — annotated schema by example

```yaml
id: deepfakes-and-disinformation        # stable forever
category: information-media-democracy   # must exist in categories.yaml
status: draft                            # draft | review | published  (gates the prod build)
maintainer: michal                       # authors.yaml id — who owns this entry's accuracy

metrics:                                 # scales defined in §5; decimals allowed
  scope:           { value: 3,   rationale: "Synthetic media reaches national electorates and
                                             platform-scale audiences.", sources: [] }
  severity:        { value: 2.5, rationale: "Erodes trust in evidence; rarely directly lethal." }
  speculativeness: { value: 1,   rationale: "Already happening — documented election and fraud cases." }
  attention:       { order_of_magnitude: 4, rationale: "~10^4 people across platform integrity,
                                             fact-checking, provenance research." }
  tractability:    { value: 3,   rationale: "Provenance standards (C2PA) and platform policy are
                                             real levers; arms-race dynamics limit them." }

organizations: [witness, c2pa, partnership-on-ai]    # ids from organizations.yaml
related: [political-manipulation, algorithmic-polarization]

actions:                                 # the "Co lze dělat" common section
  - { label: "Learn to verify media (course)", url: "https://…", kind: learn }
  - { label: "Support WITNESS",                url: "https://…", kind: donate }
# kind: learn | donate | join | act  (act = petitions, contacting representatives, …)

i18n:
  en:
    title: "Deepfakes and disinformation"
    elevator_pitch: >-                   # the 1-paragraph "extreme summary" common section
      AI systems can now produce convincing fake audio, video and text at near-zero cost,
      faster than verification can keep up — shifting the default question from
      "is this real?" to "can anything be trusted?"
  cs:
    title: "Deepfakes a dezinformace"
    elevator_pitch: >-
      …
```

## 4. Level texts — `l{1,2,3}.mdx`

Frontmatter schema:

```yaml
---
risk: deepfakes-and-disinformation   # back-reference, validated
level: 1                             # 1 | 2 | 3
lang: en                             # en | cs
title: ""                            # optional level-specific subtitle
authors: [jana-n]                    # authors.yaml ids — public attribution
reviewers: [michal]
status: draft                        # draft | review | published
last_reviewed: 2026-06-11
translation_of: null                 # for cs files: the en commit/date it mirrors (§8)
further_reading:                     # the "Další zdroje" box; kinds enforce the source ladder (§7)
  - { title: "…", url: "https://…", kind: video }
---

Body in MDX. Conventions:

- Inline citations as markdown footnotes[^1]; every statistic gets one.
- Structure: ## Text → ## Key assumptions → ## Main counterarguments
  (matching the template tabs; assumptions and counterarguments are part of the level text
  because they differ in depth per level — the source doc says L2/L3 have more of them).
- Components available: <Figure license="CC BY 4.0" source="…">, <Callout>, …

[^1]: Source…
```

Target lengths (from the source doc): **L1** 500–750 words (≤ 5 min), simple and readable;
**L2** ≈ 15 min, information-dense — facts, statistics, expert statements, terms explained;
**L3** unbounded, long-form essay / encyclopedia register, academic sourcing. Reading time is
computed at build and surfaced in the UI; CI warns (not fails) when L1 drifts out of range.

The **impact story** (`story.mdx`) is one short, personified scene — a specific stylized human —
rendered by the `<ImpactStory>` component on every level. Frontmatter: `risk`, `lang`, `authors`,
`status` only.

## 5. Metric scales

Faithful translations of the Ideathon definitions, with gaps filled (marked). Every metric object
requires a `rationale`; `sources` strongly encouraged. Decimal values allowed everywhere.

**Scope** — how *big* the problem is (people × duration), independent of how badly it manifests.
("One death = small, severe problem; a billion nettle stings = large, marginal problem.")

| Value | Band | Source doc's examples |
|---|---|---|
| 1 | Units–thousands of people; isolated cases | Faulty AI diagnostics of one rare disease |
| 2 | Tens–hundreds of thousands; specific communities, small cities | A specific profession disappears (translators) |
| 3 | Millions–hundreds of millions; countries, large demographics | Election influence; education impacts |
| 4 | Billions–whole population | Loss of a large segment of cognitive professions |
| 5 | More than the current population | Loss of control over the future; planetary ecosystem destruction |

**Severity** — how *badly* it manifests, isolated from scope. The source doc flags this scale as
not-yet-good; we keep its anchors and demand a strong rationale until it's refined:
1 marginal (people get slightly worse at writing essays) · 3 serious capability/welfare loss
(losing the ability to analyze text) · 5 death and worse. *(Refining this scale is an open task.)*

**Speculativeness**

| Value | Definition |
|---|---|
| 1 | Already happening (deepfakes) |
| 2 | Imaginable with current technology, not yet (fully) occurring (massive election impact) |
| 3 | Mildly speculative: requires uncertain progress or nontrivial integration (translators obsolete) |
| 4 | Requires several major breakthroughs (AGI) |
| 5 | Sci-fi horizon: ASI / singularity |

**Attention** — order of magnitude of people seriously working on the problem:
`order_of_magnitude: n` ⇒ ~10ⁿ people. (The doc asks only for a rough order — this encodes exactly that.)

**Tractability** *(anchors are our proposal — the source doc left this open)*:
1 no known interventions · 2 ideas only, untested · 3 plausible levers, weak evidence ·
4 working interventions exist, scaling unclear · 5 proven, scalable interventions exist.

## 6. Level naming (decided — and still decoupled)

**Decision (provisional by design):** the English display names are **Basic → Informed → Deep
dive** for levels 1 → 2 → 3. The schema continues to know only `level: 1|2|3`; the labels are UI
strings in the locale files, so a future rename costs one commit. **Czech labels: still to pick** —
candidates aligned with the chosen EN trio: *Základ → Pro zasvěcené → Do hloubky*, or the earlier
shortlist's *Shrnutí → Podrobněji → Do hloubky*. (The fuller naming shortlist that was considered
lives in the project Google Doc and in this file's git history.)

## 7. Source-type ladder (from the template)

Further-reading `kind` values are checked against the level: **L1** blog | video | article (popular);
**L2** book | report | article; **L3** paper | report (peer-reviewed / arXiv / major-org reports).
CI warns on mismatches (e.g., a YouTube link in L3) rather than failing — editors decide.
Example from the doc: Stuart Russell ⇒ TED talk at L1, *Human Compatible* at L2/L3, current papers at L3.

## 8. Translation & parity

English files are canonical. Each Czech file records `translation_of:` (the date or commit of the
EN version it mirrors). The build compares it with the EN file's `last_reviewed` and shows a
"translation may lag the English original" notice when stale — honest by default, zero manual
bookkeeping beyond updating one field. Czech-first drafting (likely for ideathon output) is fine:
write CS, port to EN, then swap which is canonical for that entry before publishing.

## 9. Validation & tooling

- `src/content.config.ts` — Zod schemas for both collections (the machine-readable form of this doc).
- `npm run validate` — runs schema checks + referential integrity (category/org/author/related ids
  exist; `risk:` back-references resolve; published risks have ≥ 1 published L1).
- CI additionally runs the full build, a link checker (lychee), and a typo pass — see docs/04.
- Build emits `/api/risks.json` (all structured data + translation status) — the open-data export.

## 10. Editorial standards, operationalized

From "Standardy a očekávání pro psaní", as concrete rules a reviewer can check:

1. Scout mindset: counterarguments are **steelmanned** — written so a thoughtful opponent would
   sign off on the phrasing before we respond to it.
2. We inform, we don't recruit: no claim that risk X is *the* most important; the metrics +
   landscape view do the comparative work.
3. Readable but never sensational: no clickbait verbs, no unhedged worst-case framing.
4. Not everything is measurable: where evidence is thin, say so in the text *and* in the metric
   rationale — uncertainty stated beats false precision.
5. Images: license + source recorded in the `<Figure>` props; no exceptions.
6. **AI-assistance disclosure:** in this project's pipeline, Claude Code works on the *site*, not
   the texts — entries are human-authored. If an author chooses to draft with AI assistance (their
   own tools, outside the repo agent), the methodology page discloses the practice plainly and
   states the guarantee: every published claim was human-verified. For a site whose product is
   epistemic credibility *about AI*, hiding such use would be self-undermining; disclosing it is a
   feature. The hard rule binds any AI involvement, including the coding agent's fixtures (see
   CLAUDE.md): **never invent sources** — missing citations are written as `TODO(source)`, never
   filled with plausible-looking references.

## 11. Implementation notes (Phase 1)

What the code (`src/lib/schema.ts`, `scripts/validate.ts`) adds or pins down beyond §§2–9:

- **`categories.yaml` shape:** two lists in one file — `groups:` (the top-level category groups,
  e.g. the three Ideathon columns; their order fixes the Landscape colors, first three get
  distinct hues) and `categories:` (each with `group:`). Both carry `i18n.<lang>.title`;
  categories may add `description`.
- **`organizations.yaml` / `authors.yaml`:** lists of `{ id, name, url, description? }` resp.
  `{ id, name, affiliation?, url?, bio? }`; `description`/`bio` may be a string or `{ en, cs }`.
- **`status: planned`** (new): a catalog stub with only `id`, `category`, `i18n.<lang>.title`.
  Listed under "In preparation", never gets a page — implements docs/05's "remaining catalog
  listed as in preparation". In production builds, `draft`/`review` risks are listed there too.
- **Drafts may be incomplete:** metrics are optional while `status: draft`; `review` and
  `published` require all five plus a `maintainer`.
- **Action labels** may be a string or `{ en, cs }`.
- **Metric `sources`** entries are a URL string or `{ title, url? }`.
- **Further-reading `kind`** values: `blog | video | article | podcast | book | report | paper | other`.
- **Standalone pages:** `content/pages/<lang>/about.mdx` (frontmatter `lang`, `title`,
  `description?`, `authors`, `status`) feeds the About & methodology page; the metric scale
  reference is rendered below it from the UI strings.
- **Definition of published (docs/04 §6) is enforced** by `npm run validate`: a published risk needs
  a published L1 + elevator pitch + story in at least one language, ≥ 3 actions, ≥ 2 organizations.
  `TODO(source)` in a published text is an error; elsewhere a warning.
- **Warnings only:** L1 outside 500–750 words, further-reading kind vs level ladder, CS
  `translation_of` older than EN `last_reviewed` (the page also shows a "may lag" notice).
- **Demo content:** until `content/risks/` exists, the build reads `fixtures/content/` (obviously
  fake entries, used for development and CI) and the deploy job refuses to publish it.

## 12. Open questions

1. Severity scale refinement (§5) — owner needed.
2. Should `assumptions` get structured form (list in `risk.yaml`) instead of living in the level
   text? Start in-text (matches the template); revisit if cross-risk crux analysis becomes a feature.
3. Optimist/pessimist text variants (Phase 3 idea) — would add a `variant` axis to level files;
   explicitly out of scope for the schema until then.
