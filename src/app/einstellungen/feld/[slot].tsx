import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PicView } from '../../../components/PicView';
import { Row, s, SButton, Section, Seg } from '../../../components/SettingsUi';
import { TapTarget } from '../../../components/TapTarget';
import { FIELD_COUNT, MAX_ITEMS, PAGE1_FIELDS, SYMBOLS } from '../../../content/startTiles';
import { finalizeDraft } from '../../../domain/fieldRules';
import type { Field, FieldType, Pic } from '../../../domain/types';
import { Pictogram } from '../../../pictograms';
import { PhotoSource, takePhoto } from '../../../services/photos';
import { speech } from '../../../services/speech';
import { useApp } from '../../../state/appStore';
import { goSettings } from '../../../state/nav';
import { C, FONT } from '../../../theme';

/** 'field' = Bild/Satz des Feldes selbst, sonst Index eines Satzes der Seite */
type Target = 'field' | number;

const clone = (f: Field): Field => ({ ...f, items: f.items.map((it) => ({ ...it })) });

function PicEditor({
  pic,
  target,
  onPhoto,
  onSymbol,
  onClear,
}: {
  pic: Pic | null;
  target: string;
  onPhoto: (src: PhotoSource) => void;
  onSymbol: () => void;
  onClear: () => void;
}) {
  return (
    <View style={st.pice}>
      <View style={st.picbox}>
        {pic ? <PicView pic={pic} size={100} fill /> : <Text style={st.nopic}>Kein Bild</Text>}
      </View>
      <View style={st.picbtns}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <SButton title="Foto aufnehmen" testID={`photo-camera-${target}`} onPress={() => onPhoto('camera')} />
          <SButton title="Foto auswählen" testID={`photo-library-${target}`} onPress={() => onPhoto('library')} />
        </View>
        <SButton title="Symbol wählen" testID={`symbol-${target}`} onPress={onSymbol} />
        {pic ? <SButton title="Bild entfernen" danger testID={`clear-${target}`} onPress={onClear} /> : null}
      </View>
    </View>
  );
}

export default function EditField() {
  const insets = useSafeAreaInsets();
  const { slot } = useLocalSearchParams<{ slot: string }>();
  const idx = Math.max(0, Math.min(FIELD_COUNT - 1, Number(slot) || 0));
  const saveField = useApp((x) => x.saveField);
  const [draft, setDraft] = useState<Field>(() => clone(useApp.getState().config.custom[idx]));
  // „Eigene Seite“ gibt es nur noch für Felder, die schon so angelegt sind.
  const [hadPage] = useState(draft.type === 'seite');
  const [msg, setMsg] = useState('');
  const [picker, setPicker] = useState<Target | null>(null);
  const [saving, setSaving] = useState(false);

  const update = (fn: (d: Field) => void) => {
    setMsg('');
    setDraft((d) => {
      const n = clone(d);
      fn(n);
      return n;
    });
  };

  const setPic = (t: Target, pic: Pic | null) =>
    update((d) => {
      if (t === 'field') d.pic = pic;
      else if (d.items[t]) d.items[t].pic = pic;
    });

  const photo = async (t: Target, src: PhotoSource) => {
    setMsg('');
    const r = await takePhoto(src);
    if (r.ok) setPic(t, { kind: 'photo', file: r.file });
    else if (r.reason === 'permission') setMsg('Kein Zugriff auf die Kamera. Bitte in den Geräte-Einstellungen erlauben.');
    else if (r.reason === 'error') setMsg('Das Bild konnte nicht geladen werden.');
  };

  const setType = (t: FieldType) =>
    update((d) => {
      d.type = t;
      if (t === 'seite' && d.items.length === 0) d.items.push({ text: '', pic: null });
    });

  const save = async () => {
    const r = finalizeDraft(draft);
    if (!r.ok) {
      setMsg(r.message);
      if (draft.type === 'seite' && draft.items.length === 0) update((d) => d.items.push({ text: '', pic: null }));
      return;
    }
    setSaving(true);
    try {
      await saveField(idx, r.field);
      goSettings('/einstellungen');
    } catch {
      setMsg('Speichern hat nicht geklappt. Ist der Speicher voll?');
      setSaving(false);
    }
  };

  const place = idx < PAGE1_FIELDS ? 'Seite 1, untere Reihe' : idx < PAGE1_FIELDS + 4 ? 'Seite 2, obere Reihe' : 'Seite 2, untere Reihe';

  const editor = (t: Target, pic: Pic | null) => (
    <PicEditor
      pic={pic}
      target={String(t)}
      onPhoto={(src) => void photo(t, src)}
      onSymbol={() => setPicker(t)}
      onClear={() => setPic(t, null)}
    />
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={[st.screen, { paddingTop: insets.top + 20, paddingLeft: insets.left + 24, paddingRight: insets.right + 24 }]}>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Feld {idx + 1} bearbeiten</Text>
          <Text style={s.sub}>
            {place}, {(idx % 4) + 1}. Feld von links
          </Text>
        </View>
        <View style={st.actions}>
          {msg ? <Text style={[s.err, { maxWidth: 360 }]} testID="edit-msg">{msg}</Text> : null}
          <SButton title="Abbrechen" big testID="edit-cancel" onPress={() => goSettings('/einstellungen')} />
          <SButton title={saving ? 'Speichert …' : 'Speichern'} big primary testID="edit-save" onPress={() => void (saving ? null : save())} />
        </View>
      </View>

      <ScrollView contentContainerStyle={[st.body, { paddingBottom: insets.bottom + 30 }]} keyboardShouldPersistTaps="handled">
        <Section title="Was soll das Feld tun?">
          <Seg<FieldType>
            testID="type"
            value={draft.type}
            options={[
              { value: 'leer', label: 'Leer lassen' },
              { value: 'satz', label: 'Einen Satz sprechen' },
              ...(hadPage ? [{ value: 'seite' as const, label: 'Eigene Seite öffnen' }] : []),
            ]}
            onChange={setType}
          />
        </Section>

        {draft.type === 'leer' ? <Section hint="Das Feld bleibt grau und hat keine Funktion." /> : null}

        {draft.type === 'satz' ? (
          <Section title="Satz">
            <Row>
              <TextInput
                style={s.input}
                value={draft.text}
                onChangeText={(v) => update((d) => (d.text = v))}
                placeholder="z. B. Bitte geben Sie mir meine Brille."
                placeholderTextColor={C.muted}
                testID="field-text"
              />
              <SButton title="Probe hören" onPress={() => speech.speak(draft.text)} />
            </Row>
            <Text style={[s.h2, { marginTop: 18 }]}>Bild</Text>
            <Text style={s.p}>Am besten ein Foto vom echten Gegenstand oder der Person.</Text>
            {editor('field', draft.pic)}
          </Section>
        ) : null}

        {draft.type === 'seite' ? (
          <>
            <Section title="Feld auf dem Startbildschirm" hint="Dieses Bild öffnet die Seite. Optional sagt die App beim Öffnen einen Satz.">
              {editor('field', draft.pic)}
              <Row>
                <TextInput
                  style={s.input}
                  value={draft.text}
                  onChangeText={(v) => update((d) => (d.text = v))}
                  placeholder="Satz beim Öffnen (optional), z. B. Ich möchte etwas essen."
                  placeholderTextColor={C.muted}
                  testID="field-text"
                />
                <SButton title="Probe hören" onPress={() => speech.speak(draft.text)} />
              </Row>
            </Section>
            <Section
              title={`Sätze auf der Seite (${draft.items.length} von ${MAX_ITEMS})`}
              hint="Nach dem Antippen eines Satzes kehrt die App von selbst zum Startbildschirm zurück. Der Satz steht dann oben und kann wiederholt werden."
            >
              {draft.items.map((it, k) => (
                <View key={k} style={st.item}>
                  <Text style={st.inum}>{k + 1}</Text>
                  {editor(k, it.pic)}
                  <View style={st.icol}>
                    <TextInput
                      style={[s.input, { flex: 0, width: '100%' }]}
                      value={it.text}
                      onChangeText={(v) => update((d) => (d.items[k].text = v))}
                      placeholder={`Satz ${k + 1}`}
                      placeholderTextColor={C.muted}
                      testID={`item-text-${k}`}
                    />
                    <Row>
                      <SButton title="Probe hören" onPress={() => speech.speak(it.text)} />
                      <SButton title="Satz entfernen" danger testID={`item-del-${k}`} onPress={() => update((d) => void d.items.splice(k, 1))} />
                    </Row>
                  </View>
                </View>
              ))}
              {draft.items.length < MAX_ITEMS ? (
                <Row>
                  <SButton title="+ Satz hinzufügen" testID="item-add" onPress={() => update((d) => void d.items.push({ text: '', pic: null }))} />
                </Row>
              ) : null}
            </Section>
          </>
        ) : null}
      </ScrollView>

      <Modal visible={picker !== null} transparent animationType="none" onRequestClose={() => setPicker(null)} supportedOrientations={['landscape']}>
        <View style={st.overlay}>
          <View style={st.panel}>
            <View style={s.head}>
              <Text style={s.title}>Symbol wählen</Text>
              <SButton title="Schließen" big testID="symbol-close" onPress={() => setPicker(null)} />
            </View>
            <ScrollView contentContainerStyle={st.sgrid}>
              {SYMBOLS.map((id) => (
                <TapTarget
                  key={id}
                  relaxed
                  label={id}
                  testID={`sym-${id}`}
                  pressedStyle={{ opacity: 0.6 }}
                  onTap={() => {
                    if (picker !== null) setPic(picker, { kind: 'symbol', id });
                    setPicker(null);
                  }}
                  style={st.symb}
                >
                  <Pictogram id={id} size={90} />
                </TapTarget>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  body: { gap: 16 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pice: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  picbox: {
    width: 120,
    height: 120,
    borderRadius: 16,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: C.btnBorder,
    backgroundColor: '#F7F9FB',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  nopic: { fontFamily: FONT.regular, fontSize: 15, color: C.muted },
  picbtns: { gap: 8, alignItems: 'flex-start' },
  item: { flexDirection: 'row', gap: 16, alignItems: 'center', paddingVertical: 14, borderTopWidth: 2, borderTopColor: '#EEF1F4' },
  inum: { width: 30, fontFamily: FONT.bold, fontSize: 22, color: C.muted },
  icol: { flex: 1, minWidth: 0, gap: 4 },
  overlay: { flex: 1, backgroundColor: 'rgba(19,32,44,0.55)', alignItems: 'center', justifyContent: 'center' },
  panel: { backgroundColor: C.white, borderRadius: 24, padding: 24, width: '94%', maxWidth: 1020, maxHeight: '92%' },
  sgrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  symb: {
    width: 110,
    height: 110,
    borderWidth: 3,
    borderColor: C.line,
    borderRadius: 16,
    backgroundColor: '#F7F9FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
