import type { TopTileId } from '../content/startTiles';

export type Hand = 'links' | 'rechts';

/** Bild eines eigenen Feldes oder Satzes: Foto-Datei im App-Speicher oder eingebautes Symbol. */
export type Pic = { kind: 'symbol'; id: string } | { kind: 'photo'; file: string };

export interface PageItem {
  text: string;
  pic: Pic | null;
}

export type FieldType = 'leer' | 'satz' | 'seite';

export interface Field {
  type: FieldType;
  /** Satz (Typ „satz“) bzw. optionaler Satz beim Öffnen der Seite (Typ „seite“). */
  text: string;
  pic: Pic | null;
  items: PageItem[];
}

export interface Config {
  hand: Hand;
  rate: number;
  voiceId: string | null;
  top: Record<TopTileId, string>;
  custom: Field[];
}
