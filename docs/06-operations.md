# 06 — Operations runbook

How the built site gets to riskyai.org, and the one-time setup that only a human with hosting and
GitHub admin access can do. The pipeline itself lives in `.github/workflows/ci.yml` (design:
docs/02 §6).

## 1. Pipeline at a glance

| Trigger | Job | What happens |
|---|---|---|
| any PR / push | `checks` | `npm ci` → `validate` → `astro check` → production build → typos → lychee link check → upload `dist/` artifact |
| PR from a branch of this repo | `preview` | rebuild with `BASE_PATH=/preview/pr-<n>/` and drafts visible → lftp mirror to `/www/preview/pr-<n>/` → bot comment with the URL |
| PR closed | `cleanup` | delete `/www/preview/pr-<n>/` |
| push to `main` | `deploy` | take the `checks` artifact as-is → **refuse if it is a demo build** → lftp mirror to `/www/` (excluding `preview/`) |

Fork PRs never receive secrets; reviewers download the `site` artifact from the run, unpack it into
`dist/` and run `npm run preview` (or build the branch locally) instead.

## 2. One-time setup (human, outside the sandbox)

1. **Dedicated SFTP account** on Active24 for CI (customer center → hosting → FTP/SFTP accounts).
   Never reuse the master login. Scope it to `/www` if the panel allows.
2. **Pin the host key**: `ssh-keyscan -p 10222 <sftp-host>` on a trusted machine.
3. **GitHub → Settings → Secrets and variables → Actions**
   - Secrets: `SFTP_HOST`, `SFTP_USER`, `SFTP_PASSWORD`, `SFTP_KNOWN_HOSTS` (the keyscan output)
   - Variables (optional): `PUBLIC_UMAMI_WEBSITE_ID`, `PUBLIC_UMAMI_SRC`
     (defaults to `https://cloud.umami.is/script.js`)
4. **Environment** `production` (Settings → Environments): optionally require a reviewer before
   deploys run.
5. **Branch protection on `main`**: require the `checks` job + ≥ 1 approving review (docs/04 §5).
6. **CODEOWNERS teams**: create `@riskyai/maintainers`, `@riskyai/editors-en`, `@riskyai/editors-cs`
   or edit `.github/CODEOWNERS` to name people.
7. **Preview protection**: create `/www/preview/.htaccess` *by hand* on the host (CI never writes
   outside `preview/pr-<n>/`, and production deploys exclude `preview/`):

   ```apacheconf
   AuthType Basic
   AuthName "riskyai previews"
   AuthUserFile /absolute/path/outside/www/.htpasswd-preview
   Require valid-user
   ```

   Active24's "directory password protection" in the customer center does the same thing and
   generates the `.htpasswd` for you. Verify the absolute path in their docs.
8. **DNS**: point riskyai.org (and `www`) at the hosting per docs/02 §6.4.

## 3. First deploy checklist

- [ ] `content/` exists with `categories.yaml`, `organizations.yaml`, `authors.yaml` and at least
      one `risks/<id>/` — otherwise the deploy job refuses (demo build guard).
- [ ] Optional: test once whether the account allows rsync (`ssh -p 10222 user@host rsync --version`).
      If yes, the deploy step can switch to docs/02 §6.1 Path A; lftp (Path B) works either way.
- [ ] Push to `main`, watch the `deploy` job, open https://riskyai.org/ and `/api/risks.json`.
- [ ] Open a test PR, confirm the preview comment appears and the URL asks for a password.

## 4. Environment variables the build understands

| Variable | Default | Effect |
|---|---|---|
| `RISKYAI_CONTENT_DIR` | `content/` if `content/risks/` exists, else `fixtures/content/` | Where entries are read from. Anything other than `content/` is a demo build (banner, `noindex`, deploy refused). |
| `RISKYAI_INCLUDE_DRAFTS` | `1` in `astro dev`, `0` in builds | `1` also builds `draft` / `review` entries (with visible badges). Used by PR previews. |
| `BASE_PATH` | `/` | Sub-path deploys (previews). All internal links go through `src/lib/urls.ts`. |
| `SITE_URL` | `https://riskyai.org` | Canonical/OG URLs, sitemap. |
| `PUBLIC_UMAMI_WEBSITE_ID` | unset | Enables Umami on production, non-demo builds only. |

## 5. Rolling back

Re-run the `deploy` job of an earlier green `main` run (Actions → run → Re-run jobs), or revert the
commit on `main`. Active24 also keeps ~90 nightly restore points of `/www`.
