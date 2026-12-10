import { TextStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryForeground: string;
  accentSoft: string;
  danger: string;
  dangerSoft: string;
  favorite: string;
  success: string;
  successSoft: string;
}

export const lightColors: ThemeColors = {
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F3EFEA',
  textPrimary: '#1C1917',
  textSecondary: '#57534E',
  textMuted: '#78716C',
  border: '#E7E5E4',
  primary: '#B45309',
  primaryForeground: '#FFFFFF',
  accentSoft: '#FEF3C7',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  favorite: '#DC2626',
  success: '#15803D',
  successSoft: '#DCFCE7',
};

export const darkColors: ThemeColors = {
  background: '#121110',
  surface: '#1C1917',
  surfaceMuted: '#262320',
  textPrimary: '#F5F5F4',
  textSecondary: '#A8A29E',
  textMuted: '#78716C',
  border: '#2E2A27',
  primary: '#F59E0B',
  primaryForeground: '#1C1917',
  accentSoft: '#3B2A14',
  danger: '#F87171',
  dangerSoft: '#3F1D1D',
  favorite: '#F43F5E',
  success: '#4ADE80',
  successSoft: '#143322',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

export const typography: Record<
  'display' | 'heading' | 'title' | 'subtitle' | 'body' | 'caption' | 'label',
  TextStyle
> = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  heading: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  title: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
};

export const touchTarget = {
  minHeight: 48,
  minWidth: 48,
} as const;

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  touchTarget: typeof touchTarget;
}

export function getTheme(mode: ThemeMode): Theme {
  return {
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    spacing,
    radii,
    typography,
    touchTarget,
  };
}
