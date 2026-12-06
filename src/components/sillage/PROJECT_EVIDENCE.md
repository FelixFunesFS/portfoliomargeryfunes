# PWA portfolio evidence

Selection principle: prioritize a central user task, operational complexity, error prevention, maintainability, and distinct engineering evidence. These are implemented capabilities found in source snapshots, not user-research findings or verified business results. Private authenticated application flows were not tested. Screenshots show only public screens.

## Soul Train’s Eatery
Snapshot `c4c8d2d1-63da-4772-a95b-bf211f87a132`, commit `8a0a23f6`.
1. Recoverable quote intake: `src/hooks/useFormDraftPersistence.ts`, `useSubmissionRetry.ts`.
2. Estimates and payment: `src/hooks/useEstimateActions.tsx`, `usePaymentScheduleSync.ts`, `usePaymentSnapshots.ts`.
3. Customer changes: `src/hooks/useChangeRequest.ts`; `supabase/functions/process-change-request`.
4. Staff workspace: `src/hooks/useStaffEvents.ts`, `useStaffAssignments.ts`, `useEventChecklist.ts`.
5. Communications: `supabase/functions/send-quote-confirmation`, `send-status-notification`, `unified-reminder-system`.

## Drake Movement Studio
Snapshot `657753c6-fd88-4314-976e-6e827d7c1d60`, commit `d3af93d2`.
1. Booking: `src/hooks/useClassBooking.ts` calls atomic booking/cancellation routines.
2. Kiosk: `src/pages/Kiosk.tsx`; roster intentionally excludes billing and health data.
3. Workouts: `src/hooks/useWorkouts.ts`, `src/pages/coach/TemplateBuilder.tsx`, `src/pages/member/WorkoutSession.tsx`.
4. Challenges: `src/hooks/useChallenges.ts`, `src/pages/member/Challenges.tsx`.
5. Billing/messages: `src/lib/billingRules.ts`, `supabase/functions/billing-actions`, `process-messaging-outbox`.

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
Only the public sign-in screen is shown. No private customer documents are exposed.

## Melanated Campout
Snapshot `ef267ba2-ed9c-4f26-ba78-213f1bfa0a9b`, commit `8db559c1`.
1. Activation: `src/pages/ActivationStation.tsx`, `src/pages/RfidAssignment.tsx`.
2. Stations: `src/pages/MainGateStation.tsx`, `MealStation.tsx`, `DrinksStation.tsx`, equipment station pages.
3. Recovery: `src/lib/offlineScanQueue.ts`, `src/hooks/useOfflineScanQueue.ts`.
4. Custody: `src/pages/EquipmentHub.tsx`, `src/services/equipmentStatusService.ts`.
5. Sync/reports: `supabase/functions/regfox-reconcile`, `regfox-sync`; `src/pages/Reports.tsx`.
Offline queue support does not imply that all operations work offline or that NFC hardware was tested.

## Enterprise foundation
Career titles and dates come from `src/components/CareerProgression.tsx`. Boeing logistics, OQAR extraction, and DOD/Boeing GUI automation come from existing case studies 1, 2, and 5. The portfolio owner confirmed on December 6, 2026 that their authored Air Force and Boeing claims are factual. The preview displays each study's original `keyOutcomes` directly, preserving the owner's figures without requiring proprietary implementation code. GUI automation reports approximately 2 hours/day saved per user; the 2.5 hours/day figure describes the original task duration, not the time saved. Prospective reflection improvements remain separate from achieved outcomes. No new metrics, endorsement, safety certifications, or regulatory-compliance claims are invented, and no internal screenshots or operational data are exposed.