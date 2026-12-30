import { create } from 'zustand';
import type { TopTileId } from '../content/startTiles';
import type { Level, Region } from '../content/painPlaces';
import { usedPhotoFiles } from '../domain/fieldRules';
import type { Config, Field, Hand } from '../domain/types';
import { repo } from '../services/db';
import { defaultConfig } from '../services/db/defaults';
import { cleanupPhotos } from '../services/photos';
import { hashPin, newSalt } from '../services/pin';
import { speech } from '../services/speech';

interface Snap {
  sentence: string;
  region: Region | null;
  level: Level | null;
}

interface AppState extends Snap {
  ready: boolean;
  loadError: string | null;
  config: Config;
  pinIsDefault: boolean;
  history: Snap[];
  /** Seite des Startbildschirms: 0 = feste Kacheln + 4 Felder, 1 = weitere 8 Felder */
  startPage: 0 | 1;

  init(): Promise<void>;
  /** Neuer Satz auf dem aktuellen Bildschirm (mit Rückgängig-Verlauf), wird sofort gesprochen. */
  put(text: string, patch?: Partial<Snap>): void;
  /** Bildschirmwechsel: Verlauf und Auswahl zurücksetzen, optional Satz setzen und sprechen. */
  enter(text?: string): void;
  undo(): void;
  speakAgain(): void;
  setStartPage(p: 0 | 1): void;

  setHand(h: Hand): Promise<void>;
  setRate(r: number): Promise<void>;
  setVoice(id: string | null): Promise<void>;
  setTop(id: TopTileId, text: string): void;
  saveField(slot: number, f: Field): Promise<void>;
  checkPin(pin: string): Promise<boolean>;
  changePin(pin: string): Promise<void>;
}

let pinHash = '';
let pinSalt = '';

const applySpeech = (c: Config) => speech.configure({ rate: c.rate, voiceId: c.voiceId });

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  loadError: null,
  config: defaultConfig(),
  pinIsDefault: true,
  sentence: '',
  region: null,
  level: null,
  history: [],
  startPage: 0,

  async init() {
    try {
      const data = await repo.load();
      pinHash = data.pinHash;
      pinSalt = data.pinSalt;
      applySpeech(data.config);
      set({ config: data.config, pinIsDefault: data.pinIsDefault, ready: true, loadError: null });
      cleanupPhotos(usedPhotoFiles(data.config.custom));
    } catch (e) {
      // Ohne Speicher trotzdem bedienbar bleiben (Standardinhalte), Fehler in den Einstellungen anzeigen.
      applySpeech(get().config);
      set({ ready: true, loadError: String(e) });
    }
  },

  put(text, patch) {
    const { sentence, region, level, history } = get();
    const next = [...history, { sentence, region, level }].slice(-30);
    set({ ...patch, sentence: text, history: next });
    speech.speak(text);
  },

  enter(text = '') {
    set({ sentence: text, history: [], region: null, level: null, startPage: 0 });
    if (text) speech.speak(text);
    else speech.stop();
  },

  undo() {
    const h = get().history;
    if (!h.length) return;
    const prev = h[h.length - 1];
    set({ ...prev, history: h.slice(0, -1) });
  },

  speakAgain() {
    speech.speak(get().sentence);
  },

  setStartPage(startPage) {
    set({ startPage });
  },

  async setHand(hand) {
    set({ config: { ...get().config, hand } });
    await repo.setSetting('hand', hand);
  },

  async setRate(rate) {
    const config = { ...get().config, rate };
    set({ config });
    applySpeech(config);
    await repo.setSetting('speech_rate', String(rate));
  },

  async setVoice(voiceId) {
    const config = { ...get().config, voiceId };
    set({ config });
    applySpeech(config);
    await repo.setSetting('voice_id', voiceId ?? '');
  },

  setTop(id, text) {
    const c = get().config;
    set({ config: { ...c, top: { ...c.top, [id]: text } } });
    repo.setTop(id, text).catch(() => {});
  },

  async saveField(slot, f) {
    await repo.saveField(slot, f);
    const c = get().config;
    const custom = c.custom.map((x, i) => (i === slot ? f : x));
    set({ config: { ...c, custom } });
    cleanupPhotos(usedPhotoFiles(custom));
  },

  async checkPin(pin) {
    if (!pinHash) return false;
    return (await hashPin(pin, pinSalt)) === pinHash;
  },

  async changePin(pin) {
    const salt = newSalt();
    const hash = await hashPin(pin, salt);
    await repo.setPin(hash, salt);
    pinHash = hash;
    pinSalt = salt;
    set({ pinIsDefault: false });
  },
}));
