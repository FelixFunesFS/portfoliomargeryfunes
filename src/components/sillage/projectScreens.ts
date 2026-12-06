import soulQuote from '@/assets/sillage-screen-soul-quote.webp.asset.json';
import drakeSchedule from '@/assets/sillage-screen-drake-schedule.webp.asset.json';
import rooted from '@/assets/sillage-rooted.webp.asset.json';
import ernest from '@/assets/sillage-ernest.webp.asset.json';
import campout from '@/assets/sillage-campout.webp.asset.json';

/** A real screen from the app. `sampleData` marks private screens rendered with made-up records. */
export interface ProjectScreen { src: string; alt: string; caption: string; sampleData?: boolean }

// The first screen of each project is the one shown on its card.
export const projectScreens: Record<string, ProjectScreen[]> = {
  'soul-trains': [
    { src: soulQuote.url, alt: 'Step one of six in the Soul Train’s Eatery event quote form, asking for name, email, and phone', caption: 'The six-step quote form customers fill out.' },
  ],
  drake: [
    { src: drakeSchedule.url, alt: 'Drake Fitness weekly class schedule with in-studio and Zoom classes that members tap to book', caption: 'The weekly schedule members book from.' },
  ],
  rooted: [
    { src: rooted.url, alt: 'Rooted in the South Wellness website with the first-visit booking entry point', caption: 'Where a client books a first visit.' },
  ],
  ernest: [
    { src: ernest.url, alt: 'ContractorPro sign-in screen with an English and Spanish language switch', caption: 'Sign-in, in English or Spanish.' },
  ],
  campout: [
    { src: campout.url, alt: 'Melanated Campout check-in screen on a phone, with registration lookup', caption: 'Attendee check-in on a phone.' },
  ],
};
