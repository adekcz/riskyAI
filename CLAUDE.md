# CLAUDE.md — riskyai.org

## What this project is

riskyai.org catalogues risks related to AI across the *whole* spectrum — societal, legal,
ecological, existential — fairly, with a scout mindset and epistemic honesty. We inform; we never
push one risk as "the" important one. The site's product is credibility.

## Your role: engineering, not authoring

You build and maintain the **website** — Astro code, schemas, CI, tooling, visualizations.
**The texts are written, edited, and translated by humans.** Treat everything under `content/`
as human-owned input data that your code consumes, like a database you don't administer.

Authoritative references (read before substantial work):
- `docs/02-architecture.md` — stack, system design, Active24 hosting & deploy
- `docs/03-content-model.md` — entry schema and metric scales your code must implement
- `docs/04-editorial-workflow.md` — how humans publish content
- `docs/05-roadmap.md` — current phase & priorities
- `docs/06-operations.md` — CI/deploy pipeline, hosting setup, build env vars

## Environment

You run inside a rootless Podman sandbox; the repo is mounted at `/work`. There are no GitHub or
hosting credentials here — commit locally; the human reviews and pushes from the host. Deploys run
in GitHub Actions (SFTP to Active24); those secrets live only in GitHub. Never attempt to add
credentials, install host tools, or write outside `/work`.

## Stack & commands

Astro 6 · TypeScript · Tailwind 4 · MDX · content collections validated by Zod
(`src/content.config.ts`) · output is fully static, served from classic Apache shared hosting
(so: no server runtime, and `public/.htaccess` matters).

```
npm run dev        # local dev server (use --host inside the container); drafts visible
npm run build      # production build (published entries only) + Pagefind index → dist/
npm run validate   # content schema + referential integrity (plain Node, no Astro needed)
npm run check      # astro check (TypeScript)
npm run preview    # serve dist/
```

Content is read from `content/` once `content/risks/` exists; until then from `fixtures/content/`
(obviously fake demo entries — keep them that way). Build env vars (`RISKYAI_CONTENT_DIR`,
`RISKYAI_INCLUDE_DRAFTS`, `BASE_PATH`, `PUBLIC_UMAMI_WEBSITE_ID`) are listed in
`docs/06-operations.md` §4. Key code: `src/lib/schema.ts` (the content contract),
`src/lib/data.ts` (visibility/fallback rules), `scripts/validate.ts`, `.github/workflows/ci.yml`.

## Hard rules — `content/` is read-only for you

1. **Do not create, edit, rewrite, "improve", reformat, or translate content entries or the
   registries** (`content/**`). Exceptions only on explicit human instruction, and only
   *mechanical* operations (schema migration, frontmatter field rename, fixing a broken path) —
   preserving every claim, number, wording, and citation **verbatim**. State the plan before
   touching the files.
2. Never change metric values or rationales. Never add, remove, or "fix" sources or citations.
   Never fill in a `TODO(source)` marker — that is a human's job by design.
3. **Never invent sources, quotes, statistics, URLs, or people — anywhere in the repo.** This
   includes test fixtures, demo/seed entries, screenshots, and documentation examples. Demo
   content must be *obviously* fake: titles like "Example risk", links to `example.com`,
   lorem-style prose — never plausible-looking citations or realistic numbers. A fabricated
   reference leaking onto this site is the project's worst-case failure.
4. If a task seems to require writing or altering real content, stop and say so instead of doing it.

## Hard rules — repo

- Stay on the task's branch (`feat|fix/<name>`; content branches `risk/<slug>` belong to humans).
  One scoped task per session.
- `npm run validate && npm run build` after any change to schemas, content plumbing, or build config.
- Don't add dependencies casually; justify each one in the PR description.
- Never commit secrets. Never edit `.github/workflows` deploy jobs to echo or move credentials.

## Definition of done (engineering PR)

`npm run build` and `npm run validate` pass · no diffs under `content/` unless explicitly
requested (and then mechanical-only) · CI green · this file's commands section updated if
commands changed.

## Current phase

Phase 1 — proof of concept (see `docs/05-roadmap.md`). Engineering items done (scaffold, schema,
pages, Landscape v1, CI/preview/deploy pipeline); waiting on human content + hosting setup. Next
engineering candidates: OG images, Sveltia integration (Phase 2). Update this line as phases change.
