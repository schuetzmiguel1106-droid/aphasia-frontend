import { StyleSheet, View } from 'react-native';
import { BodyFigure } from '../components/BodyFigure';
import { Header } from '../components/Header';
import { Screen } from '../components/Screen';
import { TapTarget } from '../components/TapTarget';
import { LEVEL_FACES } from '../content/bodyParts';
import { LEVEL_COLORS, LEVEL_LABELS, Level, Region } from '../content/painPlaces';
import { composePain } from '../domain/composePain';
import { Svg } from '../pictograms';
import { useApp } from '../state/appStore';
import { goStart } from '../state/nav';
import { C } from '../theme';

const ORDER: Level[] = [2, 1, 0];

export default function PainScreen() {
  const region = useApp((s) => s.region);
  const level = useApp((s) => s.level);
  const put = useApp((s) => s.put);

  const onRegion = (r: Region) => put(composePain(r, level), { region: r });
  const onLevel = (l: Level) => put(composePain(region, l), { level: l });

  return (
    <Screen header={<Header placeholder="Wo tut es weh?" onHome={() => goStart('')} />}>
      <View style={styles.levels}>
        {ORDER.map((l) => (
          <TapTarget
            key={l}
            label={LEVEL_LABELS[l]}
            testID={`level-${l}`}
            onTap={() => onLevel(l)}
            style={[styles.level, { backgroundColor: LEVEL_COLORS[l], borderColor: level === l ? C.ink : 'transparent' }]}
          >
            <Svg xml={LEVEL_FACES[l]} width={140} height={140} />
          </TapTarget>
        ))}
      </View>
      <View style={styles.bodybox}>
        <BodyFigure side="front" region={region} level={level} onRegion={onRegion} />
        <View style={styles.divider} />
        <BodyFigure side="back" region={region} level={level} onRegion={onRegion} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  levels: { width: 300, gap: 16, flexShrink: 0 },
  level: { flex: 1, borderRadius: 26, borderWidth: 8, alignItems: 'center', justifyContent: 'center' },
  bodybox: {
    flex: 1,
    minWidth: 0,
    backgroundColor: C.white,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: C.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  divider: { width: 3, alignSelf: 'stretch', marginVertical: 28, backgroundColor: '#E3EAF1', borderRadius: 2 },
});
