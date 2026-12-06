import { Children, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/** 4 × 2 Raster mit festen Positionen. */
export function Grid4x2({ children }: { children: ReactNode }) {
  const cells = Children.toArray(children);
  return (
    <View style={styles.grid}>
      <View style={styles.row}>{cells.slice(0, 4)}</View>
      <View style={styles.row}>{cells.slice(4, 8)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, minWidth: 0, gap: 16 },
  row: { flex: 1, flexDirection: 'row', gap: 16 },
});
