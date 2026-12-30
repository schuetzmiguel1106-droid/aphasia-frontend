import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';
import { FIELD_COUNT, TOP_IDS, TopTileId } from '../../content/startTiles';
import type { Field, FieldType, Hand, Pic } from '../../domain/types';
import { DEFAULT_PIN, hashPin, newSalt } from '../pin';
import { defaultConfig } from './defaults';
import { MIGRATIONS } from './migrations';
import type { LoadedData, Repo, SettingKey } from './types';

export type { Repo, LoadedData };

type ImgCols = { img_kind: string | null; symbol_id: string | null; file_name: string | null };

const toPic = (r: ImgCols): Pic | null => {
  if (r.img_kind === 'symbol' && r.symbol_id) return { kind: 'symbol', id: r.symbol_id };
  if (r.img_kind === 'photo' && r.file_name) return { kind: 'photo', file: r.file_name };
  return null;
};

const now = () => new Date().toISOString();

async function migrate(db: SQLite.SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    const step = MIGRATIONS[version];
    const next = version + 1;
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.execAsync(step);
      await tx.execAsync(`PRAGMA user_version = ${next}`);
    });
    version = next;
  }
}

/** Erststart: leere Felder, Standardsätze oben, PIN 1234 (gehasht), Hand links, Tempo normal. */
async function seed(db: SQLite.SQLiteDatabase) {
  const has = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM field');
  if (has && has.n > 0) return;
  const d = defaultConfig();
  const salt = newSalt();
  const hash = await hashPin(DEFAULT_PIN, salt);
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (let slot = 0; slot < FIELD_COUNT; slot++) {
      await tx.runAsync('INSERT INTO field (slot, type, text, image_id, updated_at) VALUES (?, ?, ?, NULL, ?)', slot, 'leer', '', now());
    }
    for (const id of TOP_IDS) await tx.runAsync('INSERT INTO top_sentence (tile_id, text) VALUES (?, ?)', id, d.top[id]);
    const settings: [string, string][] = [
      ['hand', d.hand],
      ['speech_rate', String(d.rate)],
      ['pin_hash', hash],
      ['pin_salt', salt],
      ['pin_default', '1'],
    ];
    for (const [k, v] of settings) await tx.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', k, v);
  });
}

class SqliteRepo implements Repo {
  private dbp: Promise<SQLite.SQLiteDatabase> | null = null;

  private db() {
    if (!this.dbp) {
      this.dbp = (async () => {
        const db = await SQLite.openDatabaseAsync('sprechhilfe.db');
        await migrate(db);
        await seed(db);
        return db;
      })();
      this.dbp.catch(() => {
        this.dbp = null;
      });
    }
    return this.dbp;
  }

  async load(): Promise<LoadedData> {
    const db = await this.db();
    const config = defaultConfig();
    const settings = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
    const s = Object.fromEntries(settings.map((r) => [r.key, r.value]));
    if (s.hand === 'links' || s.hand === 'rechts') config.hand = s.hand as Hand;
    const rate = Number(s.speech_rate);
    if (rate > 0) config.rate = rate;
    config.voiceId = s.voice_id || null;

    const tops = await db.getAllAsync<{ tile_id: TopTileId; text: string }>('SELECT tile_id, text FROM top_sentence');
    for (const t of tops) if (TOP_IDS.includes(t.tile_id)) config.top[t.tile_id] = t.text;

    const fields = await db.getAllAsync<{ slot: number; type: FieldType; text: string } & ImgCols>(
      `SELECT f.slot, f.type, f.text, i.kind AS img_kind, i.symbol_id, i.file_name
       FROM field f LEFT JOIN image i ON i.id = f.image_id ORDER BY f.slot`,
    );
    for (const f of fields) {
      if (f.slot < 0 || f.slot >= FIELD_COUNT) continue;
      config.custom[f.slot] = { type: f.type, text: f.text, pic: toPic(f), items: [] };
    }
    const items = await db.getAllAsync<{ slot: number; position: number; text: string } & ImgCols>(
      `SELECT p.slot, p.position, p.text, i.kind AS img_kind, i.symbol_id, i.file_name
       FROM page_item p LEFT JOIN image i ON i.id = p.image_id ORDER BY p.slot, p.position`,
    );
    for (const it of items) config.custom[it.slot]?.items.push({ text: it.text, pic: toPic(it) });

    return {
      config,
      pinHash: s.pin_hash ?? '',
      pinSalt: s.pin_salt ?? '',
      pinIsDefault: s.pin_default === '1',
    };
  }

  async setSetting(key: SettingKey, value: string) {
    const db = await this.db();
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
  }

  async setTop(id: TopTileId, text: string) {
    const db = await this.db();
    await db.runAsync('INSERT OR REPLACE INTO top_sentence (tile_id, text) VALUES (?, ?)', id, text);
  }

  async setPin(hash: string, salt: string) {
    const db = await this.db();
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'pin_hash', hash);
      await tx.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'pin_salt', salt);
      await tx.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', 'pin_default', '0');
    });
  }

  /** Speichert ein Feld inklusive Seite in einer Transaktion: alles oder nichts. */
  async saveField(slot: number, field: Field) {
    const db = await this.db();
    await db.withExclusiveTransactionAsync(async (tx) => {
      const old = await tx.getAllAsync<{ image_id: string }>(
        `SELECT image_id FROM field WHERE slot = ? AND image_id IS NOT NULL
         UNION SELECT image_id FROM page_item WHERE slot = ? AND image_id IS NOT NULL`,
        slot,
        slot,
      );
      await tx.runAsync('DELETE FROM page_item WHERE slot = ?', slot);
      await tx.runAsync('UPDATE field SET image_id = NULL WHERE slot = ?', slot);
      for (const o of old) await tx.runAsync('DELETE FROM image WHERE id = ?', o.image_id);

      const insertPic = async (p: Pic | null): Promise<string | null> => {
        if (!p) return null;
        const id = Crypto.randomUUID();
        await tx.runAsync(
          'INSERT INTO image (id, kind, symbol_id, file_name, created_at) VALUES (?, ?, ?, ?, ?)',
          id,
          p.kind,
          p.kind === 'symbol' ? p.id : null,
          p.kind === 'photo' ? p.file : null,
          now(),
        );
        return id;
      };

      const fieldImg = await insertPic(field.pic);
      await tx.runAsync(
        'INSERT OR REPLACE INTO field (slot, type, text, image_id, updated_at) VALUES (?, ?, ?, ?, ?)',
        slot,
        field.type,
        field.text,
        fieldImg,
        now(),
      );
      for (let pos = 0; pos < field.items.length && pos < 8; pos++) {
        const it = field.items[pos];
        const img = await insertPic(it.pic);
        await tx.runAsync('INSERT INTO page_item (slot, position, text, image_id) VALUES (?, ?, ?, ?)', slot, pos, it.text, img);
      }
    });
  }
}

export const repo: Repo = new SqliteRepo();
