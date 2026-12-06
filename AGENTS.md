# Project architecture
- Keep alternate portfolio designs on dedicated routes with root-scoped styles and tokens, linked from the original homepage by a visible switch, so comparisons do not change the original portfolio.
- Source preview project titles and roles from existing case-study data; use only real project screenshots for project imagery, so summaries remain traceable to portfolio evidence.
- Use Radix dialogs for preview mobile navigation and the shared Button component for controls, so focus management and keyboard behavior remain consistent.
- Keep Sillage source attribution and MIT notice alongside adapted components; serve downloaded fonts through asset pointers with their OFL notices.
- Drive Sillage scenes through route-scoped GSAP contexts and ScrollTrigger with shared upstream motion tokens; use Lenis only on fine-pointer desktop, restore native touch/reduced/paused scrolling, and revert all scenes on exit so other portfolio routes stay unchanged.
- Keep cross-project PWA highlights in a dedicated evidence-backed dataset with source snapshot references, separate user value from implementation, and reveal details progressively so the portfolio stays scannable without implying unmeasured outcomes.
- Render Sillage project cards and drill-down pages from the one shared project dataset on a single parameterized route, so results, decisions, edge cases, and screens cannot drift apart.
- Show private app screens only as local renders of the source snapshot with stubbed sample data, flagged in the screen dataset, so no live account or customer record ever appears in the portfolio.
- Keep the Sillage education and selected credentials in its preview dataset and a compact band after career context; retain the research link in the project drill-down to avoid duplicating a homepage feature.
