import { caseStudiesData } from '@/data/caseStudies';
import soulTrain from '@/assets/soul-train-homepage.png';
import drake from '@/assets/sillage-drake.webp.asset.json';
import rooted from '@/assets/sillage-rooted.webp.asset.json';
import ernest from '@/assets/sillage-ernest.webp.asset.json';
import campout from '@/assets/sillage-campout.webp.asset.json';

export const disciplines = ['All work', 'UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'] as const;
export type Discipline = typeof disciplines[number];
export interface ProjectHighlight {
  title: string;
  userValue: string;
  engineering: string;
}
export interface PwaProject {
  id: string;
  title: string;
  context: string;
  image: string;
  alt: string;
  imageNote: string;
  url: string;
  categories: Discipline[];
  problem: string;
  summary: string;
  highlights: ProjectHighlight[];
  study?: (typeof caseStudiesData)[number];
}
const soulStudy = caseStudiesData.find((study) => study.id === 6);

// Source-backed capabilities, not measured business outcomes. Evidence: ./PROJECT_EVIDENCE.md.
export const selectedProjects: PwaProject[] = [
  {
    id: 'soul-trains', title: 'Soul Train’s Eatery', context: 'Catering / Customer + staff operations',
    image: soulTrain, alt: 'Soul Train’s Eatery catering website with its quote request entry point',
    imageNote: 'Public catering website', url: 'https://train-catering-creations.lovable.app',
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], study: soulStudy,
    problem: 'A catering inquiry becomes a changing event plan. Customers, administrators, and event staff need a shared understanding of scope, approval, and payment.',
    summary: 'Connect the first inquiry to the estimate, payment schedule, and the team delivering the event.',
    highlights: [
      { title: 'Recoverable quote intake', userValue: 'Customers can return to an unfinished inquiry rather than re-enter event details.', engineering: 'Debounced draft persistence and submission retry handling support a multi-step quote flow.' },
      { title: 'Estimate and payment coordination', userValue: 'Proposal decisions and payment obligations remain distinct, so acceptance is not mistaken for payment.', engineering: 'Estimate actions, payment snapshots, and generated milestones coordinate invoice and payment state.' },
      { title: 'Customer change requests', userValue: 'Event changes have an explicit request and review path instead of getting lost in messages.', engineering: 'Customer requests and administrator decisions connect to the invoice workflow and notifications.' },
      { title: 'Staff event workspace', userValue: 'Assigned staff can find the event details, equipment, and approved line items relevant to their work.', engineering: 'Staff-specific event queries connect assignments, checklists, and event information.' },
      { title: 'Lifecycle communications', userValue: 'Customers receive quote confirmations, status updates, and payment reminders at the relevant stage.', engineering: 'Dedicated notification functions and a unified reminder workflow coordinate transactional messages.' },
    ],
  },
  {
    id: 'drake', title: 'Drake Movement Studio', context: 'Fitness / Members + coaches + front desk',
    image: drake.url, alt: 'Drake Fitness public website showing small-group training and class booking entry points',
    imageNote: 'Public studio website', url: 'https://drake-move-strong.lovable.app',
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'],
    problem: 'A studio has several connected experiences: finding a class, booking with credits, checking in, and following a coached training program.',
    summary: 'Bring booking, attendance, billing, and coached training into one connected studio experience.',
    highlights: [
      { title: 'Credit-aware class booking', userValue: 'Members get a clear booking or waitlist result and can see credits returned when an eligible cancellation is processed.', engineering: 'Atomic booking and cancellation routines refresh shared booking and billing views.' },
      { title: 'Privacy-conscious front-desk check-in', userValue: 'A tablet roster makes attendance easy without displaying health or billing information.', engineering: 'A dedicated kiosk roster and attendance routine separate front-desk tasks from member records.' },
      { title: 'Coached workout delivery', userValue: 'Members can follow workouts while coaches create, revise, and publish structured programs.', engineering: 'Workout templates, version tracking, visibility settings, and member session views connect authoring to delivery.' },
      { title: 'Challenge progress', userValue: 'Members can join challenges, record activity, and see their own progress toward a target.', engineering: 'Challenge overview and logging routines track entries, totals, and milestone completion.' },
      { title: 'Membership and message coordination', userValue: 'Billing, class credits, and booking messages are kept connected instead of requiring separate follow-up.', engineering: 'Renewal-credit rules, billing actions, and a messaging outbox coordinate membership and class events.' },
    ],
  },
  {
    id: 'rooted', title: 'Rooted in the South Wellness', context: 'Wellness / Booking + membership continuity',
    image: rooted.url, alt: 'Rooted in the South Wellness public website showing assisted stretching and first-visit booking',
    imageNote: 'Public wellness website', url: 'https://rooted-in-the-south.lovable.app',
    categories: ['UX Design', 'Systems Architecture', 'Automation'],
    problem: 'Clients need to understand visits, consent, membership sessions, and payments without navigating the business’s administrative complexity.',
    summary: 'Make the path from first visit to an ongoing membership clear for clients and manageable for the owner.',
    highlights: [
      { title: 'Membership-aware self-booking', userValue: 'Clients can request visits with availability and session eligibility considered together.', engineering: 'Shared booking rules and appointment actions connect time selection to membership balances.' },
      { title: 'Session bank and carryover', userValue: 'Clients can see available sessions and unused-session carryover while their membership is active.', engineering: 'Session-bank calculations distinguish grants, completed visits, pending bookings, and carried balances.' },
      { title: 'Digital consent and waiver receipts', userValue: 'Clients can complete required consent and keep a signed waiver receipt.', engineering: 'Token-based waiver submission validates consent and signature input and produces a PDF receipt.' },
      { title: 'Membership billing self-service', userValue: 'Clients can manage their payment card and membership actions from the same portal.', engineering: 'Billing-session and membership-action functions connect the portal to subscription management.' },
      { title: 'Calendar and payment reconciliation', userValue: 'The owner can keep appointments aligned and resolve payment discrepancies from a connected workspace.', engineering: 'Calendar push/pull functions, payment reconciliation, and integration-health reporting support operations.' },
    ],
  },
  {
    id: 'ernest', title: 'Ernest’s Easy Invoices', context: 'Contractors / Estimates + payment tracking',
    image: ernest.url, alt: 'ContractorPro’s bilingual sign-in screen for Ernest’s estimating and invoicing app',
    imageNote: 'Public sign-in screen; account screens are private', url: 'https://contractorprochs.lovable.app',
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'],
    problem: 'Contractors need to explain scope and pricing, share professional documents, and track what the customer owes from a mobile device.',
    summary: 'Connect itemized estimates, bilingual documents, customer decisions, and outstanding balances.',
    highlights: [
      { title: 'Consistent estimate totals', userValue: 'Labor and materials are presented according to the intended pricing mode, avoiding confusing totals.', engineering: 'One totals module handles standard pricing, labor-only modes, and excluded or reference-only materials.' },
      { title: 'Branded PDF documents', userValue: 'Contractors can generate readable estimates and invoices with business identity and payment information.', engineering: 'Client-side PDF generation handles pagination, totals, branding, and optional bilingual output.' },
      { title: 'English and Spanish support', userValue: 'Contractors can work in their preferred language and share bilingual documents with customers.', engineering: 'Profile-backed language preferences and a bilingual-PDF setting connect interface and document output.' },
      { title: 'Customer review and payment links', userValue: 'Customers can review a shared estimate, approve it, request changes, and access the payment flow.', engineering: 'Token-based document sharing, response tracking, and checkout functions connect the customer portal.' },
      { title: 'Balances and follow-up', userValue: 'Contractors can keep payment history and remaining balances visible while following up on unpaid work.', engineering: 'Document status logs, payment records, and queued reminder functions support collection workflows.' },
    ],
  },
  {
    id: 'campout', title: 'Melanated Campout', context: 'Live events / Check-in + field operations',
    image: campout.url, alt: 'Melanated Campout’s public phone check-in interface with registration lookup',
    imageNote: 'Public attendee check-in', url: 'https://camp-scan-connect.lovable.app',
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'],
    problem: 'An outdoor event needs distinct attendee and staff tasks, clear credential handling, and recovery when a scanning device loses its connection.',
    summary: 'Connect attendee credentials, station scanning, equipment custody, and event reporting.',
    highlights: [
      { title: 'Registration-to-wristband activation', userValue: 'Attendees can find their registration and move into a credential activation flow.', engineering: 'Self-service activation, registration lookup, and RFID assignment connect tickets to event credentials.' },
      { title: 'Task-specific station scanning', userValue: 'Staff see the actions relevant to their station rather than one overloaded event dashboard.', engineering: 'Dedicated gate, meal, drinks, merchandise, and equipment views reuse credential and scan handling.' },
      { title: 'Offline scan recovery', userValue: 'Captured station scans can survive a page refresh on the same device and be retried after reconnection.', engineering: 'A device-local persistent scan queue and queue-management hook support offline capture and synchronization.' },
      { title: 'Equipment custody tracking', userValue: 'Staff can check equipment availability and track lending and returns across event stations.', engineering: 'Equipment status services and a shared equipment hub connect custody records to operational views.' },
      { title: 'Registration sync and event reporting', userValue: 'Organizers can reconcile attendee records, inspect operational reports, and export data for review.', engineering: 'RegFox synchronization and reconciliation functions feed reporting views and CSV exports.' },
    ],
  },
];