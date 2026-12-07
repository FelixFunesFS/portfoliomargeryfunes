# Fix the shortcut highlight and make the strip sticky

## Answer: should it be sticky?
Yes, on desktop and tablet. A slim sticky strip under the top menu lets recruiters jump between the four projects anywhere in Selected Work, and the highlight shows where they are. It unsticks once Selected Work ends, so it never follows them into Air Force/Boeing. On phones it stays in place (not sticky) to protect reading space.

## 1. Fix "01 always active"
- First reproduce in the browser at 1368x827: click 03, scroll through, record which shortcut is highlighted.
- Likely causes to confirm (diagnosis not yet confirmed): the smooth-scroll library and pinned hero shift row positions so the position check keeps picking 01, or a click sets the highlight and the next scroll update resets it.
- Replace the manual position math with an IntersectionObserver on the four rows (row crossing a band ~30% below the menu becomes active); during a click-jump, lock the highlight to the clicked project until the scroll settles.
- Make sure only the active cell is black; hover/focus states stay distinct from "active".

## 2. Sticky strip
- Desktop/tablet (>700px): sticky just below the navigation, contained inside the Selected Work section so it releases at its end.
- Compact mode while stuck: hide the one-line detail text, keep number + domain, so it is thinner and does not cover screenshots.
- Jumps offset by navigation + strip height so row titles are not hidden.
- Phones: static, unchanged.

## Verification
Playwright at 390 / 768 / 1368 / 1920, English and Spanish: click each shortcut and scroll manually; assert exactly one highlighted cell matching the visible row, strip releases after the last project, no overflow. Run existing tests.

## Technical details
Files: `SelectedWork.tsx` (observer + click lock), `sillage.css` (`position: sticky; top: var(--nav-h)`, compact stuck state, `scroll-margin-top` on `.sil-work-row`), wrapper in `SillagePreview.tsx` if needed to bound the sticky area.
