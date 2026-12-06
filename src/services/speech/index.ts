import { setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import type { SpeechService, Voice } from './SpeechService';

export type { Voice, SpeechService };

const isGerman = (lang: string) => /^de([-_]|$)/i.test(lang);

/** Wählt eine deutsche Stimme: bevorzugt de-DE und „Enhanced“-Qualität. */
export function pickGermanVoice(voices: Voice[]): Voice | null {
  const de = voices.filter((v) => isGerman(v.language));
  const deDE = de.filter((v) => v.language.replace('_', '-').toLowerCase() === 'de-de');
  return deDE.find((v) => v.enhanced) ?? deDE[0] ?? de.find((v) => v.enhanced) ?? de[0] ?? null;
}

class ExpoSpeechService implements SpeechService {
  private rate = 0.85;
  private voiceId: string | null = null;
  private autoVoice: string | null = null;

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
    this.voices()
      .then((vs) => {
        this.autoVoice = pickGermanVoice(vs)?.id ?? null;
      })
      .catch(() => {});
  }

  configure(opts: { rate: number; voiceId: string | null }) {
    this.rate = opts.rate;
    this.voiceId = opts.voiceId;
  }

  speak(text: string) {
    if (!text) return;
    try {
      void Speech.stop().catch(() => {});
      const voice = this.voiceId ?? this.autoVoice ?? undefined;
      Speech.speak(text, { language: 'de-DE', rate: this.rate, ...(voice ? { voice } : {}) });
    } catch {
      // Sprachausgabe darf die Bedienung nie blockieren.
    }
  }

  stop() {
    void Speech.stop().catch(() => {});
  }

  async voices(): Promise<Voice[]> {
    const vs = await Speech.getAvailableVoicesAsync();
    return vs.map((v) => ({
      id: v.identifier,
      name: v.name,
      language: v.language,
      enhanced: v.quality === Speech.VoiceQuality.Enhanced,
    }));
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
