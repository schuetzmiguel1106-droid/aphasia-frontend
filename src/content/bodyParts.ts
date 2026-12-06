import type { Region } from './painPlaces';

export interface PartShape {
  region: Region;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
  /** [oben links, oben rechts, unten rechts, unten links] */
  radius: [number, number, number, number];
}

const r = (n: number): [number, number, number, number] => [n, n, n, n];

/** Figur von vorne (330 × 612), Koordinaten aus dem Entwurf. */
export const FRONT: PartShape[] = [
  { region: 'kopf', label: 'Kopf', left: 117, top: 20, width: 97, height: 97, radius: r(48.5) },
  { region: 'brust', label: 'Brust', left: 104, top: 146, width: 122, height: 110, radius: [38, 38, 10, 10] },
  { region: 'bauch', label: 'Bauch', left: 104, top: 260, width: 122, height: 108, radius: [10, 10, 38, 38] },
  { region: 'armR', label: 'Rechter Arm', left: 44, top: 152, width: 54, height: 230, radius: r(27) },
  { region: 'armL', label: 'Linker Arm', left: 232, top: 152, width: 54, height: 230, radius: r(27) },
  { region: 'beinR', label: 'Rechtes Bein', left: 105, top: 374, width: 58, height: 234, radius: r(29) },
  { region: 'beinL', label: 'Linkes Bein', left: 167, top: 374, width: 58, height: 234, radius: r(29) },
];

/** Figur von hinten: links liegt links. Der Nacken liegt oben auf (zuletzt gezeichnet). */
export const BACK: PartShape[] = [
  { region: 'hinterkopf', label: 'Hinterkopf', left: 117, top: 20, width: 97, height: 97, radius: r(48.5) },
  { region: 'rueckenOben', label: 'Oberer Rücken', left: 104, top: 150, width: 122, height: 104, radius: [38, 38, 10, 10] },
  { region: 'rueckenUnten', label: 'Unterer Rücken', left: 104, top: 258, width: 122, height: 66, radius: r(10) },
  { region: 'gesaess', label: 'Gesäß', left: 104, top: 328, width: 122, height: 62, radius: [10, 10, 30, 30] },
  { region: 'armL', label: 'Linker Arm', left: 44, top: 152, width: 54, height: 230, radius: r(27) },
  { region: 'armR', label: 'Rechter Arm', left: 232, top: 152, width: 54, height: 230, radius: r(27) },
  { region: 'beinL', label: 'Linkes Bein', left: 105, top: 394, width: 58, height: 214, radius: r(29) },
  { region: 'beinR', label: 'Rechtes Bein', left: 167, top: 394, width: 58, height: 214, radius: r(29) },
  { region: 'nacken', label: 'Nacken', left: 128, top: 110, width: 74, height: 44, radius: r(14) },
];

export const FACE_SVG =
  '<svg viewBox="0 0 100 100" fill="none" stroke="#13202C" stroke-width="4" stroke-linecap="round"><circle cx="35" cy="44" r="5" fill="#13202C" stroke="none"/><circle cx="65" cy="44" r="5" fill="#13202C" stroke="none"/><path d="M36 68 Q50 77 64 68"/></svg>';
export const HAIR_SVG =
  '<svg viewBox="0 0 100 100" fill="none" stroke="#4A5866" stroke-width="4" stroke-linecap="round"><path d="M50 14 Q28 28 16 66 M50 14 Q36 36 32 80 M50 14 Q50 44 50 86 M50 14 Q64 36 68 80 M50 14 Q72 28 84 66"/></svg>';
export const SPINE_SVG =
  '<svg viewBox="0 0 20 230" fill="none" stroke="#6B7A89" stroke-width="3" stroke-linecap="round"><path d="M10 0 L10 156" stroke-dasharray="2 9"/><path d="M10 176 L10 226"/></svg>';

/** Gesichter der drei Stärken (0 grün, 1 gelb, 2 rot). */
export const LEVEL_FACES = [
  '<circle cx="50" cy="50" r="42" fill="#FFF5D6"/><circle cx="36" cy="42" r="5" fill="#13202C"/><circle cx="64" cy="42" r="5" fill="#13202C"/><path d="M30 60 Q50 80 70 60" stroke-width="5"/>',
  '<circle cx="50" cy="50" r="42" fill="#FFF5D6"/><circle cx="36" cy="42" r="5" fill="#13202C"/><circle cx="64" cy="42" r="5" fill="#13202C"/><path d="M32 66 L68 66" stroke-width="5"/>',
  '<circle cx="50" cy="50" r="42" fill="#FFF5D6"/><path d="M26 32 L42 38"/><path d="M74 32 L58 38"/><circle cx="36" cy="46" r="5" fill="#13202C"/><circle cx="64" cy="46" r="5" fill="#13202C"/><path d="M30 76 Q50 56 70 76" stroke-width="5"/>',
].map(
  (inner) =>
    `<svg viewBox="0 0 100 100" fill="none" stroke="#13202C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`,
);
