/**
 * Migrationsschritte. Index + 1 = PRAGMA user_version nach dem Schritt.
 * Neue Schritte nur anhängen, nie bestehende ändern.
 */
export const MIGRATIONS: string[] = [
  `
  CREATE TABLE settings (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  CREATE TABLE image (
    id         TEXT PRIMARY KEY NOT NULL,
    kind       TEXT NOT NULL CHECK (kind IN ('photo', 'symbol')),
    symbol_id  TEXT,
    file_name  TEXT,
    created_at TEXT NOT NULL
  );
  CREATE TABLE field (
    slot       INTEGER PRIMARY KEY NOT NULL CHECK (slot BETWEEN 0 AND 3),
    type       TEXT NOT NULL CHECK (type IN ('leer', 'satz', 'seite')),
    text       TEXT NOT NULL DEFAULT '',
    image_id   TEXT REFERENCES image(id),
    updated_at TEXT NOT NULL
  );
  CREATE TABLE page_item (
    id        INTEGER PRIMARY KEY,
    slot      INTEGER NOT NULL REFERENCES field(slot) ON DELETE CASCADE,
    position  INTEGER NOT NULL CHECK (position BETWEEN 0 AND 7),
    text      TEXT NOT NULL,
    image_id  TEXT REFERENCES image(id),
    UNIQUE (slot, position)
  );
  CREATE TABLE top_sentence (
    tile_id TEXT PRIMARY KEY NOT NULL CHECK (tile_id IN ('durst', 'lage', 'toilette')),
    text    TEXT NOT NULL
  );
  `,
  // v2: 12 statt 4 eigene Felder. SQLite kann CHECK nicht ändern, deshalb Tabellen neu anlegen und Daten übernehmen.
  // Zusätzliche Felder fehlen hier bewusst: ohne Zeile gilt ein Feld als leer, und der Erststart legt sie an.
  `
  CREATE TABLE page_item_old AS SELECT id, slot, position, text, image_id FROM page_item;
  DROP TABLE page_item;
  CREATE TABLE field_new (
    slot       INTEGER PRIMARY KEY NOT NULL CHECK (slot BETWEEN 0 AND 11),
    type       TEXT NOT NULL CHECK (type IN ('leer', 'satz', 'seite')),
    text       TEXT NOT NULL DEFAULT '',
    image_id   TEXT REFERENCES image(id),
    updated_at TEXT NOT NULL
  );
  INSERT INTO field_new (slot, type, text, image_id, updated_at) SELECT slot, type, text, image_id, updated_at FROM field;
  DROP TABLE field;
  ALTER TABLE field_new RENAME TO field;
  CREATE TABLE page_item (
    id        INTEGER PRIMARY KEY,
    slot      INTEGER NOT NULL REFERENCES field(slot) ON DELETE CASCADE,
    position  INTEGER NOT NULL CHECK (position BETWEEN 0 AND 7),
    text      TEXT NOT NULL,
    image_id  TEXT REFERENCES image(id),
    UNIQUE (slot, position)
  );
  INSERT INTO page_item (id, slot, position, text, image_id) SELECT id, slot, position, text, image_id FROM page_item_old;
  DROP TABLE page_item_old;
  `,
];
