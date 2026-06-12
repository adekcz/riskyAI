# 01 — Development Environment: Claude Code in a Rootless Podman Sandbox (Fedora)

Goal: run Claude Code with high autonomy (long sessions, minimal permission prompts) while keeping
your host system, your personal files, and your credentials out of its reach. The chosen approach
is a **rootless Podman container**.

## 1. Threat model — what the sandbox is for

Claude Code is an agent that edits files and runs shell commands. Three failure modes matter:

1. **Mistakes** — a wrong `rm`, a bad script, a broken global install. Most common by far.
2. **Prompt injection** — Claude reads web pages and dependencies while working; malicious content
   could try to steer it into destructive or exfiltrating actions.
3. **Supply chain** — `npm install` runs arbitrary postinstall scripts from the ecosystem.

The mitigation for all three is the same: a boundary where the *worst case inside* is acceptable.
For this project the worst case should be "the riskyai working copy and the container get trashed,
re-clone and rebuild" — never "my home directory / SSH keys / browser profile are affected."

Trust boundaries we enforce:

| Asset | Inside sandbox? | Notes |
|---|---|---|
| Project working copy | yes (`/work`) | Public open-source content anyway; recoverable via git |
| Anthropic credentials | yes (unavoidable — Claude Code needs them) | Stored in a dedicated volume; revocable |
| GitHub push credentials | **no** | You review and push from the host |
| Active24 SFTP/hosting credentials | **no** | Live only in GitHub Actions secrets, never on dev machines |
| SSH keys, browser data, other repos, $HOME | **no** | Never mounted |

> Anthropic's own warning applies here: even a firewalled container cannot stop a *malicious
> repository* from exfiltrating whatever is inside it, including the Claude credentials, when you
> run with permissions skipped. That's fine for your own trusted repo — but don't reuse this
> sandbox to point Claude at random cloned projects with `--dangerously-skip-permissions`.

## 2. Why Podman — pros and cons

**Pros**

- Ships with Fedora and is the engine Fedora's tooling (SELinux policies included) is built around.
- **Rootless and daemonless by default** — a container escape lands in an unprivileged user
  namespace on the host, not in a root daemon.
- Lightweight: instant start, native filesystem speed on the bind-mounted repo, no VM overhead;
  the edit→build→preview loop stays fast.
- Precise control over what's shared: exactly one directory (`/work`) and one named volume.

**Cons (accepted trade-offs)**

- Shares the host **kernel** — weaker than hardware virtualization against kernel exploits.
  Accepted: that class of attack is far above this project's threat profile.
- **No egress filtering by default** — outbound network is open unless you add §4 hardening.
- Nested sandboxing (Claude Code's own bubblewrap layer inside the container) can hit namespace
  quirks; treat it as optional (§4a).
- You own image hygiene: rebuilding regularly to pick up Claude Code and base-image updates (§5).

## 3. The setup

### 3.1 One-time host preparation

```bash
sudo dnf install -y podman          # usually already present on Fedora Workstation
mkdir -p ~/projects/riskyai/scripts # the repo will live in ~/projects/riskyai
```

A note on accounts: Claude Code requires a Claude **Pro/Max/Team/Enterprise subscription** or an
Anthropic **Console (API) account**. Subscription login happens interactively (see 3.4).

### 3.2 The container image

Save as `~/projects/riskyai/scripts/Containerfile.dev` (it will later live in the repo):

```dockerfile
FROM docker.io/library/node:22-bookworm

# Tools Claude Code leans on, plus optional deps for its built-in sandbox (see §4a)
RUN apt-get update && apt-get install -y --no-install-recommends \
        git ripgrep fd-find jq less procps ca-certificates \
        bubblewrap socat \
    && rm -rf /var/lib/apt/lists/*

# Claude Code — the npm package ships the same native binary as the standalone installer.
# Installing it in the image pins the version; rebuild to upgrade (see §5).
RUN npm install -g @anthropic-ai/claude-code

USER node
WORKDIR /work
ENV SHELL=/bin/bash
CMD ["bash"]
```

Build it:

```bash
cd ~/projects/riskyai
podman build -t riskyai-dev -f scripts/Containerfile.dev .
```

Why `node:22`: Node 22 is the current LTS line; Astro 6 (see docs/02) has dropped Node 18/20.
Why install via npm rather than the curl installer: inside an image you want a *pinned, rebuildable*
install, not a self-updating binary.

### 3.3 The run script

Save as `~/projects/riskyai/scripts/claude-sandbox` and `chmod +x` it:

```bash
#!/usr/bin/env bash
# Run an interactive shell (or a given command) in the riskyai Claude Code sandbox.
# Mounts ONLY the current directory. Container home persists in a named volume.
set -euo pipefail

IMAGE=riskyai-dev

exec podman run --rm -it \
  --name riskyai-claude \
  --hostname riskyai-sandbox \
  --userns=keep-id:uid=1000,gid=1000 \
  --security-opt no-new-privileges \
  --cap-drop ALL \
  --memory 8g \
  --pids-limit 4096 \
  -v "$(pwd):/work:Z" \
  -v riskyai-claude-home:/home/node \
  -w /work \
  "$IMAGE" "${@:-bash}"
```

What each safety-relevant flag does:

- `--userns=keep-id:uid=1000,gid=1000` — maps **your** host UID onto the container's `node` user,
  so files Claude creates in `/work` are owned by you on the host (no root-owned debris).
- `:Z` on the bind mount — **required on Fedora**: relabels the directory for SELinux so the
  container can access it. Without it you get `Permission denied` even though permissions look fine.
  Only ever use `:Z` on the dedicated project directory, never on broad paths.
- `-v riskyai-claude-home:/home/node` — a named volume holding the *entire* container home:
  Claude's credentials and config (`~/.claude/`, `~/.claude.json`), shell history, npm cache.
  Login survives container restarts; nothing touches your real home. Treat this volume as
  sensitive — `podman volume rm riskyai-claude-home` is your "revoke everything" button.
- `--cap-drop ALL`, `no-new-privileges`, memory/pids limits — least privilege; node/git/npm need
  no capabilities.

### 3.4 First run and login

```bash
cd ~/projects/riskyai
./scripts/claude-sandbox        # you're now inside the container
claude                          # first start → authentication
```

Two auth options:

- **Subscription (recommended):** choose the Claude account login. The CLI prints a URL — open it
  in your **host** browser, authorize, paste the code back into the container terminal.
- **API key:** skip interactive login and add `-e ANTHROPIC_API_KEY=...` to the run script
  (billed per token via Console). Prefer the subscription if you have one.

Then verify: `claude doctor` should report a healthy install. Set git identity once (it persists
in the home volume):

```bash
git config --global user.name  "Your Name"
git config --global user.email "you@example.com"
```

### 3.5 Daily workflow

```bash
cd ~/projects/riskyai && ./scripts/claude-sandbox
claude                                  # default: permission prompts on
claude --dangerously-skip-permissions   # autonomous mode — see tradeoff below
```

The whole point of the container is to make skipping permission prompts *reasonable*: Claude can
work for long stretches without you approving every command, and the blast radius is the container.
The residual risk (per the warning in §1) is exfiltration of repo contents (public anyway) and the
Anthropic token in the home volume. If that bothers you, add §4 hardening or keep prompts on for
sessions that involve fetching untrusted web content.

**Git policy:** commit freely inside the container; **review the diff and push from the host**.
The container has no GitHub credentials by design, so even a fully compromised session cannot push
to your repo or touch other repos. (`git log -p`, `git diff main` on the host before `git push`.)
If you later find host-pushing too slow, the controlled relaxation is a GitHub **fine-grained PAT
scoped to only the riskyai repo** stored inside the container — note that this moves repo-write
inside the trust boundary.

## 4. Optional hardening: restricting network egress (declined for now)

**Status:** consciously skipped — baseline container isolation was judged sufficient for this
project. Section kept for reference; revisit if you start long unattended runs or point Claude at
untrusted repos/content.

Default rootless networking gives the container full outbound internet. Three ways to narrow it,
in order of increasing effort:

**a) Claude Code's built-in sandbox, inside the container (try this first).**
Claude Code ships an OS-level sandbox for its Bash tool (bubblewrap + socat on Linux — already in
the image) with a per-domain network allowlist and filesystem rules. Run `/sandbox` inside a Claude
session to check dependency status and enable it; configure defaults in `.claude/settings.json`
(shape below — verify the exact keys against the current sandboxing docs,
https://code.claude.com/docs/en/sandboxing — they evolve):

```jsonc
{
  "sandbox": {
    "enabled": true,
    "autoAllowBashIfSandboxed": true,
    "network": {
      "allowedDomains": [
        "api.anthropic.com", "registry.npmjs.org",
        "github.com", "raw.githubusercontent.com", "objects.githubusercontent.com"
      ]
    }
  }
}
```

Caveat: this nests namespaces inside a rootless container. On current Fedora/Podman it generally
works, but if `/sandbox` reports bubblewrap failures, either run the container with
`--security-opt seccomp=unconfined` (trades one layer for another) or simply skip this layer —
the container itself remains your primary boundary.

**b) Proxy sidecar with a domain allowlist.** Put the dev container on an `--internal` podman
network whose only other member is a tiny forward proxy (tinyproxy/squid) configured
default-deny + allowlist, and set `HTTP_PROXY`/`HTTPS_PROXY` in the dev container. Robust and
engine-agnostic; about an hour of fiddling. Worth doing if you start running fully unattended jobs.

**c) iptables allowlist inside the container.** Anthropic publishes a reference firewall script
(`init-firewall.sh` in the `anthropics/claude-code` repo) — a default-deny iptables/ipset setup
allowlisting the Anthropic API, GitHub, npm and telemetry endpoints. Adapting it here requires
`--cap-add NET_ADMIN,NET_RAW` (a deliberate trade: network-filtering capability in exchange for
the filter). Even if you don't adopt it, use its domain list as the canonical reference for
options (a) and (b).

## 5. Maintenance

- **Upgrade Claude Code:** rebuild the image —
  `podman build --no-cache -t riskyai-dev -f scripts/Containerfile.dev .`
  (npm pulls the latest; `claude --version` to confirm). Do this every week or two; the tool moves fast.
- **Reset everything:** `podman volume rm riskyai-claude-home` (forces re-login, clears all state),
  `podman rmi riskyai-dev`.
- **Disk usage:** `podman system df`; prune old layers with `podman image prune`.

## 6. Troubleshooting quick hits

- `Permission denied` on `/work` despite correct ownership → you forgot `:Z` (SELinux).
- Files in the repo owned by odd UIDs on the host → check the `--userns=keep-id:uid=1000,gid=1000`
  flag; if your host UID isn't 1000 this mapping is what fixes it, so don't remove it.
- Login loop / browser can't reach back → use the printed-URL + paste-code flow, not localhost
  redirect; or fall back to `ANTHROPIC_API_KEY`.
- `claude doctor` flags the install → rebuild the image; avoid `npm update -g` semantics by always
  reinstalling `@anthropic-ai/claude-code@latest` in the Containerfile build.
- Dev server unreachable from the host browser → publish the port in the run script
  (`-p 4321:4321`) and start Astro with `--host`.

## 7. Definition of done for this doc

You can run `./scripts/claude-sandbox`, start `claude`, pass `claude doctor`, have Claude create a
file in `/work`, see it appear owned by you on the host, and confirm that `ls ~` *inside* the
container shows an empty-ish home with no trace of your real one.
