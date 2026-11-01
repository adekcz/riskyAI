<!-- Keep the checklist that matches this PR; delete the other. -->

## Entry checklist — content PRs (docs/04 §4)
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
- [ ] Reviewed on the rendered preview (link appears as a bot comment)

## Engineering checklist
- [ ] `npm run validate && npm run build` pass locally
- [ ] No diffs under `content/` (or: explicitly requested, mechanical only, plan stated)
- [ ] New dependencies justified below
- [ ] CLAUDE.md commands section still accurate
