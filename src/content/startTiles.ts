import type { PicId } from '../pictograms';

export type TopTileId = 'durst' | 'lage' | 'toilette';

export interface StartTile {
  id: 'schmerz' | TopTileId;
  bg: string;
  bd: string;
  /** Standardsatz. Schmerzen öffnet den Bildschirm ohne Ton. */
  say: string;
  label: string;
  opensScreen?: boolean;
}

/** Obere Reihe des Starts (fest). */
export const START_TILES: StartTile[] = [
  { id: 'schmerz', bg: '#FDEBE2', bd: '#F3C3AC', say: '', label: 'Schmerzen', opensScreen: true },
  { id: 'durst', bg: '#E3EFFC', bd: '#B7D2F2', say: 'Ich habe Durst.', label: 'Durst' },
  { id: 'lage', bg: '#E8EBFB', bd: '#C3CAF3', say: 'Bitte legen Sie mich anders hin.', label: 'Anders liegen' },
  { id: 'toilette', bg: '#DDF2EF', bd: '#A9DCD5', say: 'Ich brauche Hilfe bei der Toilette.', label: 'Toilette' },
];

export const TOP_IDS: TopTileId[] = ['durst', 'lage', 'toilette'];

export const DEFAULT_TOP: Record<TopTileId, string> = {
  durst: 'Ich habe Durst.',
  lage: 'Bitte legen Sie mich anders hin.',
  toilette: 'Ich brauche Hilfe bei der Toilette.',
};

/** Farben der bis zu 8 Sätze einer eigenen Seite (wie die Wunde-Kacheln im Entwurf). */
export const ITEM_COLORS: [string, string][] = [
  ['#E3EFFC', '#B7D2F2'],
  ['#E8EBFB', '#C3CAF3'],
  ['#DDF2EF', '#A9DCD5'],
  ['#FBF3D2', '#EEDC94'],
  ['#FDEBE2', '#F3C3AC'],
  ['#FFF7DB', '#F1D98A'],
  ['#F6E6F4', '#E5C2E0'],
  ['#E9EDF1', '#C9D2DB'],
];

/** Eigene Felder: 4 auf Seite 1 (untere Reihe) und 8 auf Seite 2. */
export const PAGE1_FIELDS = 4;
export const FIELD_COUNT = 12;

/** Farben der eigenen Felder: 4 auf Seite 1, 8 auf Seite 2. */
export const SLOT_COLORS: [string, string][] = [
  ['#FFF7DB', '#F1D98A'],
  ['#E3EFFC', '#B7D2F2'],
  ['#F6E6F4', '#E5C2E0'],
  ['#E2F3E8', '#B3DEC2'],
  ...ITEM_COLORS.slice(0, 7),
  // Das Grau der achten Satz-Farbe sähe hier wie ein leeres Feld aus.
  ['#FBE0EA', '#EDB4C9'],
];

/** Symbole, die die Familie für eigene Felder wählen kann. */
export const SYMBOLS: PicId[] = [
  'durst', 'lage', 'toilette', 'schmerz', 'angst', 'wunde', 'familie', 'gespraech',
  'w_reinigen', 'w_wechseln', 'w_nass', 'w_verrutscht', 'w_weh', 'w_vorsichtig', 'w_juckt', 'w_pause',
  'f_anrufen', 'f_wann', 'v_schoen', 'v_lieb', 'v_wie', 'v_erzaehl', 'v_vermisse', 'v_bleib',
  'g_weissnicht', 'g_moment', 'g_langsamer', 'g_nochmal', 'g_freut', 'g_muede',
];

export const MAX_ITEMS = 8;
export const SPEECH_RATES: { value: number; label: string }[] = [
  { value: 0.7, label: 'Langsam' },
  { value: 0.85, label: 'Normal' },
  { value: 1, label: 'Schneller' },
];
