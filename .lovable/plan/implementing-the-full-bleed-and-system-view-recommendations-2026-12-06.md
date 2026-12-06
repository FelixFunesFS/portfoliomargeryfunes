# Implementing the full-bleed and system-view recommendations

The hero dispersion (recommendation 1) is already built. Two recommendations remain. Each should solve a recruiter problem, not just add motion.

## 1. Enterprise detail pages: move the diagram into "What I built" (recommended)
- Remove the large 4-card "System views" block that sits between the header and "The goal".
- Under "What I built", show the same four steps as one thin pipeline: hairline borders, small-caps labels and muted arrows, for example `Manual tracking → SharePoint + SQL → Tableau → Global visibility`.
- Use only the existing step labels. Do not add new terms such as "mainframe" or "DoD legacy", because they make claims that aren't in your case studies.
- Pages read Goal → Problem → What I built (with the pipeline) → Constraints → What I did. That's about 250px less to scroll before the story.
- Phones: the pipeline wraps into a compact vertical list with no sideways scroll.

## 2. Homepage: one full-bleed divider before Air Force + Boeing
- Add a full-width dark band between the project grid and "Air Force + Boeing". It holds two poster lines that slide in from opposite edges and meet in the middle as you scroll, like the template's manifesto.
- Copy uses wording you've already approved, not absolutes like "zero margin for error". Draft: "Before small business software / C-17 schedules and records". You can swap this later.
- Desktop above 1100px only: the band scrubs without pinning, so scrolling never stops. Phones, tablets, reduced motion and paused mode show the two lines static.
- The project grid itself stays normal width so recruiters can scan it quickly.

## Not doing
- No full-bleed flagship project and no pinned feature stage. The hero already provides that moment, and a second pin would add scroll fatigue.

## Technical details
- `SillageExperience.tsx`: remove `<EnterpriseFlow>` from its current spot and render it inside the "What I built" block. Add a compact `variant="inline"` to `EnterpriseFlow.tsx` and drop the unused homepage Tabs branch.
- `sillage.css`: add `.sil-flow-inline` (flex wrap, 1px rules, arrow separators, vertical at ≤700px) and `.sil-divider` (100vw dark band, clamp type size).
- `SillagePreview.tsx`: add the divider section with an aria-label and Spanish strings in `localization.ts`.
- `useSillageMotion.ts`: in the desktop branch, add a scrubbed xPercent ±40→0 tween on the divider lines inside the existing route GSAP context. It is reverted on exit.
- Update `enterpriseFlows.test.js` (each page still renders 4 labels, with no tabs). Check with Playwright at 390/768/1368/1440 in both languages: no overflow, divider static on touch and reduced motion. Update AGENTS.md (diagram rule) and roadmap.md.
