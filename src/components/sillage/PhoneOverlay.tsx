import type { ProjectScreen } from './projectScreens';

/** A small phone frame layered over a project's main screen; decorative depth, labelled by its own alt text. */
export default function PhoneOverlay({ screen }: { screen?: ProjectScreen }) {
  if (!screen) return null;
  return <span className="sil-phone-overlay"><img src={screen.src} alt={screen.alt} loading="lazy" /></span>;
}
