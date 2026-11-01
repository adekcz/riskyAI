// Word counting for MDX bodies — shared by the site (reading time) and scripts/validate.ts (L1 length).

/** Strips MDX/markdown syntax that isn't reader-facing prose. Footnote definitions are excluded. */
export function proseOf(mdxBody: string): string {
  return mdxBody
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ') // MDX comments
    .replace(/^(import|export)\s.*$/gm, ' ')
    .replace(/^\[\^[^\]]+\]:.*$/gm, ' ') // footnote definitions
    .replace(/\[\^[^\]]+\]/g, ' ') // footnote refs
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ') // JSX/HTML tags (keep inner text)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links → text
    .replace(/[#>*_`|~-]+/g, ' ');
}

export function wordCount(mdxBody: string): number {
  return proseOf(mdxBody).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Minutes at ~220 wpm, never below 1. */
export function readingMinutes(mdxBody: string): number {
  return Math.max(1, Math.round(wordCount(mdxBody) / 220));
}

export const L1_WORDS = { min: 500, max: 750 } as const;
