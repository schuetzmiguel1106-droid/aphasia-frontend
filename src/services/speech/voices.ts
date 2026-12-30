import type { Voice } from './SpeechService';

export const isGerman = (lang: string) => /^de([-_]|$)/i.test(lang);

/**
 * Android (Google): „…-network“ schickt jeden Satz zur Umwandlung an einen Server, „…-language“ ist
 * nur ein Verweis auf irgendeine Standardstimme. „…-local“ und Stimmen anderer Hersteller laufen auf dem Gerät.
 */
export const mayUseInternet = (voiceId: string) => /(^|[-_#])(network|server|language)$/i.test(voiceId);

/** Wählt eine deutsche Stimme: bevorzugt de-DE und „Enhanced“-Qualität. */
export function pickGermanVoice(voices: Voice[]): Voice | null {
  const de = voices.filter((v) => isGerman(v.language));
  const deDE = de.filter((v) => v.language.replace('_', '-').toLowerCase() === 'de-de');
  return deDE.find((v) => v.enhanced) ?? deDE[0] ?? de.find((v) => v.enhanced) ?? de[0] ?? null;
}
