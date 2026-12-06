import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useApp } from '../state/appStore';
import { C } from '../theme';
import { Stage } from './Stage';

/** Nutzerbildschirm im Entwurfsmaß: Kopfzeile oben, darunter eine Zeile, die der beweglichen Hand folgt. */
export function Screen({ header, children }: { header: ReactNode; children: ReactNode }) {
  const hand = useApp((s) => s.config.hand);
  return (
    <Stage>
      <View style={styles.screen}>
        {header}
        <View style={[styles.row, { flexDirection: hand === 'rechts' ? 'row-reverse' : 'row' }]}>{children}</View>
      </View>
    </Stage>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 20, backgroundColor: C.bg },
  row: { flex: 1, minHeight: 0, gap: 20 },
});
