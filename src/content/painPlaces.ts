export type Region =
  | 'kopf' | 'brust' | 'bauch' | 'armR' | 'armL' | 'beinR' | 'beinL'
  | 'hinterkopf' | 'nacken' | 'rueckenOben' | 'rueckenUnten' | 'gesaess';

/** 0 = tut nicht weh (grün), 1 = ein bisschen (gelb), 2 = tut weh (rot) */
export type Level = 0 | 1 | 2;

export const PLACES: Record<Region, string> = {
  kopf: 'Am Kopf',
  brust: 'An der Brust',
  bauch: 'Am Bauch',
  armR: 'Am rechten Arm',
  armL: 'Am linken Arm',
  beinR: 'Am rechten Bein',
  beinL: 'Am linken Bein',
  hinterkopf: 'Am Hinterkopf',
  nacken: 'Im Nacken',
  rueckenOben: 'Am oberen Rücken',
  rueckenUnten: 'Am unteren Rücken',
  gesaess: 'Am Gesäß',
};

export const HOW = ['tut es nicht weh', 'tut es ein bisschen weh', 'tut es weh'] as const;
export const LEVEL_ONLY = ['Es tut nicht weh.', 'Es tut ein bisschen weh.', 'Es tut weh.'] as const;
export const LEVEL_COLORS = ['#1E8A4C', '#F5C518', '#C62828'] as const;
export const LEVEL_LABELS = ['Tut nicht weh', 'Tut ein bisschen weh', 'Tut weh'] as const;
/** Farbe einer gewählten Körperstelle, solange noch keine Stärke gewählt ist. */
export const REGION_NO_LEVEL = '#1D4ED8';
