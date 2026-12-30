import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '../pictograms';
import { useApp } from '../state/appStore';
import { C, FONT } from '../theme';
import { PageButton } from './PageButton';
import { TapTarget } from './TapTarget';

interface Props {
  main?: boolean;
  placeholder?: string;
  onHome?: () => void;
  onGear?: () => void;
}

/** Kopfzeile: Start: Sprechen · Seite umschalten · Satzzeile · Zahnrad. Sonst: Haus · Sprechen · Rückgängig · Satzzeile. Folgt der beweglichen Hand. */
export function Header({ main = false, placeholder = '', onHome, onGear }: Props) {
  const sentence = useApp((s) => s.sentence);
  const canUndo = useApp((s) => s.history.length > 0);
  const hand = useApp((s) => s.config.hand);
  const speakAgain = useApp((s) => s.speakAgain);
  const undo = useApp((s) => s.undo);

  const base = main ? 44 : 38;
  const long = sentence.length > 70;
  const size = long ? base * 0.64 : sentence.length > 44 ? base * 0.8 : sentence.length > 32 ? base * 0.9 : base;

  return (
    <View style={[styles.hdr, { height: main ? 140 : 120, flexDirection: hand === 'rechts' ? 'row-reverse' : 'row' }]}>
      {!main && onHome ? (
        <TapTarget label="Zurück zum Start" testID="btn-home" onTap={onHome} style={[styles.btn, styles.home]}>
          <Icon id="home" size={72} color={C.ink} />
        </TapTarget>
      ) : null}
      <TapTarget label="Sprechen" testID="btn-speak" onTap={speakAgain} style={[styles.btn, styles.speak, { width: main ? 200 : 190 }]}>
        <Icon id="speak" size={main ? 92 : 84} color={C.white} />
      </TapTarget>
      {main ? (
        <PageButton />
      ) : (
        <TapTarget
          label="Rückgängig"
          testID="btn-undo"
          onTap={undo}
          style={[styles.btn, styles.undo, !canUndo && styles.undoEmpty]}
        >
          <Icon id="undo" size={66} color={canUndo ? C.ink : '#B8C2CC'} />
        </TapTarget>
      )}
      <View style={styles.sentence} accessibilityLiveRegion="polite" testID="sentence">
        {sentence ? (
          <Text style={[styles.txt, { fontSize: size, lineHeight: size * 1.12 }]} numberOfLines={long ? 4 : 3}>
            {sentence}
          </Text>
        ) : (
          <Text style={styles.ph}>{placeholder}</Text>
        )}
      </View>
      {main ? (
        // Auf der Seite der ruhenden Hand: wird seltener versehentlich getroffen.
        <TapTarget label="Einstellungen" testID="btn-gear" onTap={onGear ?? (() => {})} style={[styles.btn, styles.gear]}>
          <Icon id="gear" size={66} color={C.muted} />
        </TapTarget>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hdr: { gap: 16, flexShrink: 0 },
  btn: { borderRadius: 24, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  home: { width: 140, borderWidth: 3, borderColor: C.btnBorder, backgroundColor: C.white },
  speak: { backgroundColor: C.blue },
  gear: { width: 130, borderWidth: 3, borderColor: C.btnBorder, backgroundColor: C.white },
  undo: { width: 130, borderWidth: 3, borderColor: C.btnBorder, backgroundColor: C.white },
  undoEmpty: { borderColor: '#D5DCE3' },
  sentence: {
    flex: 1,
    minWidth: 0,
    backgroundColor: C.white,
    borderWidth: 3,
    borderColor: C.ink,
    borderRadius: 24,
    justifyContent: 'center',
    paddingHorizontal: 28,
    overflow: 'hidden',
  },
  txt: { fontFamily: FONT.bold, color: C.ink },
  ph: { fontFamily: FONT.regular, fontSize: 32, color: C.muted },
});
