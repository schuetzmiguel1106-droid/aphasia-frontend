import { StyleSheet, View } from 'react-native';
import { Icon } from '../pictograms';
import { useApp } from '../state/appStore';
import { C } from '../theme';
import { TapTarget } from './TapTarget';

/** Ja = Daumen hoch auf dunkelgrün, Nein = Daumen runter auf hellrot mit rotem Rand. */
export function YesNo({ main = false }: { main?: boolean }) {
  const put = useApp((s) => s.put);
  const size = main ? 140 : 120;
  return (
    <View style={[styles.yn, { width: main ? 280 : 240 }]}>
      <TapTarget label="Ja" testID="btn-ja" onTap={() => put('Ja.')} style={styles.yes}>
        <Icon id="up" size={size} color={C.white} />
      </TapTarget>
      <TapTarget label="Nein" testID="btn-nein" onTap={() => put('Nein.')} style={styles.no}>
        <Icon id="down" size={size} color={C.noInk} />
      </TapTarget>
    </View>
  );
}

const styles = StyleSheet.create({
  yn: { gap: 16, flexShrink: 0 },
  yes: { flex: 1, borderRadius: 24, backgroundColor: C.yes, alignItems: 'center', justifyContent: 'center' },
  no: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: C.noBg,
    borderWidth: 5,
    borderColor: C.noBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
