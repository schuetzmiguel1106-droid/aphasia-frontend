export interface Voice {
  id: string;
  name: string;
  language: string;
  enhanced: boolean;
}

export interface SpeechService {
  /** Bricht laufende Ausgabe ab und spricht neu. */
  speak(text: string): void;
  stop(): void;
  /** Nur Stimmen, die auf dem Gerät laufen (keine Online-Stimmen). */
  voices(): Promise<Voice[]>;
  hasGermanVoice(): Promise<boolean>;
  configure(opts: { rate: number; voiceId: string | null }): void;
}
