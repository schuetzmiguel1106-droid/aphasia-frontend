import { ReactNode, useRef } from 'react';
import { GestureResponderEvent, Pressable, StyleProp, ViewStyle } from 'react-native';
import { decideTap } from '../domain/tapFilter';
import { PRESSED } from '../theme';

/** App-weiter Zustand der Tipp-Logik. */
let lastFireAt = 0;
let multiEpoch = 0;

/** Von der Wurzel-View aufgerufen: liegen mehrere Finger auf, wird jeder laufende Tipp verworfen. */
export function noteTouches(count: number) {
  if (count > 1) multiEpoch++;
}

export function resetTapStateForTests() {
  lastFireAt = 0;
  multiEpoch = 0;
}

interface Props {
  onTap: () => void;
  label: string;
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  /** Filter aus (PIN, Einstellungen): hier bedient die Familie. */
  relaxed?: boolean;
  disabled?: boolean;
  testID?: string;
  children?: ReactNode;
}

/**
 * Tipp-Fläche nach CLAUDE.md Regel 9: auslösen beim Loslassen, ruhende Hand (> 2,5 s) und
 * Mehrfingerberührung ignorieren, 0,6 s Sperre nach jedem Tipp. Feedback: feste dunkle Innenkante.
 */
export function TapTarget({ onTap, label, style, pressedStyle, relaxed = false, disabled, testID, children }: Props) {
  const press = useRef({ at: 0, epoch: 0, multi: false });

  const onPressIn = (e: GestureResponderEvent) => {
    const touches = e.nativeEvent?.touches?.length ?? 0;
    press.current = { at: Date.now(), epoch: multiEpoch, multi: touches > 1 };
  };

  const onPress = () => {
    const p = press.current;
    const now = Date.now();
    const decision = decideTap({
      pressInAt: p.at || now,
      releaseAt: now,
      lastFireAt,
      multiTouch: p.multi || p.epoch !== multiEpoch,
      relaxed,
    });
    if (decision !== 'fire') return;
    lastFireAt = now;
    onTap();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      disabled={disabled}
      android_disableSound
      onPressIn={onPressIn}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && (pressedStyle ?? PRESSED)]}
    >
      {children}
    </Pressable>
  );
}
