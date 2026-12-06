import * as Crypto from 'expo-crypto';

/** PIN als SHA-256 mit zufälligem Salt. Niedrige Hürde gegen versehentliches Öffnen, kein Schutz gegen Absicht. */
export async function hashPin(pin: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

export function newSalt(): string {
  return Array.from(Crypto.getRandomBytes(16), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const DEFAULT_PIN = '1234';
