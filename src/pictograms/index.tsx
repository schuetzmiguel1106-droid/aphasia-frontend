import { memo } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { C } from '../theme';
import { ICON, IconId, PIC, PicId } from './data';

export { PIC, ICON };
export type { PicId, IconId };

export const isPicId = (id: string): id is PicId => Object.prototype.hasOwnProperty.call(PIC, id);

const picXml = (inner: string) =>
  `<svg viewBox="0 0 100 100" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;

/** Piktogramm aus dem Entwurf (viewBox 100 × 100). */
export const Pictogram = memo(function Pictogram({ id, size }: { id: PicId; size?: number }) {
  const s = size ?? '100%';
  return <SvgXml xml={picXml(PIC[id])} width={s} height={s} />;
});

/** Piktogramm, das höchstens `max` groß wird und sonst 86 % der Kachel füllt (wie im Entwurf). */
export function FitPictogram({ id, max }: { id: PicId; max: number }) {
  return (
    <View style={{ width: '86%', maxWidth: max, maxHeight: max, aspectRatio: 1 }} pointerEvents="none">
      <Pictogram id={id} />
    </View>
  );
}

/** Bedien-Symbol (Sprechen, Haus, Rückgängig, Zahnrad …), Farbe über `color`. */
export const Icon = memo(function Icon({ id, size, color }: { id: IconId; size: number; color: string }) {
  const { inner, sw } = ICON[id];
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} color={color} />;
});

/** Freies SVG (Gesichter der Schmerzstärken, Figur-Details). */
export const Svg = memo(function Svg({ xml, width, height }: { xml: string; width: number; height: number }) {
  return <SvgXml xml={xml} width={width} height={height} />;
});
