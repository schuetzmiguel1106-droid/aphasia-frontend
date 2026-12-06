import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon } from '../pictograms';
import { C } from '../theme';
import { TapTarget } from './TapTarget';

interface Props {
  bg: string;
  bd: string;
  label: string;
  onTap: () => void;
  /** Kleiner Pfeil oben rechts: öffnet einen eigenen Bildschirm */
  chevron?: boolean;
  testID?: string;
  children: ReactNode;
}

export function Tile({ bg, bd, label, onTap, chevron, testID, children }: Props) {
  return (
    <TapTarget label={label} onTap={onTap} testID={testID} style={[styles.tile, { backgroundColor: bg, borderColor: bd }]}>
      {children}
      {chevron ? (
        <View style={styles.chev} pointerEvents="none">
          <Icon id="chev" size={30} color={C.muted} />
        </View>
      ) : null}
    </TapTarget>
  );
}

/** Graues Feld ohne Funktion (eigenes Feld, das noch leer ist). */
export function DummyTile() {
  return <View style={[styles.tile, styles.dummy]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}

/** Unsichtbarer Platzhalter, damit Positionen fest bleiben. */
export function EmptySlot() {
  return <View style={[styles.tile, styles.empty]} />;
}

export const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    borderRadius: 24,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chev: { position: 'absolute', top: 12, right: 12 },
  dummy: { backgroundColor: C.dummyBg, borderColor: C.dummyBorder },
  empty: { borderWidth: 0, backgroundColor: 'transparent' },
});
