import { caseStudiesData } from '@/data/caseStudies';
import { projectScreens, type ProjectScreen } from './projectScreens';

export const disciplines = ['All work', 'UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'] as const;
export type Discipline = typeof disciplines[number];
export interface ProjectHighlight { title: string; userValue: string; engineering: string }
/** What I chose, what I chose it over, and why. */
export interface Decision { choice: string; over: string; why: string }
/** What goes wrong in real use, and what the app does about it. */
export interface EdgeCase { situation: string; response: string }
export interface JourneyStep { actor: string; step: string }
export interface PwaProject {
  id: string;
  title: string;
  context: string;
  url: string;
  /** Verified sign-in or staff-access page; visitors see the real product without an account. */
  signInUrl: string;
  site: string;
  categories: Discipline[];
  /** The project is titled by its result, not its name. */
  resultTitle: string;
  role: string;
  intro: string;
  problemShort: string;
  problem: string;
  decisions: Decision[];
  edgeCases: EdgeCase[];
  journey: JourneyStep[];
  status: string;
  summary: string;
  highlights: ProjectHighlight[];
  screens: ProjectScreen[];
  study?: (typeof caseStudiesData)[number];
}
const soulStudy = caseStudiesData.find((study) => study.id === 6);

// Decisions, edge cases, and highlights are backed by source review: ./PROJECT_EVIDENCE.md.
// The Soul Train's result title quotes case study 6; the other titles describe behavior, not measured outcomes.
export const selectedProjects: PwaProject[] = [
  {
    id: 'soul-trains', title: "Soul Train’s Eatery", context: "Catering / North Charleston, SC", url: "https://www.soultrainseatery.com", signInUrl: "https://www.soultrainseatery.com/admin/auth", site: "soultrainseatery.com",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], study: soulStudy, screens: projectScreens["soul-trains"],
    resultTitle: "Quote replies in under 4 hours, down from 24–48",
    role: soulStudy?.myRole.title ?? 'UX research, design, and engineering',
    intro: "I researched how the business handled catering requests, designed the customer and staff flows, and built the app. The research has its own write-up. This page is about the build.",
    problemShort: "A catering request keeps changing after it is sent, and three groups need the current version.",
    problem: "A catering request keeps changing after it is sent: guest count, menu, date. The customer, the owner, and the event staff each need the current version, and nobody should have to guess whether an approved proposal has been paid for.",
    decisions: [
      { choice: "Keep approving the proposal separate from paying for it", over: "One “accept and pay” step", why: "People agree to a menu before they are ready to pay a deposit. Treating approval and payment as two states keeps an approved event from reading as a paid one, and every screen reads payment status from the same place." },
      { choice: "Save the quote form while people type", over: "Expecting a six-step form to be finished in one sitting", why: "Event details take time to gather. The form saves a draft on the customer’s device half a second after each change and offers it back for up to a week." },
    ],
    edgeCases: [
      { situation: "The connection drops as the customer taps submit.", response: "The form retries up to three times with a longer wait each time, and only for network failures, so a request the server already received is not sent twice. Anything that still fails shows up on a list for the owner to follow up." },
      { situation: "The total changes after a deposit is paid.", response: "The payment schedule is rebuilt from the new total and keeps the payments already marked as paid." },
      { situation: "The customer wants to change the event after approving it.", response: "The change goes in as a request tied to the invoice for the owner to review, in place of a text message that is easy to lose." },
    ],
    journey: [
      { actor: "Customer", step: "Requests a quote in six steps. The draft saves as they go." },
      { actor: "Owner", step: "Builds the estimate from the request and sends it." },
      { actor: "Customer", step: "Reviews the estimate, then approves it or asks for changes." },
      { actor: "Customer", step: "Pays by milestone. The schedule updates if the total changes." },
      { actor: "Event staff", step: "Open their assigned event with the approved items and a checklist." },
    ],
    status: "Live at soultrainseatery.com and taking quote requests.",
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
    id: 'drake', title: "Drake Movement Studio", context: "Fitness studio / Members, coaches, front desk", url: "https://www.drake.fitness", signInUrl: "https://www.drake.fitness/auth", site: "drake.fitness",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], screens: projectScreens["drake"],
    resultTitle: "Bookings, credits, and check-ins that match",
    role: 'UX research, design, and engineering',
    intro: "I designed and built the member, coach, and front-desk sides of the studio’s app, from the public schedule through billing.",
    problemShort: "A class spot, a credit, and a check-in are three records that have to agree.",
    problem: "A class spot, a class credit, and a check-in are three records that have to agree. When two people tap the last spot at once, or someone cancels, any mismatch lands on the front desk to sort out.",
    decisions: [
      { choice: "Let the database decide who gets the spot", over: "Checking availability in the browser and hoping it is still true", why: "Booking and cancelling each run as one step on the server. The member gets one clear answer back: booked, or their place on the waitlist." },
      { choice: "Give the front desk its own screen", over: "Reusing the admin view with some fields hidden", why: "The tablet at the door loads today’s classes and names, and nothing else. Billing and health details are not sent to that screen." },
    ],
    edgeCases: [
      { situation: "The class fills while someone is booking.", response: "They are told their waitlist position in place of an error." },
      { situation: "A member cancels.", response: "If the booking qualifies, the credit goes back and the confirmation says so." },
      { situation: "The front desk taps the wrong name.", response: "Check-in can be undone from the same row." },
      { situation: "Someone tries to book as class is about to start.", response: "Booking opens 30 days ahead and closes 15 minutes before start." },
    ],
    journey: [
      { actor: "Member", step: "Picks a class from the schedule and books it, or joins the waitlist." },
      { actor: "System", step: "Uses a class credit and updates the member’s bookings and billing views." },
      { actor: "Front desk", step: "Checks the member in on the tablet by name." },
      { actor: "Coach", step: "Runs the session from a workout they built and published." },
      { actor: "Member", step: "Follows the workout and logs progress toward a challenge." },
    ],
    status: "Live at drake.fitness. The schedule and booking are public. Member, coach, and front-desk screens are behind sign-in.",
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
    id: 'rooted', title: "Rooted in the South Wellness", context: "Wellness studio / Booking and memberships", url: "https://www.rootedinthesouthwellness.com", signInUrl: "https://www.rootedinthesouthwellness.com/portal/login", site: "rootedinthesouthwellness.com",
    categories: ['UX Design', 'Systems Architecture', 'Automation'], screens: projectScreens["rooted"],
    resultTitle: "One session balance for client and owner",
    role: 'UX research, design, and engineering',
    intro: "I designed and built the client portal and the studio dashboard behind it: booking, memberships, waivers, and payments.",
    problemShort: "If the client’s session count and the owner’s differ, it becomes a billing conversation.",
    problem: "Membership sessions get complicated quickly. Unused sessions carry over, a 60-minute visit counts as two, and plans change partway through. If the client’s count and the owner’s count differ, it becomes a billing conversation.",
    decisions: [
      { choice: "Write the booking rules once and share them", over: "One set of rules in the booking screen and another on the server", why: "The booking dialog and the server read the same rules file, so the screen and the system give the same answer." },
      { choice: "Carry unused sessions forward, and do not lend future ones", over: "A monthly use-it-or-lose-it count", why: "Unused sessions move into the next month. Sessions from months that have not started are not available yet, so a balance cannot run ahead of the membership." },
    ],
    edgeCases: [
      { situation: "A client books next month’s visit today.", response: "It is checked against next month’s sessions, not this month’s." },
      { situation: "A client attends more sessions than they have earned.", response: "Only the visits beyond the earned amount are flagged, and the flag clears once the studio charges or comps them." },
      { situation: "A plan changes partway through a membership.", response: "The months before the change keep the old monthly amount." },
      { situation: "A waiver link is opened twice, or after it expires.", response: "Each link works once and has an end date. The client sees a plain message, and the signed waiver is saved as a PDF." },
    ],
    journey: [
      { actor: "Client", step: "Books a first visit." },
      { actor: "Client", step: "Signs the waiver from a one-time link and keeps a PDF copy." },
      { actor: "Client", step: "Joins a membership. Sessions land in their balance each month." },
      { actor: "Client", step: "Books visits from the portal against that balance." },
      { actor: "Owner", step: "Sees appointments on the studio calendar and reconciles payments." },
    ],
    status: "Live at rootedinthesouthwellness.com. The client portal and studio dashboard are behind sign-in.",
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
    id: 'ernest', title: "Ernest’s Easy Invoices", context: "Contractors / Estimates and invoices", url: "https://contractorchs.com", signInUrl: "https://contractorchs.com/login", site: "contractorchs.com",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], screens: projectScreens["ernest"],
    resultTitle: "The same total on the estimate, the invoice, and the PDF",
    role: 'UX research, design, and engineering',
    intro: "I designed and built this estimating and invoicing app, called ContractorPro, for contractors who work in English and Spanish.",
    problemShort: "If each screen does its own math, the estimate, the invoice, and the PDF can disagree.",
    problem: "Contractors price jobs in different ways. Some bill labor and materials. Some bill labor only and list materials for reference. If each screen does its own math, the estimate, the invoice, and the PDF can disagree, and the customer is the one who notices.",
    decisions: [
      { choice: "Put the math in one place, with three named billing modes", over: "A “labor only” checkbox that each screen handles its own way", why: "Standard, labor only with materials hidden, and labor only with materials listed for reference. The form, the document view, the email, and the PDF all ask the same module for the total." },
      { choice: "Let customers respond from a link, without an account", over: "Asking customers to sign up before they can read an estimate", why: "The customer opens the link, reads the document in English or Spanish, and approves it or asks for changes. Links can be set to expire." },
    ],
    edgeCases: [
      { situation: "An older document was made before billing modes existed.", response: "It falls back to the matching mode, so earlier estimates still add up the same way." },
      { situation: "A contractor wants to track a material without billing it.", response: "Lines with a hidden price stay out of the total in all three modes." },
      { situation: "The email service starts limiting how fast messages go out.", response: "Queued emails wait out the cooldown and retry up to five times." },
      { situation: "A customer opens a link after it has expired.", response: "They get a clear expired message, and the document stays private." },
    ],
    journey: [
      { actor: "Contractor", step: "Builds an estimate from labor and material lines." },
      { actor: "Contractor", step: "Picks how the job is billed and sends a branded PDF or link." },
      { actor: "Customer", step: "Reads it in English or Spanish, then approves or asks for changes." },
      { actor: "Contractor", step: "Turns approved work into an invoice and tracks the balance." },
      { actor: "System", step: "Queues reminders for unpaid work." },
    ],
    status: "Live as ContractorPro. Everything past sign-in is private to each contractor.",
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
    id: 'campout', title: "Melanated Campout", context: "Outdoor event / Check-in and stations", url: "https://go.melanatedcampout.com", signInUrl: "https://go.melanatedcampout.com/staff", site: "go.melanatedcampout.com",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], screens: projectScreens["campout"],
    resultTitle: "Scans that hold until the signal comes back",
    role: 'UX research, design, and engineering',
    intro: "I designed and built the check-in and station tools the event staff use: wristband assignment, the gate, meals, drinks, and equipment.",
    problemShort: "A scan that quietly fails means someone is counted twice or missed.",
    problem: "An outdoor event is a hard place to depend on a connection. Staff scan wristbands at the gate, at meals, and at equipment stations, and a scan that quietly fails means someone is counted twice or missed.",
    decisions: [
      { choice: "Give each scan its own ID on the device", over: "Trusting the network to deliver each scan exactly once", why: "Each scan gets an ID before it is sent. If it is retried, or sent later from the queue, the database accepts it once." },
      { choice: "Build one screen per station", over: "One dashboard that does everything", why: "Gate, meals, drinks, merchandise, and equipment each get a screen with that station’s action and little else." },
    ],
    edgeCases: [
      { situation: "A station loses signal mid-scan.", response: "The scan is saved on the device, stays there through a page refresh, and is sent when the connection returns." },
      { situation: "A wristband lingers in front of the camera.", response: "At the gate, repeat scans of the same band within 15 seconds are ignored." },
      { situation: "A wristband is already assigned to someone else.", response: "Staff see whose it is before anything is changed." },
      { situation: "Equipment comes back.", response: "The next scan of that item reads its last status and checks it back in." },
    ],
    journey: [
      { actor: "Attendee", step: "Looks up their registration on their phone." },
      { actor: "Staff", step: "Assigns a wristband to that registration." },
      { actor: "Gate staff", step: "Scan the band on arrival." },
      { actor: "Station staff", step: "Scan for meals, drinks, merchandise, and equipment loans." },
      { actor: "Organizer", step: "Reconciles registrations and exports reports." },
    ],
    status: "Live at go.melanatedcampout.com. Attendee check-in is public. Station screens open with a staff passcode.",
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
