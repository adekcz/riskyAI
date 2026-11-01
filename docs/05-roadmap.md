# 05 — Roadmap

Phases map to the goals in the project doc: **Cíl 1** proof of concept → **Cíl 2** regular
publishing → **Cíl 3** the go-to reference. Zdeněk's advice shapes Phase 2: launch loudly as an
*event*, with fewer entries done excellently rather than many done thinly.

## Phase 0 — Foundations (now; ~1 evening + 1 session)

1. Sandbox from docs/01 running; `claude doctor` green inside the container.
2. GitHub repo `riskyai` created (MIT + CC BY licenses, this `docs/` pack, `CLAUDE.md` committed).
3. Branch protection + PR template + CODEOWNERS configured (docs/04).

**Exit:** Claude Code can open the repo in the sandbox and read CLAUDE.md + docs.

## Phase 1 — Proof of concept (Cíl 1; ~3–5 focused Claude Code sessions + writing time)

Build, in this order (each is one well-scoped Claude session):

> **Status 2026-11-01:** engineering items 1–4 done and item 5 done up to the credential-gated
> steps (branch `feat/phase1-site`). What remains for Phase 1 is human work: the first three
> entries in `content/`, the one-time hosting/GitHub setup in docs/06 §2, and DNS.

1. **Scaffold:** Astro 6 + TS + Tailwind + MDX + i18n (en default, cs), CI skeleton.
2. **Schema:** `content.config.ts` implementing docs/03, `npm run validate`, one fixture risk.
3. **Pages:** home (catalog grid + filters), risk detail with level tabs + common sections,
   category page, about/methodology page, `/api/risks.json`.
4. **Risk Landscape v1:** the scope × speculativeness bubble chart (docs/02 §9) — prototype-grade.
5. **Plumbing:** GitHub Actions deploy (SFTP → Active24, port 10222), PR preview uploads, Umami,
   Pagefind, riskyai.org DNS ("beta" badge in the header).

**Content for Phase 1 — first three entries.** Proposal: pick one per speculativeness band, so the
very first screenshot of the site demonstrates the no-pet-risk thesis:

| Entry | Band | Why this one |
|---|---|---|
| Deepfakes & disinformation | 1 — happening now | Concrete, news-relevant, easy impact story; ideathon material likely exists |
| Labor-market displacement | 2–3 — unfolding | Touches everyone; rich data available; bridges "near" and "structural" camps |
| Loss of control over AI | 4–5 — speculative | The x-risk anchor; forces the steelmanning standard to prove itself early |

Each fully published per the docs/04 definition (L1 + all common sections), EN first; L2 for at
least one of them to prove the level mechanism.

**Exit criteria:** riskyai.org serves 3 published entries; level switcher, landscape, search, and
JSON export work; CI gates active; a stranger can read an entry on a phone without friction.

## Phase 2 — Public launch (the event)

- Content: grow to **8–12 published risks** across all three category groups; CS parity for all
  published entries; remaining catalog listed as "in preparation" (explicitly Zdeněk's
  fewer-but-finished pattern — an honest roadmap page beats thin entries).
- Polish: visual identity pass with a designer; impact stories everywhere; Landscape v2; OG images
  per entry; performance + accessibility audit.
- Editing layer: integrate **Sveltia** (decided — docs/02 §2.1) and validate it against the real
  schema — so Phase 3 contributors get a form-based editor instead of raw YAML.
- Credibility: methodology page final (incl. AI-assistance disclosure), named team page, at least
  1–2 external expert reviewers credited on entries.
- Launch mechanics: pick a date; prepare a press-style summary + 2–3 shareable graphics (the
  Landscape is the hero); coordinated posts — EA Forum, PauseAI channels, Nerůst, FI Discord,
  personal networks; offer interviews (journalists respond to *events*, per Zdeněk). Wikipedia
  external-link additions where genuinely appropriate, post-launch.

**Exit:** launch happened on a date, was announced in ≥ 4 channels, and produced ≥ 1 external
mention you didn't write yourselves.

## Phase 3 — Sustained operation (Cíl 2 → Cíl 3)

- **Cadence:** one new entry (or one substantial level upgrade) every 2 weeks — your stated commit.
  The weekly meeting (docs/04 §6) is the heartbeat; the Projects board is the queue.
- **Contributors:** CONTRIBUTING.md; "good first entry" issues; activate the Google-Doc expert
  side door (docs/04 §7) with the outreach letter you've already drafted; roll out the **Sveltia**
  editing UI (integrated in Phase 2) so recurring writers publish through forms while every
  contribution still flows through the same PR review.
- **Interactivity v1 (the wishlist):** reader resonance voting ("how seriously do you take this?")
  and possibly optimist/pessimist text variants. Needs the first backend — a tiny endpoint;
  PHP + MariaDB on the existing Active24 hosting is the path of least resistance (a serverless
  function elsewhere if preferred). Anonymous + aggregate by design; do a short GDPR sanity pass
  before shipping.
- **Funding:** BlueDot Impact rapid grants application (link in your doc) once Phase 2 gives you a
  demo-able site — grant applications with a live launched site are a different conversation.
- **Measure:** Umami tells you which risks, levels, and languages get read; let that steer the queue.

## Meta-risks to the project itself (and mitigations)

| Risk | Mitigation |
|---|---|
| Burnout / stalling on content | Fewer entries, finished; biweekly not weekly cadence; the "definition of published" is deliberately minimal |
| Scope creep toward a 1,700-row database | Anti-goal stated in your docs; the catalog page may *list* many risks, entries are curated |
| Credibility hit from an AI-fabricated citation | Hard no-invented-sources rule (CLAUDE.md) + zero-`TODO(source)` gate + human verification — this is the project's existential risk, treat it as such |
| Bus factor of two | Everything in the repo (incl. these docs); the expert side door doubles as a contributor funnel |
| Quiet launch nobody notices | Phase 2 is explicitly an event, not a deploy |

## How to run the build phases with Claude Code (practical notes)

These are *engineering* sessions — Claude Code builds the site while entry texts are written by
humans in parallel (see CLAUDE.md for the agent's content-handling rules).

- Start feature sessions in **plan mode**; approve the plan before edits begin.
- One scoped task per session (the Phase 1 numbering above is the session list); commit per session;
  review diffs and push from the host.
- After scaffolding, have Claude update CLAUDE.md's commands section to reflect reality — stale
  CLAUDE.md files quietly degrade every later session.
- Later quality-of-life: a custom slash command (e.g. `/new-risk <slug>`) that scaffolds a
  schema-valid entry skeleton; add it once the schema has survived three real entries unchanged.
