import { compareVersions, isNewer, parseVersion } from '../version';

describe('version', () => {
  it('liest Versionen mit und ohne v', () => {
    expect(parseVersion('v1.2.3')).toEqual([1, 2, 3]);
    expect(parseVersion('2.0')).toEqual([2, 0, 0]);
    expect(parseVersion('kaputt')).toBeNull();
  });
  it('vergleicht numerisch, nicht als Text', () => {
    expect(compareVersions('1.10.0', '1.9.0')).toBeGreaterThan(0);
    expect(compareVersions('v1.0.0', '1.0.0')).toBe(0);
    expect(compareVersions('1.0.0', '1.0.1')).toBeLessThan(0);
  });
  it('isNewer nur bei echter höherer Version', () => {
    expect(isNewer('v1.0.1', '1.0.0')).toBe(true);
    expect(isNewer('v1.0.0', '1.0.0')).toBe(false);
    expect(isNewer('v0.9.0', '1.0.0')).toBe(false);
    expect(isNewer('beta', '1.0.0')).toBe(false);
  });
});
