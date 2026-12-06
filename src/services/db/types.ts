import type { TopTileId } from '../../content/startTiles';
import type { Config, Field } from '../../domain/types';

export interface LoadedData {
  config: Config;
  pinHash: string;
  pinSalt: string;
  /** true, solange noch die Start-PIN 1234 gilt */
  pinIsDefault: boolean;
}

export type SettingKey = 'hand' | 'speech_rate' | 'voice_id';

/** Speicher der App. Native: SQLite im App-Speicher. Web-Vorschau: localStorage. */
export interface Repo {
  load(): Promise<LoadedData>;
  setSetting(key: SettingKey, value: string): Promise<void>;
  setTop(id: TopTileId, text: string): Promise<void>;
  saveField(slot: number, field: Field): Promise<void>;
  setPin(hash: string, salt: string): Promise<void>;
}
