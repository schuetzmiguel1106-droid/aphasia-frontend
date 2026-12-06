import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { C, FONT } from '../theme';
import { TapTarget } from './TapTarget';

const pressed = { opacity: 0.6 };

/** Knopf für Familie/Pflege (Text erlaubt, Filter aus). */
export function SButton({
  title,
  onPress,
  big,
  danger,
  primary,
  testID,
}: {
  title: string;
  onPress: () => void;
  big?: boolean;
  danger?: boolean;
  primary?: boolean;
  testID?: string;
}) {
  return (
    <TapTarget
      relaxed
      label={title}
      testID={testID}
      onTap={onPress}
      pressedStyle={pressed}
      style={[s.btn, big && s.big, danger && s.danger, primary && s.primary]}
    >
      <Text style={[s.btnText, big && s.bigText, danger && s.dangerText, primary && s.primaryText]}>{title}</Text>
    </TapTarget>
  );
}

export function Seg<T extends string | number>({
  value,
  options,
  onChange,
  testID,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  testID?: string;
}) {
  return (
    <View style={s.seg} testID={testID}>
      {options.map((o, i) => {
        const on = String(o.value) === String(value);
        return (
          <TapTarget
            key={String(o.value)}
            relaxed
            label={o.label}
            testID={testID ? `${testID}-${o.value}` : undefined}
            onTap={() => onChange(o.value)}
            pressedStyle={pressed}
            style={[s.segBtn, on && s.segOn, i < options.length - 1 && s.segSep]}
          >
            <Text style={[s.segText, on && s.segTextOn]}>{o.label}</Text>
          </TapTarget>
        );
      })}
    </View>
  );
}

export function Section({ title, hint, children }: { title?: string; hint?: string; children?: ReactNode }) {
  return (
    <View style={s.section}>
      {title ? <Text style={s.h2}>{title}</Text> : null}
      {hint ? <Text style={s.p}>{hint}</Text> : null}
      {children}
    </View>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={s.row}>{children}</View>;
}

export const s = StyleSheet.create({
  btn: {
    borderWidth: 2,
    borderColor: C.blue,
    backgroundColor: C.white,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
  btnText: { fontFamily: FONT.bold, fontSize: 17, color: C.blue },
  big: { height: 64, paddingHorizontal: 26, borderRadius: 16, justifyContent: 'center', alignSelf: 'auto' },
  bigText: { fontSize: 22 },
  danger: { borderColor: C.danger },
  dangerText: { color: C.danger },
  primary: { backgroundColor: C.blue, borderColor: C.blue },
  primaryText: { color: C.white },
  seg: { flexDirection: 'row', borderWidth: 2, borderColor: C.btnBorder, borderRadius: 12, overflow: 'hidden', alignSelf: 'flex-start' },
  segBtn: { paddingVertical: 12, paddingHorizontal: 22, backgroundColor: C.white },
  segSep: { borderRightWidth: 2, borderRightColor: C.btnBorder },
  segOn: { backgroundColor: C.blue },
  segText: { fontFamily: FONT.bold, fontSize: 19, color: C.ink },
  segTextOn: { color: C.white },
  section: { backgroundColor: C.white, borderRadius: 20, paddingVertical: 20, paddingHorizontal: 24, borderWidth: 2, borderColor: '#DCE2E8' },
  h2: { fontFamily: FONT.bold, fontSize: 22, color: C.ink, marginBottom: 6 },
  p: { fontFamily: FONT.regular, fontSize: 16, color: C.muted, marginBottom: 14, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 8, flexWrap: 'wrap' },
  label: { width: 210, fontFamily: FONT.bold, fontSize: 19, color: C.ink },
  input: {
    height: 52,
    borderWidth: 2,
    borderColor: C.btnBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 21,
    fontFamily: FONT.regular,
    color: C.ink,
    backgroundColor: C.white,
    flex: 1,
    minWidth: 200,
  },
  msg: { fontFamily: FONT.bold, fontSize: 17, color: C.ok },
  err: { fontFamily: FONT.bold, fontSize: 19, color: C.danger },
  title: { fontFamily: FONT.bold, fontSize: 34, color: C.ink },
  sub: { fontFamily: FONT.regular, fontSize: 17, color: C.muted, marginTop: 4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, marginBottom: 16 },
});
