# 04 — Editorial Workflow

GitHub is the editorial system, not just the code host. This answers the Fahrplan items:
"editorial pipeline / task management", "what needs to happen so that content is published",
"main writer + editorial role", "editorial checklist per entry".

## 1. Why git-as-CMS works here

- **Transparency requirement** falls out for free: every entry's authors are in frontmatter, every
  change is attributed in history, every editorial debate is a readable PR thread.
- **Review-before-publish** is branch protection: nothing reaches riskyai.org without passing CI
  and one human approval.
- **Rendered previews** give editors a clickable version of every PR — CI uploads each PR's build
  to a basic-auth-protected `/preview/pr-<n>/` path on the hosting (docs/02 §6.3); review the
  page, not the diff.
- The known cost — git excludes non-technical experts — is handled by an explicit side door (§7).

## 2. Roles

| Role | Does | GitHub mapping |
|---|---|---|
| Maintainer (initially Michal + Jan) | merges, owns schema/site, final call | admin; required reviewer via CODEOWNERS |
| Writer | drafts entries, opens PRs | write or fork-based |
| Editor (per language) | reviews against the checklist | CODEOWNERS on `content/**/en/` resp. `content/**/cs/` |

`CODEOWNERS` sketch:

```
/content/**/en/   @riskyai/editors-en
/content/**/cs/   @riskyai/editors-cs
/src/ /scripts/   @riskyai/maintainers
/content/*.yaml   @riskyai/maintainers     # taxonomy & registries change rarely, deliberately
```

## 3. Entry lifecycle

```
Issue ("risk: X")  →  branch risk/x  →  PR with status: draft
       →  self-check against checklist  →  flip status: review, request editor
       →  editor reviews rendered preview  →  approve  →  flip status: published  →  merge
       →  main auto-deploys to riskyai.org
```

The `status` field in frontmatter is the single source of truth: `draft` and `review` build only
in previews, `published` builds to production. Merging early with `draft` status is allowed and
encouraged — it keeps branches short-lived; publication is the status flip, not the merge.

## 4. The editorial checklist (becomes `PULL_REQUEST_TEMPLATE.md`)

```markdown
## Entry checklist — content PRs
- [ ] `npm run validate` passes (schema + referential integrity)
- [ ] L1 within 500–750 words; reading level appropriate for general public
- [ ] Every factual claim cited (footnote) or explicitly framed as judgment; zero `TODO(source)` left
- [ ] Counterarguments steelmanned — would a thoughtful opponent accept the phrasing?
- [ ] Further-reading kinds match the level's source ladder (docs/03 §7)
- [ ] All five metrics have a non-empty, defensible rationale
- [ ] Elevator pitch ≤ 1 paragraph; punchy but not exaggerated
- [ ] Impact story present, concrete, about a specific (stylized) human
- [ ] Images: license + source recorded; license permits reuse
- [ ] Tone: readable, non-sensational; no claim that this risk outranks others
- [ ] Authors & reviewers filled in frontmatter
- [ ] CS/EN: `translation_of` updated, or staleness consciously accepted
- [ ] If AI-assisted: every claim human-verified (see methodology policy)
```

## 5. CI gates (`.github/workflows/ci.yml`, conceptual)

| Check | Tool | Fails the PR? |
|---|---|---|
| Schema + referential integrity | `npm run validate` (Zod + custom checks) | yes |
| Site builds | `astro build` | yes |
| Links resolve | lychee | yes (with retry/ignore-list for flaky domains) |
| Typos | `typos` (or codespell) | yes |
| L1 length, source-ladder mismatch | custom script | warn only — editor's judgment call |
| Style/tone lint | vale | later, once style guide stabilizes |

Branch protection on `main`: all required checks green + ≥ 1 approving review.

## 6. Planning & cadence

- **GitHub Projects board** with columns Idea → Drafting → Review → Published; one issue per entry.
- **Labels:** `risk-entry`, `lang:cs`, `lang:en`, `level:1/2/3`, `site`, `infra`, `good-first-entry`.
- **Weekly meeting** (you already planned this) gets a standing agenda: (1) review board, (2) discuss
  the risk-in-progress substantively, (3) line-edit the current text, (4) pick next entry. Decisions
  land as issue comments — the meeting leaves a trace.
- Definition of a **published entry** (minimum): `risk.yaml` complete incl. all metric rationales +
  L1 + elevator pitch + impact story + ≥ 3 actions + ≥ 2 organizations, in at least one language.
  L2/L3 raise quality but don't gate publication — matching the Ideathon guidance that L1 is the
  primary output.

## 7. Non-git contributors (domain experts)

Your outreach targets (EA Slack, PauseAI, Nerůst, FI Discord, academics) include people who will
never open a PR. Side door:

1. A **Google Doc intake template** mirroring the entry structure 1:1 (you effectively already have
   this — the Ideathon template).
2. Expert writes/comments in Docs; a maintainer ports it to MDX/YAML, opens the PR, and credits the
   expert in `authors:`/`reviewers:`.
3. The PR links the source Doc for provenance.

This costs maintainer time per entry but converts exactly the audience the project most needs
(credible domain experts) — and the Ideathon already proved the Docs-first pipeline works.

From Phase 2/3 onward, the **git-based editing UI** (docs/02 §2.1 — **Sveltia**, decided) becomes
the second side door: a browser form that commits to GitHub, letting recurring writers self-serve
without learning git while every contribution still flows through the same PR review and CI gates.

## 8. Working agreements for Claude Code

Claude Code's role in this repo is **engineering** — site, schema, CI, tooling. The texts are
written, edited, and translated by humans (optionally with whatever AI assistance an author
chooses and discloses — that happens outside the repo agent; see docs/03 §10).

- Claude Code does not author, edit, or translate entries. Mechanical operations on `content/`
  (schema migrations, frontmatter renames) happen only on explicit instruction, preserving every
  claim, number, and citation verbatim.
- Claude Code never invents sources — not even in fixtures or demo data (rule lives in CLAUDE.md;
  the zero-`TODO(source)` checklist item still gates human-written entries before publish).
- One scoped feature per session/branch — keeps PRs reviewable.
