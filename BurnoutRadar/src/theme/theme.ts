import { lightColors, darkColors, ThemeColors, palette } from './colors';
import { typography } from './typography';
import { spacing, radius, shadows } from './spacing';

export interface AppTheme {
  isDark: boolean;
  colors: ThemeColors;
  palette: typeof palette;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: typeof shadows;
}

export const lightTheme: AppTheme = {
  isDark: false,
  colors: lightColors,
  palette,
  typography,
  spacing,
  radius,
  shadows,
};

export const darkTheme: AppTheme = {
  isDark: true,
  colors: darkColors,
  palette,
  typography,
  spacing,
  radius,
  shadows,
};

export { palette, lightColors, darkColors, typography, spacing, radius, shadows };
