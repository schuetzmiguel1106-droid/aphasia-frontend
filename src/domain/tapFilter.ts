/**
 * Tipp-Logik (CLAUDE.md, Regel 9). Reine Funktionen: Zeitstempel rein, Entscheidung raus.
 * - Auslösen beim Loslassen (onPress), nur wenn der Finger auf dem Feld bleibt (macht Pressable).
 * - Berührung länger als maxHoldMs: ruhende Hand → ignorieren.
 * - Mehrere Finger: ignorieren.
 * - lockoutMs Sperre nach einem ausgelösten Tipp, app-weit (Tremor, Doppeltipps).
 * Auf PIN- und Einstellungsbildschirmen („relaxed“) sind die Filter aus.
 */
export const TAP = {
  maxHoldMs: 2500,
  lockoutMs: 600,
};

export interface TapInput {
  pressInAt: number;
  releaseAt: number;
  lastFireAt: number;
  multiTouch: boolean;
  relaxed: boolean;
}

export type TapDecision = 'fire' | 'multi' | 'hold' | 'lockout';

export function decideTap(i: TapInput, cfg = TAP): TapDecision {
  if (i.multiTouch) return 'multi';
  if (i.relaxed) return 'fire';
  if (i.releaseAt - i.pressInAt > cfg.maxHoldMs) return 'hold';
  if (i.releaseAt - i.lastFireAt < cfg.lockoutMs) return 'lockout';
  return 'fire';
}
