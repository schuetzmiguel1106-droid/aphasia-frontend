import { HOW, LEVEL_ONLY, Level, PLACES, Region } from '../content/painPlaces';

/** Bildet den Schmerzsatz, z. B. „Am Bauch tut es weh.“ */
export function composePain(region: Region | null, level: Level | null): string {
  if (region && level !== null) return `${PLACES[region]} ${HOW[level]}.`;
  if (region) return `${PLACES[region]}.`;
  if (level !== null) return LEVEL_ONLY[level];
  return '';
}
