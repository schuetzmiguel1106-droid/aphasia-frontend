import { StyleSheet, View } from 'react-native';
import { BACK, FACE_SVG, FRONT, HAIR_SVG, PartShape, SPINE_SVG } from '../content/bodyParts';
import { LEVEL_COLORS, Level, REGION_NO_LEVEL, Region } from '../content/painPlaces';
import { Svg } from '../pictograms';
import { C } from '../theme';
import { TapTarget } from './TapTarget';

interface Props {
  side: 'front' | 'back';
  region: Region | null;
  level: Level | null;
  onRegion: (r: Region) => void;
}

/** Körperfigur 330 × 612. Die Körperteile selbst sind die Buttons. */
export function BodyFigure({ side, region, level, onRegion }: Props) {
  const parts = side === 'front' ? FRONT : BACK;
  const selFill = level !== null ? LEVEL_COLORS[level] : REGION_NO_LEVEL;

  const part = (p: PartShape) => {
    const sel = region === p.region;
    return (
      <TapTarget
        key={`${side}-${p.region}`}
        label={p.label}
        testID={`part-${side}-${p.region}`}
        onTap={() => onRegion(p.region)}
        style={{
          position: 'absolute',
          left: p.left,
          top: p.top,
          width: p.width,
          height: p.height,
          borderTopLeftRadius: p.radius[0],
          borderTopRightRadius: p.radius[1],
          borderBottomRightRadius: p.radius[2],
          borderBottomLeftRadius: p.radius[3],
          borderWidth: sel ? 5 : 3,
          borderColor: sel ? C.ink : C.btnBorder,
          backgroundColor: sel ? selFill : '#CBD5DF',
        }}
      />
    );
  };

  return (
    <View style={styles.body} accessibilityLabel={side === 'front' ? 'Von vorne' : 'Von hinten'}>
      {side === 'front' ? <View style={styles.neck} /> : null}
      {parts.map(part)}
      {side === 'front' ? (
        <View style={[styles.deco, { left: 117, top: 20, width: 97, height: 97 }]} pointerEvents="none">
          <Svg xml={FACE_SVG} width={97} height={97} />
        </View>
      ) : (
        <>
          <View style={[styles.deco, { left: 117, top: 20, width: 97, height: 97 }]} pointerEvents="none">
            <Svg xml={HAIR_SVG} width={97} height={97} />
          </View>
          <View style={[styles.deco, { left: 155, top: 160, width: 20, height: 230 }]} pointerEvents="none">
            <Svg xml={SPINE_SVG} width={20} height={230} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { width: 330, height: 612, flexShrink: 0 },
  neck: { position: 'absolute', left: 148, top: 116, width: 34, height: 36, borderRadius: 8, backgroundColor: '#CBD5DF' },
  deco: { position: 'absolute' },
});
