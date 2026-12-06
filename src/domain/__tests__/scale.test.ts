import { computeStage } from '../../theme/scale';

describe('computeStage', () => {
  it('iPad 11" quer: Faktor 1', () => {
    expect(computeStage(1194, 834)).toEqual({ scale: 1, width: 1194, height: 834 });
  });
  it('Android 16:10 (1280 × 800): Höhe bleibt 834, Breite wächst', () => {
    const s = computeStage(1280, 800);
    expect(s.height).toBeCloseTo(834);
    expect(s.width).toBeGreaterThan(1300);
  });
  it('schmale Bildschirme: mindestens 1100 breit', () => {
    const s = computeStage(1024, 1000);
    expect(s.width).toBeCloseTo(1100);
    expect(s.height).toBeGreaterThan(834);
  });
});
