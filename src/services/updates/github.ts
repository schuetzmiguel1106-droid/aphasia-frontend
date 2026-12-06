import Constants from 'expo-constants';
import { isNewer, parseVersion } from '../../domain/version';
import type { UpdateCheck } from './types';

export const currentVersion = (): string => Constants.expoConfig?.version ?? '0.0.0';

const repo = (): string | undefined =>
  (Constants.expoConfig?.extra as { updates?: { githubRepo?: string } } | undefined)?.updates?.githubRepo;

type GhAsset = { name: string; browser_download_url: string; size: number };
type GhRelease = { tag_name: string; body?: string | null; draft?: boolean; prerelease?: boolean; assets?: GhAsset[] };

/** Fragt die neueste Version auf GitHub ab. Kontakt zum Internet nur hier, nur auf Knopfdruck. */
export async function fetchLatest(): Promise<UpdateCheck> {
  const r = repo();
  if (!r) throw new Error('Kein Update-Ort eingestellt.');
  const res = await fetch(`https://api.github.com/repos/${r}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (res.status === 404) return { kind: 'current', latest: null };
  if (!res.ok) throw new Error(`GitHub antwortet mit Fehler ${res.status}.`);
  const rel = (await res.json()) as GhRelease;
  const latest = rel.tag_name.replace(/^v/, '');
  if (!parseVersion(latest) || !isNewer(latest, currentVersion())) return { kind: 'current', latest };
  const apk = rel.assets?.find((a) => a.name.toLowerCase().endsWith('.apk'));
  if (!apk) return { kind: 'current', latest };
  return {
    kind: 'available',
    info: { version: latest, notes: (rel.body ?? '').trim(), apkUrl: apk.browser_download_url, sizeBytes: apk.size },
  };
}
