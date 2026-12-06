import * as Crypto from 'expo-crypto';
import { PhotoSource, pickAndShrink } from './pick';

export type { PhotoSource };

/**
 * Nur für die Browser-Vorschau während der Entwicklung: Fotos als Data-URL im localStorage.
 * Die echte App (iPad/Android) nutzt index.ts mit Dateien im App-Speicher.
 */
const KEY = (file: string) => `sprechhilfe.photo.${file}`;

export function photoUri(file: string): string {
  return globalThis.localStorage?.getItem(KEY(file)) ?? '';
}

export async function takePhoto(source: PhotoSource) {
  const r = await pickAndShrink(source, true);
  if (!r.ok) return r;
  try {
    const name = `${Crypto.randomUUID()}.jpg`;
    const data = r.base64 ? `data:image/jpeg;base64,${r.base64}` : r.uri;
    globalThis.localStorage.setItem(KEY(name), data);
    return { ok: true as const, file: name };
  } catch {
    return { ok: false as const, reason: 'error' as const };
  }
}

export function cleanupPhotos(used: Set<string>) {
  const ls = globalThis.localStorage;
  if (!ls) return;
  const prefix = KEY('');
  const remove: string[] = [];
  for (let i = 0; i < ls.length; i++) {
    const k = ls.key(i);
    if (k && k.startsWith(prefix) && !used.has(k.slice(prefix.length))) remove.push(k);
  }
  remove.forEach((k) => ls.removeItem(k));
}
