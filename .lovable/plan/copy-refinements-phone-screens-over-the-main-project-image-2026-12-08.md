# Copy refinements + phone screens over the main project image

## How to think about it
- Voice: keep your plain first-person style. Expertise comes from specifics (six months of pricing history, Net 30, offline scan queue, one calculation for screen and PDF), not from big words. No "leverage", "seamless", "not X but Y", few dashes.
- Phone overlay: it proves the apps work where the people actually use them (owner in the kitchen, staff at a gate, members at a kiosk). The main desktop screen stays the hero; a smaller phone frame sits over its lower corner, like a real device pairing. One phone per project, never a collage.

## 1. Copy pass (English and Spanish together)
For each of the four projects, review headline, problem, first decision, and the case-study intro:
- Soul Train's: tie the pricing history to the faster turnaround in one sentence.
- ContractorPro: name the single calculation behind estimates, invoices, PDFs, and both languages; keep "Contractor Pro Invoicing".
- Drake Fitness: lead with double-booking prevention and kiosk privacy, not workouts.
- Melanated Campout: three-day event, scans that keep working without signal.
- Résumé bullets get the same wording; both résumé PDFs are rebuilt.
You'll see a before/after list in my reply.

## 2. Phone screens over the main image
- Homepage Selected Work and each project page: desktop screenshot full size, phone frame overlapping bottom-right (about 28% width), soft shadow, thin frame.
- Phones under 700px: phone frame shrinks and tucks into the corner so the main screen stays readable.
- Phone screens are new captures of each app at phone size, using sample data only (same rule as today: no real customers).
- Campout already has a phone check-in screen; the other three get new phone captures.

## Technical details
- Add optional `mobileScreen` to entries in projectScreens.ts (flagged sample-data like existing private screens); render in SelectedWork.tsx and the detail hero via one shared component; scoped CSS in sillage.css with alt text in both languages.
- Capture 390px renders with Playwright from local source snapshots with stubbed data, upload via lovable-assets pointers.
- Update localization.ts and pwaProjects.ts together; run generate-resume-pdfs.py; update tests for changed approved wording; run full test suite and check 390/768/1368 screenshots.
