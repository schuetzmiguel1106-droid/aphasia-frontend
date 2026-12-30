import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PicView } from '../../components/PicView';
import { Row, s, SButton, Section, Seg } from '../../components/SettingsUi';
import { TapTarget } from '../../components/TapTarget';
import { PAGE1_FIELDS, SLOT_COLORS, SPEECH_RATES, START_TILES, TOP_IDS } from '../../content/startTiles';
import { fieldUsable, isValidPin } from '../../domain/fieldRules';
import type { Field, Hand } from '../../domain/types';
import { Pictogram } from '../../pictograms';
import { speech, Voice } from '../../services/speech';
import { checkForUpdate, currentVersion, downloadAndInstall, UpdateInfo, updatesSupported } from '../../services/updates';
import { useApp } from '../../state/appStore';
import { goSettings, goStart } from '../../state/nav';
import { C, FONT } from '../../theme';

const isGerman = (v: Voice) => /^de([-_]|$)/i.test(v.language);

const FIELD_ROWS = [
  { title: 'Seite 1, untere Reihe', from: 0 },
  { title: 'Seite 2, obere Reihe', from: PAGE1_FIELDS },
  { title: 'Seite 2, untere Reihe', from: PAGE1_FIELDS + 4 },
];

function FieldCard({ f, i }: { f: Field; i: number }) {
  const used = fieldUsable(f);
  const [bg, bd] = SLOT_COLORS[i];
  const n = f.items.filter((x) => x.text.trim()).length;
  const typeLabel = !used ? 'Leer (graues Feld)' : f.type === 'satz' ? 'Spricht einen Satz' : `Öffnet eigene Seite · ${n} ${n === 1 ? 'Satz' : 'Sätze'}`;
  return (
    <TapTarget
      relaxed
      label={`Feld ${i + 1} bearbeiten`}
      testID={`edit-field-${i}`}
      onTap={() => goSettings(`/einstellungen/feld/${i}`)}
      pressedStyle={{ opacity: 0.7 }}
      style={st.card}
    >
      <View style={[st.prev, { backgroundColor: used ? bg : C.dummyBg, borderColor: used ? bd : C.dummyBorder }]}>
        {used ? <PicView pic={f.pic} size={104} fallbackText={f.type === 'satz' ? f.text : 'Seite'} textSize={17} /> : null}
      </View>
      <Text style={st.ct}>Feld {i + 1}</Text>
      <Text style={st.cs}>{typeLabel}</Text>
      <Text style={st.ctext} numberOfLines={1}>
        {used ? f.text : ''}
      </Text>
      <Text style={st.cedit}>Bearbeiten ›</Text>
    </TapTarget>
  );
}

type UpdState =
  | { k: 'idle' }
  | { k: 'busy'; text: string }
  | { k: 'msg'; text: string; err?: boolean }
  | { k: 'available'; info: UpdateInfo };

const mb = (bytes: number) => `${Math.round(bytes / 1024 / 1024)} MB`;

function UpdateSection() {
  const [st8, setSt8] = useState<UpdState>({ k: 'idle' });
  const supported = updatesSupported();

  const check = async () => {
    setSt8({ k: 'busy', text: 'Suche nach Updates …' });
    try {
      const r = await checkForUpdate();
      if (r.kind === 'available') setSt8({ k: 'available', info: r.info });
      else setSt8({ k: 'msg', text: 'Die App ist auf dem neuesten Stand.' });
    } catch {
      setSt8({ k: 'msg', text: 'Keine Verbindung. Bitte WLAN prüfen und noch einmal versuchen.', err: true });
    }
  };

  const install = async (info: UpdateInfo) => {
    setSt8({ k: 'busy', text: `Version ${info.version} wird geladen (${mb(info.sizeBytes)}) …` });
    try {
      await downloadAndInstall(info);
      setSt8({ k: 'msg', text: 'Bitte im folgenden Fenster „Installieren“ bzw. „Aktualisieren“ antippen. Sätze, Fotos und Einstellungen bleiben erhalten.' });
    } catch (e) {
      setSt8({ k: 'msg', text: e instanceof Error && e.message ? e.message : 'Das Update konnte nicht geladen werden.', err: true });
    }
  };

  return (
    <Section
      title="App-Version und Updates"
      hint={
        supported
          ? 'Sucht nur auf Knopfdruck im Internet nach einer neuen Version. Sätze, Fotos und Einstellungen bleiben beim Update erhalten.'
          : 'Updates aus der App gibt es nur für die installierte Android-App (nicht in Expo Go und nicht im Browser).'
      }
    >
      <Row>
        <Text style={s.label}>Version {currentVersion()}</Text>
        {supported && st8.k !== 'busy' ? <SButton title="Nach Update suchen" testID="update-check" onPress={() => void check()} /> : null}
        {st8.k === 'busy' ? <Text style={st.note}>{st8.text}</Text> : null}
        {st8.k === 'msg' ? <Text style={[st.note, st8.err ? s.err : s.msg]}>{st8.text}</Text> : null}
      </Row>
      {st8.k === 'available' ? (
        <>
          <Text style={s.msg}>Neue Version {st8.info.version} verfügbar ({mb(st8.info.sizeBytes)}).</Text>
          {st8.info.notes ? <Text style={[s.p, { marginTop: 6 }]}>{st8.info.notes}</Text> : null}
          <Row>
            <SButton title="Jetzt aktualisieren" primary testID="update-install" onPress={() => void install(st8.info)} />
          </Row>
        </>
      ) : null}
    </Section>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const config = useApp((x) => x.config);
  const pinIsDefault = useApp((x) => x.pinIsDefault);
  const loadError = useApp((x) => x.loadError);
  const { setHand, setRate, setVoice, setTop, changePin } = useApp.getState();

  const [newPin, setNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState<{ text: string; err: boolean } | null>(null);
  const [voices, setVoices] = useState<Voice[] | null>(null);

  useEffect(() => {
    speech
      .voices()
      .then((vs) => setVoices(vs.filter(isGerman)))
      .catch(() => setVoices([]));
  }, []);

  const savePin = async () => {
    if (!isValidPin(newPin)) {
      setPinMsg({ text: 'Die PIN muss aus 4 Ziffern bestehen.', err: true });
      return;
    }
    try {
      await changePin(newPin);
      setNewPin('');
      setPinMsg({ text: 'Neue PIN gespeichert.', err: false });
    } catch {
      setPinMsg({ text: 'Die PIN konnte nicht gespeichert werden.', err: true });
    }
  };

  const voiceOptions = [{ value: '', label: 'Automatisch' }, ...(voices ?? []).slice(0, 6).map((v) => ({ value: v.id, label: v.name }))];

  return (
    <KeyboardAvoidingView behavior="padding" style={[st.screen, { paddingTop: insets.top + 20, paddingLeft: insets.left + 24, paddingRight: insets.right + 24 }]}>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Einstellungen</Text>
          <Text style={s.sub}>Für Familie und Pflege. Änderungen werden sofort auf diesem Tablet gespeichert.</Text>
        </View>
        <SButton title="Fertig" big primary testID="settings-done" onPress={() => goStart('')} />
      </View>
      <ScrollView contentContainerStyle={[st.body, { paddingBottom: insets.bottom + 30 }]} keyboardShouldPersistTaps="handled">
        {loadError ? (
          <Section title="Speicher-Fehler" hint={`Die gespeicherten Daten konnten nicht geladen werden. Die App läuft mit Standardinhalten. (${loadError})`} />
        ) : null}
        {pinIsDefault ? (
          <Section title="Bitte eine eigene PIN festlegen" hint="Es gilt noch die Start-PIN 1234. Unten unter „PIN ändern“ eine eigene PIN eingeben." />
        ) : null}

        <Section
          title="Eigene Felder auf dem Startbildschirm"
          hint="Jedes Feld spricht einen Satz. Seite 2 erscheint über den gelben Knopf oben auf dem Startbildschirm und bleibt offen, bis wieder umgeschaltet wird. Bitte immer ein Bild hinzufügen – am besten ein Foto –, weil die Nutzerin nicht lesen kann."
        >
          {FIELD_ROWS.map(({ title, from }) => (
            <View key={from} style={st.group}>
              <Text style={st.gt}>{title}</Text>
              <View style={st.cards}>
                {config.custom.slice(from, from + 4).map((f, k) => (
                  <FieldCard key={from + k} f={f} i={from + k} />
                ))}
              </View>
            </View>
          ))}
        </Section>

        <Section title="Bedienung">
          <Row>
            <Text style={s.label}>Bewegliche Hand</Text>
            <Seg<Hand>
              testID="hand"
              value={config.hand}
              options={[
                { value: 'links', label: 'Links' },
                { value: 'rechts', label: 'Rechts' },
              ]}
              onChange={(h) => void setHand(h)}
            />
          </Row>
          <Row>
            <Text style={s.label}>Sprechtempo</Text>
            <Seg<number>
              testID="rate"
              value={config.rate}
              options={SPEECH_RATES}
              onChange={(r) => {
                void setRate(r).then(() => speech.speak('So klingt die Stimme.'));
              }}
            />
            <SButton title="Probe hören" onPress={() => speech.speak('So klingt die Stimme.')} />
          </Row>
          <Row>
            <Text style={s.label}>Stimme</Text>
            {voices === null ? (
              <Text style={st.note}>Stimmen werden gesucht …</Text>
            ) : voices.length === 0 ? (
              <Text style={[st.note, { color: C.danger }]}>
                Keine deutsche Stimme auf dem Gerät gefunden. iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch.
                Android: Einstellungen → Sprachausgabe → Sprachdaten für Deutsch installieren.
              </Text>
            ) : (
              <Seg<string> testID="voice" value={voiceOptions.some((o) => o.value === config.voiceId) ? config.voiceId! : ''} options={voiceOptions} onChange={(v) => void setVoice(v || null)} />
            )}
          </Row>
        </Section>

        <Section title="Sätze der oberen Reihe" hint="Die Bilder bleiben gleich, nur der gesprochene Satz ändert sich. Schmerzen bildet seine Sätze selbst.">
          {TOP_IDS.map((id) => {
            const t = START_TILES.find((x) => x.id === id)!;
            return (
              <Row key={id}>
                <View style={[st.icon, { backgroundColor: t.bg }]}>
                  <Pictogram id={id} size={54} />
                </View>
                <TextInput
                  style={s.input}
                  value={config.top[id]}
                  onChangeText={(v) => setTop(id, v)}
                  autoCorrect={false}
                  testID={`top-${id}`}
                />
                <SButton title="Probe hören" onPress={() => speech.speak(config.top[id] || t.say)} />
              </Row>
            );
          })}
        </Section>

        <Section title="PIN ändern">
          <Row>
            <TextInput
              style={[s.input, { flex: 0, width: 300 }]}
              value={newPin}
              onChangeText={(v) => setNewPin(v.replace(/[^0-9]/g, '').slice(0, 4))}
              keyboardType="number-pad"
              maxLength={4}
              placeholder="Neue PIN (4 Ziffern)"
              placeholderTextColor={C.muted}
              testID="new-pin"
            />
            <SButton title="Speichern" testID="pin-save" onPress={() => void savePin()} />
            {pinMsg ? <Text style={pinMsg.err ? s.err : s.msg}>{pinMsg.text}</Text> : null}
          </Row>
        </Section>

        <UpdateSection />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  body: { gap: 16 },
  group: { marginBottom: 18, gap: 8 },
  gt: { fontFamily: FONT.bold, fontSize: 18, color: C.ink },
  cards: { flexDirection: 'row', gap: 14 },
  card: {
    flex: 1,
    minWidth: 0,
    borderWidth: 3,
    borderColor: C.line,
    borderRadius: 18,
    backgroundColor: '#F7F9FB',
    padding: 12,
    gap: 6,
  },
  prev: { height: 130, borderRadius: 14, borderWidth: 3, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ct: { fontFamily: FONT.bold, fontSize: 18, color: C.ink },
  cs: { fontFamily: FONT.regular, fontSize: 15, color: C.muted },
  ctext: { fontFamily: FONT.regular, fontSize: 16, color: C.ink, minHeight: 21 },
  cedit: { fontFamily: FONT.bold, fontSize: 16, color: C.blue },
  icon: { width: 64, height: 64, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  note: { fontFamily: FONT.regular, fontSize: 16, color: C.muted, flex: 1, minWidth: 300 },
});
