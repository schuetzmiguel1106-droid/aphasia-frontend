import { currentVersion } from './github';
import type { UpdateCheck, UpdateInfo } from './types';

export type { UpdateCheck, UpdateInfo } from './types';
export { currentVersion };

export const updatesSupported = (): boolean => false;
export async function checkForUpdate(): Promise<UpdateCheck> {
  return { kind: 'unsupported' };
}
export async function downloadAndInstall(_info: UpdateInfo): Promise<void> {
  throw new Error('Im Browser nicht möglich.');
}
