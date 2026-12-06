import { emptyField, fieldUsable, finalizeDraft, isValidPin, usedPhotoFiles, visibleItems } from '../fieldRules';
import type { Field } from '../types';

const seite = (items: Field['items'], text = ''): Field => ({ type: 'seite', text, pic: null, items });

describe('fieldUsable', () => {
  it('leer ist nie nutzbar', () => expect(fieldUsable(emptyField())).toBe(false));
  it('Satz braucht Text', () => {
    expect(fieldUsable({ ...emptyField(), type: 'satz', text: '  ' })).toBe(false);
    expect(fieldUsable({ ...emptyField(), type: 'satz', text: 'Brille bitte.' })).toBe(true);
  });
  it('Seite braucht mindestens einen Satz', () => {
    expect(fieldUsable(seite([{ text: '', pic: { kind: 'symbol', id: 'durst' } }]))).toBe(false);
    expect(fieldUsable(seite([{ text: 'Tee', pic: null }]))).toBe(true);
  });
});

describe('finalizeDraft', () => {
  it('Satz ohne Text wird abgelehnt', () => {
    expect(finalizeDraft({ ...emptyField(), type: 'satz' })).toEqual({ ok: false, message: 'Bitte einen Satz eingeben.' });
  });
  it('Seite ohne Satz wird abgelehnt', () => {
    const r = finalizeDraft(seite([{ text: ' ', pic: null }]));
    expect(r.ok).toBe(false);
  });
  it('trimmt Texte und entfernt ganz leere Sätze', () => {
    const r = finalizeDraft(
      seite(
        [
          { text: ' Tee ', pic: null },
          { text: '', pic: null },
          { text: '', pic: { kind: 'symbol', id: 'durst' } },
        ],
        ' Essen ',
      ),
    );
    expect(r).toEqual({
      ok: true,
      field: {
        type: 'seite',
        text: 'Essen',
        pic: null,
        items: [
          { text: 'Tee', pic: null },
          { text: '', pic: { kind: 'symbol', id: 'durst' } },
        ],
      },
    });
  });
  it('leer setzt alles zurück', () => {
    const r = finalizeDraft({ type: 'leer', text: 'x', pic: { kind: 'symbol', id: 'durst' }, items: [{ text: 'a', pic: null }] });
    expect(r).toEqual({ ok: true, field: emptyField() });
  });
});

describe('visibleItems', () => {
  it('zeigt nur Sätze mit Text, höchstens 8', () => {
    const items = Array.from({ length: 10 }, (_, i) => ({ text: i === 2 ? '' : `S${i}`, pic: null }));
    const v = visibleItems(seite(items));
    expect(v).toHaveLength(8);
    expect(v[2].text).toBe('S3');
  });
});

describe('usedPhotoFiles', () => {
  it('sammelt Fotos aus Feldern und Seiten', () => {
    const f: Field = { type: 'seite', text: '', pic: { kind: 'photo', file: 'a.jpg' }, items: [{ text: 'x', pic: { kind: 'photo', file: 'b.jpg' } }] };
    expect([...usedPhotoFiles([f, emptyField()])].sort()).toEqual(['a.jpg', 'b.jpg']);
  });
});

describe('isValidPin', () => {
  it('genau 4 Ziffern', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
  });
});
