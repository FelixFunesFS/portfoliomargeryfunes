import { caseStudiesData } from '@/data/caseStudies';
import { phoneScreens, projectScreens, type ProjectScreen } from './projectScreens';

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
  /** Non-repetitive domain and technical cue used by the Selected Work shortcut index. */
  shortcut: { domain: string; detail: string };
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
  /** Optional phone capture layered over the main screen. */
  phoneScreen?: ProjectScreen;
  study?: (typeof caseStudiesData)[number];
}
const soulStudy = caseStudiesData.find((study) => study.id === 6);
/** The public catering result quotes the research write-up's measured outcome, so the two cannot drift. */
export function quoteResult(language: 'en' | 'es') {
  const outcome = soulStudy?.keyOutcomes.find((item) => /quote response/i.test(item)) ?? '';
  const match = outcome.match(/from (.+?) hours? to under (\d+(?:\.\d+)?) hours?/i);
  if (!match) throw new Error(`Catering study outcome is not a measured quote-response result: "${outcome}"`);
  const [, before, after] = match;
  return language === 'es' ? `Respuestas a cotizaciones en menos de ${after} horas, frente a ${before}` : `Quote replies in under ${after} hours, down from ${before}`;
}

// Decisions, edge cases, and highlights are backed by source review: ./PROJECT_EVIDENCE.md.
// The Soul Train's result title quotes case study 6; the other titles describe behavior, not measured outcomes.
export const selectedProjects: PwaProject[] = [
  {
    id: 'soul-trains', title: "Soul Train’s Eatery", context: "Catering / North Charleston, SC", shortcut: { domain: 'Event coordination & milestone payments', detail: 'Historical pricing & payment plans' }, url: "https://www.soultrainseatery.com", signInUrl: "https://www.soultrainseatery.com/admin/auth", site: "soultrainseatery.com",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], study: soulStudy, screens: projectScreens["soul-trains"], phoneScreen: phoneScreens["soul-trains"],
    resultTitle: quoteResult('en'),
    role: soulStudy?.myRole.title ?? 'UX research, design, and engineering',
    intro: "I researched how the business handled catering requests, designed the customer and staff workflows, and built the application from the first estimate through payment tracking.",
    problemShort: "Each catering estimate meant pricing items by hand, then chasing a deposit while the request kept changing.",
    problem: "A catering request keeps changing after it is sent: guest count, menu, date. The customer, the owner, and the event staff each need the current version, and nobody should have to guess whether an approved proposal has been paid for.",
    decisions: [
      { choice: "Generate estimate baselines from six months of line-item pricing", over: "Looking up and calculating each price by hand", why: "Customer input feeds an estimate using recent line-item history, filtering unusually high or low prices and likely entry errors. The owner reviews the baseline before sending it, with items that lack history needing a pricing decision rather than an unsupported automatic price." },
      { choice: "Build payment plans around the event date and contract terms", over: "One fixed deposit schedule for every customer", why: "The time between quote submission and the event shapes the payment milestones; government contracts can use Net 30 terms. Each customer opens their own token-based payment link to view and pay their plan, while proposal approval stays separate from payment status." },
      { choice: 'Keep Stripe payment events separate from proposal approval', over: 'Treating a customer’s return to the app as payment confirmation', why: 'Stripe APIs and webhooks connect the payment flow to its records. A proposal still needs owner review before it is sent, and approval stays distinct from payment. Google OAuth scopes handle authorized Google account access separately.' },
    ],
    edgeCases: [
      { situation: "The connection drops as the customer taps submit.", response: "The form retries up to three times with a longer wait each time, and only for network failures, so a request the server already received is not sent twice. Anything that still fails shows up on a list for the owner to follow up." },
      { situation: "The total changes after a deposit is paid.", response: "The payment schedule is rebuilt from the new total and keeps the payments already marked as paid." },
      { situation: "The customer wants to change the event after approving it.", response: "The change goes in as a request tied to the invoice for the owner to review, in place of a text message that is easy to lose." },
    ],
    journey: [
      { actor: "Customer", step: "Requests a quote in six steps. The draft saves as they go." },
      { actor: "Owner", step: "Reviews the history-based estimate, checks items without pricing history, and sends it." },
      { actor: "Customer", step: "Reviews the estimate, then approves it or asks for changes." },
      { actor: "Customer", step: "Opens their personal payment link to pay event-based milestones, or follows Net 30 terms for a government contract." },
      { actor: "Event staff", step: "Open their assigned event with the approved items and a checklist." },
    ],
    status: "Live at soultrainseatery.com and taking quote requests.",
    summary: 'Connect catering requests to history-based estimates, personal payment links, event-based plans, and government Net 30 terms.',
    highlights: [
      { title: 'History-based estimates', userValue: 'The owner reviews a starting estimate from customer input instead of pricing every request from scratch.', engineering: 'Six months of line-item pricing inform estimate baselines, with extreme prices and likely entry errors filtered before review.' },
      { title: 'Personal payment plans', userValue: 'Customers see their own payment plan, with milestones suited to the event timing or government Net 30 terms.', engineering: 'Token-based payment links and Stripe API/webhook handlers connect customers to generated schedules; payment snapshots preserve paid milestones when totals change and keep approval distinct from payment.' },
      { title: 'Customer change requests', userValue: 'Event changes have an explicit request and review path instead of getting lost in messages.', engineering: 'Customer requests and administrator decisions connect to the invoice workflow and notifications.' },
      { title: 'Staff event workspace', userValue: 'Assigned staff can find the event details, equipment, and approved line items relevant to their work.', engineering: 'Staff-specific event queries connect assignments, checklists, and event information.' },
      { title: 'Google account access', userValue: 'Users can authorize the Google access needed for connected account features through Google’s sign-in flow.', engineering: 'Google OAuth scopes connect authorized Google account features without asking the application to handle the user’s Google password.' },
    ],
  },
  {
    id: 'drake', title: "Drake Fitness", context: "Fitness studio / Charleston, SC", shortcut: { domain: 'Front-desk kiosk & attendance state', detail: 'Bookings, credits & waitlists' }, url: "https://www.drake.fitness", signInUrl: "https://www.drake.fitness/auth", site: "drake.fitness",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], screens: projectScreens["drake"], phoneScreen: phoneScreens["drake"],
    resultTitle: "Bookings, credits, and check-ins that match",
    role: 'UX research, design, and engineering',
    intro: "I designed and built the member, coach, and front-desk sides of the studio’s app, from the public schedule through billing.",
    problemShort: "A class spot, a credit, and a check-in are three records that have to agree.",
    problem: "A class spot, a class credit, and a check-in are three records that have to agree. When two people tap the last spot at once, or someone cancels, any mismatch lands on the front desk to sort out.",
    decisions: [
      { choice: "Let the database decide who gets the spot", over: "Checking availability in the browser and hoping it is still true", why: "Booking and cancelling each run as one step on the server. The member gets one clear answer back: booked, or their place on the waitlist." },
      { choice: "Give the front desk its own screen", over: "Reusing the admin view with some fields hidden", why: "The tablet at the door loads today’s classes and names, and nothing else. Billing and health details are not sent to that screen." },
      { choice: 'Replace PunchPass with a custom PWA while transferring existing Stripe billing', over: 'Keeping the studio’s workflows tied to the legacy scheduling platform', why: 'The studio is moving booking, credits, attendance, and billing into its own system. The Stripe transfer is in progress, so I describe it separately from the booking and front-desk tools already in use.' },
    ],
    edgeCases: [
      { situation: "The class fills while someone is booking.", response: "They are told their waitlist position in place of an error." },
      { situation: "A member cancels.", response: "If the booking qualifies, the credit goes back and the confirmation says so." },
      { situation: "The front desk taps the wrong name.", response: "Check-in can be undone from the same row." },
      { situation: "Someone tries to book as class is about to start.", response: "Booking opens 30 days ahead and closes 15 minutes before start." },
    ],
    journey: [
      { actor: "Member", step: "Picks a class from the schedule and books it, or joins the waitlist." },
      { actor: "System", step: "Confirms the booking or waitlist position and keeps credits, bookings, and billing views in sync." },
      { actor: "Front desk", step: "Checks the member in on the tablet by name." },
      { actor: "Coach and member", step: "The coach runs the published workout; the member follows it and logs challenge progress." },
    ],
    status: "Live at drake.fitness. The schedule and booking are public. Member, coach, and front-desk screens are behind sign-in.",
    summary: 'Bring booking, attendance, billing, and coached training into one connected studio experience.',
    highlights: [
      { title: 'Credit-aware class booking', userValue: 'Members get a clear booking or waitlist result and can see credits returned when an eligible cancellation is processed.', engineering: 'Atomic booking and cancellation routines refresh shared booking and billing views.' },
      { title: 'Privacy-conscious front-desk check-in', userValue: 'A tablet roster makes attendance easy without displaying health or billing information.', engineering: 'A dedicated kiosk roster and attendance routine separate front-desk tasks from member records.' },
      { title: 'Coached workout delivery', userValue: 'Members can follow workouts while coaches create, revise, and publish structured programs.', engineering: 'Workout templates, version tracking, visibility settings, and member session views connect authoring to delivery.' },
      { title: 'Challenge progress', userValue: 'Members can join challenges, record activity, and see their own progress toward a target.', engineering: 'Challenge overview and logging routines track entries, totals, and milestone completion.' },
      { title: 'PunchPass-to-PWA migration', userValue: 'The studio is moving scheduling, credits, attendance, and billing into a system it owns.', engineering: 'The custom PWA is replacing PunchPass; the transfer of the studio’s existing Stripe billing is in progress.' },
    ],
  },
  {
    id: 'ernest', title: "ContractorPro", context: "Contractor Pro Invoicing / Charleston, SC", shortcut: { domain: 'Jobsite estimating & offline signing', detail: 'Shared totals & bilingual documents' }, url: "https://contractorchs.com", signInUrl: "https://contractorchs.com/login", site: "contractorchs.com",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], screens: projectScreens["ernest"], phoneScreen: phoneScreens["ernest"],
    resultTitle: "The same total on the estimate, the invoice, and the PDF",
    role: 'UX research, design, and engineering',
    intro: "I designed and built this estimating and invoicing app, called ContractorPro, for contractors who work in English and Spanish.",
    problemShort: "If each screen does its own math, the estimate, the invoice, and the PDF can disagree, in either language.",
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
      { actor: "Contractor", step: "Builds an estimate, sets the billing mode, and shares a branded PDF or link." },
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
    id: 'campout', title: "Melanated Campout", context: "Annual 3-day outdoor event / Atlanta, GA", shortcut: { domain: 'Offline field check-in & station sync', detail: 'Wristbands, meals & equipment custody' }, url: "https://go.melanatedcampout.com", signInUrl: "https://go.melanatedcampout.com/staff", site: "go.melanatedcampout.com",
    categories: ['UX Design', 'Systems Architecture', 'Automation', 'PWA & Field'], screens: projectScreens["campout"], phoneScreen: phoneScreens["campout"],
    resultTitle: "Scans that hold until the signal comes back",
    role: 'UX research, design, and engineering',
    intro: "I designed and built the check-in and station tools the event staff use: wristband assignment, the gate, meals, drinks, and equipment.",
    problemShort: "Over a three-day outdoor event with weak signal, a scan that quietly fails means someone is counted twice or missed.",
    problem: "An event that runs three days outdoors is a hard place to depend on a connection. Staff scan wristbands at the gate, at meals, and at equipment stations across the full weekend, and a scan that quietly fails means someone is counted twice or missed.",
    decisions: [
      { choice: "Give each scan its own ID on the device", over: "Trusting the network to deliver each scan exactly once", why: "Each scan gets an ID before it is sent. If it is retried, or sent later from the queue, the database accepts it once." },
      { choice: "Build one screen per station", over: "One dashboard that does everything", why: "Gate, meals, drinks, merchandise, and equipment each get a screen with that station’s action and little else." },
      { choice: 'Separate RegFox registration updates from device-local scan capture', over: 'Making each station scan depend on a live registration API call', why: 'RegFox APIs, endpoints, and webhooks keep registration data updated when connected. Station scans use a persistent device-local queue when signal drops. Registration synchronization and scan recovery address different parts of the event workflow.' },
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
      { actor: "Gate staff", step: "Scan the band on arrival. If the signal drops, the scan stays queued on the device." },
      { actor: "Station staff", step: "Record meals, drinks, merchandise, and equipment loans and returns. Queued scans sync when the connection returns." },
      { actor: "Organizer", step: "Reconciles registrations and exports reports." },
    ],
    status: "Live at go.melanatedcampout.com. Attendee check-in is public. Station screens open with a staff passcode.",
    summary: 'Connect attendee credentials, station scanning, equipment custody, and event reporting.',
    highlights: [
      { title: 'Registration-to-wristband activation', userValue: 'Attendees can find their registration and move into a credential activation flow.', engineering: 'Self-service activation, registration lookup, and RFID assignment connect tickets to event credentials.' },
      { title: 'Task-specific station scanning', userValue: 'Staff see the actions relevant to their station rather than one overloaded event dashboard.', engineering: 'Dedicated gate, meal, drinks, merchandise, and equipment views reuse credential and scan handling.' },
      { title: 'Offline scan recovery', userValue: 'Captured station scans can survive a page refresh on the same device and be retried after reconnection.', engineering: 'A device-local persistent scan queue and queue-management hook support offline capture and synchronization.' },
      { title: 'Equipment custody tracking', userValue: 'Staff can check equipment availability and track lending and returns across event stations.', engineering: 'Equipment status services and a shared equipment hub connect custody records to operational views.' },
      { title: 'Live RegFox registration sync', userValue: 'Organizers can work from current registration data, reconcile attendee records, and export operational reports.', engineering: 'RegFox APIs, endpoints, and webhooks deliver registration updates to synchronization and reconciliation functions, reporting views, and CSV exports.' },
    ],
  },
];
