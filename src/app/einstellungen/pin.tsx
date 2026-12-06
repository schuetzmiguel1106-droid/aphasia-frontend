import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stage } from '../../components/Stage';
import { TapTarget } from '../../components/TapTarget';
import { Icon } from '../../pictograms';
import { useApp } from '../../state/appStore';
import { goSettings, goStart } from '../../state/nav';
import { C, FONT } from '../../theme';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export default function PinScreen() {
  const [entry, setEntry] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const hand = useApp((s) => s.config.hand);
  const pinIsDefault = useApp((s) => s.pinIsDefault);
  const checkPin = useApp((s) => s.checkPin);

  const press = async (k: string) => {
    if (busy) return;
    if (k === 'del') {
      setEntry((e) => e.slice(0, -1));
      return;
    }
    const next = entry + k;
    setMsg('');
    if (next.length < 4) {
      setEntry(next);
      return;
    }
    setEntry(next);
    setBusy(true);
    const ok = await checkPin(next);
    setBusy(false);
    setEntry('');
    if (ok) goSettings('/einstellungen');
    else setMsg('Falsche PIN, bitte nochmal.');
  };

  return (
    <Stage>
      <View style={styles.screen}>
        <View style={[styles.hdr, { flexDirection: hand === 'rechts' ? 'row-reverse' : 'row' }]}>
          <TapTarget label="Zurück zum Start" testID="btn-home" onTap={() => goStart('')} style={styles.home}>
            <Icon id="home" size={72} color={C.ink} />
          </TapTarget>
          <View style={styles.title}>
            <Text style={styles.titleText}>Einstellungen</Text>
            <Text style={styles.small}>Nur für Familie und Pflege – bitte PIN eingeben</Text>
          </View>
        </View>
        <View style={styles.wrap}>
          <View style={styles.dots} testID="pin-dots">
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={[styles.dot, i < entry.length && styles.dotOn]} />
            ))}
          </View>
          <Text style={styles.msg}>{msg}</Text>
          <View style={styles.keys}>
            {KEYS.map((k, i) =>
              k === '' ? (
                <View key={i} style={styles.keySpacer} />
              ) : (
                <TapTarget
                  key={i}
                  relaxed
                  label={k === 'del' ? 'Löschen' : k}
                  testID={`pin-${k}`}
                  onTap={() => void press(k)}
                  style={styles.key}
                >
                  {k === 'del' ? <Icon id="del" size={44} color={C.ink} /> : <Text style={styles.keyText}>{k}</Text>}
                </TapTarget>
              ),
            )}
          </View>
          <Text style={styles.hint}>
            {pinIsDefault ? 'Die Start-PIN ist 1234. Bitte in den Einstellungen eine eigene PIN festlegen.' : ''}
          </Text>
        </View>
      </View>
    </Stage>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 20, backgroundColor: C.bg },
  hdr: { height: 120, gap: 16 },
  home: {
    width: 140,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: C.btnBorder,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
    backgroundColor: C.white,
    borderWidth: 3,
    borderColor: C.line,
    borderRadius: 24,
    paddingHorizontal: 28,
  },
  titleText: { fontFamily: FONT.bold, fontSize: 34, color: C.ink },
  small: { fontFamily: FONT.regular, fontSize: 18, color: C.muted },
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  dots: { flexDirection: 'row', gap: 22 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 3, borderColor: C.ink },
  dotOn: { backgroundColor: C.ink },
  msg: { height: 28, fontFamily: FONT.bold, fontSize: 22, color: C.danger },
  keys: { width: 3 * 120 + 2 * 14, flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  key: {
    width: 120,
    height: 92,
    backgroundColor: C.white,
    borderWidth: 3,
    borderColor: C.btnBorder,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keySpacer: { width: 120, height: 92 },
  keyText: { fontFamily: FONT.bold, fontSize: 40, color: C.ink },
  hint: { height: 20, fontFamily: FONT.regular, fontSize: 16, color: C.muted },
});
