import { Directory, File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';
import { currentVersion, fetchLatest } from './github';
import type { UpdateCheck, UpdateInfo } from './types';

export type { UpdateCheck, UpdateInfo } from './types';
export { currentVersion };

/** Updates gibt es nur für die selbst installierte Android-APK (nicht in Expo Go, nicht auf dem iPad). */
export const updatesSupported = (): boolean => Platform.OS === 'android' && !__DEV__;

export async function checkForUpdate(): Promise<UpdateCheck> {
  if (!updatesSupported()) return { kind: 'unsupported' };
  return fetchLatest();
}

const FLAG_GRANT_READ_URI_PERMISSION = 1;

/** Lädt die APK herunter und öffnet den Android-Installer. Die Daten der App bleiben erhalten. */
export async function downloadAndInstall(info: UpdateInfo): Promise<void> {
  const dir = new Directory(Paths.cache, 'updates');
  if (dir.exists) dir.delete();
  dir.create({ intermediates: true });
  const file = await File.downloadFileAsync(info.apkUrl, new File(dir, `Sprechhilfe-${info.version}.apk`));
  if (info.sizeBytes && file.size !== info.sizeBytes) {
    throw new Error('Der Download ist unvollständig. Bitte noch einmal versuchen.');
  }
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: file.contentUri,
    type: 'application/vnd.android.package-archive',
    flags: FLAG_GRANT_READ_URI_PERMISSION,
  });
}
