# Sprechhilfe – Aphasie-Kommunikations-App

Native App (React Native + Expo SDK 58) für Menschen mit Aphasie nach Schlaganfall.
Vorlage ist der abgestimmte Entwurf `../aphasie-app-uebergabe/prototyp-app/index.html`,
der technische Plan steht in `../aphasie-app-uebergabe/docs/TECHNIK.md`.

**Alles kostenfrei:** kein Apple Developer Program, kein TestFlight, kein EAS, keine Konten.

## Starten

```bash
npm install
npx expo start            # QR-Code mit Expo Go scannen (iPad oder Android, gleiches WLAN)
npx expo start --web      # Browser-Vorschau zum schnellen Durchklicken
```

- **iPad (Test):** Expo Go aus dem App Store, QR-Code mit der Kamera scannen.
- **Android (Test):** Expo Go aus dem Play Store, QR-Code in Expo Go scannen.
- **Android (Einsatz am Bett):** lokal gebaute APK, siehe unten.

## Prüfen

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm test            # Unit-Tests (Schmerzsatz, Tipp-Filter, Feldregeln, Skalierung, TapTarget)
npx expo export --platform android   # Bundle baut?
```

## Android-APK bauen (kostenlos, ohne Konto)

Einmalig Android Studio (bringt SDK und JDK mit) installieren, dann:

```bash
npx expo run:android --variant release
```

Die APK liegt danach unter `android/app/build/outputs/apk/release/`. Auf dem Tablet
„Installation aus unbekannten Quellen“ erlauben und die Datei installieren.
`android/` und `ios/` werden generiert und nicht von Hand bearbeitet.

## Aufbau

```
src/app/                 Bildschirme (Expo Router)
  index.tsx              Start
  schmerz.tsx            Schmerzen (Figur vorne + hinten)
  seite/[slot].tsx       eigene Seite eines Feldes
  einstellungen/         pin.tsx, index.tsx, feld/[slot].tsx
src/components/          TapTarget (Tipp-Logik), Stage (Skalierung), Header, YesNo, Tile, BodyFigure …
src/content/             feste Inhalte: Startkacheln, Körperstellen, Symbole
src/pictograms/          Piktogramme aus dem Entwurf (data.ts ist automatisch übertragen)
src/domain/              reine Logik + Tests: composePain, tapFilter, fieldRules
src/services/            db (SQLite), photos (Dateien), speech (expo-speech), pin (SHA-256 + Salt)
src/state/               Zustand-Store und Navigation
src/theme/               Farben, Schrift, Skalierung
```

**Speicher:** Auf iPad/Android liegen Einstellungen, Sätze und Felder in SQLite
(`sprechhilfe.db`), Fotos als JPEG im privaten App-Ordner `photos/`. Nur die
Browser-Vorschau nutzt ersatzweise localStorage (`*.web.ts`-Dateien).

## Stand (06.12.2026)

Fertig: M0–M4 (Start, Sprache, Ja/Nein, Schmerzen vorne/hinten, Rückgängig, PIN,
Einstellungen, Hand links/rechts, Sprechtempo, Stimme, obere Sätze, eigene Felder mit
Satz oder Seite, Fotos/Symbole, Tipp-Filter, Querformat, Vollbild, Bildschirm bleibt an).

Offen: M5 Sicherung (Export/Import), M6 Geräte- und Nutzertest.
