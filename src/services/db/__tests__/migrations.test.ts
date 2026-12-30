import { DatabaseSync } from 'node:sqlite';
import { MIGRATIONS } from '../migrations';

const open = () => {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  return db;
};

describe('Migration auf 12 Felder', () => {
  it('behält Felder, Seiten-Sätze und Bilder und erlaubt die Plätze 4–11', () => {
    const db = open();
    db.exec(MIGRATIONS[0]);
    db.exec(`
      INSERT INTO image VALUES ('b1', 'photo', NULL, 'a.jpg', 'x'), ('b2', 'symbol', 'durst', NULL, 'x');
      INSERT INTO field VALUES (0, 'satz', 'Brille bitte.', 'b1', 'x'), (1, 'seite', 'Essen', NULL, 'x'), (2, 'leer', '', NULL, 'x'), (3, 'leer', '', NULL, 'x');
      INSERT INTO page_item (slot, position, text, image_id) VALUES (1, 0, 'Tee', 'b2'), (1, 1, 'Suppe', NULL);
    `);
    const fields = db.prepare('SELECT * FROM field ORDER BY slot').all();
    const items = db.prepare('SELECT * FROM page_item ORDER BY id').all();
    expect(() => db.exec("INSERT INTO field VALUES (4, 'leer', '', NULL, 'x')")).toThrow();

    db.exec(`BEGIN; ${MIGRATIONS[1]} COMMIT;`);

    expect(db.prepare('SELECT * FROM field ORDER BY slot').all()).toEqual(fields);
    expect(db.prepare('SELECT * FROM page_item ORDER BY id').all()).toEqual(items);
    expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
    db.exec("INSERT INTO field VALUES (11, 'satz', 'Neu', NULL, 'x')");
    db.exec("INSERT INTO page_item (slot, position, text) VALUES (11, 0, 'a')");
    db.exec('DELETE FROM field WHERE slot = 11');
    expect(db.prepare('SELECT COUNT(*) AS n FROM page_item WHERE slot = 11').get()).toEqual({ n: 0 });
    expect(() => db.exec("INSERT INTO field VALUES (12, 'leer', '', NULL, 'x')")).toThrow();
  });

  it('Neuinstallation: danach ist field leer, damit der Erststart die Standardwerte anlegt', () => {
    const db = open();
    MIGRATIONS.forEach((m) => db.exec(m));
    expect(db.prepare('SELECT COUNT(*) AS n FROM field').get()).toEqual({ n: 0 });
  });
});
