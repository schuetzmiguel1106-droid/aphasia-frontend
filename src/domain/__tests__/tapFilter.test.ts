import { decideTap, TAP } from '../tapFilter';

const base = { pressInAt: 10_000, releaseAt: 10_200, lastFireAt: 0, multiTouch: false, relaxed: false };

describe('decideTap', () => {
  it('normaler Tipp löst aus', () => {
    expect(decideTap(base)).toBe('fire');
  });
  it('ruhende Hand (> 2,5 s) wird ignoriert', () => {
    expect(decideTap({ ...base, releaseAt: base.pressInAt + TAP.maxHoldMs + 1 })).toBe('hold');
    expect(decideTap({ ...base, releaseAt: base.pressInAt + TAP.maxHoldMs })).toBe('fire');
  });
  it('Sperre 0,6 s nach dem letzten Tipp', () => {
    expect(decideTap({ ...base, lastFireAt: base.releaseAt - 300 })).toBe('lockout');
    expect(decideTap({ ...base, lastFireAt: base.releaseAt - TAP.lockoutMs })).toBe('fire');
  });
  it('Mehrfingerberührung wird immer ignoriert', () => {
    expect(decideTap({ ...base, multiTouch: true })).toBe('multi');
    expect(decideTap({ ...base, multiTouch: true, relaxed: true })).toBe('multi');
  });
  it('in Einstellungen/PIN sind Haltezeit und Sperre aus', () => {
    expect(decideTap({ ...base, relaxed: true, releaseAt: base.pressInAt + 10_000, lastFireAt: base.pressInAt + 9_990 })).toBe('fire');
  });
});
