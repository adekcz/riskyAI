// Locale-aware, base-path-aware URL helpers. PR previews build under /preview/pr-<n>/, so every
// internal link must go through `href()`.
import type { Lang } from './schema.ts';

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** `path` is locale-neutral, e.g. "risks/foo/" or "" for home. */
export function href(lang: Lang, path = ''): string {
  const p = path.replace(/^\//, '');
  return `${BASE}${lang === 'en' ? '' : `${lang}/`}${p}`;
}

export const riskHref = (lang: Lang, id: string) => href(lang, `risks/${id}/`);
export const categoryHref = (lang: Lang, id: string) => href(lang, `categories/${id}/`);
export const asset = (path: string) => `${BASE}${path.replace(/^\//, '')}`;

/** Strip base + locale prefix from a pathname → locale-neutral path (for the language switcher). */
export function neutralPath(pathname: string): string {
  let p = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '');
  p = p.replace(/^cs(\/|$)/, '');
  return p;
}
