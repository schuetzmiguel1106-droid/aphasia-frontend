import { BASE_H, MIN_W } from './index';

/**
 * Wie im Entwurf: logische Höhe 834, Breite = Bildschirm / Faktor, mindestens 1100.
 * So sieht die App auf 4:3 (iPad) und 16:10 (Android) gleich aus.
 */
export function computeStage(width: number, height: number) {
  if (!width || !height) return { scale: 1, width: MIN_W, height: BASE_H };
  let scale = height / BASE_H;
  if (width / scale < MIN_W) scale = width / MIN_W;
  return { scale, width: width / scale, height: height / scale };
}
