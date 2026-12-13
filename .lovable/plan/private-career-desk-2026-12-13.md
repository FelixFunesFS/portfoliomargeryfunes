# Private Career Desk

## How to think about it
One private workspace, four stages, with you approving every outgoing step:

```text
Find jobs -> Tailor materials -> Reach out -> Track
```

- **One source of truth.** Every résumé and pitch is built from your verified career facts (the same data as your public résumé). The AI chooses and orders proven facts for each job; it cannot invent titles, numbers, clearances or tools.
- **You approve everything.** AI drafts; nothing is submitted or emailed until you press Send.
- **Cheap AI use.** AI runs only when you click "Tailor" or "Draft pitch", once per job, and results are saved so re-opening costs nothing.

## What you get
Located at `/careers` (separate login screen, same owner-only access as your MKQ portal — your email only).

1. **Job inbox**
   - Paste a job link or text, or search connected job sources (USAJOBS for federal roles, plus public company career boards such as Greenhouse/Lever, which Lockheed and many others don't use — pasted postings remain the main path).
   - AI fit score with strengths, gaps and what to emphasize (like the reviews we've done in chat).
2. **Materials studio**
   - "Tailor résumé" and "Draft pitch" per job; editable; download as PDF.
   - Your existing private files (American Airlines, Lockheed, F-35) imported as past applications.
3. **Contacts and outreach**
   - Find the recruiter or hiring manager email using an email-lookup service (Hunter.io is the usual choice; needs your own account key). Results show a confidence level; you confirm before use.
   - Send from your own Gmail with the résumé PDF attached, after a preview and Send confirmation. LinkedIn messaging can't be automated, so the desk gives you copy-ready text for it.
4. **Application tracker**
   - Stages: Saved, Applied, Contacted, Interview, Offer, Closed; follow-up reminders; notes; which résumé version went to whom.

## What it won't do
- Auto-apply to company portals (Workday, Taleo etc. block bots and it risks your account) — the desk prepares everything and opens the portal for you to upload.
- Scrape LinkedIn.

## Build order
1. Private login, tracker, paste-a-job, fit review, tailored résumé/pitch PDFs.
2. USAJOBS and career-board search.
3. Contact lookup and Gmail sending (after you connect Gmail and add a Hunter key).

## Technical details
- Route `/careers` reusing the MKQ owner allowlist and server-validated roles; new owner-only tables: `career_jobs`, `career_materials`, `career_contacts`, `career_outreach` with RLS.
- New backend function `career-desk`: AI via Lovable AI gateway with a structured output limited to fact IDs from `resumeData`; cached by job + request ID.
- PDFs generated in the browser from the same templates as the public résumé.
- Gmail via connector; sends require explicit confirmation and an idempotency key per job/contact.
