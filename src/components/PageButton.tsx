import { StyleSheet } from 'react-native';
import { Svg } from '../pictograms';
import { useApp } from '../state/appStore';
import { C } from '../theme';
import { TapTarget } from './TapTarget';

/** Zwei kleine Seiten (die aktuelle ist ausgefüllt), darunter ein Pfeil zur anderen Seite. */
const xml = (page: 0 | 1, color: string, inner: string) => {
  const card = (x: number, on: boolean) => {
    const cells = [
      [x + 7, 15],
      [x + 22, 15],
      [x + 7, 30],
      [x + 22, 30],
    ];
    return (
      `<rect x="${x}" y="8" width="40" height="40" rx="7" fill="${on ? color : 'none'}" stroke="${color}" stroke-width="4"/>` +
      cells.map(([cx, cy]) => `<rect x="${cx}" y="${cy}" width="11" height="11" rx="2.5" fill="${on ? inner : color}"/>`).join('')
    );
  };
  const arrow = page === 0 ? 'M22 74H76M60 59l16 15-16 15' : 'M78 74H24M40 59L24 74l16 15';
  return (
    `<svg viewBox="0 0 100 100">${card(5, page === 0)}${card(55, page === 1)}` +
    `<path d="${arrow}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  );
};

const LOOK = [
  { bg: '#FFE08A', bd: '#C99A1A', fg: C.ink },
  { bg: '#5B2A86', bd: '#5B2A86', fg: C.white },
] as const;

/** Schaltet den Startbildschirm zwischen Seite 1 und 2 um (Tippen statt Wischen). */
export function PageButton() {
  const page = useApp((s) => s.startPage);
  const setStartPage = useApp((s) => s.setStartPage);
  const { bg, bd, fg } = LOOK[page];
  return (
    <TapTarget
      label={page === 0 ? 'Weitere Felder zeigen' : 'Zurück zur ersten Seite'}
      testID="btn-page"
      onTap={() => setStartPage(page === 0 ? 1 : 0)}
      style={[styles.btn, { backgroundColor: bg, borderColor: bd }]}
    >
      <Svg xml={xml(page, fg, bg)} width={100} height={100} />
    </TapTarget>
  );
}

const styles = StyleSheet.create({
  btn: { width: 130, borderRadius: 24, borderWidth: 3, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
