// Resolves where content is read from. Shared by astro.config, content.config and scripts/.
//
// Real content lives in `content/` (human-owned, see CLAUDE.md). Until it exists, the site builds
// against `fixtures/content/` — obviously fake demo entries — and every page carries a demo banner.
// The deploy workflow refuses to publish a demo build.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const explicit = process.env.RISKYAI_CONTENT_DIR;
const real = resolve(root, 'content');

export const CONTENT_DIR = explicit
  ? resolve(root, explicit)
  : existsSync(resolve(real, 'risks'))
    ? real
    : resolve(root, 'fixtures/content');

export const IS_DEMO = CONTENT_DIR !== real;

// Which statuses get built. Production: published only. Dev server and PR previews: everything,
// with visible status badges.
export function includeDrafts() {
  if (process.env.RISKYAI_INCLUDE_DRAFTS) return process.env.RISKYAI_INCLUDE_DRAFTS === '1';
  return process.env.NODE_ENV !== 'production';
}
