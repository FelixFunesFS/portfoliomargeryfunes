import soulAdmin from '@/assets/sillage-screen-soul-admin.webp.asset.json';
import soulQuote from '@/assets/sillage-screen-soul-quote.webp.asset.json';
import drakeKiosk from '@/assets/sillage-screen-drake-kiosk.webp.asset.json';
import drakeSchedule from '@/assets/sillage-screen-drake-schedule.webp.asset.json';
import rootedPortal from '@/assets/sillage-screen-rooted-portal.webp.asset.json';
import ernestEstimate from '@/assets/sillage-screen-ernest-estimate.webp.asset.json';
import ernestSignIn from '@/assets/sillage-ernest.webp.asset.json';
import campoutEquipment from '@/assets/sillage-screen-campout-equipment.webp.asset.json';
import campoutStations from '@/assets/sillage-screen-campout-stations.webp.asset.json';
import campoutCheckIn from '@/assets/sillage-campout.webp.asset.json';
import phoneSoul from '@/assets/sillage-phone-soul-quote.webp.asset.json';
import phoneDrake from '@/assets/sillage-phone-drake-schedule.webp.asset.json';
import phoneErnest from '@/assets/sillage-phone-contractorpro-sign-in.webp.asset.json';
import phoneCampout from '@/assets/sillage-phone-campout-check-in.webp.asset.json';

/**
 * A real screen from the app. `sampleData` marks signed-in screens rendered from the app's own code
 * with made-up records, so no customer details appear. Capture notes: ./PROJECT_EVIDENCE.md.
 */
export interface ProjectScreen { key: string; src: string; alt: string; caption: string; sampleData?: boolean }

// The first screen of each project is the one shown on its card.
export const projectScreens: Record<string, ProjectScreen[]> = {
  'soul-trains': [
    { key: 'soul-admin', src: soulAdmin.url, alt: 'Soul Train’s Eatery admin dashboard listing new quote submissions and upcoming events with status, payment state, invoice number, and total', caption: 'The owner’s dashboard: new requests on top, then each event with its approval status and payment status side by side.', sampleData: true },
    { key: 'soul-quote', src: soulQuote.url, alt: 'Step one of six in the Soul Train’s Eatery event quote form, asking for name, email, and phone', caption: 'The six-step quote form customers fill out.' },
  ],
  drake: [
    { key: 'drake-kiosk', src: drakeKiosk.url, alt: 'Drake Fitness front-desk check-in tablet showing today’s classes with member names to tap', caption: 'The front-desk tablet. Classes and names only, with no billing or health details.', sampleData: true },
    { key: 'drake-schedule', src: drakeSchedule.url, alt: 'Drake Fitness weekly class schedule with in-studio and Zoom classes that members tap to book', caption: 'The weekly schedule members book from.' },
  ],
  rooted: [
    { key: 'rooted-portal', src: rootedPortal.url, alt: 'Rooted in the South member portal showing five sessions available, three carried over, two booked, and the upcoming visits', caption: 'The member portal: sessions available, what carried over, and what is booked.', sampleData: true },
  ],
  ernest: [
    { key: 'ernest-estimate', src: ernestEstimate.url, alt: 'ContractorPro estimate in labor-only mode, with materials listed for reference and left out of the total', caption: 'An estimate billed labor only. Materials are listed for reference and left out of the total.', sampleData: true },
    { key: 'ernest-sign-in', src: ernestSignIn.url, alt: 'ContractorPro sign-in screen with an English and Spanish language switch', caption: 'Sign-in, in English or Spanish.' },
  ],
  campout: [
    { key: 'campout-equipment', src: campoutEquipment.url, alt: 'Melanated Campout staff equipment hub showing golf carts and walkie talkies currently out, totals for the day, and who has each item', caption: 'The equipment hub: what is out, who has it, and for how long.', sampleData: true },
    { key: 'campout-stations', src: campoutStations.url, alt: 'Station picker with a tile for meals, drinks, headphones, golf carts, walkie talkies, fanny packs, T-shirts, the main gate, and wristband lookup', caption: 'Staff pick their station, and each one opens its own scan screen.' },
    { key: 'campout-check-in', src: campoutCheckIn.url, alt: 'Melanated Campout check-in screen on a phone, with registration lookup', caption: 'Attendee check-in on a phone.' },
  ],
};

/** Public pages captured at 390px wide, shown as a phone over the project's main screen. */
export const phoneScreens: Record<string, ProjectScreen> = {
  'soul-trains': { key: 'soul-quote-phone', src: phoneSoul.url, alt: 'Soul Train’s Eatery quote request on a phone', caption: '' },
  drake: { key: 'drake-schedule-phone', src: phoneDrake.url, alt: 'Drake Fitness weekly schedule on a phone, with classes to book', caption: '' },
  ernest: { key: 'ernest-sign-in-phone', src: phoneErnest.url, alt: 'ContractorPro bilingual sign-in on a phone', caption: '' },
  campout: { key: 'campout-check-in-phone', src: phoneCampout.url, alt: 'Melanated Campout attendee check-in on a phone', caption: '' },
};
