import { DEFAULT_TOP, FIELD_COUNT } from '../../content/startTiles';
import { emptyField } from '../../domain/fieldRules';
import type { Config } from '../../domain/types';

export const defaultConfig = (): Config => ({
  hand: 'links',
  rate: 0.85,
  voiceId: null,
  top: { ...DEFAULT_TOP },
  custom: Array.from({ length: FIELD_COUNT }, emptyField),
});
