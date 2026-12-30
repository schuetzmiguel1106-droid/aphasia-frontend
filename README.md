# Sprechhilfe

Eine Tablet-App, mit der sich Menschen mit Aphasie ohne Lesen und ohne Sprechen
verständigen können – mit Pflegekräften, Familie und Besuch.

## Was die App macht

- **Antippen statt Sprechen:** Große Bildkacheln stehen für häufige Anliegen wie Durst,
  anders liegen oder Toilette. Ein Tipp, und das Tablet spricht den passenden Satz laut aus
  („Ich habe Durst.“). Der Satz steht zusätzlich groß oben, damit das Gegenüber mitlesen kann.
- **Ja und Nein:** Zwei große, klar unterscheidbare Tasten (Daumen hoch auf Grün,
  Daumen runter auf Hellrot).
- **Schmerzen zeigen:** Eine Körperfigur von vorne und von hinten. Körperstelle antippen,
  Stärke wählen (gar nicht, ein bisschen, stark) – daraus entsteht ein Satz wie
  „Am Bauch tut es weh.“
- **Eigene Felder der Familie:** Zwölf Felder lassen sich frei belegen, jedes mit einem Satz
  und einem Foto oder Symbol. Vier liegen auf Seite 1, acht auf Seite 2. Umgeschaltet wird mit
  einem großen Knopf oben (kein Wischen); die Seite bleibt offen, bis wieder umgeschaltet wird.
- **Ohne Schrift bedienbar:** Alles, was die Person selbst benutzt, funktioniert nur mit
  Bildern, Farben und Sprachausgabe.
- **Für unsichere Hände gemacht:** Ausgelöst wird erst beim Loslassen. Aufliegende Hände,
  mehrere Finger und versehentliche Doppeltipps werden ignoriert. Wichtige Tasten liegen
  auf der Seite der Hand, mit der bedient wird (links oder rechts einstellbar).
- **Einstellungen mit PIN:** Familie und Pflege passen Sätze, Bilder, Sprechtempo, Stimme
  und Handseite an. Die PIN schützt vor versehentlichem Öffnen.
- **Bleibt auf dem Gerät:** Keine Konten, keine Cloud, keine Internetverbindung nötig.
  Alle Daten und Fotos liegen nur auf dem Tablet.
- **Updates aus den Einstellungen (Android):** „Nach Update suchen“ holt eine neue Version
  von GitHub. Nur dieser Knopf geht ins Internet; Daten werden dabei nicht übertragen.

Die App läuft auf iPad und Android-Tablets im Querformat.

## Technik

React Native mit Expo SDK 58, TypeScript, Expo Router, SQLite (`expo-sqlite`),
Sprachausgabe über die Stimmen des Geräts (`expo-speech`). Android-Online-Stimmen (`…-network`)
werden nicht angeboten und nicht gewählt, damit Sätze auf dem Tablet bleiben.

**Kostenfrei:** kein Apple Developer Program, kein TestFlight, kein EAS, keine
kostenpflichtigen Dienste.

## Starten und auf den Geräten testen

### Einmalig vorbereiten (Mac)

1. **Node.js** installieren (LTS-Version, z. B. von nodejs.org).
2. Projekt holen und Pakete installieren:

   ```bash
   git clone <repo-url> && cd aphasia-frontend
   npm install
   ```

3. **Expo-Konto** (kostenlos) anlegen und am Mac anmelden. Expo Go verlangt eine Anmeldung,
   bevor es ein Projekt öffnet:

   ```bash
   npx expo login
   ```

### Entwicklungsserver starten

```bash
npx expo start --lan
```

Im Terminal erscheinen ein **QR-Code** und eine Adresse wie `exp://192.168.x.x:8081`.
Der Server muss laufen, solange auf einem Gerät getestet wird. Änderungen am Code erscheinen
danach sofort auf dem Gerät. Beenden mit `Ctrl+C`.

Nützliche Tasten im Terminal: `r` lädt die App auf allen Geräten neu, `?` zeigt alle Befehle.

### Auf dem iPad testen

1. **Expo Go** aus dem App Store installieren (bzw. aktualisieren – es muss zur Expo-SDK-Version 58 passen).
2. In Expo Go mit **demselben Expo-Konto** anmelden wie am Mac.
3. iPad und Mac ins **selbe WLAN**.
4. Die **Kamera-App** öffnen, auf den QR-Code richten und das Banner antippen.
   Alternativ in Expo Go die Adresse `exp://…:8081` von Hand eingeben.
5. iPad **quer** halten. Der erste Start dauert etwas, weil die App übertragen wird.

Ohne Apple Developer Program läuft die App auf dem iPad nur über Expo Go und nur,
solange der Entwicklungsserver am Mac läuft. Für den Einsatz am Bett ist Android vorgesehen.

### Auf einem Android-Tablet testen

1. **Expo Go** aus dem Play Store installieren und mit demselben Expo-Konto anmelden.
2. Tablet und Mac ins **selbe WLAN**.
3. In Expo Go **„Scan QR code“** wählen und den QR-Code im Terminal scannen.

Per USB geht es auch: USB-Debugging am Tablet einschalten, Tablet anschließen,
dann im laufenden Server die Taste `a` drücken.

### Im Browser durchklicken (ohne Gerät)

```bash
npx expo start --web
```

Gut für einen schnellen Blick auf Layout und Abläufe. Die Browser-Vorschau speichert in
`localStorage` statt in SQLite und nutzt die Stimmen des Browsers – verbindlich ist der Test
auf dem Gerät.

### Was beim Gerätetest prüfen

- **Stimme:** Spricht die App deutsch? Ist das Tempo passend? (Einstellungen → Sprechtempo / Stimme)
- **Bedienung:** Ja/Nein, Kacheln, Schmerzfigur. Lange aufgelegte Hand und schnelle
  Doppeltipps dürfen nichts auslösen.
- **Kamera und Galerie:** Zahnrad → PIN → Feld bearbeiten → Foto aufnehmen / auswählen.
- **Tastatur:** Verdeckt sie beim Tippen eines Satzes das Eingabefeld?
- **Speicher:** App ganz schließen und neu öffnen – sind Felder und Einstellungen noch da?
- **Querformat, Vollbild, Zurück-Taste** (Android: führt zum Start, auf dem Start passiert nichts).

Die Start-PIN ist `1234`. Die App fordert dazu auf, sie in den Einstellungen zu ändern.

### Wenn etwas nicht klappt

| Problem | Lösung |
|---|---|
| Gerät findet den Server nicht | Gleiches WLAN? Gäste-WLANs blockieren Geräte untereinander. Firewall am Mac prüfen. Notfalls `npx expo start --tunnel` (läuft über das Internet, langsamer). |
| „You need to be signed in …“ | `npx expo login` am Mac und in Expo Go mit demselben Konto anmelden. |
| Kein Ton | Lautstärke am Gerät prüfen. Fehlt eine deutsche Stimme: iPad → Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch; Android → Einstellungen → Sprachausgabe → Sprachdaten für Deutsch installieren. |
| „Unable to resolve …“ nach `npm install` | Server beenden und mit leerem Cache neu starten: `npx expo start --lan --clear`. |
| App zeigt alten Stand | Im Terminal `r` drücken oder in Expo Go das Gerät schütteln → „Reload“. |

Hinweis: In Expo Go liegen die Daten der App innerhalb von Expo Go. Wird Expo Go gelöscht,
sind auch die Testdaten weg.

## Prüfen (Code)

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm test            # Unit-Tests (Schmerzsatz, Tipp-Filter, Feldregeln, Skalierung, Versionen, TapTarget)
npx expo export --platform android   # baut das Bundle?
```

## Android-APK bauen und Updates verteilen (kostenlos)

Die APK läuft eigenständig auf dem Tablet – ohne Mac, ohne Expo Go, ohne Internet.

### Einmalig

1. **Android Studio** installieren (bringt Android SDK und Java mit) oder nur die
   Kommandozeilen-Werkzeuge. Erwartet werden JDK 17 und `~/Library/Android/sdk`
   (anders: `JAVA_HOME` bzw. `ANDROID_HOME` setzen).
2. **Signatur-Schlüssel** anlegen. Er liegt außerhalb des Repos unter `~/.sprechhilfe/`:
   `sprechhilfe-release.keystore` und `keystore.properties`
   (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`).

   ```bash
   mkdir -p ~/.sprechhilfe && keytool -genkeypair -v -storetype PKCS12 \
     -keystore ~/.sprechhilfe/sprechhilfe-release.keystore -alias sprechhilfe \
     -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Sprechhilfe, O=Sprechhilfe, C=DE"
   ```

   **Beide Dateien sicher aufbewahren (z. B. Passwort-Manager + USB-Stick).** Android
   installiert ein Update nur, wenn es mit demselben Schlüssel signiert ist. Ist der
   Schlüssel weg, muss die App auf jedem Tablet gelöscht und neu installiert werden –
   dabei gehen die Daten auf dem Tablet verloren.
3. Für das Veröffentlichen: GitHub CLI anmelden (`gh auth login`).

### Neue Version bauen

```bash
scripts/release-android.sh 1.0.1
```

Das Skript setzt die Version in `app.json` (und zählt `versionCode` hoch), prüft den Code
(TypeScript, Lint, Tests), erzeugt `android/`, baut die signierte APK und legt sie unter
`builds/Sprechhilfe-1.0.1.apk` ab. Ohne Versionsnummer baut es die aktuelle Version neu.

### Veröffentlichen

Änderungen committen, dann:

```bash
NOTES="Was ist neu – erscheint in der App" scripts/release-android.sh 1.0.1 --publish
```

Das legt auf GitHub das Release `v1.0.1` mit der APK an. Auf den Tablets:
Einstellungen → **Nach Update suchen** → **Jetzt aktualisieren** → im Android-Fenster
„Aktualisieren“ antippen. Beim ersten Mal fragt Android, ob die Sprechhilfe Apps installieren
darf („Aus dieser Quelle zulassen“). Sätze, Fotos und Einstellungen bleiben erhalten.

Die App fragt `https://api.github.com/repos/<repo>/releases/latest` ab (Repo steht in
`app.json` unter `extra.updates.githubRepo`) und nimmt die erste `.apk` des Releases.
Das Repo muss öffentlich sein.

### Erstinstallation auf einem Tablet

APK auf das Tablet bringen (Mail, Cloud-Ordner, USB oder Download von der GitHub-Release-Seite),
antippen, „Installation aus unbekannten Quellen“ erlauben. Bei angeschlossenem Tablet:
`adb install builds/Sprechhilfe-1.0.1.apk`.

`android/` und `ios/` werden beim Bauen erzeugt und nicht von Hand bearbeitet
(sie stehen in `.gitignore`). Anpassungen am Android-Build (Signatur, nur ARM-Code)
stehen im Config-Plugin `plugins/withReleaseSigning.js`.

## Aufbau

```
src/app/                 Bildschirme (Expo Router)
  index.tsx              Start (Seite 1 und 2)
  schmerz.tsx            Schmerzen (Figur vorne + hinten)
  seite/[slot].tsx       eigene Seite eines Feldes (nur noch für früher angelegte Felder)
  einstellungen/         pin.tsx, index.tsx, feld/[slot].tsx
src/components/          TapTarget (Tipp-Logik), Stage (Skalierung), Header, YesNo, Tile, BodyFigure …
src/content/             feste Inhalte: Startkacheln, Körperstellen, Symbole
src/pictograms/          Piktogramme aus dem Entwurf (data.ts ist automatisch übertragen)
src/domain/              reine Logik + Tests: composePain, tapFilter, fieldRules
src/services/            db (SQLite), photos (Dateien), speech (expo-speech), pin (SHA-256 + Salt), updates (GitHub-Releases)
scripts/                 release-android.sh (APK bauen + veröffentlichen)
plugins/                 withReleaseSigning.js (Signatur der Release-APK)
src/state/               Zustand-Store und Navigation
src/theme/               Farben, Schrift, Skalierung
```

**Speicher:** Auf iPad/Android liegen Einstellungen, Sätze und Felder in SQLite
(`sprechhilfe.db`), Fotos als JPEG im privaten App-Ordner `photos/`. Nur die
Browser-Vorschau nutzt ersatzweise localStorage (`*.web.ts`-Dateien).

## Stand (06.12.2026)

Fertig: M0–M4 (Start, Sprache, Ja/Nein, Schmerzen vorne/hinten, Rückgängig, PIN,
Einstellungen, Hand links/rechts, Sprechtempo, Stimme, obere Sätze, eigene Felder mit
Satz oder Seite, Fotos/Symbole, Tipp-Filter, Querformat, Vollbild, Bildschirm bleibt an),
signierte Android-APK, Updates über GitHub-Releases.

Offen: M5 Sicherung (Export/Import), M6 Geräte- und Nutzertest.
