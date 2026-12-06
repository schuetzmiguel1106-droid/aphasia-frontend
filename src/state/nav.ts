import { router } from 'expo-router';
import { useApp } from './appStore';

/** Bildschirmwechsel wie im Entwurf: ersetzt den Bildschirm (kein Zurück-Stapel), setzt Satz und Verlauf neu. */
export function go(path: '/' | '/schmerz' | `/seite/${number}`, text = '') {
  useApp.getState().enter(text);
  router.replace(path);
}

export const goStart = (text = '') => go('/', text);

/** Einstellungen: Satzzeile bleibt unverändert, Sprachausgabe stoppt. */
export function goSettings(path: '/einstellungen' | '/einstellungen/pin' | `/einstellungen/feld/${number}`) {
  router.replace(path);
}
