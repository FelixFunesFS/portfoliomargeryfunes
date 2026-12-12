- Spanish copy overrides only authored text; screen descriptions are keyed by screen `key`, so facts cannot diverge by language.
- Shared results (catering quote, GUI entry duration, résumé outcomes) are exported case-study constants, so Results, System view and résumé match.
- Router paths, links and résumé PDF URLs come from routePatterns/absoluteUrl, so a moved page moves every link.
- Titles and share tags come from pageMeta; scripts/publish-pages.ts writes per-page HTML at build and fails when public/downloads/resume-source.json is stale, so old PDFs cannot publish.
- Share cards: run scripts/generate-og-images.py (dev server up) whenever pageMeta titles, descriptions or first project screens change; publish-pages stamps each page's card into its HTML.
- Homepage positioning uses shared translated strings in both placements; below 700px show disciplines in the hero and offerings in the introduction, so phone hierarchy does not duplicate the labels.
- Use Bespoke below 700px and the steady four-screen fan at 701px and above; keep tablet fan geometry compact and scrolling native, with no preview switchers or retired variants.
- Phone overlays come from phoneScreens (public pages captured at 390px) and render through PhoneOverlay on the Selected Work shot and the detail lead screen only, so each project shows one paired device, never a collage.

- Keep ISEMS within enterprise study 1 with logistics-component outcomes explicitly scoped; derive its title and sharing description from that study, so broader platform scope does not turn component metrics into platform-wide claims.
