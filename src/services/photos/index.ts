import * as Crypto from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import { PhotoSource, pickAndShrink } from './pick';

export type { PhotoSource };

/** Fotos liegen als JPEG im privaten App-Ordner photos/. In der DB steht nur der Dateiname. */
const photoDir = () => new Directory(Paths.document, 'photos');

export function photoUri(file: string): string {
  return new File(photoDir(), file).uri;
}

export async function takePhoto(source: PhotoSource) {
  const r = await pickAndShrink(source);
  if (!r.ok) return r;
  try {
    const dir = photoDir();
    dir.create({ idempotent: true, intermediates: true });
    const name = `${Crypto.randomUUID()}.jpg`;
    await new File(r.uri).move(new File(dir, name));
    return { ok: true as const, file: name };
  } catch {
    return { ok: false as const, reason: 'error' as const };
  }
}

/** Löscht Fotos, die in keinem Feld mehr vorkommen. */
export function cleanupPhotos(used: Set<string>) {
  try {
    const dir = photoDir();
    if (!dir.exists) return;
    for (const entry of dir.list()) {
      if (entry instanceof File && !used.has(entry.name)) entry.delete();
    }
  } catch {
    // Aufräumen ist nicht kritisch.
  }
}
