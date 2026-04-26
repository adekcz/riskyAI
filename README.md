# AI Risk Atlas

A catalog of AI-related risks, written in Google Docs and published as a static website.

**Pipeline:** `input/*.docx` → pandoc → `output/*.md` → fixup → `content/*.md` → Astro → website.

## Prerequisites

- [Podman](https://podman.io/) with compose support (`podman compose version` should work)
- Everything else (pandoc, Node, Astro) runs in containers.

## Setup

### 1. Clone

```bash
git clone <repo-url> riskyAI
cd riskyAI
```

### 2. Add source documents

Download the Google Docs as **Microsoft Word (.docx)** files
(File → Download → Microsoft Word) and put them in `input/`.

Filenames become page titles, so use meaningful kebab-case names:

```
input/
├── loss-of-control.docx
├── job-displacement.docx
└── deepfakes/
    ├── personal-scams.docx
    └── disinformation.docx
```

Subfolders are preserved through the pipeline.

### 3. Build the containers (one time)

```bash
podman compose build
```

## Running

### Convert documents (run after editing any `.docx`)

```bash
podman compose run --rm pipeline
```

Reads `input/`, writes `output/` (raw markdown) and `content/` (with frontmatter).

### Start the website

```bash
podman compose up web
```

Open <http://localhost:4321>. The dev server hot-reloads when files in `content/`
or `web/src/` change.

Stop with `Ctrl-C`, then:

```bash
podman compose down
```

### Typical workflow

```bash
# edit .docx in Google Docs, re-download to input/
podman compose run --rm pipeline    # regenerate markdown
# refresh browser — Astro picks up the change automatically
```

## Production build

Generate static HTML in `web/dist/`:

```bash
podman compose run --rm web npm run build
```

Deploy `web/dist/` to any static host (Netlify, Cloudflare Pages, GitHub Pages, etc.).

## Project structure

```
riskyAI/
├── compose.yml           Service definitions
├── pipeline/             docx → markdown container (pandoc + scripts)
├── web/                  Astro project
├── input/                source .docx files (you put these here)
├── output/               raw pandoc output (regenerable, gitignored)
└── content/              fixed markdown fed to Astro (regenerable, gitignored)
```



additional troubleshooting
systemctl --user enable --now podman.socket
