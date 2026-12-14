/**
 * Дизайн-токены Lulumi.
 *
 * Принципы:
 * - Спокойная тёплая палитра: приложение открывают ночью, при выключенном свете.
 * - Тёмная тема — равноправная, не «дополнительная».
 * - Минимальный контраст текста 4.5:1 на фоне, крупные размеры шрифта.
 * - Один размер тапа: 56pt — чтобы попадать одной рукой без прицеливания.
 */

import { Platform } from 'react-native';

const palette = {
  warm0: '#FFFDFA',
  warm1: '#FBF9F6',
  warm2: '#F3EFE9',
  warm3: '#E7E2DA',
  ink0: '#1C1917',
  ink1: '#4A443F',
  ink2: '#6B6560',
  ink3: '#A8A29B',

  night0: '#12100E',
  night1: '#1C1917',
  night2: '#262220',
  night3: '#3A342F',
  moon0: '#F5F1EC',
  moon1: '#D8D2CA',
  moon2: '#A8A29B',

  terracotta: '#D9714F',
  terracottaNight: '#EE8A66',
  amber: '#C9821B',
  amberNight: '#E8A33D',
  indigo: '#5A6FC4',
  indigoNight: '#8C9BE8',
  sage: '#4E8A66',
  sageNight: '#7FB497',
  teal: '#2E8C8F',
  tealNight: '#5FB3B6',
  plum: '#A45C87',
  plumNight: '#CC85AF',
  rose: '#C0453F',
  roseNight: '#E77A74',
} as const;

export const Colors = {
  light: {
    text: palette.ink0,
    textSecondary: palette.ink2,
    textMuted: palette.ink3,
    background: palette.warm1,
    backgroundElement: palette.warm2,
    backgroundSelected: palette.warm3,
    surface: palette.warm0,
    border: palette.warm3,
    primary: palette.terracotta,
    onPrimary: '#FFFFFF',
    feeding: palette.amber,
    sleep: palette.indigo,
    diaper: palette.sage,
    growth: palette.teal,
    memory: palette.plum,
    danger: palette.rose,
  },
  dark: {
    text: palette.moon0,
    textSecondary: palette.moon2,
    textMuted: '#7C766F',
    background: palette.night0,
    backgroundElement: palette.night1,
    backgroundSelected: palette.night2,
    surface: palette.night1,
    border: palette.night3,
    primary: palette.terracottaNight,
    onPrimary: '#1C1917',
    feeding: palette.amberNight,
    sleep: palette.indigoNight,
    diaper: palette.sageNight,
    growth: palette.tealNight,
    memory: palette.plumNight,
    danger: palette.roseNight,
  },
} as const;

export type ColorScheme = keyof typeof Colors;
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/** Шкала отступов, кратная 4. */
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

/** Минимальная сторона интерактивного элемента. */
export const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };
export const MIN_TAP = 56;

export const Type = {
  hero: { fontSize: 40, lineHeight: 44, fontWeight: '700' },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 21, lineHeight: 27, fontWeight: '700' },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '500' },
  bodyBold: { fontSize: 17, lineHeight: 24, fontWeight: '700' },
  small: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  mono: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  timer: { fontSize: 56, lineHeight: 60, fontWeight: '300', fontVariant: ['tabular-nums'] },
} as const;

export const BottomTabInset = Platform.select({ ios: 84, android: 76 }) ?? 0;
export const MaxContentWidth = 560;
