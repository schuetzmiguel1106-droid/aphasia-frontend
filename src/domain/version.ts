/** Versionen wie "1.2.3" oder "v1.2.3" vergleichen. Ergebnis < 0, 0 oder > 0. Ungültig → null. */
export function parseVersion(v: string): number[] | null {
  const m = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(v.trim());
  if (!m) return null;
  return [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)];
}

export function compareVersions(a: string, b: string): number | null {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

export function isNewer(candidate: string, current: string): boolean {
  const c = compareVersions(candidate, current);
  return c !== null && c > 0;
}
