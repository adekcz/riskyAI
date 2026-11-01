# 02 — Architecture

## 1. Requirements (traced to the project docs)

From "Ideathon Lektorske info" and "Schelling Point", the system must support:

- **R1** Each risk in up to three depth levels (≈5 min / ≈15 min / unbounded), per language.
- **R2** A fixed entry structure: text, assumptions/cruxes, counterarguments, metrics, organizations,
  actions, further reading, elevator pitch, concrete impact story.
- **R3** Structured, machine-processable data — explicitly *not* everything buried in prose
  ("nemít data v md souborech, ale ve více strukturované formě").
- **R4** i18n: English primary, Czech version.
- **R5** Editorial pipeline on GitHub (PRs, review, approval before publish), non-anonymous authors.
- **R6** Hosting on the already-paid **Active24 webhosting**; non-invasive analytics (Umami).
- **R7** Stories and visualizations from day one (Zdeněk's advice — treated as a requirement, not polish).
- **R8** Future interactivity: reader resonance voting, optimist/pessimist text variants.
- **R9** Licensing: open code, open content; only properly licensed images.

## 2. Stack decision: Astro 6

Your shortlist was Astro / Hugo / 11ty, with Astro marked "asi nejvíc doporučované". Confirmed —
Astro is the right call, and the reasons map directly onto the requirements:

| Criterion | **Astro 6** | Hugo | 11ty |
|---|---|---|---|
| Typed, validated content (R3) | Content collections with Zod schemas; invalid entries fail the build | front-matter only, no schema validation built in | possible, assemble yourself |
| MDX / components in prose (R2, R7) | first-class | shortcodes (more awkward) | via plugins |
| Interactivity later (R8) | islands: ship zero JS by default, hydrate single widgets | bolt-on JS | bolt-on JS |
| i18n routing (R4) | built-in | built-in (good) | manual |
| Ecosystem fit for Claude Code | huge JS/TS ecosystem, excellent docs | Go templates (weaker LLM affinity) | fine |
| Longevity | v6 stable (early 2026); Astro joined Cloudflare in Jan 2026, framework stays MIT | very stable | stable |

Hugo's one real advantage (build speed at 10k+ pages) is irrelevant at our scale (tens of entries).
The content model in docs/03 is deliberately generator-agnostic (plain YAML + MDX), so this
decision is reversible without rewriting content. Note that Astro's output here is plain static
files — it has **no runtime requirements on the host**, which is exactly what classic shared
webhosting like Active24 serves well.

**Pinned choices:** Astro 6.x · Node 22 LTS · TypeScript · Tailwind CSS 4 (utility styling, fast
iteration) · MDX for prose · Pagefind for client-side search (static, zero backend) ·
`@astrojs/sitemap` + RSS.

**Deliberately deferred:** the island framework for interactive widgets (Preact/Svelte/solid —
decide when the first widget is built; plain Astro + vanilla TS may suffice for the level switcher
and filters) and the charting library for the landscape visualization (candidates: Observable Plot
for speed, D3 for control — prototype both in Phase 1).

### 2.1 Decision record: files-in-git over a runtime CMS (WordPress)

**Status:** accepted · 2026-06-12 · amended same day: **Sveltia CMS selected** as the editing
layer. Revisit under the flip conditions below.

**Context.** WordPress would run natively on the Active24 plan (PHP + MariaDB, one-click install),
and a browser CMS is the obvious alternative to YAML + MDX + git: WYSIWYG editing, instant
publishing with no build pipeline, built-in revisions and media handling, a mature plugin
ecosystem (ACF for custom fields, Polylang/WPML for i18n, PublishPress for approvals), and the
largest pool of people who could help maintain it. The question was raised explicitly and
evaluated rather than dismissed.

**Decision.** Content stays as schema-validated files in git (this doc + docs/03). For writer
ergonomics, **Sveltia CMS** will be layered on top: a browser admin that reads and writes the
*same repo files* through forms, so saves become commits/PRs and the validation → preview →
review → static-deploy pipeline is untouched. Integrate in Phase 2; roll out for Phase 3
contributors. Keystatic was evaluated as the alternative and remains the documented fallback.

**Why the runtime CMS loses here (most → least decisive):**

1. **Own success criteria.** The project's "Nefunkční kritéria" require code *and texts* on
   GitHub. WordPress stores texts in MySQL rows; satisfying the criterion would mean building and
   maintaining a sync bridge — two worlds instead of one.
2. **Schema enforcement.** Entries are typed records (five metrics × value/rationale/sources,
   registry cross-references, per-level/per-language parity). Zod fails the build on violations;
   ACF can *model* that shape but enforces nothing — the structure ends up in plugin
   configuration and serialized DB meta, which is the buried-data problem in a new costume.
3. **Review culture.** PR diffs plus the steelman checklist are the project's credibility
   mechanism. CMS approval plugins provide a status workflow, not line-level review with threaded
   argument and public history.
4. **Security & ops for a two-person volunteer team.** Static output has effectively no attack
   surface and nothing to patch. WordPress on shared hosting is the most-attacked CMS surface on
   the web — Active24's own help center keeps a standing section on malware and CMS protection.
   A spam-injected riskyai.org would be near-fatal for a credibility-first site, and "who patched
   the plugins this month" is the silent ops burden that kills volunteer projects.
5. **Tooling fit.** Claude Code engineers *files in git* — diffable, reviewable, reproducible.
   A substantial share of WordPress state lives in admin-UI clicks and the database, which an
   agent can't meaningfully version or review.

**Alternatives also considered.** Hosted headless API CMSs (Sanity, Contentful): strong structured
modeling, but content leaves git and adds a vendor; self-hostable ones (Strapi, Directus, Payload)
need a Node runtime the shared hosting doesn't provide. Headless WordPress (WP admin +
REST/GraphQL feeding the Astro build): combines running-and-securing WordPress *with* maintaining
a build pipeline — the worst of both for this team size.

**The editing layer — Sveltia (decided); Phase 2 integration checklist.** Why Sveltia: actively
developed successor to Netlify/Decap CMS; first-class i18n (fits EN/CS parity); a client-side PWA
that needs no backend of its own — a clean match for static-only hosting; Decap-compatible
configuration, so the large body of existing Decap docs and examples applies. Known caveat: it is
in public beta — pin the version and re-verify behavior at integration time. What Phase 2 must
verify against the real repo: (a) the docs/03 schema maps onto Decap-style object/list widgets,
including nested metric objects; (b) the GitHub sign-in flow works from our static host (if an
OAuth helper turns out to be needed, a tiny PHP script on Active24 can host it); (c) EN/CS editing
ergonomics and parity; (d) the draft → PR workflow; (e) a non-developer writer accepts the UX.
Fallback if the beta hits a wall: **Keystatic** (TypeScript-defined schemas, cleanest Astro
integration). The repo remains canonical either way — the CMS is a *view*, removable without any
content migration.

**Flip conditions — revisit this decision if all three hold:** many non-technical editors needing
instant self-serve publishing; nobody maintaining the build pipeline; review rigor consciously
deprioritized. Plain YAML/MDX keeps that migration cheap if it ever comes.

## 3. System overview

```
                  GitHub repo (single source of truth)
   content/*.yaml + *.mdx ──► GitHub Actions: validate (Zod) · build (Astro) · linkcheck · typos
                                          │
                       ┌──────────────────┴───────────────────┐
                       ▼                                      ▼
              main branch build                        PR preview build
        dist/ ──SFTP sync──► Active24 /www       dist/ ──SFTP──► /www/preview/pr-<n>/
                       │                                (basic-auth protected)
                       ▼
        riskyai.org  · static HTML (en at /, cs at /cs/)
                     · /api/risks.json open-data export
                     · OG images (Phase 2)                Umami (analytics, cookieless)
```

No backend, no database, no server-side code for Phases 0–2 — the hosting serves files. Phase 3
interactivity (votes) adds one tiny endpoint; the Active24 plan already includes PHP + MariaDB,
which is the path of least resistance for it (a serverless function elsewhere remains an option).

## 4. Repository layout (monorepo: site + content + docs)

```
riskyai/
├── CLAUDE.md                  # Claude Code instructions (drafted in this pack)
├── README.md
├── LICENSE                    # MIT (code)
├── LICENSE-CONTENT            # CC BY 4.0 (content/)
├── docs/                      # this planning pack, then ADRs as decisions accrue
├── content/                   # all editorial content — see docs/03 (human-owned)
│   ├── categories.yaml
│   ├── organizations.yaml
│   ├── authors.yaml
│   └── risks/<slug>/...
├── src/
│   ├── content.config.ts      # Zod schemas = the contract for content/
│   ├── pages/                 # routes: index, /risks/[slug], /categories/[slug], /about, /api/risks.json
│   ├── components/            # LevelSwitcher, MetricBadge, ImpactStory, RiskLandscape, ...
│   ├── layouts/
│   └── styles/
├── scripts/                   # claude-sandbox, Containerfile.dev, validate/check helpers
├── public/                    # static passthrough, incl. .htaccess (see §6)
└── .github/
    ├── workflows/ci.yml       # validate + build + linkcheck + typos + deploy jobs
    ├── PULL_REQUEST_TEMPLATE.md  # the editorial checklist (docs/04)
    └── CODEOWNERS
```

## 5. Key implementation choices

- **Rendering:** fully static (`output: 'static'`). Every published entry × level × language is a
  prerendered page. Drafts are excluded from production builds by the `status` field.
- **i18n:** Astro's built-in i18n routing. `en` is the default locale at `/`, Czech at `/cs/`.
  Missing translations fall back to English with a visible "not yet translated" notice rather than
  a 404 — this makes partial CS coverage honest instead of embarrassing.
- **Level switcher:** one canonical URL per risk (`/risks/deepfakes/`) with levels as tabs and
  deep-linkable anchors/params (`?level=2`), mirroring the skepticalscience.com pattern you cited.
  Common sections (pitch, story, metrics, orgs, actions) render identically under every tab.
  Display labels for the tabs: see docs/03 §6 (Basic / Informed / Deep dive).
- **Open-data endpoint (R3):** an Astro endpoint emits `/api/risks.json` at build time — every
  risk's structured data (metrics, categories, orgs, links, translation status) under CC BY. Cheap
  to build, strongly on-brand, and it makes the site itself consumable by researchers and tools.
- **Search:** Pagefind indexes the built site; runs entirely client-side. (It emits many small
  index fragment files — relevant to the deploy strategy below.)
- **OG images (Phase 2):** generated per entry at build (satori/astro-og) so shared links carry the
  metrics visual — directly serves R7/launch PR.

## 6. Hosting & deployment: Active24 (decision validated)

**Verdict: valid.** The architecture is deliberately static-only, and that is precisely what shared
webhosting serves well. What Active24's Linux webhosting confirms it provides, mapped to our needs:

| Need | Active24 | Notes |
|---|---|---|
| Serve static files over HTTPS | ✅ | Free Let's Encrypt cert, auto-installed, with automatic HTTPS redirect |
| Automated deploys | ✅ **SFTP confirmed** on this plan (SSH-based, port 10222), with dedicated CI credentials | rsync if the server side allows it, lftp mirror otherwise — §6.1 |
| Server config | ✅ Apache-style `.htaccess` | mod_rewrite, `ErrorDocument`, directory password protection, index priorities |
| Custom domain | ✅ | Point riskyai.org per the DNS records from the customer center |
| Backups | ✅ nightly, ~90 restore points of `/www` | Nice safety net on top of git |
| Phase 3 endpoint | ✅ PHP 8.x + MySQL/MariaDB included | Voting backend without adding a vendor |

What you **give up** versus a git-integrated static host, and the mitigations:

1. **No built-in PR preview deploys** → we build our own (cheaply): CI uploads each PR's build to
   `/www/preview/pr-<n>/` and comments the URL; see below. Until that job exists, reviewers use the
   CI build artifact + `npm run preview` locally.
2. **No edge CDN** — origin is in CZ. Irrelevant for the primary CZ/EU audience and light static
   pages; if a global audience materializes later, a CDN can be put in front at the DNS level
   without changing hosting.
3. **No build pipeline on the host** — builds happen in GitHub Actions anyway (better: that's
   where validation gates live). The host only ever receives `dist/`.

Net assessment: you lose convenience features we can replicate in ~an afternoon of CI work, and you
gain zero extra cost, one vendor fewer, EU hosting, email/DNS in the same place, and a free Phase 3
backend option. Sound decision.

### 6.1 Production deploy (GitHub Actions → SFTP, port 10222)

SFTP is confirmed available on this plan, with the ability to create login credentials — so
deploys go over SSH-based transfer rather than FTPS. Create a **dedicated CI account** in the
customer center (never reuse the master login) and store its details only as GitHub Actions
secrets: `SFTP_HOST`, `SFTP_USER`, `SFTP_PASSWORD`, `SFTP_KNOWN_HOSTS`.

One-time setup — pin the server's host key so CI connections aren't blindly trusted:

```bash
ssh-keyscan -p 10222 <sftp-host>      # store the output as the SFTP_KNOWN_HOSTS secret
```

Then test, once, what the account actually permits — shared-hosting SSH accounts are often
restricted to the SFTP subsystem:

```bash
ssh -p 10222 user@host rsync --version   # works? → use Path A below
```

**Path A — rsync (preferred if the server allows it).** True differential sync; `--checksum`
sidesteps the fact that every build resets file timestamps (so "newer-than" heuristics are
useless), which matters because Pagefind emits hundreds of small index files.

```yaml
deploy:
  if: github.ref == 'refs/heads/main'
  needs: [checks]
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with: { node-version: 22, cache: npm }
    - run: npm ci && npm run build
    - name: Deploy (rsync over SSH, port 10222)
      env:
        SSHPASS: ${{ secrets.SFTP_PASSWORD }}
      run: |
        sudo apt-get update && sudo apt-get install -y sshpass
        mkdir -p ~/.ssh && printf '%s\n' "${{ secrets.SFTP_KNOWN_HOSTS }}" >> ~/.ssh/known_hosts
        sshpass -e rsync -rlptzv --delete --checksum \
          -e "ssh -p 10222" dist/ "${{ secrets.SFTP_USER }}@${{ secrets.SFTP_HOST }}:/www/"
```

**Path B — SFTP-only account.** lftp's mirror with parallel transfers makes even full syncs
tolerable for a site this size:

```yaml
    - name: Deploy (lftp mirror over SFTP)
      run: |
        sudo apt-get update && sudo apt-get install -y lftp
        mkdir -p ~/.ssh && printf '%s\n' "${{ secrets.SFTP_KNOWN_HOSTS }}" >> ~/.ssh/known_hosts
        lftp -u "${{ secrets.SFTP_USER }},${{ secrets.SFTP_PASSWORD }}" \
          -e "mirror -R --delete --parallel=8 dist/ /www/; quit" \
          "sftp://${{ secrets.SFTP_HOST }}:10222"
```

Verify paths on the first run (`/www/` is the web root per Active24's docs) and that `--delete`
doesn't touch anything outside what we deploy — keep `/www/preview/` excluded
(`--exclude preview/` for rsync, `-x preview/` for lftp mirror) once §6.3 exists. If both paths
misbehave, the FTPS fallback with a state-file diffing action (`SamKirkland/FTP-Deploy-Action`,
`protocol: ftps`) remains valid.

### 6.2 `.htaccess` (ships from `public/`)

```apacheconf
ErrorDocument 404 /404.html

# Hashed build assets are immutable
<IfModule mod_headers.c>
  <FilesMatch "\.(js|mjs|css|woff2|avif|webp|png|jpg|svg)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>
```

(Astro writes hashed filenames under `/_astro/`, so long-cache + immutable is safe; HTML keeps the
server default so content updates appear immediately. HTTPS redirect is already handled by the
hosting.)

### 6.3 PR previews on the same hosting

A second workflow job, for PRs from branches in this repo:

1. Build with a per-PR base path: `astro build --base /preview/pr-${PR}/ --site https://riskyai.org`
   (Astro rewrites internal links for the base, so the site works from a subfolder).
2. SFTP-sync `dist/` to `/www/preview/pr-<n>/`; post/update a PR comment with the URL.
3. On PR close, a cleanup job deletes the folder.
4. Protect `/www/preview/` with `.htaccess` basic auth (Active24 supports directory password
   protection) — drafts shouldn't be crawlable.

**Security note:** never expose the SFTP secrets to fork PRs. Run the preview job only for branches
in this repository (`if: github.event.pull_request.head.repo.full_name == github.repository`), and
don't use `pull_request_target` with a checkout of fork code. External contributors' PRs get
reviewed via the build artifact instead.

### 6.4 DNS

Point riskyai.org at the hosting using the A/CNAME records from the Active24 customer center
(propagation up to ~24 h). Keep the `www` → apex redirect (or vice versa) consistent in one place.

## 7. Analytics & privacy

Umami, as you already chose: cookieless, GDPR-friendly, no consent banner needed for basic usage.
Start with Umami Cloud's free/hobby tier to avoid running infrastructure; self-host later only if
cost or data-residency demands it. Add the script only on production builds. Track: per-risk
pageviews, level-tab engagement (which depth do people actually read?), language split — these
directly inform editorial priorities.

GDPR posture overall: static site + cookieless analytics ⇒ minimal surface. Revisit formally when
Phase 3 voting collects any user-generated signal (keep it anonymous and aggregate by design).

## 8. Licensing

- **Code:** MIT — decided.
- **Content:** **CC BY 4.0** — **decided.** It satisfies the openness goal and lets journalists,
  educators, and Wikipedia-adjacent projects reuse entries with attribution — which *is* the
  distribution strategy. CC BY-SA was considered and declined: share-alike would add reuse
  friction without protecting anything this project needs protected.
- **Images:** only licenses permitting reuse (CC, public domain, or original); license + source
  recorded next to every asset. Enforced by the editorial checklist, not by tooling, initially.

## 9. Design direction (principles now, identity in Phase 2)

Zdeněk's advice is adopted as architecture: comprehensibility and visuals are launch requirements.
Concretely, before any visual-identity work:

- **Signature element — the Risk Landscape.** One memorable interactive visualization on the
  homepage: every risk plotted as a bubble, **x = speculativeness, y = scope, size = attention,
  color = category**, clickable into entries, filterable. It encodes the project's whole thesis —
  "the spectrum is wide and we hierarchize nothing a priori" — in one picture, and it falls
  straight out of the metrics schema (docs/03). This is the thing screenshots and journalists pick
  up. Prototype in Phase 1, polish for launch.
- **Impact stories** are a first-class component (`<ImpactStory>`), visually distinct, present on
  every entry — not an afterthought box.
- **Tone:** calm, factual, readable — the visual language must *not* be doom-aesthetic; that would
  undercut the epistemic-honesty brand. Think faktaoklimatu.cz, not movie-poster red.
- **Quality floor from day one:** responsive to mobile, keyboard navigable, visible focus states,
  semantic HTML, dark mode if cheap. (Cheap with Tailwind; expensive to retrofit.)
- Full visual identity (type pairing, palette, logo) is a Phase 2 task, ideally with the designer
  you planned to find ("sehnat grafika") — the component structure above is what makes their work
  drop-in rather than a rebuild.

## 10. Open decisions

1. ~~Island framework + charting library~~ — **resolved in Phase 1 (2026-11-01):** no island
   framework and no charting library. The Risk Landscape is an SVG computed at build time
   (`src/components/Landscape.astro`); tabs, filters and tooltips are a few lines of vanilla TS.
   Zero client-side framework JS. Revisit only if Phase 3 interactivity (voting) needs real state —
   Preact would be the lightest fit.
2. Umami Cloud vs self-host — default Cloud, revisit at launch.
3. Single-page-per-risk with tabs vs separate URLs per level — **implemented as tabs + `?level=N`**
   (one canonical URL, all levels in the HTML so search indexes them; no-JS readers see all levels
   stacked). Confirm with real entries before launch.
