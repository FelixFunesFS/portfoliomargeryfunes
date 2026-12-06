# Project architecture
- The Sillage design serves `/` (also `/sillage-preview`) and the original portfolio lives at `/classic`; keep each design's styles root-scoped so neither changes the other.
- Source preview project titles and roles from existing case-study data; use only real project screenshots for project imagery, so summaries remain traceable to portfolio evidence.
- Use Radix dialogs for preview mobile navigation and the shared Button component for controls, so focus management and keyboard behavior remain consistent.
- Keep Sillage source attribution and MIT notice alongside adapted components; serve downloaded fonts through asset pointers with their OFL notices.
- Drive Sillage reveals with a route-scoped IntersectionObserver and passive, frame-batched scroll updates; respect live reduced-motion changes and a pause control, so motion works without experimental timelines or scroll interception.
- Keep cross-project PWA highlights in a dedicated evidence-backed dataset with source snapshot references, separate user value from implementation, and reveal details progressively so the portfolio stays scannable without implying unmeasured outcomes.