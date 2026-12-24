export const palette = {
  primary: '#6956D8',
  primaryDark: '#5140BA',
  primaryLight: '#ECE8FF',
  secondary: '#A99AF5',
  accent: '#36B8A5',
  accentLight: '#E3F7F4',
  backgroundLight: '#F7F5FF',
  cardLight: '#FFFFFF',
  surfaceAltLight: '#F0ECFE',
  borderLight: '#E6E1F7',
  textPrimaryLight: '#25243A',
  textSecondaryLight: '#85849A',

  backgroundDark: '#121121',
  cardDark: '#1C1A31',
  surfaceAltDark: '#262340',
  borderDark: '#302C4F',
  textPrimaryDark: '#F5F4FF',
  textSecondaryDark: '#A5A3BD',

  success: '#35B779',
  successLight: '#E5F7EE',
  warning: '#F2A93B',
  warningLight: '#FEF5E6',
  highOrange: '#F07C41',
  highOrangeLight: '#FDEEE6',
  highRisk: '#E66B73',
  highRiskLight: '#FDEBED',

  workload: '#6956D8',
  sleep: '#5386E4',
  control: '#36B8A5',
  recovery: '#F2A93B',

  white: '#FFFFFF',
  black: '#11101E',
};

export interface ThemeColors {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  accent: string;
  accentLight: string;
  background: string;
  card: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  orange: string;
  orangeBg: string;
  danger: string;
  dangerBg: string;
  tabBar: string;
  inputBg: string;
  shadow: string;
  overlay: string;
}

export const lightColors: ThemeColors = {
  primary: palette.primary,
  primaryDark: palette.primaryDark,
  primaryLight: palette.primaryLight,
  secondary: palette.secondary,
  accent: palette.accent,
  accentLight: palette.accentLight,
  background: palette.backgroundLight,
  card: palette.cardLight,
  surfaceAlt: palette.surfaceAltLight,
  border: palette.borderLight,
  text: palette.textPrimaryLight,
  textSecondary: palette.textSecondaryLight,
  success: palette.success,
  successBg: palette.successLight,
  warning: palette.warning,
  warningBg: palette.warningLight,
  orange: palette.highOrange,
  orangeBg: palette.highOrangeLight,
  danger: palette.highRisk,
  dangerBg: palette.highRiskLight,
  tabBar: '#FFFFFF',
  inputBg: '#FAF9FF',
  shadow: '#2D2266',
  overlay: 'rgba(20, 18, 40, 0.48)',
};

export const darkColors: ThemeColors = {
  primary: '#8776EE',
  primaryDark: '#6956D8',
  primaryLight: '#2A254F',
  secondary: '#B4A7F7',
  accent: '#42CEBA',
  accentLight: '#173A37',
  background: palette.backgroundDark,
  card: palette.cardDark,
  surfaceAlt: palette.surfaceAltDark,
  border: palette.borderDark,
  text: palette.textPrimaryDark,
  textSecondary: palette.textSecondaryDark,
  success: '#48C98B',
  successBg: '#19352A',
  warning: '#F5B853',
  warningBg: '#3A2E1A',
  orange: '#F48C56',
  orangeBg: '#3A241A',
  danger: '#EC7E85',
  dangerBg: '#3A1E24',
  tabBar: '#19172B',
  inputBg: '#23203B',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.65)',
};
