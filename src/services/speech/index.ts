import { setAudioModeAsync } from 'expo-audio';
import { requireNativeModule } from 'expo';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import type { SpeechService, Voice } from './SpeechService';
import { isGerman, mayUseInternet, pickGermanVoice } from './voices';

export type { Voice, SpeechService };

/** expo-speech versteht auf Android nur den Sprachcode ohne Region und nähme sonst die Systemsprache. */
const LANGUAGE = Platform.OS === 'android' ? 'de' : 'de-DE';

type SpeakOptions = { language: string; rate: number; voice?: string };

/**
 * iOS: direkt über das native Modul, weil Speech.speak() einen Fehler nicht an uns weitergibt.
 * iOS listet manchmal Stimmen auf, die es dann nicht laden kann („Cannot find voice with identifier …“).
 */
let nextId = 1;
const speakIos = (text: string, options: SpeakOptions): Promise<void> =>
  requireNativeModule<{ speak(id: string, text: string, o: SpeakOptions): Promise<void> }>('ExpoSpeech').speak(
    `sprechhilfe-${nextId++}`,
    text,
    options,
  );

export class ExpoSpeechService implements SpeechService {
  private rate = 0.85;
  private voiceId: string | null = null;
  private autoVoice: string | null = null;
  /** Stimmen, die das Gerät auflistet, aber nicht laden kann */
  private broken = new Set<string>();
  /** Zählt Ausgaben, damit ein zweiter Versuch keinen neueren Satz überlagert */
  private turn = 0;
  /** Fertig, sobald die Stimmen des Geräts bekannt sind */
  private ready: Promise<void>;
  private isReady = false;

  constructor() {
    // iOS: Ohne eigene Audio-Einstellung behandelt das System die Sprachausgabe wie einen
    // Spielton und schaltet sie im Stumm-Modus ab. Die Stimme muss aber immer hörbar sein.
    if (Platform.OS !== 'web') {
      setAudioModeAsync({
        playsInSilentMode: true,
        interruptionMode: 'duckOthers',
        allowsRecording: false,
        shouldPlayInBackground: false,
      }).catch(() => {});
    }
    // Deutsche Stimme einmal ermitteln; Fehler sind unkritisch (dann Systemstimme mit de-DE).
    this.ready = this.voices()
      .then((vs) => {
        this.autoVoice = pickGermanVoice(vs)?.id ?? null;
      })
      .catch(() => {})
      .then(() => {
        this.isReady = true;
      });
  }

  configure(opts: { rate: number; voiceId: string | null }) {
    this.rate = opts.rate;
    this.voiceId = opts.voiceId;
  }

  speak(text: string) {
    if (!text) return;
    const turn = ++this.turn;
    if (Platform.OS === 'android' && !this.isReady) {
      // Kurz nach dem Start: erst die Gerätestimme kennen, sonst könnte Android eine Online-Stimme nehmen.
      void this.ready.then(() => {
        if (turn === this.turn) this.speak(text);
      });
      return;
    }
    try {
      void Speech.stop().catch(() => {});
      const voice = [this.voiceId, this.autoVoice].find((v) => v && !this.broken.has(v) && !(Platform.OS === 'android' && mayUseInternet(v)));
      const base: SpeakOptions = { language: LANGUAGE, rate: this.rate };
      const options = voice ? { ...base, voice } : base;
      if (Platform.OS !== 'ios') {
        Speech.speak(text, options);
        return;
      }
      speakIos(text, options).catch(() => {
        if (!voice) return;
        // Stimme nicht ladbar: merken und den Satz sofort mit der nächsten bzw. der deutschen Standardstimme sprechen.
        this.broken.add(voice);
        if (turn === this.turn) this.speak(text);
      });
    } catch {
      // Sprachausgabe darf die Bedienung nie blockieren.
    }
  }

  stop() {
    this.turn++;
    void Speech.stop().catch(() => {});
  }

  async voices(): Promise<Voice[]> {
    const vs = await Speech.getAvailableVoicesAsync();
    const all = vs.map((v) => ({
      id: v.identifier,
      name: v.name,
      language: v.language,
      enhanced: v.quality === Speech.VoiceQuality.Enhanced,
    }));
    return Platform.OS === 'android' ? all.filter((v) => !mayUseInternet(v.id)) : all;
  }

  async hasGermanVoice() {
    try {
      return (await this.voices()).some((v) => isGerman(v.language));
    } catch {
      return false;
    }
  }
}

export const speech: SpeechService = new ExpoSpeechService();
