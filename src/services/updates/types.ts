export type UpdateInfo = {
  /** z. B. "1.0.1" */
  version: string;
  /** Text aus der GitHub-Release-Beschreibung */
  notes: string;
  apkUrl: string;
  sizeBytes: number;
};

export type UpdateCheck =
  | { kind: 'unsupported' }
  | { kind: 'current'; latest: string | null }
  | { kind: 'available'; info: UpdateInfo };
