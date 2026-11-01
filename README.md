# RiskyAI.org — Setup & Planning Pack

This is the planning bundle for building **riskyai.org**, the AI-risk catalogue described in the
project Google Docs ("Ideathon Lektorske info" + "Schelling Point"). It translates those docs into
an executable engineering plan: a sandboxed Claude Code environment on Fedora (Podman), an
architecture targeting the existing Active24 hosting, a content model, an editorial pipeline, and
a phased roadmap.

Division of labour, stated once and repeated where it matters: **Claude Code builds the site;
humans write the texts.** The agent knows the project's idea and constraints (CLAUDE.md) but does
not author or edit content.

**Status:** the Phase 1 site is built (Astro 6, schema + validator, pages, Risk Landscape,
CI/preview/deploy pipeline). It currently renders obviously-fake demo entries from
`fixtures/content/`; real entries go in `content/` (human-owned, see docs/03 + docs/04), and the
one-time hosting setup is in `docs/06-operations.md`.

```
npm ci
npm run dev -- --host   # http://localhost:4321 — drafts visible
npm run validate        # schema + referential integrity
npm run build           # production build (published only) + search index → dist/
```

## Read in this order

| File | What it covers |
|---|---|
| `docs/01-dev-environment.md` | Claude Code in a rootless Podman sandbox on Fedora: setup, pros/cons, credentials policy |
| `docs/02-architecture.md` | Tech stack (Astro 6), CMS decision record, repo layout, **hosting & SFTP deploy on Active24**, licensing, design direction |
| `docs/03-content-model.md` | The schema for risk entries: levels, metrics, i18n, validation, a worked example |
| `docs/04-editorial-workflow.md` | GitHub-based editorial pipeline for human authors: roles, checklist, CI gates, non-git contributor paths |
| `docs/05-roadmap.md` | Phases 0–3 with exit criteria, first-three-risks proposal, launch plan, project meta-risks |
| `docs/06-operations.md` | CI/deploy pipeline, one-time hosting + GitHub setup, build env vars, rollback |
| `CLAUDE.md` | Steers Claude Code sessions (engineering-only role) |

## Decision snapshot

| Area | Decision | Where |
|---|---|---|
| Claude Code isolation | Rootless **Podman** container, project-only mount, persistent home volume; network egress hardening **declined for now** (reference kept) | docs/01 |
| Claude Code's role | **Engineering only** — site, schema, CI; `content/` is human-owned and effectively read-only for the agent | CLAUDE.md, docs/04 §8 |
| Site generator | **Astro 6** (rationale + comparison inside) | docs/02 |
| Hosting & deploy | **Active24** (validated); GitHub Actions builds and **SFTP-syncs** `dist/` (SSH confirmed on plan, port 10222; dedicated CI credentials) | docs/02 §6 |
| PR previews | Self-hosted: CI uploads PR builds to `/www/preview/pr-<n>/` (basic-auth) | docs/02 §6.3 |
| Analytics | **Umami** | docs/02 §7 |
| Licenses | **MIT** (code) + **CC BY 4.0** (content) — both confirmed | docs/02 §8 |
| Content storage | Structured YAML + MDX in git, validated by Zod schemas in CI; JSON open-data export at build (no WordPress — decision record inside) | docs/03, docs/02 §2.1 |
| Level naming | Schema uses `level: 1\|2\|3`; EN display names **Basic / Informed / Deep dive** (provisional; CS labels tbd) | docs/03 §6 |
| Editorial flow | GitHub PRs + checklist + rendered previews; Google-Doc intake path for non-git experts | docs/04 |
| Writer editing UI | **Sveltia CMS** (decided; Keystatic as fallback), layered on the repo in Phase 2 — source of truth stays in git | docs/02 §2.1 |

## Open decisions remaining

1. Czech display labels for the three levels (EN decided: Basic / Informed / Deep dive) — docs/03 §6.
2. ~~Island framework + charting library~~ — resolved: neither needed (build-time SVG, vanilla TS; docs/02 §10).
3. Tabs vs separate URLs per level — implemented as tabs + `?level=N`; confirm with real entries (docs/02 §10).
4. Umami Cloud vs self-host — default Cloud, revisit at launch (docs/02 §7).

## Immediate next steps

1. Review and push branch `feat/phase1-site`; open the PR.
2. One-time setup from `docs/06-operations.md` §2: SFTP CI account + GitHub secrets, branch
   protection, CODEOWNERS teams, preview basic-auth, DNS.
3. Write the first three entries (docs/05 Phase 1) into `content/` — the moment `content/risks/`
   exists, the site switches from demo fixtures to real content and deploys are unblocked.
4. Decide the open items above (Czech level labels; replace the `// copy` placeholder UI strings in
   `src/i18n/ui.ts` with your own wording; have a CS editor review the `// review` strings).
