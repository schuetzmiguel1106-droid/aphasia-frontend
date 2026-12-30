import { TopTileId } from '../../content/startTiles';
import type { Config, Field } from '../../domain/types';
import { DEFAULT_PIN, hashPin, newSalt } from '../pin';
import { defaultConfig } from './defaults';
import type { LoadedData, Repo, SettingKey } from './types';

export type { Repo, LoadedData };

/**
 * Nur für die Browser-Vorschau während der Entwicklung (localStorage).
 * Die echte App auf iPad/Android speichert in SQLite (index.ts).
 */
const KEY = 'sprechhilfe.preview.v1';

interface Stored {
  config: Config;
  pinHash: string;
  pinSalt: string;
  pinIsDefault: boolean;
}

class WebRepo implements Repo {
  private read(): Stored | null {
    try {
      const raw = globalThis.localStorage?.getItem(KEY);
      return raw ? (JSON.parse(raw) as Stored) : null;
    } catch {
      return null;
    }
  }

  private write(s: Stored) {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(s));
  }

  private async ensure(): Promise<Stored> {
    const s = this.read();
    if (s) {
      const d = defaultConfig();
      s.config = { ...d, ...s.config, top: { ...d.top, ...s.config.top }, custom: d.custom.map((f, i) => s.config.custom?.[i] ?? f) };
      return s;
    }
    const salt = newSalt();
    const fresh: Stored = { config: defaultConfig(), pinHash: await hashPin(DEFAULT_PIN, salt), pinSalt: salt, pinIsDefault: true };
    this.write(fresh);
    return fresh;
  }

  async load(): Promise<LoadedData> {
    return this.ensure();
  }

  async setSetting(key: SettingKey, value: string) {
    const s = await this.ensure();
    if (key === 'hand') s.config.hand = value === 'rechts' ? 'rechts' : 'links';
    if (key === 'speech_rate') s.config.rate = Number(value) || 0.85;
    if (key === 'voice_id') s.config.voiceId = value || null;
    this.write(s);
  }

  async setTop(id: TopTileId, text: string) {
    const s = await this.ensure();
    s.config.top[id] = text;
    this.write(s);
  }

  async saveField(slot: number, field: Field) {
    const s = await this.ensure();
    s.config.custom[slot] = field;
    this.write(s);
  }

  async setPin(hash: string, salt: string) {
    const s = await this.ensure();
    Object.assign(s, { pinHash: hash, pinSalt: salt, pinIsDefault: false });
    this.write(s);
  }
}

export const repo: Repo = new WebRepo();
