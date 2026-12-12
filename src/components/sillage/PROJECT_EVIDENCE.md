# PWA portfolio evidence

Selection principle: prioritize a central user task, operational complexity, error prevention, maintainability, and distinct engineering evidence. These are implemented capabilities found in source snapshots, not user-research findings or verified business results. Private authenticated flows were not tested against live accounts. Screens marked `sampleData` in `projectScreens.ts` were rendered from each app's own source snapshot on a local build, with every backend request stubbed and made-up records supplied (no live backend, account, or customer data was touched); other screens are public pages.

## Soul Train’s Eatery
Snapshot `c4c8d2d1-63da-4772-a95b-bf211f87a132`, commit `8a0a23f6`.
1. History-based estimates: owner-confirmed six-month line-item history, high/low outlier and entry-error filtering, and handling of items without history (December 8, 2026). The exact fallback algorithm has not been independently verified; public copy does not claim category medians or automatic prices for unknown items. Recoverable intake remains supported by `src/hooks/useFormDraftPersistence.ts`, `useSubmissionRetry.ts`.
2. Personal payment plans: owner-confirmed customer payment tokens, submission-to-event scheduling, and government Net 30 terms (December 8, 2026). Snapshot evidence for estimate actions, schedule regeneration and payment state: `src/hooks/useEstimateActions.tsx`, `usePaymentScheduleSync.ts`, `usePaymentSnapshots.ts`. Do not infer statutory terms, token cryptography, or account requirements from this confirmation.
3. Customer changes: `src/hooks/useChangeRequest.ts`; `supabase/functions/process-change-request`.
4. Staff workspace: `src/hooks/useStaffEvents.ts`, `useStaffAssignments.ts`, `useEventChecklist.ts`.
5. Communications: `supabase/functions/send-quote-confirmation`, `send-status-notification`, `unified-reminder-system`.
6. Owner-confirmed production integrations (December 12, 2026): Stripe APIs and webhooks support payment workflows, and Google OAuth scopes support connected Google account access. The estimate baseline retains owner review before sending.

## Drake Movement Studio
Snapshot `657753c6-fd88-4314-976e-6e827d7c1d60`, commit `d3af93d2`.
1. Booking: `src/hooks/useClassBooking.ts` calls atomic booking/cancellation routines.
2. Kiosk: `src/pages/Kiosk.tsx`; roster intentionally excludes billing and health data.
3. Workouts: `src/hooks/useWorkouts.ts`, `src/pages/coach/TemplateBuilder.tsx`, `src/pages/member/WorkoutSession.tsx`.
4. Challenges: `src/hooks/useChallenges.ts`, `src/pages/member/Challenges.tsx`.
5. Billing/messages: `src/lib/billingRules.ts`, `supabase/functions/billing-actions`, `process-messaging-outbox`.
6. Owner-confirmed migration (December 12, 2026): the studio is moving from PunchPass to its custom PWA, and its existing Stripe billing is being transferred into that PWA. The Stripe transfer is in progress; no completed customer, credit, or billing-record migration is claimed.

## Rooted in the South Wellness
Snapshot `dd2cccd0-3a37-4303-ac93-815e8f66690f`, commit `757ff7d2`.
1. Booking: `src/lib/selfBookingRules.ts`, `supabase/functions/portal-appointment-action`.
2. Session bank: `src/lib/sessionBank.test.ts`, `src/hooks/useMembershipUsage.ts`, `src/pages/PortalDashboard.tsx`.
3. Waivers: `supabase/functions/waiver-submit/index.ts` validates consent and signature input and generates PDF receipts.
4. Billing: `src/pages/PortalDashboard.tsx`, `supabase/functions/portal-billing-session`, `membership-action`.
5. Operations: `supabase/functions/google-calendar-push`, `google-calendar-pull`, `admin-reconcile-payment`.

## Ernest’s Easy Invoices / ContractorPro
Snapshot `73d74ce0-d039-4710-8bcb-aab58ca4c550`, commit `e3bec600`.
1. Pricing: `src/lib/totals.ts` defines explicit material/labor modes.
2. PDFs: `src/lib/pdfGenerator.ts` supports branding, pagination, and bilingual output.
3. Language: `src/hooks/useLanguage.tsx` reads profile language and bilingual PDF preferences.
4. Customer portal: `src/pages/CustomerPortalPage.tsx`, `src/hooks/useDocumentShare.ts`, `supabase/functions/create-checkout-session`.
5. Follow-up: `src/hooks/useStatusLog.ts`, `supabase/functions/send-follow-up-reminders`, `process-email-queue`.
The estimate screens (desktop and phone) are rendered locally with sample records. No private customer documents are exposed. The owner confirmed on December 12, 2026 that Stripe is in development, not a live ContractorPro integration; public project copy must not present Stripe as production capability here.

## Melanated Campout
Snapshot `ef267ba2-ed9c-4f26-ba78-213f1bfa0a9b`, commit `8db559c1`.
1. Activation: `src/pages/ActivationStation.tsx`, `src/pages/RfidAssignment.tsx`.
2. Stations: `src/pages/MainGateStation.tsx`, `MealStation.tsx`, `DrinksStation.tsx`, equipment station pages.
3. Recovery: `src/lib/offlineScanQueue.ts`, `src/hooks/useOfflineScanQueue.ts`.
4. Custody: `src/pages/EquipmentHub.tsx`, `src/services/equipmentStatusService.ts`.
5. Sync/reports: `supabase/functions/regfox-reconcile`, `regfox-sync`; `src/pages/Reports.tsx`. The owner confirmed on December 12, 2026 that RegFox APIs, endpoints, and webhooks provide live registration-data updates.
Offline queue support does not imply that all operations work offline or that NFC hardware was tested.

## Decisions and edge cases
Each project's decisions, edge cases, and journey in `pwaProjects.ts` trace to the same snapshots.
- Soul Train's: 500 ms debounced drafts kept 7 days (`useFormDraftPersistence.ts`); 3 attempts with backoff, network failures only (`useSubmissionRetry.ts`); unresolved submissions list (`pages/admin/SubmissionFailures.tsx`); milestones regenerate on total change and keep paid ones (`usePaymentScheduleSync.ts`); one payment source for all screens (`usePaymentSnapshots.ts`); change requests update the invoice workflow (`useChangeRequest.ts`). Result title quotes case study 6's first key outcome.
- Drake: `book_class_atomic` / `cancel_booking_atomic` return booked, waitlist position, or refunded credits (`useClassBooking.ts`); kiosk roster returns names and classes only and check-in can be reset (`pages/Kiosk.tsx`); 30-day window and 15-minute cutoff (`lib/billingRules.ts`).
- Rooted: shared browser/server rules (`_shared/selfBookingRules.ts`); carryover, no borrowing, next-month checks, overage flags, plan-change handling (`lib/sessionBank.test.ts`, `useMembershipUsage.ts`); one-time, expiring waiver tokens with PDF receipt (`functions/waiver-submit`).
- Ernest's: three billing modes, hidden-price lines excluded, legacy fallback (`lib/totals.ts`, imported by the form, detail view, email, and PDF); expiring share links (`functions/get-shared-document`); approve / request changes in EN/ES (`CustomerPortalPage.tsx`); rate-limit cooldown and 5 retries (`functions/process-email-queue`).
- Campout: per-scan client ID, local queue, duplicate rejection (`stationTransactionService.ts`, `lib/offlineScanQueue.ts`); 15-second repeat-scan guard (`MainGateStation.tsx`); already-assigned wristband message (`rfidService.ts`); check-out/check-in by last status (equipment station pages).
The four non-Soul result titles describe behavior found in code; they are not measured outcomes.

## Enterprise foundation
Career dates come from `src/components/CareerProgression.tsx`; role descriptions follow the owner's own account (C-17 production maintenance management as planner and documentation specialist in the Air Force; C-17 engine maintenance tracking with Boeing), not avionics or flight-line work. Boeing logistics, OQAR extraction, and DOD/Boeing GUI automation come from existing case studies 1, 2, and 5. The portfolio owner confirmed on December 6, 2026 that their authored Air Force and Boeing claims are factual.

The supplied historical resume supports the $10.8B worldwide Air Force asset scope, 9,964 special inspections, joint humanitarian coordination, $7.6M individual F117 engine values, leased-engine cycle overpayment prevention, and the 2009 Community College of the Air Force AAS in Maintenance Production Management. The historic C-17 fleet departure is explicitly described as the largest at that time, with no claim that it remains the record.

The Boeing OQAR certificate supplies the exact 1,313-engine and over-1.2-million-cycle fleet scale; that sentence remains attributed to the BLEM team. OQAR outcomes retain the authored processing, accuracy, and five-year savings figures while explaining manual transcription and lease overpayment. GUI outcomes use the authored task duration, under-30-second automation, approximately 2 hours/day returned to each of 50 users, and error reduction; the extrapolated 26,000-hour annual total is removed. Prospective reflection improvements remain separate from achieved outcomes. The three workflow figures in `enterpriseFlows.ts` simplify the authored case-study sequences; they are not internal architecture diagrams. No internal screenshots or operational data are exposed.
Owner clarification (December 12, 2026): case study 1’s F117 logistics tracking was a component of ISEMS (Integrated Spare Engine Management System). The platform included maintenance requirements, engine changes, EGT margins for planned and unplanned maintenance removals, leadership dashboards and exportable reports, and detailed tracking/workflows for engine managers (technical analysts). The owner led research, design, and engineering with two engineers whom she directed and mentored. Existing 45% reporting and 65% manual-step results remain scoped to the logistics component; no predictive-maintenance or platform-wide results are inferred.

The third integration decisions in Soul Train’s, Drake, and Campout combine the owner-confirmed integrations above with existing workflow evidence. They do not claim verified Stripe signature handling, a completed PunchPass migration, or instant offline RegFox updates. The existing 15 edge cases are unchanged.

Owner clarification (December 12, 2026): ISEMS included task tracking, work-in-progress visibility, and responsibility handoffs from logistics arrival to engine-record review, maintenance scheduling, and acceptance into the next section’s workflow. The owner mapped the complete business logic and user journeys, built the software foundation, and led two engineers in refining and improving it. Describe cross-section workflow orchestration without inferring formal state-machine enforcement, immutable audit logs, automated gate validation, named shop-floor departments, or new outcome metrics.
