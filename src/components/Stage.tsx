import { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';
import { computeStage } from '../theme/scale';

/**
 * Skalierung wie im Entwurf: Inhalte werden für 1194 × 834 gebaut (logische Höhe 834,
 * Breite mindestens 1100) und als Ganzes auf den Bildschirm skaliert.
 */
export function Stage({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const st = computeStage(width - insets.left - insets.right, height - insets.top - insets.bottom);
  return (
    <View style={[styles.outer, { paddingTop: insets.top, paddingLeft: insets.left }]}>
      <View
        style={{
          width: st.width,
          height: st.height,
          transformOrigin: 'top left',
          transform: [{ scale: st.scale }],
        }}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: C.bg, overflow: 'hidden' },
});
