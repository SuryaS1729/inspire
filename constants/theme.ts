/**
 * Inspire App Design System
 * White and pastel color palette with modern typography
 */

import { Platform } from 'react-native';

// Pastel color palette
export const Palette = {
  // Backgrounds
  background: '#FAFAFA',
  cardBackground: '#FFFFFF',
  
  // Pastel accents for collections
  lavender: '#E8E4FF',
  mint: '#E4F5F0',
  peach: '#FFE8E4',
  sky: '#E4F0FF',
  rose: '#FFE4EC',
  lemon: '#FFF8E4',
  
  // Text colors
  textPrimary: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',
  
  // UI colors
  border: '#EEEEEE',
  shadow: 'rgba(0, 0, 0, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Accent
  primary: '#8B7CF6',
  primaryLight: '#E8E4FF',
};

// Collection color options
export const CollectionColors = [
  Palette.lavender,
  Palette.mint,
  Palette.peach,
  Palette.sky,
  Palette.rose,
  Palette.lemon,
];

// Theme colors for light/dark mode support
export const Colors = {
  light: {
    text: Palette.textPrimary,
    textSecondary: Palette.textSecondary,
    background: Palette.background,
    cardBackground: Palette.cardBackground,
    tint: Palette.primary,
    icon: Palette.textSecondary,
    tabIconDefault: Palette.textMuted,
    tabIconSelected: Palette.primary,
    border: Palette.border,
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#A0A0A0',
    background: '#0A0A0A',
    cardBackground: '#1A1A1A',
    tint: '#A594FF',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#A594FF',
    border: '#2A2A2A',
  },
};

// Typography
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
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Spacing scale
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// Shadows
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
  },
};
