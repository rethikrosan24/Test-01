import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'teal';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
  fullWidth = true,
  size = 'md',
}: AppButtonProps) {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;

  const height = size === 'sm' ? 40 : size === 'lg' ? 56 : 50;
  const fontSize = size === 'sm' ? 14 : 15;

  const renderContent = (textColor: string) => (
    <View style={styles.row}>
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {icon ? (
            <Ionicons name={icon} size={size === 'sm' ? 17 : 19} color={textColor} style={styles.icon} />
          ) : null}
          <Text style={[styles.label, { color: textColor, fontSize }]} numberOfLines={1}>
            {title}
          </Text>
        </>
      )}
    </View>
  );

  if (variant === 'primary' || variant === 'teal') {
    const gradientColors: [string, string] =
      variant === 'teal'
        ? [theme.colors.accent, '#279B8A']
        : [theme.colors.primary, '#8472EC'];
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={title}
        style={({ pressed }) => [
          fullWidth && styles.fullWidth,
          { opacity: isDisabled ? 0.55 : pressed ? 0.88 : 1, borderRadius: theme.radius.md },
          style,
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, { height, borderRadius: theme.radius.md }]}
        >
          {renderContent('#FFFFFF')}
        </LinearGradient>
      </Pressable>
    );
  }

  const bgMap: Record<Exclude<ButtonVariant, 'primary' | 'teal'>, string> = {
    secondary: theme.colors.primaryLight,
    outline: 'transparent',
    ghost: 'transparent',
    danger: theme.colors.dangerBg,
  };

  const textMap: Record<Exclude<ButtonVariant, 'primary' | 'teal'>, string> = {
    secondary: theme.colors.primary,
    outline: theme.colors.primary,
    ghost: theme.colors.textSecondary,
    danger: theme.colors.danger,
  };

  const borderColor =
    variant === 'outline'
      ? theme.colors.primary
      : variant === 'danger'
        ? theme.colors.danger + '40'
        : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        {
          height,
          borderRadius: theme.radius.md,
          backgroundColor: bgMap[variant],
          borderColor,
          borderWidth: variant === 'outline' || variant === 'danger' ? 1.5 : 0,
          opacity: isDisabled ? 0.5 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {renderContent(textMap[variant])}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  base: {
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  label: {
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
