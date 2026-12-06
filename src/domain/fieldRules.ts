import { MAX_ITEMS } from '../content/startTiles';
import type { Field, Pic } from './types';

export const emptyField = (): Field => ({ type: 'leer', text: '', pic: null, items: [] });

/** Ein Feld ist auf dem Start nutzbar, wenn es etwas zu sagen hat. Sonst bleibt es grau. */
export function fieldUsable(f: Field | undefined | null): boolean {
  if (!f) return false;
  if (f.type === 'satz') return f.text.trim().length > 0;
  if (f.type === 'seite') return f.items.some((it) => it.text.trim().length > 0);
  return false;
}

/** Sätze, die auf einer eigenen Seite erscheinen (leere werden übersprungen, höchstens 8). */
export function visibleItems(f: Field | undefined | null) {
  if (!f || f.type !== 'seite') return [];
  return f.items.filter((it) => it.text.trim()).slice(0, MAX_ITEMS);
}

export type DraftCheck = { ok: true; field: Field } | { ok: false; message: string };

/** Prüft und bereinigt einen Entwurf vor dem Speichern (wie „Speichern“ im Entwurf). */
export function finalizeDraft(draft: Field): DraftCheck {
  const text = draft.text.trim();
  const items = draft.items
    .map((it) => ({ text: it.text.trim(), pic: it.pic }))
    .filter((it) => it.text || it.pic)
    .slice(0, MAX_ITEMS);
  if (draft.type === 'leer') return { ok: true, field: { type: 'leer', text: '', pic: null, items: [] } };
  if (draft.type === 'satz') {
    if (!text) return { ok: false, message: 'Bitte einen Satz eingeben.' };
    return { ok: true, field: { type: 'satz', text, pic: draft.pic, items: [] } };
  }
  if (!items.some((it) => it.text)) return { ok: false, message: 'Bitte mindestens einen Satz eingeben.' };
  return { ok: true, field: { type: 'seite', text, pic: draft.pic, items } };
}

/** Alle Foto-Dateien, die in den Feldern noch verwendet werden (für das Aufräumen). */
export function usedPhotoFiles(fields: Field[]): Set<string> {
  const out = new Set<string>();
  const add = (p: Pic | null) => {
    if (p && p.kind === 'photo') out.add(p.file);
  };
  for (const f of fields) {
    add(f.pic);
    f.items.forEach((it) => add(it.pic));
  }
  return out;
}

export const isValidPin = (pin: string) => /^[0-9]{4}$/.test(pin);
