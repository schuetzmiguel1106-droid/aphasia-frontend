import { composePain } from '../composePain';

describe('composePain', () => {
  it('bildet Satz aus Stelle und Stärke', () => {
    expect(composePain('bauch', 2)).toBe('Am Bauch tut es weh.');
    expect(composePain('nacken', 1)).toBe('Im Nacken tut es ein bisschen weh.');
    expect(composePain('brust', 0)).toBe('An der Brust tut es nicht weh.');
  });
  it('nur Stelle', () => {
    expect(composePain('gesaess', null)).toBe('Am Gesäß.');
  });
  it('nur Stärke (Stärke 0 ist kein „leer“)', () => {
    expect(composePain(null, 0)).toBe('Es tut nicht weh.');
    expect(composePain(null, 2)).toBe('Es tut weh.');
  });
  it('nichts gewählt', () => {
    expect(composePain(null, null)).toBe('');
  });
});
