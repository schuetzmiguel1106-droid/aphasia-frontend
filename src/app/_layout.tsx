import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold, useFonts } from '@expo-google-fonts/atkinson-hyperlegible';
import { router, Stack, usePathname } from 'expo-router';
import { activateKeepAwakeAsync } from 'expo-keep-awake';
import * as NavigationBar from 'expo-navigation-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { BackHandler, Platform, View } from 'react-native';
import { noteTouches } from '../components/TapTarget';
import { useApp } from '../state/appStore';
import { goStart } from '../state/nav';
import { C } from '../theme';

/** Android-Zurück-Taste: Nutzerbildschirme → Start, Feld bearbeiten → Abbrechen, Start Seite 2 → Seite 1, Start → nichts. */
function useBackButton(pathname: string) {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pathname === '/') {
        useApp.getState().setStartPage(0);
        return true;
      }
      if (pathname.startsWith('/einstellungen/feld')) router.replace('/einstellungen');
      else goStart('');
      return true;
    });
    return () => sub.remove();
  }, [pathname]);
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold });
  const ready = useApp((s) => s.ready);
  const pathname = usePathname();
  useBackButton(pathname);

  useEffect(() => {
    void useApp.getState().init();
    if (Platform.OS === 'web') return;
    // Kiosk-nah: Querformat fest, Navigationsleiste aus, Bildschirm bleibt an (Tablet hängt am Ladekabel).
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    if (Platform.OS === 'android') NavigationBar.setVisibilityAsync('hidden').catch(() => {});
    activateKeepAwakeAsync().catch(() => {});
  }, []);

  if (!fontsLoaded || !ready) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  return (
    <View
      style={{ flex: 1, backgroundColor: C.bg }}
      onTouchStartCapture={(e) => noteTouches(e.nativeEvent.touches?.length ?? 0)}
    >
      <StatusBar hidden style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'none',
          gestureEnabled: false,
          contentStyle: { backgroundColor: C.bg },
        }}
      />
    </View>
  );
}
