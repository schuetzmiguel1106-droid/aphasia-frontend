/** Farben, Schriften und Maße aus dem abgestimmten Entwurf (prototyp-app/index.html). */
export const C = {
  ink: '#13202C',
  muted: '#4A5866',
  bg: '#EDF0F3',
  line: '#C9D2DB',
  white: '#FFFFFF',
  blue: '#1D4ED8',
  btnBorder: '#9AA8B6',
  yes: '#17663F',
  noBg: '#FDE8E6',
  noBorder: '#B42318',
  noInk: '#8F1D14',
  dummyBg: '#DCE1E6',
  dummyBorder: '#C9D0D7',
  danger: '#B42318',
  ok: '#17663F',
  pressed: 'rgba(19,32,44,0.45)',
} as const;

export const FONT = {
  regular: 'AtkinsonHyperlegible_400Regular',
  bold: 'AtkinsonHyperlegible_700Bold',
} as const;

/** Entwurfsgröße: iPad 11" quer. Die Höhe bleibt logisch 834, die Breite passt sich an. */
export const BASE_H = 834;
export const MIN_W = 1100;

/** Feste dunklere Innenkante beim Drücken (keine Animation, keine Ripple-Welle). */
export const PRESSED = { boxShadow: `inset 0 0 0 8px ${C.pressed}` } as const;
